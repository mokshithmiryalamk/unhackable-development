import { useState } from 'react';
import { AlertTriangle, Megaphone, Pin } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { AnnouncementPriority } from '@/types/portal';
import { formatIstDateTime } from '@/utils/format';

export function UpdatesPage() {
  const { snapshot } = usePortalContent();
  const [filter, setFilter] = useState<'all' | AnnouncementPriority>('all');

  const sorted = [...snapshot.announcements].sort((a, b) => {
    const rank = { emergency: 0, pinned: 1, normal: 2 };
    if (rank[a.priority] !== rank[b.priority]) {
      return rank[a.priority] - rank[b.priority];
    }
    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });

  const filtered =
    filter === 'all' ? sorted : sorted.filter((item) => item.priority === filter);

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={
          snapshot.source === 'remote'
            ? 'Live Synchronized Feed'
            : 'Preliminary Local Feed'
        }
        title="Announcements & Updates"
        description="Official notices, schedule advisories, and emergency alerts published by the UNHACKABLE 2027 organizing team."
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div
          className="mb-8 flex flex-wrap items-center justify-between gap-4"
          role="group"
          aria-label="Filter announcements by priority"
        >
          <div className="flex flex-wrap gap-2">
            {(['all', 'pinned', 'emergency'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                  filter === option
                    ? 'bg-[#0878F9] text-[#F7FAFF]'
                    : 'border border-[#DCEEFF]/15 bg-[#04173A] text-[#92B2D6] hover:text-[#F7FAFF]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <span className="font-[family-name:var(--font-mono)] text-xs text-[#92B2D6]">
            Last synced: {formatIstDateTime(snapshot.lastUpdatedAt)}
          </span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            badgeText="No Matching Updates"
            title="No Announcements Published"
            description="There are currently no announcements in this category. Organizer notices will appear here once published."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => {
              const isEmergency = item.priority === 'emergency';
              const isPinned = item.priority === 'pinned';

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-6 ${
                    isEmergency
                      ? 'border-[#EF4444]/45 bg-[#EF4444]/10'
                      : isPinned
                        ? 'border-[#00C8F5]/35 bg-[#062453]/45'
                        : 'border-[#DCEEFF]/12 bg-[#04173A]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase ${
                        isEmergency
                          ? 'text-red-300'
                          : isPinned
                            ? 'text-[#00C8F5]'
                            : 'text-[#DCEEFF]'
                      }`}
                    >
                      {isEmergency ? (
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : isPinned ? (
                        <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {item.priority}
                    </span>
                    <time
                      dateTime={item.updatedAt}
                      className="font-[family-name:var(--font-mono)] text-xs text-[#92B2D6]"
                    >
                      {formatIstDateTime(item.updatedAt)}
                    </time>
                  </div>

                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#DCEEFF]/85">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default UpdatesPage;
