import { useEffect, useState } from 'react';
import { CalendarClock, PauseCircle } from 'lucide-react';
import { usePortalContent } from '@/hooks/usePortalContent';
import { computeMultiStageTimer } from '@/utils/countdown';
import { formatIstDateTime } from '@/utils/format';

interface EventCountdownProps {
  compact?: boolean;
}

/**
 * Centralized multi-stage countdown component.
 * Uses explicit backend/config timestamps when confirmed, and displays a
 * provisional date-only countdown (without inventing midnight) until kickoff time is confirmed.
 */
export function EventCountdown({ compact = false }: EventCountdownProps) {
  const { snapshot } = usePortalContent();
  const { event, timer } = snapshot;
  const [nowMs, setNowMs] = useState(() => Date.now());

  const state = computeMultiStageTimer(event, timer, nowMs);

  useEffect(() => {
    if (!state.hasConfirmedSchedule || state.isPaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.hasConfirmedSchedule, state.isPaused]);

  // Provisional date-only window when exact kickoff time is unconfirmed
  if (!state.hasConfirmedSchedule) {
    const targetDayMs = Date.parse('2027-01-23T00:00:00+05:30');
    const approxDays = Math.max(0, Math.ceil((targetDayMs - nowMs) / 86_400_000));

    return (
      <div
        className={`rounded-xl border border-[#DCEEFF]/15 bg-[#04173A]/75 ${
          compact ? 'p-4' : 'p-6'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] tracking-wider text-[#00C8F5] uppercase">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            <span>Provisional Date Countdown</span>
          </span>
          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
            Exact IST Time Pending
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <div className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF] tabular-nums">
              {approxDays} Days
            </div>
            <p className="mt-1 text-xs text-[#93B4D8]">
              Target Dates: {event.proposedDatesLabel}
            </p>
          </div>
          <span className="rounded border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-amber-200 uppercase">
            Preliminary
          </span>
        </div>
      </div>
    );
  }

  const parts = state.countdown;
  const units = parts
    ? [
        { label: 'Days', value: parts.days },
        { label: 'Hours', value: parts.hours },
        { label: 'Mins', value: parts.minutes },
        { label: 'Secs', value: parts.seconds },
      ]
    : [];

  return (
    <div
      className={`rounded-xl border border-[#00C8F5]/35 bg-[#04173A]/85 ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-wider text-[#00C8F5] uppercase">
          {state.isPaused && <PauseCircle className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />}
          <span>{state.activeLabel}</span>
        </span>
        {(timer.startDateIso ?? event.startDateIso) && (
          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8]">
            {formatIstDateTime((timer.startDateIso ?? event.startDateIso)!)}
          </span>
        )}
      </div>

      {units.length > 0 && (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {units.map((u) => (
            <div
              key={u.label}
              className="rounded-lg border border-[#DCEEFF]/12 bg-[#020817]/80 py-2.5 text-center"
            >
              <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF] tabular-nums">
                {String(u.value).padStart(2, '0')}
              </div>
              <div className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                {u.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {state.phase === 'during' && (
        <div className="mt-4">
          <div className="flex justify-between font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8]">
            <span>Sprint Progress</span>
            <span>{state.eventProgressPercent}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#020817]">
            <div
              className="h-full bg-gradient-to-r from-[#0878F9] to-[#00C8F5]"
              style={{ width: `${state.eventProgressPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
