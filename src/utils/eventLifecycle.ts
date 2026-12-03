import type { EventPhase, PortalSnapshot, ScheduleItem } from '@/types/portal';
import {
  computeMultiStageTimer,
  parseSafeTimestamp,
  resolveEventPhase,
} from '@/utils/countdown';

export interface LiveEventState {
  phase: EventPhase;
  phaseTitle: string;
  currentActivity: ScheduleItem | null;
  nextActivity: ScheduleItem | null;
  upcomingActivities: ScheduleItem[];
  activeDeadline: ScheduleItem | null;
  countdown: ReturnType<typeof computeMultiStageTimer>;
}

const PHASE_TITLES: Record<EventPhase, string> = {
  before: 'Pre-Event Preparation & Registration',
  during: 'Competition Live — 24-Hour Sprint',
  after: 'Event Concluded — Results & Archive',
};

export function resolveLiveEventState(
  snapshot: PortalSnapshot,
  nowMs = Date.now(),
): LiveEventState {
  const phase = resolveEventPhase(snapshot.event, snapshot.timer, nowMs);
  const countdown = computeMultiStageTimer(snapshot.event, snapshot.timer, nowMs);

  const publishedSchedule = [...snapshot.schedule]
    .filter((item) => item.published)
    .sort((a, b) => {
      const ta = parseSafeTimestamp(a.startTimeIso) ?? Number.MAX_SAFE_INTEGER;
      const tb = parseSafeTimestamp(b.startTimeIso) ?? Number.MAX_SAFE_INTEGER;
      return ta - tb;
    });

  let currentActivity: ScheduleItem | null =
    publishedSchedule.find((item) => item.status === 'ongoing' || item.isCurrentRound) ?? null;

  if (!currentActivity) {
    currentActivity =
      publishedSchedule.find((item) => {
        const start = parseSafeTimestamp(item.startTimeIso);
        const end = parseSafeTimestamp(item.endTimeIso);
        return start !== null && end !== null && nowMs >= start && nowMs <= end;
      }) ?? null;
  }

  const upcomingActivities = publishedSchedule.filter((item) => {
    if (item.id === currentActivity?.id) return false;
    if (item.status === 'completed') return false;
    const start = parseSafeTimestamp(item.startTimeIso);
    if (start !== null) return start > nowMs;
    return item.status === 'upcoming';
  });

  const nextActivity = upcomingActivities[0] ?? null;
  const activeDeadline =
    upcomingActivities.find((item) => item.category === 'deadline') ?? null;

  return {
    phase,
    phaseTitle: PHASE_TITLES[phase],
    currentActivity,
    nextActivity,
    upcomingActivities,
    activeDeadline,
    countdown,
  };
}
