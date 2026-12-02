import { Prisma, QueueAvailability, QueuePriority } from '@prisma/client';
import { prisma } from '../db';
import { AppError } from '../errors/AppError';
import { isCustomerCancellable } from './cancellationPolicy';

export interface QueueSummary {
  id: string;
  name: string;
  description: string | null;
  availability: QueueAvailability;
}

export interface SerializedQueueEntry {
  id: string;
  serviceQueueId: string;
  customerId: string;
  queueNumber: number;
  status: string;
  joinedAt: string;
  calledAt: string | null;
  serviceStartedAt: string | null;
  completedAt: string | null;
  /** F-07: set only when `status` is `CANCELLED`; `null` otherwise (Sprint 2 api-spec §1.1). */
  cancelledAt: string | null;
  /** F-08: time of the latest no-show, or `null` (Sprint 2 api-spec §7.1). */
  noShowAt: string | null;
  /** F-08: time the entry was returned to the queue, or `null`. */
  recoveredAt: string | null;
  /** F-08: number of no-shows, 0-2. */
  noShowCount: number;
  /** F-09: assigned counter id, or `null` for WAITING/CANCELLED/legacy calls (Sprint 2 api-spec §12.2). */
  counterId: string | null;
  /** F-09: assigned counter display name, or `null`. */
  counterName: string | null;
  /** F-10: queue priority tier (`NORMAL` or `PRIORITY`, Sprint 2 api-spec §17.2). */
  priority: QueuePriority;
  aheadCount?: number;
}

export function formatQueueSummary(queue: {
  id: string;
  name: string;
  description: string | null;
  availability: QueueAvailability;
}): QueueSummary {
  return {
    id: queue.id,
    name: queue.name,
    description: queue.description ?? null,
    availability: queue.availability,
  };
}

export function formatQueueEntry(
  entry: {
    id: string;
    serviceQueueId: string;
    customerId: string;
    queueNumber: bigint;
    status: string;
    joinedAt: Date;
    calledAt: Date | null;
    serviceStartedAt: Date | null;
    completedAt: Date | null;
    cancelledAt: Date | null;
    noShowAt: Date | null;
    recoveredAt: Date | null;
    noShowCount: number;
    counterId?: string | null;
    counter?: { name: string } | null;
    priority?: QueuePriority;
  },
  aheadCount?: number
): SerializedQueueEntry {
  return {
    id: entry.id,
    serviceQueueId: entry.serviceQueueId,
    customerId: entry.customerId,
    queueNumber: Number(entry.queueNumber),
    status: entry.status,
    joinedAt: entry.joinedAt.toISOString(),
    calledAt: entry.calledAt ? entry.calledAt.toISOString() : null,
    serviceStartedAt: entry.serviceStartedAt ? entry.serviceStartedAt.toISOString() : null,
    completedAt: entry.completedAt ? entry.completedAt.toISOString() : null,
    cancelledAt: entry.cancelledAt ? entry.cancelledAt.toISOString() : null,
    noShowAt: entry.noShowAt ? entry.noShowAt.toISOString() : null,
    recoveredAt: entry.recoveredAt ? entry.recoveredAt.toISOString() : null,
    noShowCount: entry.noShowCount,
    counterId: entry.counterId ?? null,
    counterName: entry.counter?.name ?? null,
    priority: entry.priority ?? QueuePriority.NORMAL,
    ...(typeof aheadCount === 'number' ? { aheadCount } : {}),
  };
}

export async function listOpenQueues(): Promise<QueueSummary[]> {
  const queues = await prisma.serviceQueue.findMany({
    where: { availability: QueueAvailability.OPEN },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      description: true,
      availability: true,
    },
  });
  return queues.map(formatQueueSummary);
}

/** BR-06 (Lab 7, Issue #51): active entries a customer may hold across all queues. */
export const MAX_ACTIVE_ENTRIES_PER_CUSTOMER = 2;

const ACTIVE_STATUSES = ['WAITING', 'CALLED', 'SERVING'] as const;

/** A `ServiceQueue` row read with `FOR UPDATE`, together with `clock_timestamp()` taken after the lock. */
export interface LockedQueueRow {
  id: string;
  name: string;
  availability: QueueAvailability;
  lastQueueNumber: bigint;
  now: Date;
}

/**
 * Locks the queue row (`FOR UPDATE`) and reads the clock after the lock is held.
 * Returns `null` when the queue does not exist.
 */
export async function lockQueueRow(tx: Prisma.TransactionClient, queueId: string): Promise<LockedQueueRow | null> {
  const queues = await tx.$queryRaw<LockedQueueRow[]>`
    SELECT id, name, availability, "lastQueueNumber", clock_timestamp() AS "now"
    FROM "ServiceQueue"
    WHERE id = ${queueId}::uuid
    FOR UPDATE
  `;
  if (!queues || queues.length === 0) return null;
  const q = queues[0];
  return { ...q, now: q.now instanceof Date ? q.now : new Date(q.now) };
}

