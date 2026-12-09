/**
 * F-12 Advance appointment booking: API + real PostgreSQL integration, concurrency,
 * cross-feature (F-07, F-10, F-11) and database-integrity tests.
 * Canonical STS: APPT-002 – APPT-017 and APPT-020 in docs/sprints/sprint-3/tests.md §3.
 * Contract: docs/sprints/sprint-3/api-spec.md §3, docs/features/sprint-3-f12-appointment-booking.md v1.0,
 * SRS v6.0 FR-25 – FR-30, BR-27 – BR-32, AC-63 – AC-71.
 *
 * Time control (feature SDS D-2): there is no fake clock. Slots are created relative to the real
 * clock. Slots that the API would refuse to create (start in less than 60 minutes, or already
 * started) are inserted directly, as are appointments that must already exist inside the
 * check-in window.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { AccountStatus, AppointmentStatus, QueueAvailability, Role, SlotStatus } from '@prisma/client';
import { app } from '../src/app';
import { prisma } from '../src/db';
import { hashPassword } from '../src/auth/password';
import {
  resetAndSeed,
  login,
  SEED_PASSWORD,
  CUSTOMER1,
  CUSTOMER2,
  OPERATOR1,
  OPEN_QUEUE_ID as Q,
  CLOSED_QUEUE_ID as R,
  type LoggedIn,
} from './helpers/auth';

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const BKK_OFFSET = 7 * HOUR;
const UNKNOWN_V4 = '9f1c2d3e-4b5a-4c6d-8e7f-0a1b2c3d4e5f';
const EXTRA_QUEUE_1 = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1';
const EXTRA_QUEUE_2 = 'dddddddd-dddd-4ddd-8ddd-ddddddddddd2';

/** Calendar date in Asia/Bangkok (api-spec §1). */
const bkkDate = (d: Date) => new Date(d.getTime() + BKK_OFFSET).toISOString().slice(0, 10);

/** 10:00 Asia/Bangkok two days from now: always inside the booking window, all on one date. */
function dayTwoBase(): Date {
  const todayBkk = bkkDate(new Date());
  const midnightUtc = Date.parse(`${todayBkk}T00:00:00.000Z`) - BKK_OFFSET;
  return new Date(midnightUtc + 2 * DAY + 10 * HOUR);
}

let customer1: LoggedIn;
let customer2: LoggedIn;
let operator1: LoggedIn;
let operator2: LoggedIn;

beforeEach(async () => {
  await resetAndSeed();
  customer1 = await login(app, CUSTOMER1.email);
  customer2 = await login(app, CUSTOMER2.email);
  operator1 = await login(app, 'operator1@example.com');
  operator2 = await login(app, 'operator2@example.com');
});

const post = (auth: LoggedIn | null, path: string, body: unknown = {}) => {
  const r = request(app).post(path);
  if (auth) r.set('Cookie', auth.cookieHeader).set('X-CSRF-Token', auth.csrfToken);
  return r.send(body as object);
};
const patch = (auth: LoggedIn | null, path: string, body: unknown) => {
  const r = request(app).patch(path);
  if (auth) r.set('Cookie', auth.cookieHeader).set('X-CSRF-Token', auth.csrfToken);
  return r.send(body as object);
};
const get = (auth: LoggedIn | null, path: string) => {
  const r = request(app).get(path);
  if (auth) r.set('Cookie', auth.cookieHeader);
  return r;
};

async function makeSlot(opts: {
  startsAt: Date;
  queueId?: string;
  capacity?: number;
  status?: SlotStatus;
  durationMin?: number;
}) {
  return prisma.appointmentSlot.create({
    data: {
      serviceQueueId: opts.queueId ?? Q,
      startsAt: opts.startsAt,
      endsAt: new Date(opts.startsAt.getTime() + (opts.durationMin ?? 30) * MIN),
      capacity: opts.capacity ?? 4,
      status: opts.status ?? SlotStatus.OPEN,
      createdById: OPERATOR1.id,
    },
  });
}

async function makeAppointment(slotId: string, customerId: string) {
  return prisma.appointment.create({ data: { slotId, customerId, status: AppointmentStatus.BOOKED } });
}

async function makeOpenQueue(id: string, name: string) {
  return prisma.serviceQueue.create({ data: { id, name, availability: QueueAvailability.OPEN } });
}

async function makeCustomers(n: number): Promise<LoggedIn[]> {
  const passwordHash = await hashPassword(SEED_PASSWORD);
  const sessions: LoggedIn[] = [];
  for (let i = 0; i < n; i++) {
    const email = `f12-customer-${i}@example.com`;
    await prisma.user.create({
      data: { email, passwordHash, role: Role.CUSTOMER, accountStatus: AccountStatus.ACTIVE },
    });
    sessions.push(await login(app, email));
  }
  return sessions;
}

const counts = async () => ({
  appointments: await prisma.appointment.count(),
  entries: await prisma.queueEntry.count(),
  slots: await prisma.appointmentSlot.count(),
});

