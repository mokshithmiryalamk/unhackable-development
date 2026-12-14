import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Megaphone, Pin, Search } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { preferencesService } from '@/services/preferencesService';
import type { AnnouncementPriority } from '@/types/portal';
import { formatIstDateTime } from '@/utils/format';

export function UpdatesPage() {
  const { snapshot } = usePortalContent();
  const [filter, setFilter] = useState<'all' | AnnouncementPriority>('all');
  const [query, setQuery] = useState('');
  const [acknowledgedIds, setAcknowledgedIds] = useState<string[]>(() =>
    preferencesService.getAcknowledgedNoticeIds(),
  );

  const sorted = [...snapshot.announcements].sort((a, b) => {
    const rank = { emergency: 0, pinned: 1, normal: 2 };
    if (rank[a.priority] !== rank[b.priority]) {
      return rank[a.priority] - rank[b.priority];
    }
    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });

  const filtered = sorted.filter((item) => {
    if (filter !== 'all' && item.priority !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.body.toLowerCase().includes(q) ||
      (item.category ?? '').toLowerCase().includes(q)
    );
  });

  const handleAcknowledge = (id: string) => {
    setAcknowledgedIds(preferencesService.acknowledgeNotice(id));
  };

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={snapshot.source === 'remote' ? 'Live Synchronized Feed' : 'Preliminary Local Feed'}
        title="Announcements & Updates"
        description="Official notices, schedule advisories, and emergency alerts published by the UNHACKABLE 2027 organizing team."
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter announcements by priority"
          >
            {(['all', 'pinned', 'emergency'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`rounded-md px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs font-medium tracking-wider uppercase transition-colors ${
                  filter === option
                    ? 'bg-[#0878F9] text-[#F7FAFF]'
                    : 'border border-[#DCEEFF]/15 bg-[#03122E] text-[#93B4D8] hover:text-[#F7FAFF]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#93B4D8]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search announcements..."
              className="w-full rounded-lg border border-[#DCEEFF]/15 bg-[#03122E] py-2 pr-3 pl-9 text-xs text-[#F7FAFF]"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            badgeText="No Notices"
            title="No Matching Announcements"
            description="Official updates from the organizing committee will appear here in real time once published."
            actionLabel="Check Registration Status"
            actionTo={ROUTES.REGISTER_STATUS}
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => {
              const isEmergency = item.priority === 'emergency';
              const isPinned = item.priority === 'pinned';
              const isAck = acknowledgedIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-6 ${
                    isEmergency
                      ? 'border-[#EF4444]/45 bg-[#EF4444]/10'
                      : 'border-[#DCEEFF]/15 bg-[#03122E]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase ${
                        isEmergency
                          ? 'bg-[#EF4444]/20 text-red-200'
                          : isPinned
                            ? 'bg-[#0878F9]/20 text-[#00C8F5]'
                            : 'bg-[#062453] text-[#DCEEFF]'
                      }`}
                    >
                      {isEmergency && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
                      {isPinned && <Pin className="h-3 w-3" aria-hidden="true" />}
                      {item.priority}
                      {item.category ? ` • ${item.category}` : ''}
                    </span>

                    <time
                      dateTime={item.updatedAt}
                      className="font-[family-name:var(--font-mono)] text-xs text-[#93B4D8]"
                    >
                      {formatIstDateTime(item.updatedAt)}
                    </time>
                  </div>

                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold text-[#F7FAFF]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#93B4D8]">{item.body}</p>

                  {(isEmergency || isPinned) && (
                    <div className="mt-4 flex items-center justify-end border-t border-[#DCEEFF]/10 pt-3">
                      <button
                        type="button"
                        onClick={() => handleAcknowledge(item.id)}
                        disabled={isAck}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs ${
                          isAck
                            ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                            : 'border border-[#00C8F5]/45 text-[#00C8F5] hover:bg-[#0878F9]/20'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isAck ? 'Acknowledged' : 'Acknowledge Instruction'}</span>
                      </button>
                    </div>
                  )}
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
