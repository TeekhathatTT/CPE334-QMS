/**
 * F-12 Advance appointment booking (SRS v6.0 FR-25 – FR-30, BR-27 – BR-32; Sprint 3 api-spec §3;
 * docs/features/sprint-3-f12-appointment-booking.md).
 *
 * Lock order on every path (feature SDS §6): User -> ServiceQueue -> AppointmentSlot -> Appointment
 * -> QueueEntry. Every window check uses `clock_timestamp()` read inside the transaction.
 * Every rejected request leaves zero changed rows (api-spec §3.3).
 */
import { AppointmentStatus, Prisma, QueueAvailability, QueuePriority, SlotStatus } from '@prisma/client';
import { prisma } from '../db';
import { AppError } from '../errors/AppError';
import { parseAnalyticsRange } from './analyticsPolicy';
import {
  BOOKING_CLOSES_BEFORE_MS,
  CHECK_IN_MARGIN_MS,
  checkInClosesAt,
  checkInOpensAt,
  effectiveStatus,
  isBookingWindowOpen,
  isCancellableAt,
  isCheckInWindowOpen,
  type EffectiveAppointmentStatus,
} from './appointmentPolicy';
import {
  createEntryUnderLocks,
  formatQueueEntry,
  lockCustomerRow,
  lockQueueRow,
  mapEntryUniqueViolation,
  type SerializedQueueEntry,
} from './queueService';

const TX_OPTIONS = { maxWait: 15000, timeout: 15000 };
const ACTIVE_APPOINTMENT = [AppointmentStatus.BOOKED, AppointmentStatus.CHECKED_IN];

// ---------------------------------------------------------------------------------------------
// Serialization (api-spec §3.1)

export interface SerializedSlot {
  id: string;
  serviceQueueId: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  status: SlotStatus;
  /** Operator views only. */
  bookedCount?: number;
  remainingCapacity: number;
}

export interface SerializedAppointment {
  id: string;
  slotId: string;
  serviceQueueId: string;
  queueName: string;
  /** Operator view only. */
  customerId?: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  effectiveStatus: EffectiveAppointmentStatus;
  bookedAt: string;
  cancelledAt: string | null;
  checkedInAt: string | null;
  queueEntryId: string | null;
  checkInOpensAt: string;
  checkInClosesAt: string;
}

type SlotRow = {
  id: string;
  serviceQueueId: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
  status: SlotStatus;
};

function serializeSlot(slot: SlotRow, bookedCount: number, operatorView: boolean): SerializedSlot {
  return {
    id: slot.id,
    serviceQueueId: slot.serviceQueueId,
    startsAt: slot.startsAt.toISOString(),
    endsAt: slot.endsAt.toISOString(),
    capacity: slot.capacity,
    status: slot.status,
    ...(operatorView ? { bookedCount } : {}),
    remainingCapacity: Math.max(slot.capacity - bookedCount, 0),
  };
}

type AppointmentWithSlot = {
  id: string;
  slotId: string;
  customerId: string;
  status: AppointmentStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
  checkedInAt: Date | null;
  queueEntryId: string | null;
  slot: SlotRow & { serviceQueue: { name: string } };
};

const APPOINTMENT_INCLUDE = { slot: { include: { serviceQueue: { select: { name: true } } } } } as const;

function serializeAppointment(a: AppointmentWithSlot, now: Date, operatorView = false): SerializedAppointment {
  return {
    id: a.id,
    slotId: a.slotId,
    serviceQueueId: a.slot.serviceQueueId,
    queueName: a.slot.serviceQueue.name,
    ...(operatorView ? { customerId: a.customerId } : {}),
    startsAt: a.slot.startsAt.toISOString(),
    endsAt: a.slot.endsAt.toISOString(),
    status: a.status,
    effectiveStatus: effectiveStatus(a.status, a.slot.startsAt, now),
    bookedAt: a.bookedAt.toISOString(),
    cancelledAt: a.cancelledAt ? a.cancelledAt.toISOString() : null,
    checkedInAt: a.checkedInAt ? a.checkedInAt.toISOString() : null,
    queueEntryId: a.queueEntryId,
    checkInOpensAt: checkInOpensAt(a.slot.startsAt).toISOString(),
    checkInClosesAt: checkInClosesAt(a.slot.startsAt).toISOString(),
  };
}

// ---------------------------------------------------------------------------------------------
// Helpers

async function dbNow(client: Prisma.TransactionClient | typeof prisma = prisma): Promise<Date> {
  const rows = await client.$queryRaw<Array<{ now: Date }>>`SELECT clock_timestamp() AS "now"`;
  return rows[0].now instanceof Date ? rows[0].now : new Date(rows[0].now);
}