// ------------------------------------------------------------------------------------------------
describe('APPT-002 operator creates a slot (AC-63)', () => {
  it('returns 201 with the slot and persists it as OPEN', async () => {
    const startsAt = new Date(Date.now() + 2 * HOUR);
    startsAt.setUTCSeconds(0, 0);
    const res = await post(operator1, `/api/operator/queues/${Q}/slots`, {
      startsAt: startsAt.toISOString(),
      durationMinutes: 30,
      capacity: 4,
    });
    expect(res.status).toBe(201);
    const slot = res.body.data.slot;
    expect(slot).toMatchObject({
      serviceQueueId: Q,
      startsAt: startsAt.toISOString(),
      endsAt: new Date(startsAt.getTime() + 30 * MIN).toISOString(),
      capacity: 4,
      status: 'OPEN',
      bookedCount: 0,
      remainingCapacity: 4,
    });
    const row = await prisma.appointmentSlot.findUniqueOrThrow({ where: { id: slot.id } });
    expect(row.status).toBe(SlotStatus.OPEN);
    expect(row.createdById).toBe(OPERATOR1.id);
  });
});

describe('APPT-003 slot validation (AC-63, BR-27)', () => {
  const at2h = () => new Date(Date.now() + 2 * HOUR).toISOString();

  it.each([
    ['duration 14', () => ({ startsAt: at2h(), durationMinutes: 14, capacity: 4 })],
    ['duration 121', () => ({ startsAt: at2h(), durationMinutes: 121, capacity: 4 })],
    ['capacity 0', () => ({ startsAt: at2h(), durationMinutes: 30, capacity: 0 })],
    ['capacity 21', () => ({ startsAt: at2h(), durationMinutes: 30, capacity: 21 })],
    ['non-integer capacity', () => ({ startsAt: at2h(), durationMinutes: 30, capacity: 2.5 })],
    ['startsAt in 59 minutes', () => ({ startsAt: new Date(Date.now() + 59 * MIN).toISOString(), durationMinutes: 30, capacity: 4 })],
    ['startsAt not ISO 8601', () => ({ startsAt: 'tomorrow 10am', durationMinutes: 30, capacity: 4 })],
    ['missing capacity', () => ({ startsAt: at2h(), durationMinutes: 30 })],
    ['extra field', () => ({ startsAt: at2h(), durationMinutes: 30, capacity: 4, status: 'OPEN' })],
  ])('%s -> 400 INVALID_ARGUMENT and no row', async (_label, body) => {
    const res = await post(operator1, `/api/operator/queues/${Q}/slots`, body());
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_ARGUMENT');
    expect(await prisma.appointmentSlot.count()).toBe(0);
  });

  it('the same startsAt in the same queue -> 409 DUPLICATE_SLOT', async () => {
    const body = { startsAt: at2h(), durationMinutes: 30, capacity: 4 };
    expect((await post(operator1, `/api/operator/queues/${Q}/slots`, body)).status).toBe(201);
    const res = await post(operator1, `/api/operator/queues/${Q}/slots`, { ...body, capacity: 2 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_SLOT');
    expect(await prisma.appointmentSlot.count()).toBe(1);
  });
});

describe('APPT-004 slot access (AC-63)', () => {
  const body = () => ({ startsAt: new Date(Date.now() + 2 * HOUR).toISOString(), durationMinutes: 30, capacity: 4 });

  it('no session -> 401', async () => {
    const res = await post(null, `/api/operator/queues/${Q}/slots`, body());
    expect(res.status).toBe(401);
  });
  it('customer -> 403', async () => {
    const res = await post(customer1, `/api/operator/queues/${Q}/slots`, body());
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
  it('unassigned operator -> 403', async () => {
    const res = await post(operator2, `/api/operator/queues/${Q}/slots`, body());
    expect(res.status).toBe(403);
  });
  it('unknown queue -> 404; malformed queueId -> 400', async () => {
    expect((await post(operator1, `/api/operator/queues/${UNKNOWN_V4}/slots`, body())).status).toBe(404);
    expect((await post(operator1, `/api/operator/queues/not-a-uuid/slots`, body())).status).toBe(400);
  });
  it('missing CSRF token -> 403 and no row', async () => {
    const res = await request(app)
      .post(`/api/operator/queues/${Q}/slots`)
      .set('Cookie', operator1.cookieHeader)
      .send(body());
    expect(res.status).toBe(403);
    expect(await prisma.appointmentSlot.count()).toBe(0);
  });
  it('operator reads: customer 403, unassigned operator 403, anonymous 401', async () => {
    const date = bkkDate(dayTwoBase());
    for (const path of [`/api/operator/queues/${Q}/slots?date=${date}`, `/api/operator/queues/${Q}/appointments?date=${date}`]) {
      expect((await get(customer1, path)).status).toBe(403);
      expect((await get(operator2, path)).status).toBe(403);
      expect((await get(null, path)).status).toBe(401);
    }
  });
  it('no rows were written by rejected requests', async () => {
    await post(customer1, `/api/operator/queues/${Q}/slots`, body());
    await post(operator2, `/api/operator/queues/${Q}/slots`, body());
    expect(await prisma.appointmentSlot.count()).toBe(0);
  });
});

describe('APPT-005 close a slot (AC-64)', () => {
  it('closes with 200, is idempotent, and refuses a reopen', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    const first = await patch(operator1, `/api/operator/slots/${slot.id}`, { status: 'CLOSED' });
    expect(first.status).toBe(200);
    expect(first.body.data.slot.status).toBe('CLOSED');
    const again = await patch(operator1, `/api/operator/slots/${slot.id}`, { status: 'CLOSED' });
    expect(again.status).toBe(200);
    expect(again.body.data.slot.status).toBe('CLOSED');
    const reopen = await patch(operator1, `/api/operator/slots/${slot.id}`, { status: 'OPEN' });
    expect(reopen.status).toBe(409);
    expect(reopen.body.error.code).toBe('INVALID_STATE_TRANSITION');
    expect((await prisma.appointmentSlot.findUniqueOrThrow({ where: { id: slot.id } })).status).toBe(SlotStatus.CLOSED);
  });

  it('access: unassigned operator 403, customer 403, unknown slot 404, bad body 400, malformed id 400', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    expect((await patch(operator2, `/api/operator/slots/${slot.id}`, { status: 'CLOSED' })).status).toBe(403);
    expect((await patch(customer1, `/api/operator/slots/${slot.id}`, { status: 'CLOSED' })).status).toBe(403);
    expect((await patch(operator1, `/api/operator/slots/${UNKNOWN_V4}`, { status: 'CLOSED' })).status).toBe(404);
    expect((await patch(operator1, `/api/operator/slots/${slot.id}`, { status: 'GONE' })).status).toBe(400);
    expect((await patch(operator1, `/api/operator/slots/${slot.id}`, { status: 'CLOSED', capacity: 9 })).status).toBe(400);
    expect((await patch(operator1, `/api/operator/slots/bad-id`, { status: 'CLOSED' })).status).toBe(400);
    expect((await prisma.appointmentSlot.findUniqueOrThrow({ where: { id: slot.id } })).status).toBe(SlotStatus.OPEN);
  });

  it('a closed slot takes no new booking (409 SLOT_CLOSED) but existing bookings can still cancel', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    const booked = await post(customer2, `/api/slots/${slot.id}/appointments`);
    expect(booked.status).toBe(201);
    await patch(operator1, `/api/operator/slots/${slot.id}`, { status: 'CLOSED' });

    const res = await post(customer1, `/api/slots/${slot.id}/appointments`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SLOT_CLOSED');

    const cancel = await post(customer2, `/api/me/appointments/${booked.body.data.appointment.id}/cancel`);
    expect(cancel.status).toBe(200);
    expect(cancel.body.data.appointment.status).toBe('CANCELLED');
  });

  it('an existing booking on a closed slot can still check in', async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN), status: SlotStatus.CLOSED });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    const res = await post(customer1, `/api/me/appointments/${appt.id}/check-in`);
    expect(res.status).toBe(201);
    expect(res.body.data.appointment.status).toBe('CHECKED_IN');
  });

  it('operator lists all slots of the date with bookedCount, and the appointments with customerId', async () => {
    const base = dayTwoBase();
    const open = await makeSlot({ startsAt: base, capacity: 3 });
    const closed = await makeSlot({ startsAt: new Date(base.getTime() + HOUR), status: SlotStatus.CLOSED });
    await makeAppointment(open.id, CUSTOMER2.id);

    const slots = await get(operator1, `/api/operator/queues/${Q}/slots?date=${bkkDate(base)}`);
    expect(slots.status).toBe(200);
    expect(slots.body.data.slots.map((s: { id: string }) => s.id)).toEqual([open.id, closed.id]);
    expect(slots.body.data.slots[0]).toMatchObject({ bookedCount: 1, remainingCapacity: 2, status: 'OPEN' });
    expect(slots.body.data.slots[1]).toMatchObject({ status: 'CLOSED' });

    const appts = await get(operator1, `/api/operator/queues/${Q}/appointments?date=${bkkDate(base)}`);
    expect(appts.status).toBe(200);
    expect(appts.body.data.appointments).toHaveLength(1);
    expect(appts.body.data.appointments[0]).toMatchObject({ slotId: open.id, customerId: CUSTOMER2.id, status: 'BOOKED' });
  });
});

