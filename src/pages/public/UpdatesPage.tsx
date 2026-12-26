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

export function UpdatesPage({ embedded = false }: { embedded?: boolean } = {}) {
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

  const content = (
    <div className={embedded ? '' : 'mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8'}>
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
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search announcements..."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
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
                  className={`rounded-2xl border p-6 ${
                    isEmergency
                      ? 'border-[var(--state-emergency)]/45 bg-[var(--state-emergency)]/10'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase ${
                        isEmergency
                          ? 'bg-[var(--state-emergency)]/15 text-[var(--state-emergency)]'
                          : isPinned
                            ? 'bg-[var(--accent-glow)] text-[var(--accent-secondary)]'
                            : 'bg-[var(--bg-well)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {isEmergency && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
                      {isPinned && <Pin className="h-3 w-3" aria-hidden="true" />}
                      {item.priority}
                      {item.category ? ` • ${item.category}` : ''}
                    </span>

                    <time
                      dateTime={item.updatedAt}
                      className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]"
                    >
                      {formatIstDateTime(item.updatedAt)}
                    </time>
                  </div>

                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.body}</p>

                  {(isEmergency || isPinned) && (
                    <div className="mt-4 flex items-center justify-end border-t border-[var(--border-hairline)] pt-3">
                      <button
                        type="button"
                        onClick={() => handleAcknowledge(item.id)}
                        disabled={isAck}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs transition-colors ${
                          isAck
                            ? 'border border-[var(--state-success)]/40 bg-[var(--state-success)]/10 text-[var(--state-success)]'
                            : 'border border-[var(--border-strong)] text-[var(--accent-secondary)] hover:bg-[var(--bg-well)]'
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
  );

  if (embedded) return content;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={snapshot.source === 'remote' ? 'Live Synchronized Feed' : 'Preliminary Local Feed'}
        title="Announcements & Updates"
        description="Official notices, schedule advisories, and emergency alerts published by the UNHACKABLE 2027 organizing team."
      />
      {content}
    </PublicLayout>
  );
}

export default UpdatesPage;
