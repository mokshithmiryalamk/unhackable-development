import { useState } from 'react';
import { Bookmark, Calendar, CalendarPlus, Clock, MapPin } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';
import { preferencesService } from '@/services/preferencesService';
import { formatIstTime } from '@/utils/format';
import { canExportScheduleItem, downloadScheduleIcs } from '@/utils/ics';

export function SchedulePage() {
  const { snapshot } = usePortalContent();
  const { schedule, event } = snapshot;
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    preferencesService.getBookmarkedScheduleIds(),
  );
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const visibleSchedule = showSavedOnly
    ? schedule.filter((item) => savedIds.includes(item.id))
    : schedule;

  const days = Array.from(new Set(visibleSchedule.map((item) => item.dayLabel)));

  const handleToggleBookmark = (id: string) => {
    setSavedIds(preferencesService.toggleScheduleBookmark(id));
  };

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="24-Hour Timeline // Asia/Kolkata (IST)"
        title="Event Schedule"
        description={`Official timeline for ${event.name} (${event.proposedDatesLabel}) at ${event.venueName}. Bookmark key sessions locally or export confirmed activities to your calendar.`}
      />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <EventCountdown compact />

        {schedule.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2" role="group" aria-label="Schedule filter">
              <button
                type="button"
                onClick={() => setShowSavedOnly(false)}
                className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase ${
                  !showSavedOnly
                    ? 'bg-[#0878F9] text-[#F7FAFF]'
                    : 'border border-[#DCEEFF]/15 bg-[#03122E] text-[#93B4D8]'
                }`}
              >
                All Sessions ({schedule.length})
              </button>
              <button
                type="button"
                onClick={() => setShowSavedOnly(true)}
                className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase ${
                  showSavedOnly
                    ? 'bg-[#0878F9] text-[#F7FAFF]'
                    : 'border border-[#DCEEFF]/15 bg-[#03122E] text-[#93B4D8]'
                }`}
              >
                Saved ({savedIds.filter((id) => schedule.some((s) => s.id === id)).length})
              </button>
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
            {days.map((day) => {
              const items = visibleSchedule.filter((item) => item.dayLabel === day);
              return (
                <section key={day} aria-label={day}>
                  <h2 className="border-b border-[#DCEEFF]/15 pb-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {day}
                  </h2>

                  <ol className="mt-6 space-y-4 border-l border-[#DCEEFF]/15 pl-6">
                    {items.map((item) => {
                      const isSaved = savedIds.includes(item.id);
                      const exportable = canExportScheduleItem(item);

                      return (
                        <li
                          key={item.id}
                          className={`relative rounded-xl border p-5 ${
                            item.isCurrentRound
                              ? 'border-[#00C8F5]/55 bg-[#062453]/60'
                              : 'border-[#DCEEFF]/12 bg-[#03122E]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-[#020817] ${
                              item.status === 'ongoing'
                                ? 'bg-[#10B981]'
                                : item.status === 'completed'
                                  ? 'bg-[#93B4D8]'
                                  : 'bg-[#00C8F5]'
                            }`}
                          />

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {formatIstTime(item.startTimeIso)} –{' '}
                              {formatIstTime(item.endTimeIso)} IST
                            </span>

                            <div className="flex flex-wrap items-center gap-2">
                              {item.isUpdated && (
                                <span className="rounded bg-[#F59E0B]/15 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-amber-200 uppercase">
                                  Updated
                                </span>
                              )}
                              <span className="rounded border border-[#DCEEFF]/15 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#DCEEFF] uppercase">
                                {item.status}
                              </span>
                            </div>
                          </div>

                          <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[#F7FAFF]">
                            {item.title}
                          </h3>

                          {item.description && (
                            <p className="mt-1.5 text-sm text-[#93B4D8]">
                              {item.description}
                            </p>
                          )}

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCEEFF]/10 pt-3">
                            {item.location ? (
                              <p className="inline-flex items-center gap-1.5 text-xs text-[#DCEEFF]/80">
                                <MapPin
                                  className="h-3.5 w-3.5 text-[#00C8F5]"
                                  aria-hidden="true"
                                />
                                {item.location}
                              </p>
                            ) : (
                              <span />
                            )}

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(item.id)}
                                aria-pressed={isSaved}
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] transition-colors ${
                                  isSaved
                                    ? 'border-[#00C8F5] bg-[#00C8F5]/15 text-[#00C8F5]'
                                    : 'border-[#DCEEFF]/15 text-[#93B4D8] hover:text-[#F7FAFF]'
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
                                className="inline-flex items-center gap-1.5 rounded-md border border-[#DCEEFF]/15 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#DCEEFF] transition-colors hover:border-[#00C8F5] disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                <CalendarPlus className="h-3 w-3" aria-hidden="true" />
                                <span>Add .ICS</span>
                              </button>
                            </div>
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
    </PublicLayout>
  );
}

export default SchedulePage;