describe('APPT-006 customer slot list (AC-65)', () => {
  it('lists only OPEN, in-window, not-full slots ordered by startsAt, with remainingCapacity only', async () => {
    const base = dayTwoBase();
    const later = await makeSlot({ startsAt: new Date(base.getTime() + 2 * HOUR), capacity: 2 });
    const earlier = await makeSlot({ startsAt: base, capacity: 3 });
    const full = await makeSlot({ startsAt: new Date(base.getTime() + 3 * HOUR), capacity: 1 });
    await makeAppointment(full.id, CUSTOMER2.id);
    const closed = await makeSlot({ startsAt: new Date(base.getTime() + 4 * HOUR), status: SlotStatus.CLOSED });

    const res = await get(customer1, `/api/queues/${Q}/slots?date=${bkkDate(base)}`);
    expect(res.status).toBe(200);
    const list = res.body.data.slots;
    expect(list.map((s: { id: string }) => s.id)).toEqual([earlier.id, later.id]);
    expect(list[0].remainingCapacity).toBe(3);
    expect(list[0]).not.toHaveProperty('bookedCount');
    expect(list.map((s: { id: string }) => s.id)).not.toContain(full.id);
    expect(list.map((s: { id: string }) => s.id)).not.toContain(closed.id);
  });

  it('omits slots outside the booking window (in 30 minutes, in 15 days)', async () => {
    const soon = await makeSlot({ startsAt: new Date(Date.now() + 30 * MIN) });
    const far = await makeSlot({ startsAt: new Date(Date.now() + 15 * DAY) });
    for (const s of [soon, far]) {
      const res = await get(customer1, `/api/queues/${Q}/slots?date=${bkkDate(s.startsAt)}`);
      expect(res.status).toBe(200);
      expect(res.body.data.slots.map((x: { id: string }) => x.id)).not.toContain(s.id);
    }
  });

  it('errors: CLOSED queue 409, unknown queue 404, bad or missing date 400, operator 403, anonymous 401', async () => {
    const date = bkkDate(dayTwoBase());
    const closedQ = await get(customer1, `/api/queues/${R}/slots?date=${date}`);
    expect(closedQ.status).toBe(409);
    expect(closedQ.body.error.code).toBe('QUEUE_NOT_AVAILABLE');
    expect((await get(customer1, `/api/queues/${UNKNOWN_V4}/slots?date=${date}`)).status).toBe(404);
    expect((await get(customer1, `/api/queues/${Q}/slots`)).status).toBe(400);
    expect((await get(customer1, `/api/queues/${Q}/slots?date=2026-02-30`)).status).toBe(400);
    expect((await get(customer1, `/api/queues/${Q}/slots?date=${date}&x=1`)).status).toBe(400);
    expect((await get(operator1, `/api/queues/${Q}/slots?date=${date}`)).status).toBe(403);
    expect((await get(null, `/api/queues/${Q}/slots?date=${date}`)).status).toBe(401);
  });
});

