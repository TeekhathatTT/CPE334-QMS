/**
 * F-12 appointment booking endpoints (Sprint 3 api-spec §3) and display helpers (ui-spec §3).
 * Times are shown in Asia/Bangkok, the product's only time zone (feature SDS §1).
 */
import { ApiError, apiRequest } from './client';
import type { QueueEntry } from './queues';
import { JOIN_ERROR_TEXT } from '../components/customer/AvailableQueues';

export type SlotStatus = 'OPEN' | 'CLOSED';
export type AppointmentStatus = 'BOOKED' | 'CANCELLED' | 'CHECKED_IN';
export type EffectiveAppointmentStatus = AppointmentStatus | 'MISSED';

export interface Slot {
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

export interface Appointment {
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

function required<T>(value: T | undefined | null): T {
  if (value === undefined || value === null) throw new ApiError(500, 'INTERNAL_ERROR', 'Unexpected response.');
  return value;
}

const q = (id: string) => encodeURIComponent(id);

// ---- customer
export async function listBookableSlots(queueId: string, date: string): Promise<Slot[]> {
  return required((await apiRequest<{ slots: Slot[] }>(`/api/queues/${q(queueId)}/slots?date=${date}`))?.slots);
}
export async function bookSlot(slotId: string): Promise<Appointment> {
  return required((await apiRequest<{ appointment: Appointment }>(`/api/slots/${q(slotId)}/appointments`, { method: 'POST' }))?.appointment);
}
export async function listMyAppointments(): Promise<Appointment[]> {
  return required((await apiRequest<{ appointments: Appointment[] }>('/api/me/appointments'))?.appointments);
}
export async function cancelAppointment(id: string): Promise<Appointment> {
  return required((await apiRequest<{ appointment: Appointment }>(`/api/me/appointments/${q(id)}/cancel`, { method: 'POST' }))?.appointment);
}
export async function checkInAppointment(id: string): Promise<{ appointment: Appointment; entry: QueueEntry }> {
  return required(await apiRequest<{ appointment: Appointment; entry: QueueEntry }>(`/api/me/appointments/${q(id)}/check-in`, { method: 'POST' }));
}

// ---- operator
export async function listOperatorSlots(queueId: string, date: string): Promise<Slot[]> {
  return required((await apiRequest<{ slots: Slot[] }>(`/api/operator/queues/${q(queueId)}/slots?date=${date}`))?.slots);
}
export async function listOperatorAppointments(queueId: string, date: string): Promise<Appointment[]> {
  return required(
    (await apiRequest<{ appointments: Appointment[] }>(`/api/operator/queues/${q(queueId)}/appointments?date=${date}`))?.appointments
  );
}
export async function createSlot(
  queueId: string,
  body: { startsAt: string; durationMinutes: number; capacity: number }
): Promise<Slot> {
  return required((await apiRequest<{ slot: Slot }>(`/api/operator/queues/${q(queueId)}/slots`, { method: 'POST', body }))?.slot);
}
export async function closeSlot(slotId: string): Promise<Slot> {
  return required(
    (await apiRequest<{ slot: Slot }>(`/api/operator/slots/${q(slotId)}`, { method: 'PATCH', body: { status: 'CLOSED' } }))?.slot
  );
}

// ---- display helpers
const TIME_ZONE = 'Asia/Bangkok';
const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dateFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

/** `HH:MM` in Asia/Bangkok. */
export function formatTime(iso: string): string {
  return timeFormat.format(new Date(iso));
}
/** `12:00 – 12:30` in Asia/Bangkok. */
export function formatRange(startsAt: string, endsAt: string): string {
  return `${formatTime(startsAt)} – ${formatTime(endsAt)}`;
}
/** `Thu, 3 Dec 2026` in Asia/Bangkok. */
export function formatDay(iso: string): string {
  return dateFormat.format(new Date(iso));
}
/** Today's Asia/Bangkok date, shifted by `offsetDays`, as `YYYY-MM-DD`. */
export function bangkokDate(offsetDays = 0, now: Date = new Date()): string {
  return new Date(now.getTime() + BANGKOK_OFFSET_MS + offsetDays * DAY_MS).toISOString().slice(0, 10);
}
/** `YYYY-MM-DD` + `HH:MM` in Asia/Bangkok to a UTC ISO string. */
export function bangkokToIso(date: string, time: string): string {
  return new Date(`${date}T${time}:00.000+07:00`).toISOString();
}

export const APPOINTMENT_STATUS_TEXT: Record<EffectiveAppointmentStatus, string> = {
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
  CHECKED_IN: 'Checked in',
  MISSED: 'Missed',
};

/** ui-spec §3 error messages. Queue and cap codes reuse the join wording. */
export const BOOKING_TEXT = {
  SLOT_FULL: 'That time is now full. Please choose another.',
  SLOT_CLOSED: 'That time is no longer taking bookings.',
  BOOKING_WINDOW_CLOSED: 'Bookings for that time are closed.',
  CANCEL_WINDOW_CLOSED: "This appointment has already started and can't be cancelled.",
  DUPLICATE_BOOKING: 'You already have an appointment for this queue.',
  CHECK_IN_WINDOW_CLOSED: 'Check-in is open from 15 minutes before to 15 minutes after your time.',
  DUPLICATE_SLOT: 'A slot already starts at that time.',
  INVALID_STATE_TRANSITION: 'This appointment has already changed. The list has been refreshed.',
  NOT_FOUND: "We couldn't find that appointment.",
  SLOT_NOT_FOUND: "We couldn't find that time. The list has been refreshed.",
  SLOT_GONE: "We couldn't find that slot.",
  FORBIDDEN: JOIN_ERROR_TEXT.FORBIDDEN,
  GENERIC: JOIN_ERROR_TEXT.GENERIC,
} as const;

export type BookingContext = 'book' | 'cancel' | 'checkIn' | 'slot';

/** Maps an API failure to user-safe text; the server message is never shown. */
export function bookingErrorText(err: unknown, context: BookingContext): string {
  if (!(err instanceof ApiError)) return BOOKING_TEXT.GENERIC;
  switch (err.code) {
    case 'SLOT_FULL':
      return BOOKING_TEXT.SLOT_FULL;
    case 'SLOT_CLOSED':
      return BOOKING_TEXT.SLOT_CLOSED;
    case 'BOOKING_WINDOW_CLOSED':
      return context === 'cancel' ? BOOKING_TEXT.CANCEL_WINDOW_CLOSED : BOOKING_TEXT.BOOKING_WINDOW_CLOSED;
    case 'DUPLICATE_BOOKING':
      return BOOKING_TEXT.DUPLICATE_BOOKING;
    case 'CHECK_IN_WINDOW_CLOSED':
      return BOOKING_TEXT.CHECK_IN_WINDOW_CLOSED;
    case 'DUPLICATE_SLOT':
      return BOOKING_TEXT.DUPLICATE_SLOT;
    case 'INVALID_STATE_TRANSITION':
      return BOOKING_TEXT.INVALID_STATE_TRANSITION;
    case 'QUEUE_NOT_AVAILABLE':
      return JOIN_ERROR_TEXT.QUEUE_NOT_AVAILABLE;
    case 'DUPLICATE_ACTIVE_ENTRY':
      return JOIN_ERROR_TEXT.DUPLICATE_ACTIVE_ENTRY;
    case 'MAX_ACTIVE_ENTRIES_REACHED':
      return JOIN_ERROR_TEXT.MAX_ACTIVE_ENTRIES_REACHED;
    case 'RESOURCE_NOT_FOUND':
      if (context === 'book') return BOOKING_TEXT.SLOT_NOT_FOUND;
      if (context === 'slot') return BOOKING_TEXT.SLOT_GONE;
      return BOOKING_TEXT.NOT_FOUND;
    case 'FORBIDDEN':
      return BOOKING_TEXT.FORBIDDEN;
    default:
      return BOOKING_TEXT.GENERIC;
  }
}
