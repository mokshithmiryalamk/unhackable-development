import { useState } from 'react';
import { Search, Trophy } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { ShortlistResultItem } from '@/types/portal';

const STATUS_TONE: Record<ShortlistResultItem['status'], BadgeTone> = {
  shortlisted: 'electric',
  finalist: 'amber',
  winner: 'emerald',
};

export function SelectionsPage() {
  const { snapshot } = usePortalContent();
  const { results, tracks } = snapshot;
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ShortlistResultItem['status']>('all');
  const [trackFilter, setTrackFilter] = useState('all');

  const trackName = (slug?: string) => tracks.find((track) => track.slug === slug)?.name;

  const filtered = results
    .filter((entry) => {
      if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
      if (trackFilter !== 'all' && entry.trackSlug !== trackFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        entry.teamName.toLowerCase().includes(q) ||
        entry.roundLabel.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const rounds = new Map<string, ShortlistResultItem[]>();
  for (const entry of filtered) {
    const list = rounds.get(entry.roundLabel) ?? [];
    list.push(entry);
    rounds.set(entry.roundLabel, list);
  }

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Round-wise Selections"
        title="Selected Teams"
        description="Teams shortlisted, promoted to finals, and selected across each evaluation round of UNHACKABLE 2027."
      />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {results.length === 0 ? (
          <EmptyState
            icon={Trophy}
            badgeText="Selections Pending"
            title="Selected Teams Not Announced Yet"
            description="Round-wise shortlists and finalist selections will be published here once the judging panel completes each round."
            actionLabel="Explore Competition Domains"
            actionTo={ROUTES.CHALLENGES}
          />
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter selected teams by status">
                {(['all', 'shortlisted', 'finalist', 'winner'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                      statusFilter === status
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                        : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter selected teams by track"
                  value={trackFilter}
                  onChange={(e) => setTrackFilter(e.target.value)}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)]"
                >
                  <option value="all">All Tracks</option>
                  {tracks.map((track) => (
                    <option key={track.id} value={track.slug}>
                      {track.name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search team or round..."
                    className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)] sm:w-56"
                  />
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Trophy}
                badgeText="No Matches"
                title="No Matching Teams Found"
                description="Try adjusting the search query, status or track filter."
              />
            ) : (
              <div className="space-y-10">
                {Array.from(rounds.entries()).map(([roundLabel, entries]) => (
                  <section key={roundLabel} aria-label={roundLabel}>
                    <h2 className="border-b border-[var(--border-hairline)] pb-3 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                      {roundLabel}
                      <span className="ml-2 font-[family-name:var(--font-mono)] text-xs font-normal text-[var(--text-muted)]">
                        {entries.length} team{entries.length === 1 ? '' : 's'}
                      </span>
                    </h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {entries.map((entry) => (
                        <article
                          key={entry.id}
                          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                              {trackName(entry.trackSlug) ?? 'Track TBA'}
                            </span>
                            <Badge tone={STATUS_TONE[entry.status]}>{entry.status}</Badge>
                          </div>
                          <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                            {entry.teamName}
                          </h3>
                          {(entry.rankLabel || entry.score !== undefined) && (
                            <div className="mt-2 flex items-center gap-3 font-[family-name:var(--font-mono)] text-xs text-[var(--text-secondary)]">
                              {entry.rankLabel && (
                                <span className="text-[var(--accent-secondary)]">{entry.rankLabel}</span>
                              )}
                              {entry.score !== undefined && <span>Score: {entry.score}</span>}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}

export default SelectionsPage;
