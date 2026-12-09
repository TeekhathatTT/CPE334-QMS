/**
 * F-12 Advance appointment booking: pure time-window and status rules (SRS v6.0 BR-28, BR-30,
 * BR-31, BR-32; feature SDS D-2, D-5). The services call these with the database clock
 * (`clock_timestamp()` read inside the transaction), so there is no fake clock in production code.
 */

export type StoredAppointmentStatus = 'BOOKED' | 'CANCELLED' | 'CHECKED_IN';
export type EffectiveAppointmentStatus = StoredAppointmentStatus | 'MISSED';

const MINUTE_MS = 60_000;

/** BR-28: bookings open 14 days before the start. */
export const BOOKING_OPENS_BEFORE_MS = 14 * 24 * 60 * MINUTE_MS;
/** BR-28 / BR-27: bookings close, and new slots must start, at least 60 minutes ahead. */
export const BOOKING_CLOSES_BEFORE_MS = 60 * MINUTE_MS;
/** BR-31: check-in is open from 15 minutes before to 15 minutes after the start. */
export const CHECK_IN_MARGIN_MS = 15 * MINUTE_MS;

/** BR-28: `startsAt - 14 days <= now <= startsAt - 60 minutes`. */
export function isBookingWindowOpen(startsAt: Date, now: Date): boolean {
  const n = now.getTime();
  const s = startsAt.getTime();
  return s - BOOKING_OPENS_BEFORE_MS <= n && n <= s - BOOKING_CLOSES_BEFORE_MS;
}

/** BR-30: the owner may cancel a BOOKED appointment while `now < startsAt`. */
export function isCancellableAt(startsAt: Date, now: Date): boolean {
  return now.getTime() < startsAt.getTime();
}

export function checkInOpensAt(startsAt: Date): Date {
  return new Date(startsAt.getTime() - CHECK_IN_MARGIN_MS);
}

export function checkInClosesAt(startsAt: Date): Date {
  return new Date(startsAt.getTime() + CHECK_IN_MARGIN_MS);
}

/** BR-31: `startsAt - 15 min <= now <= startsAt + 15 min`. */
export function isCheckInWindowOpen(startsAt: Date, now: Date): boolean {
  const n = now.getTime();
  return checkInOpensAt(startsAt).getTime() <= n && n <= checkInClosesAt(startsAt).getTime();
}

/** BR-32: a BOOKED appointment whose check-in window has passed is reported as MISSED (never stored). */
export function effectiveStatus(
  status: StoredAppointmentStatus,
  startsAt: Date,
  now: Date
): EffectiveAppointmentStatus {
  if (status === 'BOOKED' && now.getTime() > checkInClosesAt(startsAt).getTime()) {
    return 'MISSED';
  }
  return status;
}
