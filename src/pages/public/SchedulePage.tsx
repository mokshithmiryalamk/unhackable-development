import { Calendar, Clock, MapPin } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatIstTime } from '@/utils/format';

export function SchedulePage() {
  const { snapshot } = usePortalContent();
  const { schedule, event } = snapshot;

  const days = Array.from(new Set(schedule.map((item) => item.dayLabel)));

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="24-Hour Timeline // Asia/Kolkata (IST)"
        title="Event Schedule"
        description={`Official timeline for ${event.name} (${event.proposedDatesLabel}) at ${event.venueName}. All timings are formatted in India Standard Time (IST).`}
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {schedule.length === 0 ? (
          <EmptyState
            icon={Calendar}
            badgeText="Schedule Coming Soon"
            title="Official 24-Hour Schedule Pending Confirmation"
            description={`The detailed session-by-session timeline for ${event.proposedDatesLabel} will be published here once confirmed by the ${event.institution} organizing committee.`}
          />
        ) : (
          <div className="space-y-12">
            {days.map((day) => {
              const items = schedule.filter((item) => item.dayLabel === day);
              return (
                <section key={day} aria-label={day}>
                  <h2 className="border-b border-[#DCEEFF]/15 pb-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {day}
                  </h2>

                  <ol className="mt-6 space-y-4 border-l border-[#DCEEFF]/15 pl-6">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className={`relative rounded-xl border p-5 ${
                          item.isCurrentRound
                            ? 'border-[#00C8F5]/55 bg-[#062453]/60'
                            : 'border-[#DCEEFF]/12 bg-[#04173A]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-[#03122E] ${
                            item.status === 'ongoing'
                              ? 'bg-[#10B981]'
                              : item.status === 'completed'
                                ? 'bg-[#92B2D6]'
                                : 'bg-[#00C8F5]'
                          }`}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatIstTime(item.startTimeIso)} – {formatIstTime(item.endTimeIso)} IST
                          </span>

                          <div className="flex items-center gap-2">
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
                          <p className="mt-1.5 text-sm text-[#92B2D6]">{item.description}</p>
                        )}

                        {item.location && (
                          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#DCEEFF]/80">
                            <MapPin className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
                            {item.location}
                          </p>
                        )}
                      </li>
                    ))}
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