describe('APPT-007 book a slot (AC-66)', () => {
  it('returns 201 BOOKED, persists the row and decrements remainingCapacity', async () => {
    const base = dayTwoBase();
    const slot = await makeSlot({ startsAt: base, capacity: 2 });
    const res = await post(customer1, `/api/slots/${slot.id}/appointments`);
    expect(res.status).toBe(201);
    const appt = res.body.data.appointment;
    expect(appt).toMatchObject({
      slotId: slot.id,
      serviceQueueId: Q,
      queueName: 'General Inquiry Desk',
      startsAt: base.toISOString(),
      status: 'BOOKED',
      effectiveStatus: 'BOOKED',
      cancelledAt: null,
      checkedInAt: null,
      queueEntryId: null,
      checkInOpensAt: new Date(base.getTime() - 15 * MIN).toISOString(),
      checkInClosesAt: new Date(base.getTime() + 15 * MIN).toISOString(),
    });
    const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } });
    expect(row).toMatchObject({ customerId: CUSTOMER1.id, status: AppointmentStatus.BOOKED });

    const list = await get(customer2, `/api/queues/${Q}/slots?date=${bkkDate(base)}`);
    expect(list.body.data.slots[0].remainingCapacity).toBe(1);
  });

  it('a customer may hold one active appointment in each of two different queues', async () => {
    await makeOpenQueue(EXTRA_QUEUE_1, 'Extra Desk 1');
    const base = dayTwoBase();
    const a = await makeSlot({ startsAt: base });
    const b = await makeSlot({ startsAt: base, queueId: EXTRA_QUEUE_1 });
    expect((await post(customer1, `/api/slots/${a.id}/appointments`)).status).toBe(201);
    expect((await post(customer1, `/api/slots/${b.id}/appointments`)).status).toBe(201);
  });
});

