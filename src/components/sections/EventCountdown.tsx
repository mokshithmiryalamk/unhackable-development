import { Fragment, useEffect, useState } from 'react';
import { usePortalContent } from '@/hooks/usePortalContent';
import { computeMultiStageTimer } from '@/utils/countdown';

interface EventCountdownProps {
  compact?: boolean;
  className?: string;
}

interface CountdownUnit {
  label: string;
  short: string;
  value: number;
}

/** 5×7 dot-matrix glyphs for 0–9. */
const DIGIT_BITMAPS: Record<string, string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
};

const DOT_SPEC = {
  compact: {
    dot: 'h-1 w-1 rounded-[1.5px]',
    gridGap: 'gap-px',
    digitGap: 'gap-[3px]',
    colonGap: 'gap-[9px]',
    rowHeight: 'h-[34px]',
  },
  regular: {
    dot: 'h-[5px] w-[5px] rounded-[2px]',
    gridGap: 'gap-0.5',
    digitGap: 'gap-1',
    colonGap: 'gap-3',
    rowHeight: 'h-[47px]',
  },
} as const;

function DotDigit({ char, compact }: { char: string; compact: boolean }) {
  const bitmap = DIGIT_BITMAPS[char] ?? DIGIT_BITMAPS['0'];
  const spec = compact ? DOT_SPEC.compact : DOT_SPEC.regular;

  return (
    <span
      className={`grid shrink-0 grid-cols-5 ${spec.gridGap}`}
      aria-hidden="true"
    >
      {bitmap.flatMap((row, rowIndex) =>
        row.split('').map((bit, colIndex) => (
          <span
            key={`${rowIndex}-${colIndex}`}
            className={`${spec.dot} ${bit === '1' ? 'uh-dot-on' : 'uh-dot-off'}`}
          />
        )),
      )}
    </span>
  );
}

function DotColon({ compact }: { compact: boolean }) {
  const spec = compact ? DOT_SPEC.compact : DOT_SPEC.regular;

  return (
    <span
      aria-hidden="true"
      className={`uh-colon flex shrink-0 flex-col justify-center ${spec.colonGap} ${spec.rowHeight}`}
    >
      <span className={`${spec.dot} uh-dot-on`} />
      <span className={`${spec.dot} uh-dot-on`} />
    </span>
  );
}

interface CountdownDigitsProps {
  units: CountdownUnit[];
  paused?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Dot-matrix LED countdown: DD : HH : MM : SS rendered as 5×7 dot grids
 * with lit/unlit cells inside a small content-hugging pill.
 */
function CountdownDigits({
  units,
  paused = false,
  compact = false,
  className = '',
}: CountdownDigitsProps) {
  const spec = compact ? DOT_SPEC.compact : DOT_SPEC.regular;

  return (
    <div
      className={`inline-flex w-fit items-start ${
        compact
          ? 'gap-2.5 bg-transparent p-0 sm:rounded-xl sm:border sm:border-[var(--border-hairline)] sm:bg-[var(--bg-surface)]/85 sm:px-3.5 sm:py-2.5 sm:shadow-[var(--panel-shadow)] sm:backdrop-blur-md'
          : 'gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-4 py-3 shadow-[var(--panel-shadow)] backdrop-blur-md'
      } ${paused ? 'text-[#F59E0B]' : 'text-[var(--text-primary)]'} ${className}`}
    >
      {units.map((unit, index) => {
        const chars = String(unit.value).padStart(2, '0').split('');
        return (
          <Fragment key={unit.label}>
            {index > 0 && <DotColon compact={compact} />}
            <span
              role="img"
              aria-label={`${unit.value} ${unit.label}`}
              className="flex flex-col items-center gap-1.5"
            >
              <span className={`inline-flex items-center ${spec.digitGap}`}>
                {chars.map((char, digitIndex) => (
                  <DotDigit key={digitIndex} char={char} compact={compact} />
                ))}
              </span>
              <span
                aria-hidden="true"
                className={`font-[family-name:var(--font-mono)] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase ${
                  compact ? 'text-[8px]' : 'text-[9px]'
                }`}
              >
                {unit.short}
              </span>
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}

/**
 * Centralized multi-stage countdown component aligned with our minimalist
 * obsidian/steel/sapphire dark mode and Daylight light mode tokens.
 */
export function EventCountdown({ compact = false, className = '' }: EventCountdownProps) {
  const { snapshot } = usePortalContent();
  const { event, timer } = snapshot;
  const [nowMs, setNowMs] = useState(() => Date.now());

  const state = computeMultiStageTimer(event, timer, nowMs);

  useEffect(() => {
    if (state.isPaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.isPaused]);

  if (!state.hasConfirmedSchedule) {
    const targetMs = Date.parse('2027-01-23T09:00:00+05:30');
    const diffMs = Math.max(0, targetMs - nowMs);
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    const provisionalUnits: CountdownUnit[] = [
      { label: 'days', short: 'Days', value: days },
      { label: 'hours', short: 'Hrs', value: hours },
      { label: 'minutes', short: 'Min', value: minutes },
      { label: 'seconds', short: 'Sec', value: seconds },
    ];

    return <CountdownDigits units={provisionalUnits} compact={compact} className={className} />;
  }

  const parts = state.countdown;
  const units: CountdownUnit[] = parts
    ? [
        { label: 'days', short: 'Days', value: parts.days },
        { label: 'hours', short: 'Hrs', value: parts.hours },
        { label: 'minutes', short: 'Min', value: parts.minutes },
        { label: 'seconds', short: 'Sec', value: parts.seconds },
      ]
    : [];

  return (
    <CountdownDigits
      units={units}
      paused={state.isPaused}
      compact={compact}
      className={className}
    />
  );
}
