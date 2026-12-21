import { useEffect, useState } from 'react';
import { CalendarClock, PauseCircle } from 'lucide-react';
import { RollingDigits } from '@/components/shared/RollingDigits';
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
    if (state.isPaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.isPaused]);

  // Provisional live countdown targeting 23 Jan 2027, 09:00 IST until exact kickoff time is confirmed
  if (!state.hasConfirmedSchedule) {
    const targetMs = Date.parse('2027-01-23T09:00:00+05:30');
    const diffMs = Math.max(0, targetMs - nowMs);
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    const provisionalUnits = [
      { label: 'Days', value: days },
      { label: 'Hrs', value: hours },
      { label: 'Min', value: minutes },
      { label: 'Sec', value: seconds },
    ];

    return (
      <div
        className={`rounded-xl border border-white/[0.12] bg-[#070B14]/85 backdrop-blur-md ${
          compact ? 'p-4' : 'p-5'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.18em] text-[#00E5FF] uppercase">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00E5FF] opacity-65" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00E5FF]" />
            </span>
            <span>Live Countdown</span>
          </span>
          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#94A3B8] uppercase">
            Est. 09:00 IST · Time Pending
          </span>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {provisionalUnits.map((u) => (
            <div
              key={u.label}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-2.5 text-center"
            >
              <div className="font-[family-name:var(--font-mono)] text-xl font-bold tracking-tight text-[#F7FAFF] tabular-nums sm:text-2xl">
                <RollingDigits value={String(u.value).padStart(2, '0')} />
              </div>
              <div className="mt-0.5 font-[family-name:var(--font-mono)] text-[9px] tracking-[0.16em] text-[#94A3B8] uppercase">
                {u.label}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#94A3B8]">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="h-3.5 w-3.5 text-[#00E5FF]" aria-hidden="true" />
            <span>{event.proposedDatesLabel}</span>
          </span>
          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#22C55E] uppercase">
            Date Confirmed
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