describe('APPT-008 booking rejections leave the rows unchanged (AC-66)', () => {
  async function expectRejected(auth: LoggedIn, slotId: string, status: number, code: string) {
    const before = await counts();
    const res = await post(auth, `/api/slots/${slotId}/appointments`);
    expect(res.status).toBe(status);
    expect(res.body.error.code).toBe(code);
    expect(await counts()).toEqual(before);
  }

  it('full slot -> 409 SLOT_FULL', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase(), capacity: 1 });
    await makeAppointment(slot.id, CUSTOMER2.id);
    await expectRejected(customer1, slot.id, 409, 'SLOT_FULL');
  });
  it('closed slot -> 409 SLOT_CLOSED', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase(), status: SlotStatus.CLOSED });
    await expectRejected(customer1, slot.id, 409, 'SLOT_CLOSED');
  });
  it('slot starting in 59 minutes -> 409 BOOKING_WINDOW_CLOSED', async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 59 * MIN) });
    await expectRejected(customer1, slot.id, 409, 'BOOKING_WINDOW_CLOSED');
  });
  it('slot starting in 14 days + 1 minute -> 409 BOOKING_WINDOW_CLOSED', async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 14 * DAY + MIN) });
    await expectRejected(customer1, slot.id, 409, 'BOOKING_WINDOW_CLOSED');
  });
  it('second active appointment in the same queue -> 409 DUPLICATE_BOOKING', async () => {
    const base = dayTwoBase();
    const first = await makeSlot({ startsAt: base });
    const second = await makeSlot({ startsAt: new Date(base.getTime() + HOUR) });
    expect((await post(customer1, `/api/slots/${first.id}/appointments`)).status).toBe(201);
    await expectRejected(customer1, second.id, 409, 'DUPLICATE_BOOKING');
    await expectRejected(customer1, first.id, 409, 'DUPLICATE_BOOKING');
  });
  it('CLOSED queue -> 409 QUEUE_NOT_AVAILABLE', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase(), queueId: R });
    await expectRejected(customer1, slot.id, 409, 'QUEUE_NOT_AVAILABLE');
  });
  it('unknown slot 404, malformed id 400, operator 403, anonymous 401, non-empty body 400', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    await expectRejected(customer1, UNKNOWN_V4, 404, 'RESOURCE_NOT_FOUND');
    await expectRejected(customer1, 'nope', 400, 'INVALID_ARGUMENT');
    await expectRejected(operator1, slot.id, 403, 'FORBIDDEN');
    await expectRejected(null as unknown as LoggedIn, slot.id, 401, 'UNAUTHORIZED');
    const before = await counts();
    const res = await post(customer1, `/api/slots/${slot.id}/appointments`, { priority: 'PRIORITY' });
    expect(res.status).toBe(400);
    expect(await counts()).toEqual(before);
  });

  it('a JSON array body is not an empty body -> 400 on book, cancel and check-in, no row changed (PR #88 review)', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    const near = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN) });
    const appt = await makeAppointment(near.id, CUSTOMER1.id);
    const before = await counts();
    for (const path of [
      `/api/slots/${slot.id}/appointments`,
      `/api/me/appointments/${appt.id}/cancel`,
      `/api/me/appointments/${appt.id}/check-in`,
    ]) {
      const res = await post(customer1, path, []);
      expect(res.status, path).toBe(400);
      expect(res.body.error.code, path).toBe('INVALID_ARGUMENT');
    }
    expect(await counts()).toEqual(before);
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } })).status).toBe(AppointmentStatus.BOOKED);
  });
});

describe('APPT-009 / APPT-010 booking concurrency (AC-67, NFR-03)', () => {
  it('15 rounds: 6 customers in parallel on capacity 4 -> exactly 4 x 201 and 2 x SLOT_FULL', async () => {
    const customers = await makeCustomers(6);
    const base = dayTwoBase();
    for (let round = 0; round < 15; round++) {
      const slot = await makeSlot({ startsAt: new Date(base.getTime() + round * 10 * MIN), capacity: 4 });
      const results = await Promise.all(customers.map((c) => post(c, `/api/slots/${slot.id}/appointments`)));
      const statuses = results.map((r) => r.status).sort();
      expect(statuses, `round ${round}`).toEqual([201, 201, 201, 201, 409, 409]);
      expect(results.filter((r) => r.status === 409).every((r) => r.body.error.code === 'SLOT_FULL')).toBe(true);
      expect(await prisma.appointment.count({ where: { slotId: slot.id } })).toBe(4);
      // Free the customers for the next round (one active appointment per queue).
      await prisma.appointment.updateMany({
        where: { slotId: slot.id },
        data: { status: AppointmentStatus.CANCELLED, cancelledAt: new Date() },
      });
    }
  }, 120_000);

  it('15 rounds: one customer books two slots of one queue in parallel -> 1 x 201 and 1 x DUPLICATE_BOOKING', async () => {
    const base = dayTwoBase();
    for (let round = 0; round < 15; round++) {
      const a = await makeSlot({ startsAt: new Date(base.getTime() + round * 20 * MIN) });
      const b = await makeSlot({ startsAt: new Date(base.getTime() + round * 20 * MIN + 10 * MIN) });
      const results = await Promise.all([
        post(customer1, `/api/slots/${a.id}/appointments`),
        post(customer1, `/api/slots/${b.id}/appointments`),
      ]);
      expect(results.map((r) => r.status).sort(), `round ${round}`).toEqual([201, 409]);
      expect(results.find((r) => r.status === 409)!.body.error.code).toBe('DUPLICATE_BOOKING');
      expect(
        await prisma.appointment.count({ where: { customerId: CUSTOMER1.id, status: AppointmentStatus.BOOKED } })
      ).toBe(1);
      await prisma.appointment.updateMany({
        where: { customerId: CUSTOMER1.id },
        data: { status: AppointmentStatus.CANCELLED, cancelledAt: new Date() },
      });
    }
  }, 120_000);
});

