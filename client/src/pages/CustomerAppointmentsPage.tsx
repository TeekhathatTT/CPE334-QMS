/**
 * F-12 My appointments (Sprint 3 ui-spec §3; SRS FR-28 – FR-30; AC-72).
 * Route: /customer/appointments
 *
 * Buttons follow the server rules, using the device clock only to decide what to show:
 * - Cancel booking: BOOKED and before the start (BR-30)
 * - Check in: BOOKED and inside [start - 15 min, start + 15 min] (BR-31)
 * The server re-checks every rule with its own clock, and its 409 codes are shown as messages.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  APPOINTMENT_STATUS_TEXT,
  bookingErrorText,
  cancelAppointment,
  checkInAppointment,
  formatDay,
  formatRange,
  formatTime,
  listMyAppointments,
  type Appointment,
} from '../api/appointments';
import { isSessionExpiredError } from '../api/queues';
import {
  EmptyNote,
  ErrorNote,
  LoadingNote,
  RefreshButton,
  REFRESH_FAILED_TEXT,
  linkClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../components/customer/ui';
import { Spinner } from '../components/Spinner';

export const APPOINTMENTS_TEXT = {
  loading: 'Loading your appointments...',
  empty: 'You have no appointments yet.',
  failed: "We couldn't load your appointments. Please try again.",
  cancelled: 'Your booking was cancelled.',
  checkedIn: (n: number) => `You're checked in. Your queue number is ${n}.`,
} as const;

/** Shown when a refresh fails after the list was loaded; the last list stays on screen. */
const REFRESH_FAILED_NOTE = `${REFRESH_FAILED_TEXT.replace('Retrying...', 'Showing the last list.')}`;

type Busy = { id: string; action: 'cancel' | 'checkIn' } | null;

function isUpcoming(a: Appointment, now: number): boolean {
  if (a.effectiveStatus === 'BOOKED') return true;
  return a.effectiveStatus === 'CHECKED_IN' && Date.parse(a.endsAt) > now;
}

const STATUS_STYLE: Record<string, string> = {
  BOOKED: 'border-blue-300 bg-blue-50 text-blue-900',
  CHECKED_IN: 'border-green-300 bg-green-50 text-green-900',
  CANCELLED: 'border-slate-300 bg-slate-100 text-slate-800',
  MISSED: 'border-amber-300 bg-amber-50 text-amber-900',
};

