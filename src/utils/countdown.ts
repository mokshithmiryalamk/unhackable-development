import type { EventMetadata, EventPhase, TimerConfig } from '@/types/portal';

export interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export interface MultiStageTimerState {
  phase: EventPhase;
  hasConfirmedSchedule: boolean;
  isPaused: boolean;
  activeLabel: string;
  countdown: CountdownBreakdown | null;
  eventProgressPercent: number;
  roundProgressPercent: number;
  submissionRemaining: CountdownBreakdown | null;
  resultsRemaining: CountdownBreakdown | null;
}

export function parseSafeTimestamp(iso?: string): number | null {
  if (!iso) return null;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? null : parsed;
}

export function breakDownMs(ms: number): CountdownBreakdown {
  const safe = Math.max(0, ms);
  const totalSeconds = Math.floor(safe / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, totalMs: safe };
}

export function resolveEventPhase(
  event: EventMetadata,
  timer: TimerConfig,
  nowMs = Date.now(),
): EventPhase {
  if (event.phaseOverride !== 'auto') {
    return event.phaseOverride;
  }

  const startMs = parseSafeTimestamp(timer.startDateIso ?? event.startDateIso);
  const endMs = parseSafeTimestamp(timer.endDateIso ?? event.endDateIso);

  if (startMs !== null && endMs !== null) {
    const adjustedEnd = endMs + timer.extensionMinutes * 60_000;
    if (nowMs < startMs) return 'before';
    if (nowMs <= adjustedEnd) return 'during';
    return 'after';
  }

  if (event.status === 'live' || event.status === 'judging') return 'during';
  if (event.status === 'completed') return 'after';
  return 'before';
}

export function computeMultiStageTimer(
  event: EventMetadata,
  timer: TimerConfig,
  nowMs = Date.now(),
): MultiStageTimerState {
  const phase = resolveEventPhase(event, timer, nowMs);
  const startMs = parseSafeTimestamp(timer.startDateIso ?? event.startDateIso);
  const endMs = parseSafeTimestamp(timer.endDateIso ?? event.endDateIso);
  const roundEndMs = parseSafeTimestamp(timer.roundDeadlineIso);
  const submissionMs = parseSafeTimestamp(timer.submissionDeadlineIso);
  const resultsMs = parseSafeTimestamp(timer.resultsAnnouncementIso);

  const extensionMs = Math.max(0, timer.extensionMinutes) * 60_000;
  const effectiveEndMs = endMs !== null ? endMs + extensionMs : null;

  const hasConfirmedSchedule = startMs !== null;

  if (timer.isPaused && typeof timer.pausedRemainingMs === 'number') {
    return {
      phase,
      hasConfirmedSchedule,
      isPaused: true,
      activeLabel: `${timer.currentRoundLabel} (Paused)`,
      countdown: breakDownMs(timer.pausedRemainingMs),
      eventProgressPercent: 0,
      roundProgressPercent: 0,
      submissionRemaining: null,
      resultsRemaining: null,
    };
  }

  let activeLabel: string;
  let countdown: CountdownBreakdown | null = null;
  let eventProgressPercent = 0;
  let roundProgressPercent = 0;

  if (phase === 'before') {
    activeLabel = 'Countdown to Kickoff';
    if (startMs !== null) {
      countdown = breakDownMs(Math.max(0, startMs - nowMs));
    }
  } else if (phase === 'during') {
    activeLabel = timer.currentRoundLabel || 'Sprint Remaining';
    const targetMs = roundEndMs ?? effectiveEndMs;
    if (targetMs !== null) {
      countdown = breakDownMs(Math.max(0, targetMs - nowMs));
    }
    if (startMs !== null && effectiveEndMs !== null && effectiveEndMs > startMs) {
      const elapsed = Math.max(0, nowMs - startMs);
      eventProgressPercent = Math.min(
        100,
        Math.round((elapsed / (effectiveEndMs - startMs)) * 100),
      );
    }
    if (startMs !== null && roundEndMs !== null && roundEndMs > startMs) {
      const elapsed = Math.max(0, nowMs - startMs);
      roundProgressPercent = Math.min(
        100,
        Math.round((elapsed / (roundEndMs - startMs)) * 100),
      );
    }
  } else {
    activeLabel = 'Event Concluded';
    eventProgressPercent = 100;
    roundProgressPercent = 100;
  }

  const submissionRemaining =
    submissionMs !== null && submissionMs > nowMs
      ? breakDownMs(submissionMs - nowMs)
      : null;

  const resultsRemaining =
    resultsMs !== null && resultsMs > nowMs
      ? breakDownMs(resultsMs - nowMs)
      : null;

  return {
    phase,
    hasConfirmedSchedule,
    isPaused: false,
    activeLabel,
    countdown,
    eventProgressPercent,
    roundProgressPercent,
    submissionRemaining,
    resultsRemaining,
  };
}
