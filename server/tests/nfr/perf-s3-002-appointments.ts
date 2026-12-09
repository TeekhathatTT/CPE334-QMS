/**
 * PERF-S3-002 / NFR-04 — F-12 appointment booking on a seeded 1,000-appointment dataset.
 * Same method as PERF-001 / PERF-S2-00x / PERF-S3-001 (sequential client-side wall time over TCP).
 *
 * Dataset (docs/sprints/sprint-3/tests.md §3, PERF-S3-002), all in the OPEN queue, 1,000 appointments:
 *   - 50 slots tomorrow (Asia/Bangkok) 08:00-16:10, capacity 20:
 *       800 BOOKED by 800 different customers (16 per slot)
 *       100 CANCELLED by customer1 (2 per slot), so customer1's list has 100 rows
 *   - 10 slots starting 5-14 minutes from now, capacity 10:
 *       100 BOOKED by 100 different customers who can sign in, used for the check-in runs
 * Operations, 5 untimed warm-ups (reads only) then 100 timed requests each:
 *   read      GET  /api/me/appointments                          (customer1, 100 rows)
 *   read      GET  /api/queues/:id/slots?date=<tomorrow>          (customer1, 50 slots)
 *   read      GET  /api/operator/queues/:id/appointments?date=<tomorrow> (operator1, 900+ rows)
 *   mutation  POST /api/slots/:slotId/appointments                (customer2, book; one of the 50 slots)
 *   mutation  POST /api/me/appointments/:id/cancel                (customer2 cancels what it just booked)
 *   mutation  POST /api/me/appointments/:id/check-in              (100 different customers, each once)
 * Every response is checked (status and, for reads, the expected row count).
 * Targets (NFR-04): read p95 <= 500 ms, mutation p95 <= 1,000 ms.
 *
 * Run: npm run test:perf:f12 --workspace=server
 * Writes docs/sprints/sprint-3/evidence/perf-s3-002.txt
 */
import fs from 'fs';
import path from 'path';
import type { AddressInfo } from 'net';
import { performance } from 'perf_hooks';
import { HttpUser, SERVER_DIR, hostInfo, setupTestEnv } from './common';

const env = setupTestEnv();
const WARMUP = 5;
const RUNS = 100;
const READ_P95_MS = 500;
const MUTATION_P95_MS = 1000;
const PASSWORD = 'Password123!';
const OPEN_QUEUE_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const OPERATOR1_ID = '33333333-3333-4333-8333-333333333333';
const CUSTOMER1_ID = '11111111-1111-4111-8111-111111111111';
const DAY_SLOTS = 50;
const BOOKED_PER_SLOT = 16;
const C1_CANCELLED_PER_SLOT = 2;
const CHECKIN_SLOTS = 10;
const CHECKIN_PER_SLOT = 10;
const EVIDENCE_DIR = path.resolve(SERVER_DIR, '..', 'docs', 'sprints', 'sprint-3', 'evidence');

function pct(sorted: number[], p: number): number {
  return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];
}

/** YYYY-MM-DD of tomorrow in Asia/Bangkok (UTC+7, no DST). */
function tomorrowBangkok(nowMs: number): string {
  return new Date(nowMs + 7 * 3600e3 + 24 * 3600e3).toISOString().slice(0, 10);
}

interface Row { name: string; kind: 'read' | 'mutation'; times: number[] }

