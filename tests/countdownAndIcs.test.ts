import { describe, expect, it } from 'vitest';
import { PRELIMINARY_PORTAL_SNAPSHOT } from '../src/data/mockPortalData';
import { computeMultiStageTimer, resolveEventPhase } from '../src/utils/countdown';
import { buildScheduleIcsContent, canExportScheduleItem } from '../src/utils/ics';

describe('Multi-stage countdown & event lifecycle', () => {
  it('handles unconfirmed kickoff times without inventing midnight', () => {
    const state = computeMultiStageTimer(
      PRELIMINARY_PORTAL_SNAPSHOT.event,
      PRELIMINARY_PORTAL_SNAPSHOT.timer,
      Date.parse('2026-12-03T12:00:00+05:30'),
    );
    expect(state.hasConfirmedSchedule).toBe(false);
    expect(state.countdown).toBeNull();
    expect(state.phase).toBe('before');
  });

  it('computes positive countdown during before phase when confirmed', () => {
    const start = '2027-01-23T09:00:00+05:30';
    const end = '2027-01-24T09:00:00+05:30';
    const now = Date.parse('2027-01-22T09:00:00+05:30');

    const state = computeMultiStageTimer(
      { ...PRELIMINARY_PORTAL_SNAPSHOT.event, startDateIso: start, endDateIso: end },
      { ...PRELIMINARY_PORTAL_SNAPSHOT.timer, startDateIso: start, endDateIso: end },
      now,
    );

    expect(state.hasConfirmedSchedule).toBe(true);
    expect(state.phase).toBe('before');
    expect(state.countdown?.days).toBe(1);
    expect(state.countdown?.hours).toBe(0);
  });

  it('computes progress and respects extensionMinutes during sprint', () => {
    const start = '2027-01-23T09:00:00+05:30';
    const end = '2027-01-24T09:00:00+05:30';
    const now = Date.parse('2027-01-23T21:00:00+05:30'); // 12h elapsed of 24h

    const state = computeMultiStageTimer(
      { ...PRELIMINARY_PORTAL_SNAPSHOT.event, startDateIso: start, endDateIso: end },
      {
        ...PRELIMINARY_PORTAL_SNAPSHOT.timer,
        startDateIso: start,
        endDateIso: end,
        extensionMinutes: 0,
      },
      now,
    );

    expect(state.phase).toBe('during');
    expect(state.eventProgressPercent).toBe(50);
  });

  it('preserves paused state and supports manual organizer phaseOverride', () => {
    const phase = resolveEventPhase(
      { ...PRELIMINARY_PORTAL_SNAPSHOT.event, phaseOverride: 'after' },
      PRELIMINARY_PORTAL_SNAPSHOT.timer,
    );
    expect(phase).toBe('after');

    const paused = computeMultiStageTimer(
      PRELIMINARY_PORTAL_SNAPSHOT.event,
      {
        ...PRELIMINARY_PORTAL_SNAPSHOT.timer,
        isPaused: true,
        pausedRemainingMs: 120_000,
      },
    );
    expect(paused.isPaused).toBe(true);
    expect(paused.countdown?.minutes).toBe(2);
  });
});

describe('Schedule .ics calendar export', () => {
  it('blocks export when schedule item is unconfirmed', () => {
    const unconfirmed = {
      id: 's1',
      title: 'Opening Ceremony',
      dayLabel: 'Day 1',
      startTimeIso: '2027-01-23T09:00:00+05:30',
      endTimeIso: '2027-01-23T10:00:00+05:30',
      status: 'upcoming' as const,
      isConfirmed: false,
      published: true,
      updatedAt: '2026-12-03T09:00:00+05:30',
    };
    expect(canExportScheduleItem(unconfirmed)).toBe(false);
  });

  it('generates valid VCALENDAR payload for confirmed items', () => {
    const confirmed = {
      id: 's2',
      title: 'Hackathon Kickoff',
      dayLabel: 'Day 1',
      startTimeIso: '2027-01-23T09:00:00+05:30',
      endTimeIso: '2027-01-23T10:00:00+05:30',
      location: 'Main Auditorium',
      status: 'upcoming' as const,
      isConfirmed: true,
      published: true,
      updatedAt: '2026-12-03T09:00:00+05:30',
    };
    expect(canExportScheduleItem(confirmed)).toBe(true);
    const ics = buildScheduleIcsContent(confirmed);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('SUMMARY:Hackathon Kickoff');
    expect(ics).toContain('LOCATION:Main Auditorium');
    expect(ics).toContain('END:VCALENDAR');
  });
});