describe('APPT-011 cancel (AC-68)', () => {
  it('cancels before the start, frees the place, and allows a new booking in the queue', async () => {
    const base = dayTwoBase();
    const slot = await makeSlot({ startsAt: base, capacity: 1 });
    const booked = await post(customer1, `/api/slots/${slot.id}/appointments`);
    const id = booked.body.data.appointment.id;

    const res = await post(customer1, `/api/me/appointments/${id}/cancel`);
    expect(res.status).toBe(200);
    expect(res.body.data.appointment.status).toBe('CANCELLED');
    expect(res.body.data.appointment.effectiveStatus).toBe('CANCELLED');
    expect(res.body.data.appointment.cancelledAt).not.toBeNull();
    const row = await prisma.appointment.findUniqueOrThrow({ where: { id } });
    expect(row.status).toBe(AppointmentStatus.CANCELLED);
    expect(row.cancelledAt).not.toBeNull();

    // The place is bookable again, by another customer and by the same one.
    expect((await post(customer2, `/api/slots/${slot.id}/appointments`)).status).toBe(201);
    const other = await makeSlot({ startsAt: new Date(base.getTime() + HOUR) });
    expect((await post(customer1, `/api/slots/${other.id}/appointments`)).status).toBe(201);
  });

  it('cancel twice -> 409 INVALID_STATE_TRANSITION', async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    const id = (await post(customer1, `/api/slots/${slot.id}/appointments`)).body.data.appointment.id;
    expect((await post(customer1, `/api/me/appointments/${id}/cancel`)).status).toBe(200);
    const res = await post(customer1, `/api/me/appointments/${id}/cancel`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_STATE_TRANSITION');
  });

  it('at or after the start -> 409 BOOKING_WINDOW_CLOSED and the row is unchanged', async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() - 1000) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    const res = await post(customer1, `/api/me/appointments/${appt.id}/cancel`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('BOOKING_WINDOW_CLOSED');
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } })).status).toBe(AppointmentStatus.BOOKED);
  });

  it("another customer's appointment -> 404; unknown 404; malformed 400; operator 403", async () => {
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    const res = await post(customer2, `/api/me/appointments/${appt.id}/cancel`);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('RESOURCE_NOT_FOUND');
    expect((await post(customer1, `/api/me/appointments/${UNKNOWN_V4}/cancel`)).status).toBe(404);
    expect((await post(customer1, `/api/me/appointments/bad/cancel`)).status).toBe(400);
    expect((await post(operator1, `/api/me/appointments/${appt.id}/cancel`)).status).toBe(403);
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } })).status).toBe(AppointmentStatus.BOOKED);
  });

  it('customers list only their own appointments, newest startsAt first', async () => {
    const base = dayTwoBase();
    const s1 = await makeSlot({ startsAt: base });
    const s2 = await makeSlot({ startsAt: new Date(base.getTime() + DAY), queueId: (await makeOpenQueue(EXTRA_QUEUE_1, 'Extra Desk 1')).id });
    await makeAppointment(s1.id, CUSTOMER1.id);
    await makeAppointment(s2.id, CUSTOMER1.id);
    await makeAppointment(s1.id, CUSTOMER2.id);
    const res = await get(customer1, '/api/me/appointments');
    expect(res.status).toBe(200);
    expect(res.body.data.appointments.map((a: { slotId: string }) => a.slotId)).toEqual([s2.id, s1.id]);
    expect((await get(operator1, '/api/me/appointments')).status).toBe(403);
    expect((await get(null, '/api/me/appointments')).status).toBe(401);
  });
});