export function CustomerAppointmentsPage() {
  const [items, setItems] = useState<Appointment[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [notice, setNotice] = useState<{ text: string; entryId?: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await listMyAppointments();
      if (!mounted.current) return;
      setItems(data);
      setLoadFailed(false);
    } catch (err) {
      if (!mounted.current || isSessionExpiredError(err)) return;
      setLoadFailed(true);
    } finally {
      if (mounted.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(a: Appointment, action: 'cancel' | 'checkIn') {
    setBusy({ id: a.id, action });
    setNotice(null);
    setErrors((e) => ({ ...e, [a.id]: '' }));
    try {
      if (action === 'cancel') {
        await cancelAppointment(a.id);
        if (!mounted.current) return;
        setNotice({ text: APPOINTMENTS_TEXT.cancelled });
      } else {
        const { entry } = await checkInAppointment(a.id);
        if (!mounted.current) return;
        const text = APPOINTMENTS_TEXT.checkedIn(entry.queueNumber);
        setNotice({ text, entryId: entry.id });
      }
      await load();
    } catch (err) {
      if (!mounted.current || isSessionExpiredError(err)) return;
      setErrors((e) => ({ ...e, [a.id]: bookingErrorText(err, action) }));
      if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === 'INVALID_STATE_TRANSITION') {
        void load();
      }
    } finally {
      if (mounted.current) setBusy(null);
    }
  }

  const now = Date.now();
  const upcoming = items?.filter((a) => isUpcoming(a, now)) ?? [];
  const past = items?.filter((a) => !isUpcoming(a, now)) ?? [];

  function renderCard(a: Appointment) {
    const range = formatRange(a.startsAt, a.endsAt);
    const start = Date.parse(a.startsAt);
    const canCancel = a.effectiveStatus === 'BOOKED' && now < start;
    const canCheckIn =
      a.effectiveStatus === 'BOOKED' && now >= Date.parse(a.checkInOpensAt) && now <= Date.parse(a.checkInClosesAt);
    const isBusy = busy?.id === a.id;
    const error = errors[a.id];
    return (
      <article
        key={a.id}
        data-appointment-id={a.id}
        aria-labelledby={`appt-${a.id}`}
        className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 id={`appt-${a.id}`} className="break-words text-lg font-semibold text-slate-900">
              {a.queueName}
            </h3>
            <p className="text-slate-700">
              {formatDay(a.startsAt)}, {range}
            </p>
          </div>
          <span className={`rounded-full border px-2.5 py-0.5 text-sm font-semibold ${STATUS_STYLE[a.effectiveStatus]}`}>
            {APPOINTMENT_STATUS_TEXT[a.effectiveStatus]}
          </span>
        </div>
        {a.effectiveStatus === 'BOOKED' && (
          <p className="text-sm text-slate-700">
            Check in between {formatTime(a.checkInOpensAt)} and {formatTime(a.checkInClosesAt)}.
          </p>
        )}
        {a.effectiveStatus === 'CHECKED_IN' && a.queueEntryId && (
          <Link tabIndex={0} to={`/customer/entries/${encodeURIComponent(a.queueEntryId)}`} className={linkClass}>
            View queue ticket
          </Link>
        )}
        {error && <ErrorNote>{error}</ErrorNote>}
        {(canCancel || canCheckIn) && (
          <div className="flex flex-wrap gap-2">
            {canCheckIn && (
              <button
                type="button"
                onClick={() => void run(a, 'checkIn')}
                disabled={busy !== null}
                aria-label={`Check in for ${a.queueName}, ${range}`}
                className={primaryButtonClass}
              >
                {isBusy && busy?.action === 'checkIn' ? (
                  <>
                    <Spinner />
                    Checking in...
                  </>
                ) : (
                  'Check in'
                )}
              </button>
            )}
            {canCancel && (
              <button
                type="button"
                onClick={() => void run(a, 'cancel')}
                disabled={busy !== null}
                aria-label={`Cancel booking for ${a.queueName}, ${range}`}
                className={secondaryButtonClass}
              >
                {isBusy && busy?.action === 'cancel' ? (
                  <>
                    <Spinner />
                    Cancelling...
                  </>
                ) : (
                  'Cancel booking'
                )}
              </button>
            )}
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link tabIndex={0} to="/customer" className={linkClass}>
          <span aria-hidden="true">←&nbsp;</span>Back to queues
        </Link>
        <RefreshButton pending={refreshing} onClick={() => void load()} />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">My appointments</h1>
      <p className="text-sm text-slate-600">Times are in Asia/Bangkok.</p>

      {notice && (
        <div role="status" className="space-y-2 rounded-lg border border-green-300 bg-green-50 p-4 text-green-900">
          <p className="font-semibold">{notice.text}</p>
          {notice.entryId && (
            <Link tabIndex={0} to={`/customer/entries/${encodeURIComponent(notice.entryId)}`} className={linkClass}>
              View queue ticket
            </Link>
          )}
        </div>
      )}

      {items === null && !loadFailed && <LoadingNote>{APPOINTMENTS_TEXT.loading}</LoadingNote>}
      {items === null && loadFailed && <ErrorNote onRetry={() => void load()}>{APPOINTMENTS_TEXT.failed}</ErrorNote>}
      {items !== null && loadFailed && (
        <p role="status" className="text-sm text-amber-900">
          <span aria-hidden="true">⚠ </span>
          {REFRESH_FAILED_NOTE}
        </p>
      )}
      {items !== null && items.length === 0 && <EmptyNote>{APPOINTMENTS_TEXT.empty}</EmptyNote>}

      {upcoming.length > 0 && (
        <section aria-labelledby="upcoming-heading" className="space-y-3">
          <h2 id="upcoming-heading" className="text-lg font-bold text-slate-900">
            Upcoming
          </h2>
          {upcoming.map((a) => renderCard(a))}
        </section>
      )}
      {past.length > 0 && (
        <section aria-labelledby="past-heading" className="space-y-3">
          <h2 id="past-heading" className="text-lg font-bold text-slate-900">
            Past and cancelled
          </h2>
          {past.map((a) => renderCard(a))}
        </section>
      )}
    </div>
  );
}
