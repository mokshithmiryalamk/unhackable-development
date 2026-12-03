import { useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import type { EventMetadata } from '@/types/portal';
import { formatIstDateTime } from '@/utils/format';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeRemaining(targetMs: number): CountdownParts | null {
  const diff = targetMs - Date.now();
  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export function EventCountdown({ event }: { event: EventMetadata }) {
  const startMs = event.startDateIso ? Date.parse(event.startDateIso) : NaN;
  const endMs = event.endDateIso ? Date.parse(event.endDateIso) : NaN;
  const hasValidStart = !Number.isNaN(startMs);
  const hasValidEnd = !Number.isNaN(endMs);

  const [, setTick] = useState(0);

  useEffect(() => {
    if (!hasValidStart) return;

    const intervalId = window.setInterval(() => {
      setTick((t) => (t + 1) % 60);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [hasValidStart]);

  if (!hasValidStart) {
    return (
      <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#062453]/35 p-6">
        <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs tracking-wider text-[#00C8F5] uppercase">
          <CalendarClock className="h-4 w-4" aria-hidden="true" />
          <span>Event Schedule Window</span>
        </div>
        <p className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
          {event.proposedDatesLabel}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#92B2D6]">
          Exact kickoff and closing times (IST) are pending official organizer confirmation.
          The live countdown will activate once verified timestamps are published.
        </p>
      </div>
    );
  }

  const remainingToStart = computeRemaining(startMs);
  const remainingToEnd = hasValidEnd ? computeRemaining(endMs) : null;

  if (!remainingToStart && remainingToEnd) {
    return (
      <div className="rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 p-6">
        <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-emerald-300 uppercase">
          Hackathon In Progress
        </span>
        <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
          {remainingToEnd.days}d {remainingToEnd.hours}h {remainingToEnd.minutes}m{' '}
          {remainingToEnd.seconds}s remaining
        </p>
        <p className="mt-1 text-xs text-[#DCEEFF]/80">
          Ends: {formatIstDateTime(event.endDateIso!)}
        </p>
      </div>
    );
  }

  if (!remainingToStart) {
    return (
      <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#062453]/35 p-6">
        <span className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[#92B2D6] uppercase">
          Event Concluded
        </span>
        <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
          {event.name} ({event.proposedDatesLabel})
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: remainingToStart.days },
    { label: 'Hours', value: remainingToStart.hours },
    { label: 'Mins', value: remainingToStart.minutes },
    { label: 'Secs', value: remainingToStart.seconds },
  ];

  return (
    <div className="rounded-xl border border-[#00C8F5]/30 bg-[#062453]/40 p-6">
      <div className="flex items-center justify-between">
        <span className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[#00C8F5] uppercase">
          Countdown to Kickoff
        </span>
        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#92B2D6]">
          {formatIstDateTime(event.startDateIso!)}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-lg border border-[#DCEEFF]/12 bg-[#03122E]/80 py-3 text-center"
          >
            <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF] tabular-nums">
              {String(unit.value).padStart(2, '0')}
            </div>
            <div className="mt-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#92B2D6] uppercase">
              {unit.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
