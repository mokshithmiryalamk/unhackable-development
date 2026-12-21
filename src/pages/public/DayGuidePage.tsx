import { useState } from 'react';
import { ArrowRight, CalendarClock, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ROUTES } from '@/config/routes';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import type { ScheduleCategory } from '@/types/portal';
import { formatIstTime } from '@/utils/format';

const CATEGORY_TONE: Record<ScheduleCategory, BadgeTone> = {
  ceremony: 'cyan',
  workshop: 'electric',
  deadline: 'amber',
  evaluation: 'emerald',
  food: 'neutral',
  general: 'neutral',
};

export function DayGuidePage() {
  const { snapshot, currentActivity, nextActivity } = useLiveEventState();
  const { event, venue, schedule } = snapshot;
  const [activeDay, setActiveDay] = useState('');

  const days = Array.from(new Set(schedule.map((item) => item.dayLabel)));
  const selectedDay = activeDay && days.includes(activeDay) ? activeDay : days[0];
  const dayItems = schedule
    .filter((item) => item.dayLabel === selectedDay)
    .sort((a, b) => Date.parse(a.startTimeIso) - Date.parse(b.startTimeIso));

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Event Day Guide • IST"
        title="Day Guide"
        description={`Everything happening on the day — timings, rooms and checkpoints for ${event.name} at ${venue.campusName}.`}
      />

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Date
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
              {event.proposedDatesLabel}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Venue
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
              {venue.campusName}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Format
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
              {event.durationHours}-hour hackathon
            </p>
          </div>
        </div>

        {schedule.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            badgeText="Timings Pending"
            title="Day Timings Not Published Yet"
            description={`The detailed run of show for ${event.proposedDatesLabel} will be published here once confirmed by the organizing committee. Check official announcements for updates.`}
            actionLabel="Read Official Announcements"
            actionTo={ROUTES.ANNOUNCEMENTS}
          />
        ) : (
          <>
            {days.length > 1 && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select event day">
                {days.map((day) => (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={selectedDay === day}
                    onClick={() => setActiveDay(day)}
                    className={`rounded-md px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                      selectedDay === day
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                        : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            )}

            <ol className="space-y-3">
              {dayItems.map((item) => {
                const isNow = currentActivity?.id === item.id;
                const isNext = nextActivity?.id === item.id;
                return (
                  <li
                    key={item.id}
                    className={`rounded-2xl border p-4 sm:p-5 ${
                      isNow
                        ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-secondary)]">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatIstTime(item.startTimeIso)} – {formatIstTime(item.endTimeIso)}
                          </span>
                          {isNow && <Badge tone="cyan">Now</Badge>}
                          {isNext && <Badge tone="electric">Next Up</Badge>}
                          {item.category && (
                            <Badge tone={CATEGORY_TONE[item.category] ?? 'neutral'}>
                              {item.category}
                            </Badge>
                          )}
                          {item.isUpdated && <Badge tone="amber">Time Updated</Badge>}
                        </div>
                        <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </h2>
                        {item.description && (
                          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                            {item.description}
                          </p>
                        )}
                      </div>
                      {item.location && (
                        <span className="inline-flex shrink-0 items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                          <MapPin className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
              <p className="text-xs text-[var(--text-muted)]">
                All timings are in IST (UTC+05:30). Subject to organizer updates.
              </p>
              <Link
                to={ROUTES.SCHEDULE}
                className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
              >
                <span>Full schedule, bookmarks &amp; .ics export</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}

export default DayGuidePage;