describe('APPT-012 / APPT-013 check-in (AC-69)', () => {
  it('inside the window: 201, WAITING PRIORITY entry with the next number, appointment CHECKED_IN and linked', async () => {
    // A walk-in joins first so the check-in must take the next number, not number 1.
    expect((await post(customer2, `/api/queues/${Q}/entries`)).status).toBe(201);
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);

    const res = await post(customer1, `/api/me/appointments/${appt.id}/check-in`);
    expect(res.status).toBe(201);
    const { appointment, entry } = res.body.data;
    expect(entry).toMatchObject({ serviceQueueId: Q, customerId: CUSTOMER1.id, status: 'WAITING', priority: 'PRIORITY', queueNumber: 2 });
    expect(appointment).toMatchObject({ id: appt.id, status: 'CHECKED_IN', effectiveStatus: 'CHECKED_IN', queueEntryId: entry.id });
    expect(appointment.checkedInAt).not.toBeNull();

    const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } });
    expect(row.status).toBe(AppointmentStatus.CHECKED_IN);
    expect(row.queueEntryId).toBe(entry.id);
    const queue = await prisma.serviceQueue.findUniqueOrThrow({ where: { id: Q } });
    expect(Number(queue.lastQueueNumber)).toBe(2);
  });

  it.each([
    ['16 minutes before the start', 16 * MIN],
    ['16 minutes after the start', -16 * MIN],
  ])('%s -> 409 CHECK_IN_WINDOW_CLOSED, no entry', async (_label, startsInMs) => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + (startsInMs as number)) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    const res = await post(customer1, `/api/me/appointments/${appt.id}/check-in`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CHECK_IN_WINDOW_CLOSED');
    expect(await prisma.queueEntry.count()).toBe(0);
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } })).status).toBe(AppointmentStatus.BOOKED);
  });

  it('a second check-in -> 409 INVALID_STATE_TRANSITION and still one entry', async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    expect((await post(customer1, `/api/me/appointments/${appt.id}/check-in`)).status).toBe(201);
    const res = await post(customer1, `/api/me/appointments/${appt.id}/check-in`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_STATE_TRANSITION');
    expect(await prisma.queueEntry.count()).toBe(1);
  });

  it("another customer's appointment -> 404 and nothing changes; operator 403", async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    expect((await post(customer2, `/api/me/appointments/${appt.id}/check-in`)).status).toBe(404);
    expect((await post(operator1, `/api/me/appointments/${appt.id}/check-in`)).status).toBe(403);
    expect(await prisma.queueEntry.count()).toBe(0);
  });
});

describe('APPT-014 cross-feature (AC-69; F-07, F-10, F-11)', () => {
  it('the checked-in PRIORITY entry is called before an older NORMAL entry and appears in analytics', async () => {
    expect((await post(customer2, `/api/queues/${Q}/entries`)).status).toBe(201);
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    const checkIn = await post(customer1, `/api/me/appointments/${appt.id}/check-in`);
    expect(checkIn.status).toBe(201);

    const called = await post(operator1, `/api/operator/queues/${Q}/call-next`);
    expect(called.status).toBe(200);
    expect(called.body.data.entry.id).toBe(checkIn.body.data.entry.id);

    const today = bkkDate(new Date());
    const analytics = await get(operator1, `/api/operator/queues/${Q}/analytics?from=${today}&to=${today}`);
    expect(analytics.status).toBe(200);
    expect(analytics.body.data.analytics.volumes).toMatchObject({ joined: 2, priority: 1 });
  });

  it('cancelling the queue entry through F-07 does not change the appointment', async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    const entryId = (await post(customer1, `/api/me/appointments/${appt.id}/check-in`)).body.data.entry.id;
    const cancel = await post(customer1, `/api/me/queue-entries/${entryId}/cancel`);
    expect(cancel.status).toBe(200);
    const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } });
    expect(row.status).toBe(AppointmentStatus.CHECKED_IN);
    expect(row.queueEntryId).toBe(entryId);
  });
});

describe('APPT-015 MISSED is derived (AC-70)', () => {
  it('lists MISSED after +15 minutes, keeps BOOKED stored, and rejects check-in and cancel', async () => {
    const slot = await makeSlot({ startsAt: new Date(Date.now() - 20 * MIN) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);

    const list = await get(customer1, '/api/me/appointments');
    expect(list.body.data.appointments[0]).toMatchObject({ id: appt.id, status: 'BOOKED', effectiveStatus: 'MISSED' });

    const checkIn = await post(customer1, `/api/me/appointments/${appt.id}/check-in`);
    expect(checkIn.status).toBe(409);
    expect(checkIn.body.error.code).toBe('CHECK_IN_WINDOW_CLOSED');
    const cancel = await post(customer1, `/api/me/appointments/${appt.id}/cancel`);
    expect(cancel.status).toBe(409);
    expect(cancel.body.error.code).toBe('BOOKING_WINDOW_CLOSED');
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } })).status).toBe(AppointmentStatus.BOOKED);
  });
});

