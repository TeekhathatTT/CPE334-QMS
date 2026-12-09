/**
 * F-12 Advance appointment booking: unit tests for the pure window and status rules.
 * Canonical STS: APPT-001 in docs/sprints/sprint-3/tests.md §3.
 * Contract: SRS v6.0 BR-28 (booking window), BR-30 (cancel cutoff), BR-31 (check-in window),
 * BR-32 (derived MISSED status); docs/features/sprint-3-f12-appointment-booking.md D-2, D-5.
 */
import { describe, it, expect } from 'vitest';
import {
  BOOKING_OPENS_BEFORE_MS,
  BOOKING_CLOSES_BEFORE_MS,
  CHECK_IN_MARGIN_MS,
  isBookingWindowOpen,
  isCancellableAt,
  isCheckInWindowOpen,
  effectiveStatus,
  checkInOpensAt,
  checkInClosesAt,
} from '../src/services/appointmentPolicy';

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
const startsAt = new Date('2026-12-10T03:00:00.000Z');
const t = (offsetMs: number) => new Date(startsAt.getTime() + offsetMs);

describe('APPT-001 window constants (BR-28, BR-31)', () => {
  it('uses 14 days, 60 minutes and 15 minutes', () => {
    expect(BOOKING_OPENS_BEFORE_MS).toBe(14 * DAY);
    expect(BOOKING_CLOSES_BEFORE_MS).toBe(60 * MIN);
    expect(CHECK_IN_MARGIN_MS).toBe(15 * MIN);
  });
});

describe('APPT-001 booking window: startsAt - 14 days <= now <= startsAt - 60 minutes (BR-28)', () => {
  it.each([
    ['14 days before (opens, inclusive)', -14 * DAY, true],
    ['14 days + 1 ms before', -14 * DAY - 1, false],
    ['14 days - 1 ms before', -14 * DAY + 1, true],
    ['60 minutes before (closes, inclusive)', -60 * MIN, true],
    ['60 minutes - 1 ms before', -60 * MIN + 1, false],
    ['59 minutes before', -59 * MIN, false],
    ['at the start', 0, false],
  ])('%s -> %s', (_label, offset, expected) => {
    expect(isBookingWindowOpen(startsAt, t(offset as number))).toBe(expected);
  });
});

describe('APPT-001 cancel cutoff: now < startsAt (BR-30)', () => {
  it.each([
    ['1 ms before the start', -1, true],
    ['exactly at the start', 0, false],
    ['1 ms after the start', 1, false],
    ['a day before', -DAY, true],
  ])('%s -> %s', (_label, offset, expected) => {
    expect(isCancellableAt(startsAt, t(offset as number))).toBe(expected);
  });
});

describe('APPT-001 check-in window: startsAt - 15 min <= now <= startsAt + 15 min (BR-31)', () => {
  it.each([
    ['15 minutes before (inclusive)', -15 * MIN, true],
    ['15 minutes + 1 ms before', -15 * MIN - 1, false],
    ['at the start', 0, true],
    ['15 minutes after (inclusive)', 15 * MIN, true],
    ['15 minutes + 1 ms after', 15 * MIN + 1, false],
    ['16 minutes before', -16 * MIN, false],
    ['16 minutes after', 16 * MIN, false],
  ])('%s -> %s', (_label, offset, expected) => {
    expect(isCheckInWindowOpen(startsAt, t(offset as number))).toBe(expected);
  });

  it('reports the window edges as instants', () => {
    expect(checkInOpensAt(startsAt).toISOString()).toBe('2026-12-10T02:45:00.000Z');
    expect(checkInClosesAt(startsAt).toISOString()).toBe('2026-12-10T03:15:00.000Z');
  });
});

describe('APPT-001 effectiveStatus: MISSED is derived, never stored (BR-32)', () => {
  it.each([
    ['BOOKED, 15 minutes after (still in the window)', 'BOOKED', 15 * MIN, 'BOOKED'],
    ['BOOKED, 15 minutes + 1 ms after', 'BOOKED', 15 * MIN + 1, 'MISSED'],
    ['BOOKED, before the start', 'BOOKED', -MIN, 'BOOKED'],
    ['CANCELLED stays CANCELLED after the window', 'CANCELLED', DAY, 'CANCELLED'],
    ['CHECKED_IN stays CHECKED_IN after the window', 'CHECKED_IN', DAY, 'CHECKED_IN'],
  ])('%s', (_label, status, offset, expected) => {
    expect(effectiveStatus(status as 'BOOKED' | 'CANCELLED' | 'CHECKED_IN', startsAt, t(offset as number))).toBe(expected);
  });
});
