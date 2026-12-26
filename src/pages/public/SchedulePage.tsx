import { useState } from 'react';
import { Bookmark, Calendar, CalendarPlus, Clock, Download, MapPin } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import { preferencesService } from '@/services/preferencesService';
import type { ScheduleCategory } from '@/types/portal';
import { formatIstTime } from '@/utils/format';
import {
  canExportScheduleItem,
  downloadFullScheduleIcs,
  downloadScheduleIcs,
} from '@/utils/ics';

const CATEGORIES: { id: 'all' | ScheduleCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ceremony', label: 'Ceremonies' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'deadline', label: 'Deadlines' },
  { id: 'evaluation', label: 'Evaluations' },
  { id: 'food', label: 'Meals' },
];

export function SchedulePage({ embedded = false }: { embedded?: boolean } = {}) {
  const { snapshot, currentActivity, nextActivity } = useLiveEventState();
  const { schedule, event } = snapshot;

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    preferencesService.getBookmarkedScheduleIds(),
  );
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ScheduleCategory>('all');
  const [dayFilter, setDayFilter] = useState<string>('all');

  const days = Array.from(new Set(schedule.map((item) => item.dayLabel)));

  const visibleSchedule = schedule.filter((item) => {
    if (showSavedOnly && !savedIds.includes(item.id)) return false;
    if (dayFilter !== 'all' && item.dayLabel !== dayFilter) return false;
    if (categoryFilter !== 'all' && (item.category ?? 'general') !== categoryFilter) {
      return false;
    }
    return true;
  });

  const visibleDays = Array.from(new Set(visibleSchedule.map((item) => item.dayLabel)));
  const hasExportableItems = visibleSchedule.some(canExportScheduleItem);

  const handleToggleBookmark = (id: string) => {
    setSavedIds(preferencesService.toggleScheduleBookmark(id));
  };

  const content = (
    <div className={embedded ? 'space-y-8' : 'mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8'}>
        {schedule.length > 0 && <EventCountdown compact />}

        {schedule.length > 0 && (
          <div className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Schedule view filter">
                <button
                  type="button"
                  onClick={() => setShowSavedOnly(false)}
                  className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                    !showSavedOnly
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                      : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  All Sessions ({schedule.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShowSavedOnly(true)}
                  className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                    showSavedOnly
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                      : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Saved ({savedIds.filter((id) => schedule.some((s) => s.id === id)).length})
                </button>
              </div>

              {hasExportableItems && (
                <button
                  type="button"
                  onClick={() => downloadFullScheduleIcs(visibleSchedule)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-well)] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] transition-colors hover:border-[var(--accent-secondary)]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export Full Schedule (.ICS)</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
              {days.length > 1 && (
                <select
                  aria-label="Filter by day"
                  value={dayFilter}
                  onChange={(e) => setDayFilter(e.target.value)}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                >
                  <option value="all">All Days</option>
                  {days.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              )}

              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`rounded px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] uppercase transition-colors ${
                    categoryFilter === cat.id
                      ? 'bg-[var(--accent-glow)] text-[var(--accent-secondary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {visibleSchedule.length === 0 ? (
          <EmptyState
            icon={Calendar}
            badgeText={showSavedOnly ? 'No Saved Sessions' : 'Schedule Coming Soon'}
            title={
              showSavedOnly
                ? 'No Bookmarked Activities Yet'
                : 'Official 24-Hour Schedule Pending Confirmation'
            }
            description={
              showSavedOnly
                ? 'Bookmark sessions from the full schedule to keep quick local access without an account.'
                : `The detailed session-by-session timeline for ${event.proposedDatesLabel} will be published here once confirmed by the ${event.institution} organizing committee.`
            }
          />
        ) : (
          <div className="space-y-12">
            {visibleDays.map((day) => {
              const items = visibleSchedule.filter((item) => item.dayLabel === day);
              return (
                <section key={day} aria-label={day}>
                  <h2 className="border-b border-[var(--border-hairline)] pb-3 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                    {day}
                  </h2>

                  <ol className="mt-6 space-y-4 border-l border-[var(--border-hairline)] pl-6">
                    {items.map((item) => {
                      const isSaved = savedIds.includes(item.id);
                      const exportable = canExportScheduleItem(item);
                      const isNow = currentActivity?.id === item.id;
                      const isNext = nextActivity?.id === item.id;

                      return (
                        <li
                          key={item.id}
                          className={`relative rounded-2xl border p-5 transition-colors ${
                            isNow
                              ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute top-6 -left-[31px] h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-canvas)] ${
                              isNow ? 'bg-[var(--accent-pulse)]' : 'bg-[var(--accent-primary)]'
                            }`}
                          />

                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                {isNow && <Badge tone="cyan">Now</Badge>}
                                {isNext && <Badge tone="electric">Next Up</Badge>}
                                {item.category && <Badge tone="neutral">{item.category}</Badge>}
                                {item.isUpdated && <Badge tone="amber">Time Updated</Badge>}
                                <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                                  {item.title}
                                </h3>
                              </div>
                              {item.description && (
                                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(item.id)}
                                aria-pressed={isSaved}
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                                  isSaved
                                    ? 'border-[var(--border-strong)] bg-[var(--accent-glow)] text-[var(--accent-secondary)]'
                                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                <Bookmark className="h-3 w-3" aria-hidden="true" />
                                <span>{isSaved ? 'Saved' : 'Save'}</span>
                              </button>

                              <button
                                type="button"
                                disabled={!exportable}
                                onClick={() => downloadScheduleIcs(item)}
                                title={
                                  exportable
                                    ? 'Download .ics calendar file'
                                    : 'Calendar export activates once schedule timing is confirmed'
                                }
                                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                <CalendarPlus className="h-3 w-3" aria-hidden="true" />
                                <span>Add .ICS</span>
                              </button>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-4 font-[family-name:var(--font-mono)] text-xs text-[var(--text-secondary)]">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                              {formatIstTime(item.startTimeIso)} – {formatIstTime(item.endTimeIso)}
                            </span>
                            {item.location && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                                {item.location}
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
        )}
    </div>
  );

  if (embedded) return content;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Event Timeline • IST (UTC+05:30)"
        title="Schedule"
        description={`Official timeline for ${event.name} (${event.proposedDatesLabel}) at ${event.venueName}. Filter by day or category, bookmark sessions locally, or export to your calendar.`}
      />
      {content}
    </PublicLayout>
  );
}

export default SchedulePage;
