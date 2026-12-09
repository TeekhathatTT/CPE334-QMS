/**
 * F-12 Operator slots (Sprint 3 ui-spec §3; SRS FR-25, FR-30; AC-72).
 * Route: /operator/queues/:id/slots
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import {
  APPOINTMENT_STATUS_TEXT,
  bangkokDate,
  bangkokToIso,
  bookingErrorText,
  closeSlot,
  createSlot,
  formatRange,
  listOperatorAppointments,
  listOperatorSlots,
  type Appointment,
  type Slot,
} from '../api/appointments';
import { listAssignedQueues } from '../api/operator';
import { isSessionExpiredError } from '../api/queues';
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

export const SLOTS_TEXT = {
  loading: 'Loading slots...',
  empty: 'No slots on this date.',
  failed: "We couldn't load the slots. Please try again.",
  forbidden: 'You are not assigned to this queue.',
  required: 'Choose a date and a start time.',
  duration: 'Duration must be a whole number of minutes from 15 to 120.',
  capacity: 'Capacity must be a whole number from 1 to 20.',
  badRequest: 'Choose a start at least 60 minutes from now, a duration of 15–120 minutes and a capacity of 1–20.',
} as const;

const inputClass = `min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 ${focusRing}`;

function isWhole(value: string, min: number, max: number): boolean {
  if (!/^\d+$/.test(value.trim())) return false;
  const n = Number(value);
  return n >= min && n <= max;
}

export function OperatorSlotsPage() {
  const { id = '' } = useParams();
  const [queueName, setQueueName] = useState<string | null>(null);

  // Create form
  const [formDate, setFormDate] = useState(() => bangkokDate(1));
  const [formTime, setFormTime] = useState('10:00');
  const [duration, setDuration] = useState('30');
  const [capacity, setCapacity] = useState('4');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // List
  const [listDate, setListDate] = useState(() => bangkokDate(0));
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [closing, setClosing] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [closeError, setCloseError] = useState<string | null>(null);
  const mounted = useRef(true);
  const seq = useRef(0);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    listAssignedQueues()
      .then((queues) => {
        if (mounted.current) setQueueName(queues.find((q) => q.id === id)?.name ?? null);
      })
      .catch(() => undefined);
  }, [id]);

  const load = useCallback(
    async (date: string) => {
      const mySeq = ++seq.current;
      setLoadError(null);
      try {
        const [s, a] = await Promise.all([listOperatorSlots(id, date), listOperatorAppointments(id, date)]);
        if (!mounted.current || mySeq !== seq.current) return;
        setSlots(s);
        setAppointments(a);
      } catch (err) {
        if (!mounted.current || mySeq !== seq.current || isSessionExpiredError(err)) return;
        setSlots(null);
        setLoadError(err instanceof ApiError && err.status === 403 ? SLOTS_TEXT.forbidden : SLOTS_TEXT.failed);
      }
    },
    [id]
  );

  useEffect(() => {
    if (listDate) {
      setSlots(null);
      void load(listDate);
    }
  }, [listDate, load]);

  async function onCreate(event: React.FormEvent) {
    event.preventDefault();
    setNotice(null);
    if (!formDate || !formTime) return setFormError(SLOTS_TEXT.required);
    if (!isWhole(duration, 15, 120)) return setFormError(SLOTS_TEXT.duration);
    if (!isWhole(capacity, 1, 20)) return setFormError(SLOTS_TEXT.capacity);
    setFormError(null);
    setCreating(true);
    try {
      await createSlot(id, {
        startsAt: bangkokToIso(formDate, formTime),
        durationMinutes: Number(duration),
        capacity: Number(capacity),
      });
      if (!mounted.current) return;
      setNotice(`Slot created for ${formTime} on ${formDate}.`);
      if (listDate === formDate) {
        void load(formDate);
      } else {
        setListDate(formDate);
      }
    } catch (err) {
      if (!mounted.current || isSessionExpiredError(err)) return;
      if (err instanceof ApiError && err.status === 400) setFormError(SLOTS_TEXT.badRequest);
      else if (err instanceof ApiError && err.status === 403) setFormError(SLOTS_TEXT.forbidden);
      else setFormError(bookingErrorText(err, 'slot'));
    } finally {
      if (mounted.current) setCreating(false);
    }
  }

  async function onClose(s: Slot) {
    const range = formatRange(s.startsAt, s.endsAt);
    setClosing(s.id);
    setNotice(null);
    setCloseError(null);
    try {
      await closeSlot(s.id);
      if (!mounted.current) return;
      setNotice(`Slot ${range} is closed to new bookings.`);
      await load(listDate);
    } catch (err) {
      if (!mounted.current || isSessionExpiredError(err)) return;
      setCloseError(bookingErrorText(err, 'slot'));
    } finally {
      if (mounted.current) setClosing(null);
    }
  }

  const title = queueName ? `${queueName} — Appointment slots` : 'Appointment slots';

  return (
    <div className="space-y-6">
      <div>
        <Link tabIndex={0} to={`/operator/queues/${encodeURIComponent(id)}`} className={linkClass}>
          <span aria-hidden="true">←&nbsp;</span>Back to queue
        </Link>
      </div>
      <h1 className="break-words text-2xl font-bold text-slate-900">{title}</h1>
      <p className="text-sm text-slate-600">Times are in Asia/Bangkok. A new slot must start at least 60 minutes from now.</p>

      <form
        onSubmit={onCreate}
        noValidate
        aria-label="Create a slot"
        className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-5 sm:items-end"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="slot-date" className="text-sm font-medium text-slate-800">
            Date
          </label>
          <input id="slot-date" type="date" value={formDate} min={bangkokDate(0)} onChange={(e) => setFormDate(e.target.value)} className={inputClass} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="slot-time" className="text-sm font-medium text-slate-800">
            Start time
          </label>
          <input id="slot-time" type="time" value={formTime} onChange={(e) => setFormTime(e.target.value)} className={inputClass} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="slot-duration" className="text-sm font-medium text-slate-800">
            Duration (minutes)
          </label>
          <input
            id="slot-duration"
            type="number"
            inputMode="numeric"
            min={15}
            max={120}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="slot-capacity" className="text-sm font-medium text-slate-800">
            Capacity
          </label>
          <input
            id="slot-capacity"
            type="number"
            inputMode="numeric"
            min={1}
            max={20}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={creating} className={primaryButtonClass}>
          {creating ? (
            <>
              <Spinner />
              Creating...
            </>
          ) : (
            'Create slot'
          )}
        </button>
      </form>
      {formError && <ErrorNote>{formError}</ErrorNote>}
      {notice && (
        <p role="status" className="rounded-lg border border-green-300 bg-green-50 p-3 font-medium text-green-900">
          {notice}
        </p>
      )}

      <section aria-labelledby="slots-heading" className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="slots-heading" className="text-lg font-bold text-slate-900">
            Slots
          </h2>
          <div className="flex flex-col gap-1">
            <label htmlFor="slots-list-date" className="text-sm font-medium text-slate-800">
              Show slots for
            </label>
            <input id="slots-list-date" type="date" value={listDate} onChange={(e) => setListDate(e.target.value)} className={inputClass} />
          </div>
        </div>
        {closeError && <ErrorNote>{closeError}</ErrorNote>}
        {slots === null && !loadError && <LoadingNote>{SLOTS_TEXT.loading}</LoadingNote>}
        {loadError && (
          <ErrorNote onRetry={loadError === SLOTS_TEXT.forbidden ? undefined : () => void load(listDate)}>{loadError}</ErrorNote>
        )}
        {slots !== null && slots.length === 0 && <EmptyNote>{SLOTS_TEXT.empty}</EmptyNote>}
        {slots !== null && slots.length > 0 && (
          <ul aria-label="Slots" className="space-y-3">
            {slots.map((s) => {
              const range = formatRange(s.startsAt, s.endsAt);
              const booked = appointments.filter((a) => a.slotId === s.id);
              return (
                <li key={s.id} aria-label={range} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-lg font-semibold text-slate-900">{range}</p>
                      <p className="text-sm text-slate-700">
                        <span>{`${s.bookedCount ?? 0} of ${s.capacity} booked`}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-medium">{s.status === 'OPEN' ? 'Open' : 'Closed'}</span>
                      </p>
                    </div>
                    {s.status === 'OPEN' && (
                      <button
                        type="button"
                        onClick={() => void onClose(s)}
                        disabled={closing !== null}
                        aria-label={`Close slot ${range}`}
                        className={secondaryButtonClass}
                      >
                        {closing === s.id ? (
                          <>
                            <Spinner />
                            Closing...
                          </>
                        ) : (
                          'Close slot'
                        )}
                      </button>
                    )}
                  </div>
                  {booked.length > 0 && (
                    <ul className="space-y-1 border-t border-slate-100 pt-2 text-sm text-slate-700">
                      {booked.map((a) => (
                        <li key={a.id} className="flex flex-wrap justify-between gap-2">
                          <span className="break-all">Customer {a.customerId ? `${a.customerId.slice(0, 8)}…` : ''}</span>
                          <span className="font-medium">{APPOINTMENT_STATUS_TEXT[a.effectiveStatus]}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