describe('APPT-016 check-in applies the join rules (AC-71)', () => {
  async function expectBlocked(code: string) {
    const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN) });
    const appt = await makeAppointment(slot.id, CUSTOMER1.id);
    const before = await counts();
    const res = await post(customer1, `/api/me/appointments/${appt.id}/check-in`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe(code);
    expect(await counts()).toEqual(before);
    const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } });
    expect(row.status).toBe(AppointmentStatus.BOOKED);
    expect(row.queueEntryId).toBeNull();
  }

  it('an active entry in the same queue -> 409 DUPLICATE_ACTIVE_ENTRY', async () => {
    expect((await post(customer1, `/api/queues/${Q}/entries`)).status).toBe(201);
    await expectBlocked('DUPLICATE_ACTIVE_ENTRY');
  });

  it('two active entries in other queues -> 409 MAX_ACTIVE_ENTRIES_REACHED', async () => {
    await makeOpenQueue(EXTRA_QUEUE_1, 'Extra Desk 1');
    await makeOpenQueue(EXTRA_QUEUE_2, 'Extra Desk 2');
    expect((await post(customer1, `/api/queues/${EXTRA_QUEUE_1}/entries`)).status).toBe(201);
    expect((await post(customer1, `/api/queues/${EXTRA_QUEUE_2}/entries`)).status).toBe(201);
    await expectBlocked('MAX_ACTIVE_ENTRIES_REACHED');
  });

  it('the queue was closed after booking -> 409 QUEUE_NOT_AVAILABLE', async () => {
    await prisma.serviceQueue.update({ where: { id: Q }, data: { availability: QueueAvailability.CLOSED } });
    await expectBlocked('QUEUE_NOT_AVAILABLE');
  });
});

describe('APPT-017 check-in racing a join (AC-67, AC-71)', () => {
  it('15 rounds: exactly one active entry for the customer, zero deadlocks', async () => {
    for (let round = 0; round < 15; round++) {
      const slot = await makeSlot({ startsAt: new Date(Date.now() + 5 * MIN + round * 20_000) });
      const appt = await makeAppointment(slot.id, CUSTOMER1.id);
      const [checkIn, join] = await Promise.all([
        post(customer1, `/api/me/appointments/${appt.id}/check-in`),
        post(customer1, `/api/queues/${Q}/entries`),
      ]);
      expect([checkIn.status, join.status].sort(), `round ${round}`).toEqual([201, 409]);
      const loser = checkIn.status === 409 ? checkIn : join;
      expect(loser.body.error.code).toBe('DUPLICATE_ACTIVE_ENTRY');
      expect(
        await prisma.queueEntry.count({ where: { customerId: CUSTOMER1.id, serviceQueueId: Q, status: 'WAITING' } })
      ).toBe(1);
      const row = await prisma.appointment.findUniqueOrThrow({ where: { id: appt.id } });
      expect(row.status).toBe(checkIn.status === 201 ? AppointmentStatus.CHECKED_IN : AppointmentStatus.BOOKED);
      await prisma.queueEntry.updateMany({
        where: { customerId: CUSTOMER1.id, status: 'WAITING' },
        data: { status: 'CANCELLED', cancelledAt: new Date() },
      });
    }
  }, 120_000);
});

describe('APPT-020 migration objects (AC-66, AC-67)', () => {
  it('creates the partial unique index, CHECKs and FKs, and keeps the existing QueueEntry index', async () => {
    const idx = await prisma.$queryRaw<Array<{ indexname: string; indexdef: string }>>`
      SELECT indexname, indexdef FROM pg_indexes
      WHERE indexname IN ('Appointment_active_customer_slot_uidx', 'QueueEntry_active_customer_queue_uidx')
    `;
    const byName = Object.fromEntries(idx.map((r) => [r.indexname, r.indexdef]));
    expect(byName.Appointment_active_customer_slot_uidx).toMatch(/UNIQUE INDEX.*\("slotId", "customerId"\) WHERE/);
    expect(byName.Appointment_active_customer_slot_uidx).toMatch(/BOOKED.*CHECKED_IN/);
    expect(byName.QueueEntry_active_customer_queue_uidx).toBeDefined();

    const cons = await prisma.$queryRaw<Array<{ conname: string }>>`
      SELECT conname FROM pg_constraint
      WHERE conrelid IN ('"Appointment"'::regclass, '"AppointmentSlot"'::regclass)
    `;
    const names = cons.map((c) => c.conname);
    for (const n of [
      'AppointmentSlot_capacity_check',
      'AppointmentSlot_time_check',
      'Appointment_checked_in_link_check',
      'AppointmentSlot_serviceQueueId_fkey',
      'Appointment_slotId_fkey',
      'Appointment_customerId_fkey',
      'Appointment_queueEntryId_fkey',
    ]) {
      expect(names, n).toContain(n);
    }
  });

  it('the database itself rejects capacity 21, CHECKED_IN without a link and a second active row per slot', async () => {
    await expect(makeSlot({ startsAt: dayTwoBase(), capacity: 21 })).rejects.toThrow();
    const slot = await makeSlot({ startsAt: dayTwoBase() });
    await expect(
      prisma.appointment.create({ data: { slotId: slot.id, customerId: CUSTOMER1.id, status: AppointmentStatus.CHECKED_IN } })
    ).rejects.toThrow();
    await makeAppointment(slot.id, CUSTOMER1.id);
    await expect(makeAppointment(slot.id, CUSTOMER1.id)).rejects.toThrow();
    expect(await prisma.appointment.count()).toBe(1);
  });
});