/** `date` is one Asia/Bangkok calendar date (`YYYY-MM-DD`); returns its UTC half-open interval. */
function dayRange(date: unknown): { from: Date; to: Date } {
  const range = parseAnalyticsRange(date, date, 1);
  return { from: range.fromUtc, to: range.toUtcExclusive };
}

async function activeCounts(slotIds: string[]): Promise<Map<string, number>> {
  if (slotIds.length === 0) return new Map();
  const groups = await prisma.appointment.groupBy({
    by: ['slotId'],
    where: { slotId: { in: slotIds }, status: { in: ACTIVE_APPOINTMENT } },
    _count: { _all: true },
  });
  return new Map(groups.map((g) => [g.slotId, g._count._all]));
}

function isUniqueViolation(error: unknown, constraint: string): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') return false;
  const target = error.meta?.target;
  const targets = Array.isArray(target) ? target.map(String) : typeof target === 'string' ? [target] : [];
  return targets.includes(constraint) || (error.message || '').includes(constraint);
}

// ---------------------------------------------------------------------------------------------
// Operator: slots (FR-25, BR-27)

export interface CreateSlotInput {
  startsAt: Date;
  durationMinutes: number;
  capacity: number;
}

/** AC-63. The route has already checked the role and the queue assignment. */
export async function createSlot(operatorId: string, queueId: string, input: CreateSlotInput): Promise<SerializedSlot> {
  const now = await dbNow();
  if (input.startsAt.getTime() < now.getTime() + BOOKING_CLOSES_BEFORE_MS) {
    throw new AppError(400, 'INVALID_ARGUMENT', 'startsAt must be at least 60 minutes in the future.');
  }
  try {
    const slot = await prisma.appointmentSlot.create({
      data: {
        serviceQueueId: queueId,
        startsAt: input.startsAt,
        endsAt: new Date(input.startsAt.getTime() + input.durationMinutes * 60_000),
        capacity: input.capacity,
        status: SlotStatus.OPEN,
        createdById: operatorId,
      },
    });
    return serializeSlot(slot, 0, true);
  } catch (error) {
    // The only unique key a new slot can hit is (serviceQueueId, startsAt) (BR-27).
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(409, 'DUPLICATE_SLOT', 'A slot already starts at this time in this queue.');
    }
    throw error;
  }
}

/** api-spec §3.2.2: every slot of the date, any status, with bookedCount. */
export async function listOperatorSlots(queueId: string, date: unknown): Promise<SerializedSlot[]> {
  const { from, to } = dayRange(date);
  const slots = await prisma.appointmentSlot.findMany({
    where: { serviceQueueId: queueId, startsAt: { gte: from, lt: to } },
    orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
  });
  const counts = await activeCounts(slots.map((s) => s.id));
  return slots.map((s) => serializeSlot(s, counts.get(s.id) ?? 0, true));
}

