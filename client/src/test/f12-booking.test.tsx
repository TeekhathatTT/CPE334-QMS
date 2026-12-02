/**
 * F-12 APPT-018 (AC-72): booking, my appointments and operator slots screens: states, messages
 * for every 409 code, and buttons shown only when allowed.
 * Canonical STS: docs/sprints/sprint-3/tests.md §3; UI spec: docs/sprints/sprint-3/ui-spec.md §3.
 * Times are shown in Asia/Bangkok. NOW is 2026-12-03 10:00 in Asia/Bangkok.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  CUSTOMER,
  OPEN_QUEUE,
  OPERATOR,
  callsTo,
  entriesResponse,
  errorResponse,
  jsonResponse,
  mockApi,
  queuesResponse,
  renderApp,
  type RouteHandler,
} from './testUtils';

const NOW = new Date('2026-12-03T03:00:00.000Z');
const TODAY = '2026-12-03';
const SLOT_ID = 'f1f1f1f1-f1f1-4f1f-8f1f-f1f1f1f1f1f1';
const SLOT2_ID = 'f2f2f2f2-f2f2-4f2f-8f2f-f2f2f2f2f2f2';
const APPT_ID = 'a1a1a1a1-a1a1-4a1a-8a1a-a1a1a1a1a1a1';
const ENTRY_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

const plus = (iso: string, minutes: number) => new Date(Date.parse(iso) + minutes * 60_000).toISOString();

function slot(id: string, startsAt: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    serviceQueueId: OPEN_QUEUE.id,
    startsAt,
    endsAt: plus(startsAt, 30),
    capacity: 4,
    status: 'OPEN',
    remainingCapacity: 3,
    ...extra,
  };
}

function appointment(startsAt: string, extra: Record<string, unknown> = {}) {
  return {
    id: APPT_ID,
    slotId: SLOT_ID,
    serviceQueueId: OPEN_QUEUE.id,
    queueName: OPEN_QUEUE.name,
    startsAt,
    endsAt: plus(startsAt, 30),
    status: 'BOOKED',
    effectiveStatus: 'BOOKED',
    bookedAt: '2026-12-01T03:00:00.000Z',
    cancelledAt: null,
    checkedInAt: null,
    queueEntryId: null,
    checkInOpensAt: plus(startsAt, -15),
    checkInClosesAt: plus(startsAt, 15),
    ...extra,
  };
}

const slotsUrl = (date: string) => `/api/queues/${OPEN_QUEUE.id}/slots?date=${date}`;

function mockCustomer(routes: Record<string, RouteHandler> = {}) {
  return mockApi({
    'GET /api/auth/me': () => jsonResponse(200, { data: { user: CUSTOMER } }),
    'GET /api/queues': () => queuesResponse([OPEN_QUEUE]),
    ...routes,
  });
}

function mockOperator(routes: Record<string, RouteHandler> = {}) {
  return mockApi({
    'GET /api/auth/me': () => jsonResponse(200, { data: { user: OPERATOR } }),
    'GET /api/operator/queues': () => queuesResponse([OPEN_QUEUE]),
    [`GET /api/operator/queues/${OPEN_QUEUE.id}/entries`]: () => entriesResponse([]),
    ...routes,
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  document.cookie = 'qms_csrf=test-csrf-token; path=/';
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// ------------------------------------------------------------------------------------------------
describe('APPT-018 customer: book a time', () => {
  it('each queue card links to its booking page, and the customer nav links to My appointments', async () => {
    mockCustomer();
    renderApp('/customer');
    const link = await screen.findByRole('link', { name: `Book a time: ${OPEN_QUEUE.name}` });
    expect(link).toHaveAttribute('href', `/customer/queues/${OPEN_QUEUE.id}/book`);
    expect(screen.getByRole('link', { name: 'My appointments' })).toHaveAttribute('href', '/customer/appointments');
  });

  it('lists bookable times in Bangkok time with places left, and limits the date to today .. +14 days', async () => {
    mockCustomer({
      [`GET ${slotsUrl(TODAY)}`]: () =>
        jsonResponse(200, {
          data: {
            slots: [
              slot(SLOT_ID, '2026-12-03T05:00:00.000Z', { remainingCapacity: 1 }),
              slot(SLOT2_ID, '2026-12-03T06:00:00.000Z', { remainingCapacity: 3 }),
            ],
          },
        }),
    });
    renderApp(`/customer/queues/${OPEN_QUEUE.id}/book`);

    expect(await screen.findByRole('heading', { level: 1, name: `Book a time — ${OPEN_QUEUE.name}` })).toBeInTheDocument();
    const date = screen.getByLabelText('Date');
    expect(date).toHaveValue(TODAY);
    expect(date).toHaveAttribute('min', TODAY);
    expect(date).toHaveAttribute('max', '2026-12-17');

    const list = await screen.findByRole('list', { name: 'Available times' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('12:00 – 12:30');
    expect(items[0]).toHaveTextContent('1 place left');
    expect(items[1]).toHaveTextContent('13:00 – 13:30');
    expect(items[1]).toHaveTextContent('3 places left');
  });

  it('shows an empty state when no time is bookable', async () => {
    mockCustomer({ [`GET ${slotsUrl(TODAY)}`]: () => jsonResponse(200, { data: { slots: [] } }) });
    renderApp(`/customer/queues/${OPEN_QUEUE.id}/book`);
    expect(await screen.findByText('No times are available on this date.')).toBeInTheDocument();
  });

  it('asks for confirmation, books with POST, and shows the check-in window and a link', async () => {
    const fetchMock = mockCustomer({
      [`GET ${slotsUrl(TODAY)}`]: () => jsonResponse(200, { data: { slots: [slot(SLOT_ID, '2026-12-03T05:00:00.000Z')] } }),
      [`POST /api/slots/${SLOT_ID}/appointments`]: () =>
        jsonResponse(201, { data: { appointment: appointment('2026-12-03T05:00:00.000Z') } }),
    });
    const user = userEvent.setup();
    renderApp(`/customer/queues/${OPEN_QUEUE.id}/book`);

    await user.click(await screen.findByRole('button', { name: 'Book 12:00 – 12:30' }));
    expect(screen.getByText(`Book 12:00 – 12:30 at ${OPEN_QUEUE.name}?`)).toBeInTheDocument();
    expect(callsTo(fetchMock, 'POST', `/api/slots/${SLOT_ID}/appointments`)).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(await screen.findByText(/Booked 12:00 – 12:30 at General Inquiry Desk\./)).toBeInTheDocument();
    expect(screen.getByText(/Check in between 11:45 and 12:15\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View my appointments' })).toHaveAttribute('href', '/customer/appointments');
    const [init] = callsTo(fetchMock, 'POST', `/api/slots/${SLOT_ID}/appointments`);
    expect((init.headers as Record<string, string>)['X-CSRF-Token']).toBe('test-csrf-token');
  });

  it.each([
    ['SLOT_FULL', 'That time is now full. Please choose another.'],
    ['SLOT_CLOSED', 'That time is no longer taking bookings.'],
    ['BOOKING_WINDOW_CLOSED', 'Bookings for that time are closed.'],
    ['DUPLICATE_BOOKING', 'You already have an appointment for this queue.'],
    ['QUEUE_NOT_AVAILABLE', 'This queue is not available right now.'],
  ])('409 %s shows a safe message and reloads the times', async (code, text) => {
    const fetchMock = mockCustomer({
      [`GET ${slotsUrl(TODAY)}`]: () => jsonResponse(200, { data: { slots: [slot(SLOT_ID, '2026-12-03T05:00:00.000Z')] } }),
      [`POST /api/slots/${SLOT_ID}/appointments`]: () => errorResponse(409, code, 'server text SELECT'),
    });
    const user = userEvent.setup();
    renderApp(`/customer/queues/${OPEN_QUEUE.id}/book`);
    await user.click(await screen.findByRole('button', { name: 'Book 12:00 – 12:30' }));
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(text);
    expect(screen.queryByText(/SELECT/)).not.toBeInTheDocument();
    await waitFor(() => expect(callsTo(fetchMock, 'GET', slotsUrl(TODAY)).length).toBeGreaterThanOrEqual(2));
  });
});

// ------------------------------------------------------------------------------------------------
describe('APPT-018 customer: my appointments', () => {
  const at = (minutesFromNow: number) => plus(NOW.toISOString(), minutesFromNow);

  it('shows status text, the check-in window and only the allowed buttons', async () => {
    mockCustomer({
      'GET /api/me/appointments': () =>
        jsonResponse(200, {
          data: {
            appointments: [
              appointment(at(24 * 60), { id: 'a0000000-0000-4000-8000-000000000001' }), // tomorrow: cancel only
              appointment(at(5), { id: 'a0000000-0000-4000-8000-000000000002' }), // in window: cancel + check in
              appointment(at(-20), { id: 'a0000000-0000-4000-8000-000000000003', effectiveStatus: 'MISSED' }),
              appointment(at(60), { id: 'a0000000-0000-4000-8000-000000000004', status: 'CANCELLED', effectiveStatus: 'CANCELLED', cancelledAt: at(-60) }),
              appointment(at(-5), {
                id: 'a0000000-0000-4000-8000-000000000005',
                status: 'CHECKED_IN',
                effectiveStatus: 'CHECKED_IN',
                checkedInAt: at(-6),
                queueEntryId: ENTRY_ID,
              }),
            ],
          },
        }),
    });
    renderApp('/customer/appointments');

    const cards = await screen.findAllByRole('article');
    expect(cards).toHaveLength(5);
    const byId = (n: number) => cards.find((c) => c.getAttribute('data-appointment-id')?.endsWith(`00${n}`))!;

    expect(byId(1)).toHaveTextContent('Booked');
    expect(within(byId(1)).getByRole('button', { name: /Cancel booking/ })).toBeInTheDocument();
    expect(within(byId(1)).queryByRole('button', { name: /Check in/ })).not.toBeInTheDocument();

    expect(byId(2)).toHaveTextContent('Check in between 09:50 and 10:20');
    expect(within(byId(2)).getByRole('button', { name: /Check in/ })).toBeInTheDocument();
    expect(within(byId(2)).getByRole('button', { name: /Cancel booking/ })).toBeInTheDocument();

    expect(byId(3)).toHaveTextContent('Missed');
    expect(within(byId(3)).queryByRole('button')).not.toBeInTheDocument();

    expect(byId(4)).toHaveTextContent('Cancelled');
    expect(within(byId(4)).queryByRole('button')).not.toBeInTheDocument();

    expect(byId(5)).toHaveTextContent('Checked in');
    expect(within(byId(5)).queryByRole('button')).not.toBeInTheDocument();
    expect(within(byId(5)).getByRole('link', { name: 'View queue ticket' })).toHaveAttribute('href', `/customer/entries/${ENTRY_ID}`);
  });

  it('shows an empty state', async () => {
    mockCustomer({ 'GET /api/me/appointments': () => jsonResponse(200, { data: { appointments: [] } }) });
    renderApp('/customer/appointments');
    expect(await screen.findByText('You have no appointments yet.')).toBeInTheDocument();
  });

  it('cancels with POST and reloads; the cancel-after-start error has its own text', async () => {
    let list = [appointment(at(24 * 60))];
    const fetchMock = mockCustomer({
      'GET /api/me/appointments': () => jsonResponse(200, { data: { appointments: list } }),
      [`POST /api/me/appointments/${APPT_ID}/cancel`]: () => {
        list = [appointment(at(24 * 60), { status: 'CANCELLED', effectiveStatus: 'CANCELLED', cancelledAt: NOW.toISOString() })];
        return jsonResponse(200, { data: { appointment: list[0] } });
      },
    });
    const user = userEvent.setup();
    renderApp('/customer/appointments');
    await user.click(await screen.findByRole('button', { name: /Cancel booking/ }));
    expect(await screen.findByText('Your booking was cancelled.')).toBeInTheDocument();
    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
    expect(callsTo(fetchMock, 'POST', `/api/me/appointments/${APPT_ID}/cancel`)).toHaveLength(1);
  });

  it('409 BOOKING_WINDOW_CLOSED on cancel', async () => {
    mockCustomer({
      'GET /api/me/appointments': () => jsonResponse(200, { data: { appointments: [appointment(at(30))] } }),
      [`POST /api/me/appointments/${APPT_ID}/cancel`]: () => errorResponse(409, 'BOOKING_WINDOW_CLOSED'),
    });
    const user = userEvent.setup();
    renderApp('/customer/appointments');
    await user.click(await screen.findByRole('button', { name: /Cancel booking/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent("This appointment has already started and can't be cancelled.");
  });

  it('checks in, shows the queue number and links to the queue ticket', async () => {
    let list = [appointment(at(5))];
    mockCustomer({
      'GET /api/me/appointments': () => jsonResponse(200, { data: { appointments: list } }),
      [`POST /api/me/appointments/${APPT_ID}/check-in`]: () => {
        list = [appointment(at(5), { status: 'CHECKED_IN', effectiveStatus: 'CHECKED_IN', checkedInAt: NOW.toISOString(), queueEntryId: ENTRY_ID })];
        return jsonResponse(201, {
          data: {
            appointment: list[0],
            entry: { id: ENTRY_ID, serviceQueueId: OPEN_QUEUE.id, customerId: CUSTOMER.id, queueNumber: 7, status: 'WAITING', priority: 'PRIORITY', joinedAt: NOW.toISOString(), calledAt: null, serviceStartedAt: null, completedAt: null },
          },
        });
      },
    });
    const user = userEvent.setup();
    renderApp('/customer/appointments');
    await user.click(await screen.findByRole('button', { name: /Check in/ }));
    expect(await screen.findByText("You're checked in. Your queue number is 7.")).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'View queue ticket' })[0]).toHaveAttribute('href', `/customer/entries/${ENTRY_ID}`);
  });

  it.each([
    ['CHECK_IN_WINDOW_CLOSED', 'Check-in is open from 15 minutes before to 15 minutes after your time.'],
    ['DUPLICATE_ACTIVE_ENTRY', 'You already have an active entry in this queue.'],
    ['MAX_ACTIVE_ENTRIES_REACHED', 'You can hold at most 2 active queue entries at the same time.'],
    ['QUEUE_NOT_AVAILABLE', 'This queue is not available right now.'],
  ])('409 %s on check-in shows a safe message', async (code, text) => {
    mockCustomer({
      'GET /api/me/appointments': () => jsonResponse(200, { data: { appointments: [appointment(at(5))] } }),
      [`POST /api/me/appointments/${APPT_ID}/check-in`]: () => errorResponse(409, code),
    });
    const user = userEvent.setup();
    renderApp('/customer/appointments');
    await user.click(await screen.findByRole('button', { name: /Check in/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(text);
  });
});

// ------------------------------------------------------------------------------------------------
describe('APPT-018 operator: slots', () => {
  const TOMORROW = '2026-12-04';
  const opSlotsUrl = (date: string) => `/api/operator/queues/${OPEN_QUEUE.id}/slots?date=${date}`;
  const opApptsUrl = (date: string) => `/api/operator/queues/${OPEN_QUEUE.id}/appointments?date=${date}`;

  it('the queue workspace links to the slots page', async () => {
    mockOperator();
    renderApp(`/operator/queues/${OPEN_QUEUE.id}`);
    const link = await screen.findByRole('link', { name: `Manage appointment slots for ${OPEN_QUEUE.name}` });
    expect(link).toHaveAttribute('href', `/operator/queues/${OPEN_QUEUE.id}/slots`);
  });

  it('lists slots with booked/capacity, status, appointments, and Close only for OPEN slots', async () => {
    mockOperator({
      [`GET ${opSlotsUrl(TODAY)}`]: () =>
        jsonResponse(200, {
          data: {
            slots: [
              slot(SLOT_ID, '2026-12-03T05:00:00.000Z', { bookedCount: 1, remainingCapacity: 3 }),
              slot(SLOT2_ID, '2026-12-03T06:00:00.000Z', { status: 'CLOSED', bookedCount: 0, remainingCapacity: 4 }),
            ],
          },
        }),
      [`GET ${opApptsUrl(TODAY)}`]: () =>
        jsonResponse(200, { data: { appointments: [appointment('2026-12-03T05:00:00.000Z', { customerId: CUSTOMER.id })] } }),
    });
    renderApp(`/operator/queues/${OPEN_QUEUE.id}/slots`);

    expect(await screen.findByRole('heading', { level: 1, name: `${OPEN_QUEUE.name} — Appointment slots` })).toBeInTheDocument();
    const list = await screen.findByRole('list', { name: 'Slots' });
    const items = within(list).getAllByRole('listitem', { name: /–/ });
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('12:00 – 12:30');
    expect(items[0]).toHaveTextContent('1 of 4 booked');
    expect(items[0]).toHaveTextContent('Open');
    expect(items[0]).toHaveTextContent('Booked');
    expect(within(items[0]).getByRole('button', { name: 'Close slot 12:00 – 12:30' })).toBeInTheDocument();
    expect(items[1]).toHaveTextContent('Closed');
    expect(within(items[1]).queryByRole('button')).not.toBeInTheDocument();
  });

  it('creates a slot with the Bangkok start time converted to UTC', async () => {
    let created = false;
    const fetchMock = mockOperator({
      [`GET ${opSlotsUrl(TODAY)}`]: () => jsonResponse(200, { data: { slots: [] } }),
      [`GET ${opApptsUrl(TODAY)}`]: () => jsonResponse(200, { data: { appointments: [] } }),
      [`GET ${opSlotsUrl(TOMORROW)}`]: () =>
        jsonResponse(200, { data: { slots: created ? [slot(SLOT_ID, '2026-12-04T02:30:00.000Z', { capacity: 6, bookedCount: 0, remainingCapacity: 6 })] : [] } }),
      [`GET ${opApptsUrl(TOMORROW)}`]: () => jsonResponse(200, { data: { appointments: [] } }),
      [`POST /api/operator/queues/${OPEN_QUEUE.id}/slots`]: () => {
        created = true;
        return jsonResponse(201, { data: { slot: slot(SLOT_ID, '2026-12-04T02:30:00.000Z', { capacity: 6, bookedCount: 0, remainingCapacity: 6 }) } });
      },
    });
    const user = userEvent.setup();
    renderApp(`/operator/queues/${OPEN_QUEUE.id}/slots`);

    const form = await screen.findByRole('form', { name: 'Create a slot' });
    const date = within(form).getByLabelText('Date');
    await user.clear(date);
    await user.type(date, TOMORROW);
    const time = within(form).getByLabelText('Start time');
    await user.clear(time);
    await user.type(time, '09:30');
    const duration = within(form).getByLabelText('Duration (minutes)');
    await user.clear(duration);
    await user.type(duration, '45');
    const capacity = within(form).getByLabelText('Capacity');
    await user.clear(capacity);
    await user.type(capacity, '6');
    await user.click(within(form).getByRole('button', { name: 'Create slot' }));

    expect(await screen.findByText('Slot created for 09:30 on 2026-12-04.')).toBeInTheDocument();
    const [init] = callsTo(fetchMock, 'POST', `/api/operator/queues/${OPEN_QUEUE.id}/slots`);
    expect(JSON.parse(String(init.body))).toEqual({ startsAt: '2026-12-04T02:30:00.000Z', durationMinutes: 45, capacity: 6 });
    expect(await screen.findByText('0 of 6 booked')).toBeInTheDocument();
  });

  it('validates the form in the browser and maps 409 DUPLICATE_SLOT', async () => {
    const fetchMock = mockOperator({
      [`GET ${opSlotsUrl(TODAY)}`]: () => jsonResponse(200, { data: { slots: [] } }),
      [`GET ${opApptsUrl(TODAY)}`]: () => jsonResponse(200, { data: { appointments: [] } }),
      [`POST /api/operator/queues/${OPEN_QUEUE.id}/slots`]: () => errorResponse(409, 'DUPLICATE_SLOT'),
    });
    const user = userEvent.setup();
    renderApp(`/operator/queues/${OPEN_QUEUE.id}/slots`);
    const form = await screen.findByRole('form', { name: 'Create a slot' });

    const capacity = within(form).getByLabelText('Capacity');
    await user.clear(capacity);
    await user.type(capacity, '21');
    await user.click(within(form).getByRole('button', { name: 'Create slot' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Capacity must be a whole number from 1 to 20.');
    expect(callsTo(fetchMock, 'POST', `/api/operator/queues/${OPEN_QUEUE.id}/slots`)).toHaveLength(0);

    await user.clear(capacity);
    await user.type(capacity, '4');
    await user.click(within(form).getByRole('button', { name: 'Create slot' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('A slot already starts at that time.');
  });

  it('closes a slot with PATCH {status: CLOSED}', async () => {
    let closed = false;
    const fetchMock = mockOperator({
      [`GET ${opSlotsUrl(TODAY)}`]: () =>
        jsonResponse(200, {
          data: { slots: [slot(SLOT_ID, '2026-12-03T05:00:00.000Z', { status: closed ? 'CLOSED' : 'OPEN', bookedCount: 0, remainingCapacity: 4 })] },
        }),
      [`GET ${opApptsUrl(TODAY)}`]: () => jsonResponse(200, { data: { appointments: [] } }),
      [`PATCH /api/operator/slots/${SLOT_ID}`]: () => {
        closed = true;
        return jsonResponse(200, { data: { slot: slot(SLOT_ID, '2026-12-03T05:00:00.000Z', { status: 'CLOSED', bookedCount: 0, remainingCapacity: 4 }) } });
      },
    });
    const user = userEvent.setup();
    renderApp(`/operator/queues/${OPEN_QUEUE.id}/slots`);
    await user.click(await screen.findByRole('button', { name: 'Close slot 12:00 – 12:30' }));
    expect(await screen.findByText('Slot 12:00 – 12:30 is closed to new bookings.')).toBeInTheDocument();
    const [init] = callsTo(fetchMock, 'PATCH', `/api/operator/slots/${SLOT_ID}`);
    expect(JSON.parse(String(init.body))).toEqual({ status: 'CLOSED' });
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Close slot 12:00 – 12:30' })).not.toBeInTheDocument());
  });
});