async function main(): Promise<void> {
  const { app } = await import('../../src/app');
  const { prisma } = await import('../../src/db');
  const { resetAndSeed } = await import('../helpers/auth');
  const { hashPassword } = await import('../../src/auth/password');

  await resetAndSeed();
  const nowMs = Date.now();
  const day = tomorrowBangkok(nowMs);

  // Customers: 800 for background bookings (no login), 100 for check-in (can log in).
  const loginHash = await hashPassword(PASSWORD);
  await prisma.user.createMany({
    data: [
      ...Array.from({ length: DAY_SLOTS * BOOKED_PER_SLOT }, (_, i) => ({
        email: `perf-f12-b-${i}@example.com`, passwordHash: 'not-a-login-account', role: 'CUSTOMER' as const, accountStatus: 'ACTIVE' as const,
      })),
      ...Array.from({ length: CHECKIN_SLOTS * CHECKIN_PER_SLOT }, (_, i) => ({
        email: `perf-f12-k-${i}@example.com`, passwordHash: loginHash, role: 'CUSTOMER' as const, accountStatus: 'ACTIVE' as const,
      })),
    ],
  });
  const users = await prisma.user.findMany({ where: { email: { startsWith: 'perf-f12-' } }, select: { id: true, email: true } });
  const idOf = new Map(users.map((u) => [u.email, u.id]));

  // Slots: 50 tomorrow (bookable) + 10 starting in 5..14 minutes (check-in window open now).
  const daySlots = Array.from({ length: DAY_SLOTS }, (_, k) => {
    const startsAt = new Date(Date.parse(`${day}T08:00:00+07:00`) + k * 10 * 60e3);
    return { serviceQueueId: OPEN_QUEUE_ID, startsAt, endsAt: new Date(startsAt.getTime() + 10 * 60e3), capacity: 20, createdById: OPERATOR1_ID };
  });
  const soonBase = Math.ceil((nowMs + 5 * 60e3) / 60e3) * 60e3;
  const soonSlots = Array.from({ length: CHECKIN_SLOTS }, (_, k) => {
    const startsAt = new Date(soonBase + k * 60e3);
    return { serviceQueueId: OPEN_QUEUE_ID, startsAt, endsAt: new Date(startsAt.getTime() + 30 * 60e3), capacity: CHECKIN_PER_SLOT, createdById: OPERATOR1_ID };
  });
  await prisma.appointmentSlot.createMany({ data: [...daySlots, ...soonSlots] });
  const slots = await prisma.appointmentSlot.findMany({ where: { serviceQueueId: OPEN_QUEUE_ID }, orderBy: { startsAt: 'asc' }, select: { id: true, startsAt: true } });
  const soonIds = slots.filter((s) => s.startsAt.getTime() < Date.parse(`${day}T00:00:00+07:00`)).map((s) => s.id);
  const dayIds = slots.filter((s) => s.startsAt.getTime() >= Date.parse(`${day}T00:00:00+07:00`)).map((s) => s.id);
  if (dayIds.length !== DAY_SLOTS || soonIds.length !== CHECKIN_SLOTS) throw new Error(`slot split ${dayIds.length}/${soonIds.length}`);

  const bookedAt = new Date(nowMs - 3600e3);
  await prisma.appointment.createMany({
    data: [
      ...dayIds.flatMap((slotId, k) => Array.from({ length: BOOKED_PER_SLOT }, (_, j) => ({
        slotId, customerId: idOf.get(`perf-f12-b-${k * BOOKED_PER_SLOT + j}@example.com`)!, status: 'BOOKED' as const, bookedAt,
      }))),
      ...dayIds.flatMap((slotId) => Array.from({ length: C1_CANCELLED_PER_SLOT }, () => ({
        slotId, customerId: CUSTOMER1_ID, status: 'CANCELLED' as const, bookedAt, cancelledAt: new Date(nowMs - 1800e3),
      }))),
      ...soonIds.flatMap((slotId, k) => Array.from({ length: CHECKIN_PER_SLOT }, (_, j) => ({
        slotId, customerId: idOf.get(`perf-f12-k-${k * CHECKIN_PER_SLOT + j}@example.com`)!, status: 'BOOKED' as const, bookedAt,
      }))),
    ],
  });
  const datasetCount = await prisma.appointment.count();
  if (datasetCount !== 1000) throw new Error(`dataset has ${datasetCount} appointments, expected 1000`);
  const checkIns = await prisma.appointment.findMany({
    where: { slotId: { in: soonIds } }, select: { id: true, customer: { select: { email: true } } }, orderBy: { id: 'asc' },
  });

  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const rows: Row[] = [];
  const timed = async (row: Row, i: number, fn: () => Promise<void>) => {
    const t0 = performance.now();
    await fn();
    const dt = performance.now() - t0;
    if (i >= 0) row.times.push(dt);
  };
  const expect = (cond: boolean, msg: string) => { if (!cond) throw new Error(msg); };

  try {
    const c1 = await HttpUser.login(url, 'customer1@example.com', PASSWORD);
    const c2 = await HttpUser.login(url, 'customer2@example.com', PASSWORD);
    const op = await HttpUser.login(url, 'operator1@example.com', PASSWORD);

    const reads: Array<[string, HttpUser, string, (b: any) => boolean]> = [
      ['GET /api/me/appointments (100 rows)', c1, '/api/me/appointments', (b) => b.data.appointments.length === DAY_SLOTS * C1_CANCELLED_PER_SLOT],
      ['GET /api/queues/:id/slots?date (50 slots)', c1, `/api/queues/${OPEN_QUEUE_ID}/slots?date=${day}`, (b) => b.data.slots.length === DAY_SLOTS],
      ['GET /api/operator/queues/:id/appointments?date', op, `/api/operator/queues/${OPEN_QUEUE_ID}/appointments?date=${day}`,
        (b) => (b.data.appointments ?? b.data).length >= DAY_SLOTS * (BOOKED_PER_SLOT + C1_CANCELLED_PER_SLOT)],
    ];
    for (const [name, user, p, check] of reads) {
      const row: Row = { name, kind: 'read', times: [] };
      for (let i = 0; i < WARMUP + RUNS; i++) {
        await timed(row, i - WARMUP, async () => {
          const r = await user.get(p);
          expect(r.status === 200 && check(r.body), `${name} request ${i}: ${r.status} ${JSON.stringify(r.body).slice(0, 200)}`);
        });
      }
      rows.push(row);
    }

    const book: Row = { name: 'POST /api/slots/:slotId/appointments (book)', kind: 'mutation', times: [] };
    const cancel: Row = { name: 'POST /api/me/appointments/:id/cancel', kind: 'mutation', times: [] };
    for (let i = 0; i < RUNS; i++) {
      let apptId = '';
      await timed(book, i, async () => {
        const r = await c2.post(`/api/slots/${dayIds[i % DAY_SLOTS]}/appointments`);
        expect(r.status === 201 && r.body.data.appointment.status === 'BOOKED', `book ${i}: ${r.status} ${JSON.stringify(r.body)}`);
        apptId = r.body.data.appointment.id;
      });
      await timed(cancel, i, async () => {
        const r = await c2.post(`/api/me/appointments/${apptId}/cancel`);
        expect(r.status === 200 && r.body.data.appointment.status === 'CANCELLED', `cancel ${i}: ${r.status} ${JSON.stringify(r.body)}`);
      });
    }
    rows.push(book, cancel);

    // Sign-ins happen before timing; each of the 100 customers checks in once.
    const checkInUsers: Array<[HttpUser, string]> = [];
    for (const a of checkIns) checkInUsers.push([await HttpUser.login(url, a.customer.email, PASSWORD), a.id]);
    const checkIn: Row = { name: 'POST /api/me/appointments/:id/check-in', kind: 'mutation', times: [] };
    for (let i = 0; i < checkInUsers.length; i++) {
      const [u, id] = checkInUsers[i];
      await timed(checkIn, i, async () => {
        const r = await u.post(`/api/me/appointments/${id}/check-in`);
        expect(r.status === 201, `check-in ${i}: ${r.status} ${JSON.stringify(r.body)}`);
      });
    }
    rows.push(checkIn);
  } finally {
    await new Promise((r) => server.close(r));
  }

  const after = await prisma.appointment.groupBy({ by: ['status'], _count: true });
  const entries = await prisma.queueEntry.count({ where: { serviceQueueId: OPEN_QUEUE_ID, priority: 'PRIORITY' } });
  const pg = await prisma.$queryRaw<Array<{ version: string }>>`SELECT version() AS version`;
  await prisma.$disconnect();

  const fmt = (n: number) => n.toFixed(1).padStart(8);
  let allPass = true;
  const table = rows.map((r) => {
    const t = [...r.times].sort((a, b) => a - b);
    const target = r.kind === 'read' ? READ_P95_MS : MUTATION_P95_MS;
    const p95 = pct(t, 0.95);
    const pass = t.length === RUNS && p95 <= target;
    allPass &&= pass;
    return `${r.name.padEnd(52)} ${r.kind.padEnd(8)} ${String(t.length).padStart(4)} ${fmt(pct(t, 0.5))} ${fmt(p95)} ${fmt(t[t.length - 1])} ${String(target).padStart(6)}  ${pass ? 'PASS' : 'FAIL'}`;
  });
  const lines = [
    `PERF-S3-002 / NFR-04 run (F-12): ${new Date().toISOString()}`,
    `Command: npm run test:perf:f12 --workspace=server   (tsx tests/nfr/perf-s3-002-appointments.ts)`,
    `Host: ${hostInfo()}`,
    `Database: ${pg[0].version.split(',')[0]}, test database "${env.testDbName}" on ${env.testDbHost}:${env.testDbPort}`,
    `Method: same as PERF-001. Real Express app on a local ephemeral port, sequential HTTP requests (Node fetch,`,
    `        real cookies and CSRF), ${WARMUP} untimed warm-ups per read, then ${RUNS} timed requests per operation.`,
    `Dataset: ${datasetCount} appointments in the OPEN queue: ${DAY_SLOTS} slots on ${day} (Asia/Bangkok) with ${DAY_SLOTS * BOOKED_PER_SLOT} BOOKED`,
    `         (800 customers) and ${DAY_SLOTS * C1_CANCELLED_PER_SLOT} CANCELLED (customer1); ${CHECKIN_SLOTS} slots starting 5-14 minutes after setup with`,
    `         ${CHECKIN_SLOTS * CHECKIN_PER_SLOT} BOOKED (100 customers, one check-in each). Book/cancel: customer2 books one of the 50 slots, then cancels it.`,
    `Every response checked (status; row counts for reads). After the run: ${after.map((a) => `${a.status}=${a._count}`).join(', ')}; PRIORITY entries created by check-in: ${entries}.`,
    `Targets: read p95 <= ${READ_P95_MS} ms, mutation p95 <= ${MUTATION_P95_MS} ms.`,
    '',
    `${'Operation'.padEnd(52)} ${'kind'.padEnd(8)} ${'n'.padStart(4)} ${'p50 ms'.padStart(8)} ${'p95 ms'.padStart(8)} ${'max ms'.padStart(8)} target  result`,
    ...table,
    '',
    `Overall: ${allPass ? 'PASSED' : 'FAILED'}`,
  ];
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  const file = path.join(EVIDENCE_DIR, 'perf-s3-002.txt');
  fs.writeFileSync(file, lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  console.log(`\nWritten: ${file}`);
  if (!allPass) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