/** AC-64: close a slot (idempotent). Reopening is not supported (feature SDS R-4). */
export async function closeSlot(operatorId: string, slotId: string, status: SlotStatus): Promise<SerializedSlot> {
  const found = await prisma.appointmentSlot.findUnique({ where: { id: slotId }, select: { serviceQueueId: true } });
  if (!found) {
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Slot not found.');
  }
  const assignment = await prisma.operatorAssignment.findUnique({
    where: { operatorId_serviceQueueId: { operatorId, serviceQueueId: found.serviceQueueId } },
    select: { operatorId: true },
  });
  if (!assignment) {
    throw new AppError(403, 'FORBIDDEN', 'You are not assigned to this queue.');
  }
  if (status !== SlotStatus.CLOSED) {
    throw new AppError(409, 'INVALID_STATE_TRANSITION', 'A slot cannot be reopened. Create a new slot instead.');
  }

  const slot = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "AppointmentSlot" WHERE id = ${slotId}::uuid FOR UPDATE`;
    return tx.appointmentSlot.update({ where: { id: slotId }, data: { status: SlotStatus.CLOSED } });
  }, TX_OPTIONS);
  const counts = await activeCounts([slot.id]);
  return serializeSlot(slot, counts.get(slot.id) ?? 0, true);
}

/** api-spec §3.2.4: appointments of the date's slots, with customerId. */
export async function listOperatorAppointments(queueId: string, date: unknown): Promise<SerializedAppointment[]> {
  const { from, to } = dayRange(date);
  const now = await dbNow();
  const rows = await prisma.appointment.findMany({
    where: { slot: { serviceQueueId: queueId, startsAt: { gte: from, lt: to } } },
    include: APPOINTMENT_INCLUDE,
    orderBy: [{ slot: { startsAt: 'asc' } }, { bookedAt: 'asc' }, { id: 'asc' }],
  });
  return rows.map((a) => serializeAppointment(a, now, true));
}

// ---------------------------------------------------------------------------------------------
// Customer: browse and book (FR-26, FR-27, BR-28, BR-29)

/** AC-65: OPEN, inside the booking window and not full, ordered by startsAt. */
export async function listBookableSlots(queueId: string, date: unknown): Promise<SerializedSlot[]> {
  const { from, to } = dayRange(date);
  const queue = await prisma.serviceQueue.findUnique({ where: { id: queueId }, select: { availability: true } });
  if (!queue) {
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Service queue not found.');
  }
  if (queue.availability !== QueueAvailability.OPEN) {
    throw new AppError(409, 'QUEUE_NOT_AVAILABLE', 'The requested service queue is not open.');
  }
  const now = await dbNow();
  const slots = await prisma.appointmentSlot.findMany({
    where: { serviceQueueId: queueId, status: SlotStatus.OPEN, startsAt: { gte: from, lt: to } },
    orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
  });
  const counts = await activeCounts(slots.map((s) => s.id));
  return slots
    .filter((s) => isBookingWindowOpen(s.startsAt, now) && (counts.get(s.id) ?? 0) < s.capacity)
    .map((s) => serializeSlot(s, counts.get(s.id) ?? 0, false));
}

/**
 * AC-66, AC-67. Locks User (one active appointment per queue), then the slot (capacity).
 * Check order (api-spec §3.2.6): QUEUE_NOT_AVAILABLE, SLOT_CLOSED, BOOKING_WINDOW_CLOSED,
 * DUPLICATE_BOOKING, SLOT_FULL.
 */
export async function bookSlot(customerId: string, slotId: string): Promise<SerializedAppointment> {
  try {
    const { appointmentId, now } = await prisma.$transaction(async (tx) => {
      const exists = await tx.appointmentSlot.findUnique({ where: { id: slotId }, select: { id: true } });
      if (!exists) {
        throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Slot not found.');
      }

      await lockCustomerRow(tx, customerId);

      const rows = await tx.$queryRaw<
        Array<SlotRow & { availability: QueueAvailability; now: Date }>
      >`
        SELECT s.id, s."serviceQueueId", s."startsAt", s."endsAt", s.capacity, s.status,
               q.availability, clock_timestamp() AS "now"
        FROM "AppointmentSlot" s
        JOIN "ServiceQueue" q ON q.id = s."serviceQueueId"
        WHERE s.id = ${slotId}::uuid
        FOR UPDATE OF s
      `;
      const slot = rows[0];
      const lockedNow = slot.now instanceof Date ? slot.now : new Date(slot.now);

      if (slot.availability !== QueueAvailability.OPEN) {
        throw new AppError(409, 'QUEUE_NOT_AVAILABLE', 'The requested service queue is not open.');
      }
      if (slot.status !== SlotStatus.OPEN) {
        throw new AppError(409, 'SLOT_CLOSED', 'This slot no longer takes bookings.');
      }
      if (!isBookingWindowOpen(slot.startsAt, lockedNow)) {
        throw new AppError(409, 'BOOKING_WINDOW_CLOSED', 'Bookings are open from 14 days to 60 minutes before the start.');
      }

      // BR-29: one active appointment per customer per queue. An appointment stops being active
      // when it is cancelled, when its check-in window has passed while still BOOKED (MISSED,
      // BR-32), or when the slot of a CHECKED_IN appointment has ended.
      const checkInCutoff = new Date(lockedNow.getTime() - CHECK_IN_MARGIN_MS);
      const holding = await tx.appointment.findFirst({
        where: {
          customerId,
          slot: { serviceQueueId: slot.serviceQueueId },
          OR: [
            { status: AppointmentStatus.BOOKED, slot: { startsAt: { gte: checkInCutoff } } },
            { status: AppointmentStatus.CHECKED_IN, slot: { endsAt: { gt: lockedNow } } },
          ],
        },
        select: { id: true },
      });
      if (holding) {
        throw new AppError(409, 'DUPLICATE_BOOKING', 'You already have an active appointment in this queue.');
      }

      const booked = await tx.appointment.count({ where: { slotId, status: { in: ACTIVE_APPOINTMENT } } });
      if (booked >= slot.capacity) {
        throw new AppError(409, 'SLOT_FULL', 'This slot is full.');
      }

      const created = await tx.appointment.create({
        data: { slotId, customerId, status: AppointmentStatus.BOOKED, bookedAt: lockedNow },
        select: { id: true },
      });
      return { appointmentId: created.id, now: lockedNow };
    }, TX_OPTIONS);

    const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appointmentId }, include: APPOINTMENT_INCLUDE });
    return serializeAppointment(row, now);
  } catch (error) {
    if (isUniqueViolation(error, 'Appointment_active_customer_slot_uidx')) {
      throw new AppError(409, 'DUPLICATE_BOOKING', 'You already have an active appointment in this queue.');
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------------------------
// Customer: own appointments, cancel, check in (FR-28, FR-29, BR-30 – BR-32)

/** AC-70: newest startsAt first, with the derived effectiveStatus. */
export async function listMyAppointments(customerId: string): Promise<SerializedAppointment[]> {
  const now = await dbNow();
  const rows = await prisma.appointment.findMany({
    where: { customerId },
    include: APPOINTMENT_INCLUDE,
    orderBy: [{ slot: { startsAt: 'desc' } }, { bookedAt: 'desc' }, { id: 'desc' }],
  });
  return rows.map((a) => serializeAppointment(a, now));
}

async function findOwnAppointment(
  client: Prisma.TransactionClient,
  customerId: string,
  appointmentId: string
): Promise<{ slotQueueId: string }> {
  const appt = await client.appointment.findUnique({
    where: { id: appointmentId },
    select: { customerId: true, slot: { select: { serviceQueueId: true } } },
  });
  // Another customer's appointment is masked as not found (BR-30, AD-07).
  if (!appt || appt.customerId !== customerId) {
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Appointment not found.');
  }
  return { slotQueueId: appt.slot.serviceQueueId };
}

async function lockAppointment(tx: Prisma.TransactionClient, appointmentId: string) {
  const rows = await tx.$queryRaw<Array<{ status: AppointmentStatus; startsAt: Date; now: Date }>>`
    SELECT a.status, s."startsAt", clock_timestamp() AS "now"
    FROM "Appointment" a
    JOIN "AppointmentSlot" s ON s.id = a."slotId"
    WHERE a.id = ${appointmentId}::uuid
    FOR UPDATE OF a
  `;
  const row = rows[0];
  return { ...row, now: row.now instanceof Date ? row.now : new Date(row.now) };
}

/** AC-68. A CLOSED slot or a CLOSED queue does not prevent cancelling (BR-27). */
export async function cancelAppointment(customerId: string, appointmentId: string): Promise<SerializedAppointment> {
  const now = await prisma.$transaction(async (tx) => {
    await findOwnAppointment(tx, customerId, appointmentId);
    const locked = await lockAppointment(tx, appointmentId);
    if (locked.status !== AppointmentStatus.BOOKED) {
      throw new AppError(409, 'INVALID_STATE_TRANSITION', 'Only a BOOKED appointment can be cancelled.');
    }
    if (!isCancellableAt(locked.startsAt, locked.now)) {
      throw new AppError(409, 'BOOKING_WINDOW_CLOSED', 'An appointment can be cancelled only before it starts.');
    }
    await tx.appointment.update({
      where: { id: appointmentId },
      data: { status: AppointmentStatus.CANCELLED, cancelledAt: locked.now },
    });
    return locked.now;
  }, TX_OPTIONS);

  const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appointmentId }, include: APPOINTMENT_INCLUDE });
  return serializeAppointment(row, now);
}

/**
 * AC-69, AC-71. Locks User -> ServiceQueue -> Appointment, then applies the join rules through the
 * same code path as joinQueue (feature SDS D-4) and creates a WAITING entry with system-set
 * PRIORITY (BR-21 rev. 6.0 note). A CLOSED slot does not prevent check-in (BR-27).
 */
export async function checkInAppointment(
  customerId: string,
  appointmentId: string
): Promise<{ appointment: SerializedAppointment; entry: SerializedQueueEntry }> {
  try {
    const { entry, now } = await prisma.$transaction(async (tx) => {
      const { slotQueueId } = await findOwnAppointment(tx, customerId, appointmentId);

      await lockCustomerRow(tx, customerId);
      const queue = await lockQueueRow(tx, slotQueueId);
      if (!queue) {
        throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Service queue not found.');
      }
      const locked = await lockAppointment(tx, appointmentId);

      if (locked.status !== AppointmentStatus.BOOKED) {
        throw new AppError(409, 'INVALID_STATE_TRANSITION', 'Only a BOOKED appointment can be checked in.');
      }
      if (!isCheckInWindowOpen(locked.startsAt, queue.now)) {
        throw new AppError(409, 'CHECK_IN_WINDOW_CLOSED', 'Check-in is open from 15 minutes before to 15 minutes after the start.');
      }

      const created = await createEntryUnderLocks(tx, customerId, queue, QueuePriority.PRIORITY);
      await tx.appointment.update({
        where: { id: appointmentId },
        data: { status: AppointmentStatus.CHECKED_IN, checkedInAt: queue.now, queueEntryId: created.id },
      });
      return { entry: created, now: queue.now };
    }, TX_OPTIONS);

    const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appointmentId }, include: APPOINTMENT_INCLUDE });
    return { appointment: serializeAppointment(row, now), entry: formatQueueEntry(entry) };
  } catch (error) {
    throw mapEntryUniqueViolation(error);
  }
}
