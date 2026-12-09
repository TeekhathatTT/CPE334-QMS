/**
 * F-12 Book an appointment (Sprint 3 ui-spec §3; SRS FR-26, FR-27, FR-30; AC-72).
 * Route: /customer/queues/:id/book
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  bangkokDate,
  bookSlot,
  bookingErrorText,
  formatRange,
  formatTime,
  listBookableSlots,
  type Appointment,
  type Slot,
} from '../api/appointments';
import { ApiError } from '../api/client';
import { isSessionExpiredError, listQueues } from '../api/queues';
import { JOIN_ERROR_TEXT } from '../components/customer/AvailableQueues';
import {
  EmptyNote,
  ErrorNote,
  LoadingNote,
  focusRing,
  linkClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../components/customer/ui';
import { Spinner } from '../components/Spinner';

export const BOOK_TEXT = {
  loading: 'Loading times...',
  empty: 'No times are available on this date.',
  failed: "We couldn't load the available times. Please try again.",
} as const;

const placesLeft = (n: number) => (n === 1 ? '1 place left' : `${n} places left`);

export function CustomerBookPage() {
  const { id = '' } = useParams();
  const [queueName, setQueueName] = useState<string | null>(null);
  const [date, setDate] = useState(() => bangkokDate(0));
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  /** The queue is CLOSED or unknown: its own message is shown instead of the empty or loading state. */
  const [queueUnavailable, setQueueUnavailable] = useState(false);
  const [confirming, setConfirming] = useState<Slot | null>(null);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState<Appointment | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const mounted = useRef(true);
  const seq = useRef(0);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    listQueues()
      .then((queues) => {
        if (mounted.current) setQueueName(queues.find((q) => q.id === id)?.name ?? null);
      })
      .catch(() => undefined);
  }, [id]);

  const load = useCallback(
    async (forDate: string) => {
      const mySeq = ++seq.current;
      setSlots(null);
      setLoadFailed(false);
      setQueueUnavailable(false);
      try {
        const data = await listBookableSlots(id, forDate);
        if (mounted.current && mySeq === seq.current) setSlots(data);
      } catch (err) {
        if (!mounted.current || mySeq !== seq.current || isSessionExpiredError(err)) return;
        // A closed or missing queue gets its own message; anything else offers a retry.
        if (err instanceof ApiError && (err.code === 'QUEUE_NOT_AVAILABLE' || err.status === 404)) {
          setSlots(null);
          setQueueUnavailable(true);
          setFailure(err.status === 404 ? JOIN_ERROR_TEXT.RESOURCE_NOT_FOUND : JOIN_ERROR_TEXT.QUEUE_NOT_AVAILABLE);
          return;
        }
        setLoadFailed(true);
      }
    },
    [id]
  );

  useEffect(() => {
    if (date) void load(date);
  }, [date, load]);

  const name = queueName ?? 'this queue';

  async function confirm() {
    if (!confirming) return;
    const target = confirming;
    setBooking(true);
    setFailure(null);
    try {
      const appt = await bookSlot(target.id);
      if (!mounted.current) return;
      setBooked(appt);
      // Refresh the places left now that one place is taken.
      void load(date);
      setConfirming(null);
    } catch (err) {
      if (!mounted.current || isSessionExpiredError(err)) return;
      setConfirming(null);
      setFailure(bookingErrorText(err, 'book'));
      void load(date);
    } finally {
      if (mounted.current) setBooking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-x-6">
        <Link tabIndex={0} to="/customer" className={linkClass}>
          <span aria-hidden="true">←&nbsp;</span>Back to queues
        </Link>
        <Link tabIndex={0} to="/customer/appointments" className={linkClass}>
          My appointments
        </Link>
      </div>
      <h1 className="break-words text-2xl font-bold text-slate-900">
        Book a time{queueName ? ` — ${queueName}` : ''}
      </h1>

      <div className="flex flex-col gap-1 sm:max-w-xs">
        <label htmlFor="book-date" className="text-sm font-medium text-slate-800">
          Date
        </label>
        <input
          id="book-date"
          type="date"
          value={date}
          min={bangkokDate(0)}
          max={bangkokDate(14)}
          onChange={(e) => {
            setDate(e.target.value);
            setBooked(null);
            setFailure(null);
            setConfirming(null);
          }}
          className={`min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 ${focusRing}`}
        />
        <p className="text-sm text-slate-600">Times are in Asia/Bangkok. You can book from 14 days to 60 minutes before a time.</p>
      </div>

      {booked && (
        <div role="status" className="space-y-2 rounded-lg border border-green-300 bg-green-50 p-4 text-green-900">
          <p className="font-semibold">
            Booked {formatRange(booked.startsAt, booked.endsAt)} at {booked.queueName}.
          </p>
          <p>
            Check in between {formatTime(booked.checkInOpensAt)} and {formatTime(booked.checkInClosesAt)}.
          </p>
          <Link tabIndex={0} to="/customer/appointments" className={linkClass}>
            View my appointments
          </Link>
        </div>
      )}

      {failure && <ErrorNote>{failure}</ErrorNote>}

      {confirming && (
        <div className="flex flex-col gap-3 rounded-lg border border-blue-300 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-slate-900">
            Book {formatRange(confirming.startsAt, confirming.endsAt)} at {name}?
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void confirm()} disabled={booking} className={primaryButtonClass}>
              {booking ? (
                <>
                  <Spinner />
                  Booking...
                </>
              ) : (
                'Confirm booking'
              )}
            </button>
            <button type="button" onClick={() => setConfirming(null)} disabled={booking} className={secondaryButtonClass}>
              Back
            </button>
          </div>
        </div>
      )}

      {slots === null && !loadFailed && !queueUnavailable && <LoadingNote>{BOOK_TEXT.loading}</LoadingNote>}
      {loadFailed && <ErrorNote onRetry={() => void load(date)}>{BOOK_TEXT.failed}</ErrorNote>}
      {slots !== null && slots.length === 0 && !queueUnavailable && <EmptyNote>{BOOK_TEXT.empty}</EmptyNote>}
      {slots !== null && slots.length > 0 && (
        <ul aria-label="Available times" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {slots.map((s) => {
            const range = formatRange(s.startsAt, s.endsAt);
            return (
              <li key={s.id} className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-slate-900">{range}</p>
                  <p className="text-sm text-slate-700">{placesLeft(s.remainingCapacity)}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Book ${range}`}
                  disabled={booking}
                  onClick={() => {
                    setConfirming(s);
                    setFailure(null);
                    setBooked(null);
                  }}
                  className={primaryButtonClass}
                >
                  Book
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