/** BR-06 lock: serializes joins (and F-12 bookings/check-ins) by the same customer. */
export async function lockCustomerRow(tx: Prisma.TransactionClient, customerId: string): Promise<void> {
  // FOR NO KEY UPDATE does not conflict with the FOR KEY SHARE locks taken by FK inserts that
  // reference this user (e.g. Session at login).
  await tx.$queryRaw`
    SELECT id FROM "User"
    WHERE id = ${customerId}::uuid
    FOR NO KEY UPDATE
  `;
}

/**
 * The join rules shared by F-03 join and F-12 check-in (feature SDS F-12 D-4): queue OPEN (BR-08),
 * no active entry in this queue (BR-05), fewer than MAX_ACTIVE_ENTRIES_PER_CUSTOMER active entries
 * (BR-06); then the next monotonic queue number and a WAITING entry.
 * The caller must already hold the `User` lock and the `ServiceQueue` lock (in that order).
 */
export async function createEntryUnderLocks(
  tx: Prisma.TransactionClient,
  customerId: string,
  queue: LockedQueueRow,
  priority: QueuePriority = QueuePriority.NORMAL
) {
  if (queue.availability !== QueueAvailability.OPEN) {
    throw new AppError(409, 'QUEUE_NOT_AVAILABLE', 'The requested service queue is not open.');
  }

  // Check for an existing active entry (WAITING, CALLED, SERVING) in the same queue
  const existingActive = await tx.queueEntry.findFirst({
    where: {
      customerId,
      serviceQueueId: queue.id,
      status: { in: [...ACTIVE_STATUSES] },
    },
  });

  // BR-05 is checked first so a same-queue duplicate keeps its own error (CR51-AC4).
  if (existingActive) {
    throw new AppError(409, 'DUPLICATE_ACTIVE_ENTRY', 'Customer already has an active entry in this queue.');
  }

  // BR-06: terminal entries (COMPLETED) do not count toward the cap.
  const activeCount = await tx.queueEntry.count({
    where: { customerId, status: { in: [...ACTIVE_STATUSES] } },
  });

  if (activeCount >= MAX_ACTIVE_ENTRIES_PER_CUSTOMER) {
    throw new AppError(
      409,
      'MAX_ACTIVE_ENTRIES_REACHED',
      `You may hold at most ${MAX_ACTIVE_ENTRIES_PER_CUSTOMER} active queue entries at the same time.`
    );
  }

  const nextNumber = BigInt(queue.lastQueueNumber) + 1n;

  await tx.serviceQueue.update({
    where: { id: queue.id },
    data: { lastQueueNumber: nextNumber },
  });

  return tx.queueEntry.create({
    data: {
      customerId,
      serviceQueueId: queue.id,
      queueNumber: nextNumber,
      status: 'WAITING',
      priority,
      joinedAt: queue.now,
    },
  });
}

/**
 * Maps a unique violation raised while creating a queue entry: the active-entry index becomes
 * 409 DUPLICATE_ACTIVE_ENTRY; a queue-number collision or anything else is re-thrown (500).
 */
export function mapEntryUniqueViolation(error: unknown): unknown {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    const target = error.meta?.target;
    const targetList = Array.isArray(target)
      ? target.map(String)
      : typeof target === 'string'
      ? [target]
      : [];
    const errorMsg = error.message || '';

    const isQueueNumberDuplicate =
      targetList.includes('QueueEntry_serviceQueueId_queueNumber_key') ||
      (targetList.includes('serviceQueueId') && targetList.includes('queueNumber')) ||
      errorMsg.includes('QueueEntry_serviceQueueId_queueNumber_key');

    if (isQueueNumberDuplicate) {
      // Do NOT mask queue-number allocation bug/conflict as duplicate customer entry!
      return error;
    }

    const isActiveEntryDuplicate =
      targetList.includes('QueueEntry_active_customer_queue_uidx') ||
      (targetList.includes('customerId') && targetList.includes('serviceQueueId')) ||
      errorMsg.includes('QueueEntry_active_customer_queue_uidx');

    if (isActiveEntryDuplicate) {
      return new AppError(409, 'DUPLICATE_ACTIVE_ENTRY', 'Customer already has an active entry in this queue.');
    }
  }
  // Any other unexpected error bubbles up (500 INTERNAL_ERROR).
  return error;
}

export async function joinQueue(customerId: string, queueId: string): Promise<SerializedQueueEntry> {
  try {
    const entry = await prisma.$transaction(
      async (tx) => {
        // BR-06: serialize joins by the same customer across distinct queues so two racing joins
        // cannot both pass the active-entry count (system-sds §4.1). Lock order is always
        // User -> ServiceQueue to avoid deadlocks.
        await lockCustomerRow(tx, customerId);

        // Row-level lock on ServiceQueue to guarantee monotonic, non-duplicate queue numbers under
        // concurrent load. clock_timestamp() is read after the lock so joinedAt reflects lock order.
        const queue = await lockQueueRow(tx, queueId);
        if (!queue) {
          throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Service queue not found.');
        }

        return createEntryUnderLocks(tx, customerId, queue);
      },
      {
        maxWait: 15000,
        timeout: 15000,
      }
    );

    return formatQueueEntry(entry);
  } catch (error) {
    throw mapEntryUniqueViolation(error);
  }
}

