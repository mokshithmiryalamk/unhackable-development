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

export function ResultsPage() {
  const { snapshot } = usePortalContent();
  const { results, tracks, sectionVisibility } = snapshot;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ShortlistResultItem['status']>('all');
  const [trackFilter, setTrackFilter] = useState<string>('all');

  const filtered = results.filter((entry) => {
    const matchesStatus = statusFilter === 'all' || entry.status === statusFilter;
    const matchesTrack = trackFilter === 'all' || entry.trackSlug === trackFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      entry.teamName.toLowerCase().includes(q) ||
      entry.roundLabel.toLowerCase().includes(q);
    return matchesStatus && matchesTrack && matchesQuery;
  });

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Evaluation & Standings"
        title="Shortlists & Results"
        description="Round-wise team shortlists, finalists, and final prize winners published by the UNHACKABLE 2027 judging panel."
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {!sectionVisibility.results || results.length === 0 ? (
          <EmptyState
            icon={Trophy}
            badgeText="Results Pending"
            title="Shortlists and Final Results Not Yet Published"
            description="Round-wise shortlists and final evaluation standings will be published here once judging rounds conclude."
            actionLabel="Explore Competition Tracks"
            actionTo={ROUTES.CHALLENGES}
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter results by status">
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
                  aria-label="Filter results by track"
                  value={trackFilter}
                  onChange={(e) => setTrackFilter(e.target.value)}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                >
                  <option value="all">All Tracks</option>
                  {tracks.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search
                    className="absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search team or round..."
                    className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] py-2 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none sm:w-56"
                  />
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Trophy}
                badgeText="No Matches"
                title="No Matching Teams Found"
                description="Try adjusting your search query or status filter."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filtered.map((entry) => (
                  <article
                    key={entry.id}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
                        {entry.roundLabel}
                      </span>
                      <Badge tone={STATUS_TONE[entry.status]}>{entry.status}</Badge>
                    </div>
                    <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                      {entry.teamName}
                    </h2>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      {entry.rankLabel ? (
                        <span className="font-medium text-[var(--accent-secondary)]">
                          {entry.rankLabel}
                        </span>
                      ) : (
                        <span />
                      )}
                      {entry.score !== undefined && (
                        <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                          Score: {entry.score}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default ResultsPage;
