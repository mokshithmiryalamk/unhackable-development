import { describe, expect, it } from 'vitest';
import { PRELIMINARY_PORTAL_SNAPSHOT } from '../src/data/mockPortalData';
import type { PortalSnapshot, ScheduleItem } from '../src/types/portal';
import { resolveLiveEventState } from '../src/utils/eventLifecycle';

function makeSnapshot(overrides: Partial<PortalSnapshot> = {}): PortalSnapshot {
  return {
    ...PRELIMINARY_PORTAL_SNAPSHOT,
    ...overrides,
    event: {
      ...PRELIMINARY_PORTAL_SNAPSHOT.event,
      ...(overrides.event ?? {}),
    },
    timer: {
      ...PRELIMINARY_PORTAL_SNAPSHOT.timer,
      ...(overrides.timer ?? {}),
    },
  };
}

describe('resolveLiveEventState (Lifecycle & Now/Next Engine)', () => {
  const s1: ScheduleItem = {
    id: 'sch-1',
    title: 'Opening Keynote',
    dayLabel: 'Day 1',
    category: 'ceremony',
    startTimeIso: '2027-01-23T09:00:00+05:30',
    endTimeIso: '2027-01-23T10:00:00+05:30',
    location: 'Main Auditorium',
    status: 'upcoming',
    published: true,
    updatedAt: '2027-01-20T00:00:00Z',
  };

  const s2: ScheduleItem = {
    id: 'sch-2',
    title: 'Cybersecurity Workshop',
    dayLabel: 'Day 1',
    category: 'workshop',
    trackSlug: 'cybersecurity',
    startTimeIso: '2027-01-23T09:30:00+05:30',
    endTimeIso: '2027-01-23T11:00:00+05:30',
    location: 'Lab 204',
    status: 'upcoming',
    published: true,
    updatedAt: '2027-01-20T00:00:00Z',
  };

  const s3: ScheduleItem = {
    id: 'sch-3',
    title: 'Mid-Sprint Checkpoint',
    dayLabel: 'Day 1',
    category: 'deadline',
    startTimeIso: '2027-01-23T18:00:00+05:30',
    endTimeIso: '2027-01-23T19:00:00+05:30',
    location: 'Hacking Bays',
    status: 'upcoming',
    published: true,
    updatedAt: '2027-01-20T00:00:00Z',
  };

  it('resolves before-event state when now is prior to kickoff', () => {
    const snap = makeSnapshot({
      event: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.event,
        startDateIso: '2027-01-23T09:00:00+05:30',
        endDateIso: '2027-01-24T09:00:00+05:30',
        phaseOverride: 'auto',
      },
      timer: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.timer,
        startDateIso: '2027-01-23T09:00:00+05:30',
        endDateIso: '2027-01-24T09:00:00+05:30',
      },
      schedule: [s1, s2, s3],
    });

    const state = resolveLiveEventState(snap, Date.parse('2027-01-23T08:00:00+05:30'));
    expect(state.phase).toBe('before');
    expect(state.currentActivity).toBeNull();
    expect(state.nextActivity?.id).toBe('sch-1');
    expect(state.activeDeadline?.id).toBe('sch-3');
  });

  it('handles overlapping activities and picks active & next chronologically', () => {
    const snap = makeSnapshot({
      event: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.event,
        startDateIso: '2027-01-23T09:00:00+05:30',
        endDateIso: '2027-01-24T09:00:00+05:30',
        phaseOverride: 'auto',
      },
      timer: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.timer,
        startDateIso: '2027-01-23T09:00:00+05:30',
        endDateIso: '2027-01-24T09:00:00+05:30',
      },
      schedule: [s3, s2, s1],
    });

    const state = resolveLiveEventState(snap, Date.parse('2027-01-23T09:45:00+05:30'));
    expect(state.phase).toBe('during');
    expect(state.currentActivity?.id).toBe('sch-1');
    expect(state.nextActivity?.id).toBe('sch-3');
    expect(state.upcomingActivities.map((u) => u.id)).toEqual(['sch-3']);
  });

  it('respects organizer phase overrides and paused/extended timers', () => {
    const snap = makeSnapshot({
      event: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.event,
        startDateIso: '2027-01-23T09:00:00+05:30',
        endDateIso: '2027-01-24T09:00:00+05:30',
        phaseOverride: 'after',
      },
      timer: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.timer,
        startDateIso: '2027-01-23T09:00:00+05:30',
        endDateIso: '2027-01-24T09:00:00+05:30',
        isPaused: true,
        pausedRemainingMs: 3600_000,
        extensionMinutes: 30,
      },
      schedule: [s1],
    });

    const state = resolveLiveEventState(snap, Date.parse('2027-01-23T09:30:00+05:30'));
    expect(state.phase).toBe('after');
    expect(state.countdown.isPaused).toBe(true);
  });

  it('handles missing official timestamps safely without throwing', () => {
    const snap = makeSnapshot({
      event: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.event,
        startDateIso: undefined,
        endDateIso: undefined,
        phaseOverride: 'auto',
      },
      schedule: [],
    });

    const state = resolveLiveEventState(snap, Date.parse('2027-01-23T09:30:00+05:30'));
    expect(state.phase).toBe('before');
    expect(state.currentActivity).toBeNull();
    expect(state.nextActivity).toBeNull();
    expect(state.countdown.hasConfirmedSchedule).toBe(false);
  });
});