export async function listCustomerEntries(customerId: string): Promise<SerializedQueueEntry[]> {
  const entries = await prisma.queueEntry.findMany({
    where: { customerId },
    include: { counter: { select: { name: true } } },
    orderBy: [
      { joinedAt: 'desc' },
      { id: 'desc' },
    ],
  });

  return entries.map((entry) => formatQueueEntry(entry));
}

export async function computeAheadCount(
  entry: { id: string; serviceQueueId: string; joinedAt: Date; status: string; priority?: QueuePriority },
  client: Prisma.TransactionClient | typeof prisma = prisma
): Promise<number> {
  if (entry.status !== 'WAITING') {
    return 0;
  }

  const entryPriority = entry.priority ?? QueuePriority.NORMAL;

  if (entryPriority === QueuePriority.PRIORITY) {
    return await client.queueEntry.count({
      where: {
        serviceQueueId: entry.serviceQueueId,
        status: 'WAITING',
        priority: QueuePriority.PRIORITY,
        OR: [
          { joinedAt: { lt: entry.joinedAt } },
          { joinedAt: entry.joinedAt, id: { lt: entry.id } },
        ],
      },
    });
  }

  return await client.queueEntry.count({
    where: {
      serviceQueueId: entry.serviceQueueId,
      status: 'WAITING',
      OR: [
        { priority: QueuePriority.PRIORITY },
        {
          priority: QueuePriority.NORMAL,
          OR: [
            { joinedAt: { lt: entry.joinedAt } },
            { joinedAt: entry.joinedAt, id: { lt: entry.id } },
          ],
        },
      ],
    },
  });
}

export async function getCustomerEntry(customerId: string, entryId: string): Promise<SerializedQueueEntry> {
  const entry = await prisma.queueEntry.findUnique({
    where: { id: entryId },
    include: { counter: { select: { name: true } } },
  });

  if (!entry || entry.customerId !== customerId) {
    // Cross-owner customer lookup is masked as 404 RESOURCE_NOT_FOUND per SDS §5.3 / api-spec §7.4
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Queue entry not found.');
  }

  const aheadCount = await computeAheadCount(entry);
  return formatQueueEntry(entry, aheadCount);
}

/**
 * F-07: the owning customer cancels their own `WAITING` entry (FR-14, BR-13, BR-14;
 * Sprint 2 api-spec §3.1; feature SDS §10).
 *
 * One transaction:
 * 1. read the entry; missing or another customer's entry -> 404 RESOURCE_NOT_FOUND (privacy, BR-07)
 * 2. not `WAITING` -> 409 INVALID_STATE_TRANSITION (a repeated cancel included)
 * 3. conditional UPDATE ... WHERE status = 'WAITING' with `cancelledAt = clock_timestamp()`;
 *    no row updated means another request (e.g. Call Next) changed it first -> 409 CONCURRENT_MODIFICATION
 *
 * Under READ COMMITTED the UPDATE waits for a row lock held by an in-flight Call Next and re-checks
 * the predicate on the committed row, so cancel and Call Next can never both succeed on one entry.
 * Queue availability is deliberately not checked: a CLOSED queue's entries can be cancelled.
 * Success is returned only after the transaction commits (NFR-05).
 */
export async function cancelEntry(customerId: string, entryId: string): Promise<SerializedQueueEntry> {
  const cancelled = await prisma.$transaction(
    async (tx) => {
      const entry = await tx.queueEntry.findUnique({
        where: { id: entryId },
        select: { customerId: true, status: true },
      });

      if (!entry || entry.customerId !== customerId) {
        throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Queue entry not found.');
      }

      if (!isCustomerCancellable(entry.status)) {
        throw new AppError(409, 'INVALID_STATE_TRANSITION', 'Only a WAITING queue entry may be cancelled.');
      }

      const updated = await tx.$queryRaw<Array<{ id: string }>>`
        UPDATE "QueueEntry"
        SET "status" = 'CANCELLED'::"QueueStatus", "cancelledAt" = clock_timestamp()
        WHERE "id" = ${entryId}::uuid
          AND "customerId" = ${customerId}::uuid
          AND "status" = 'WAITING'::"QueueStatus"
        RETURNING "id"
      `;

      if (updated.length === 0) {
        throw new AppError(409, 'CONCURRENT_MODIFICATION', 'The queue entry was changed by another request.');
      }

      return tx.queueEntry.findUniqueOrThrow({ where: { id: entryId } });
    },
    {
      maxWait: 15000,
      timeout: 15000,
    }
  );

  // A CANCELLED entry has no position in the line (api-spec §3.3 / Sprint 2 api-spec §1.1).
  return formatQueueEntry(cancelled, 0);
}

