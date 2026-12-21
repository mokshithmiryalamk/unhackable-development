import { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

const STATUS_TONE: Record<string, BadgeTone> = {
  confirmed: 'cyan',
  shortlisted: 'electric',
  finalist: 'amber',
  winner: 'emerald',
};

export function TeamsPage() {
  const { snapshot } = usePortalContent();
  const { tracks } = snapshot;
  const publicTeams = snapshot.publicTeams ?? [];
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('all');

  const trackName = (slug?: string) => tracks.find((track) => track.slug === slug)?.name;

  const filtered = publicTeams.filter((team) => {
    if (trackFilter !== 'all' && team.trackSlug !== trackFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      team.teamName.toLowerCase().includes(q) ||
      (team.institution ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Participating Teams"
        title="Teams"
        description="Directory of teams taking part in UNHACKABLE 2027. Published names respect participant privacy — no contact details are shown."
      />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {publicTeams.length === 0 ? (
          <EmptyState
            icon={Users}
            badgeText="Teams Pending"
            title="Participating Teams Not Published Yet"
            description="The organizing committee will publish the confirmed team directory here once registrations are verified."
            actionLabel="Read Official Announcements"
            actionTo={ROUTES.ANNOUNCEMENTS}
          />
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] uppercase">
                {publicTeams.length} team{publicTeams.length === 1 ? '' : 's'} published
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter teams by track"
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
                    placeholder="Search teams..."
                    className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)] sm:w-56"
                  />
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Users}
                badgeText="No Matches"
                title="No Matching Teams Found"
                description="Try a different search query or clear the track filter."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((team) => (
                  <article
                    key={team.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                          {trackName(team.trackSlug) ?? 'Track TBA'}
                        </span>
                        {team.status && (
                          <Badge tone={STATUS_TONE[team.status] ?? 'neutral'}>{team.status}</Badge>
                        )}
                      </div>
                      <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                        {team.teamName}
                      </h2>
                    </div>
                    {team.institution && (
                      <p className="mt-3 text-xs text-[var(--text-secondary)]">{team.institution}</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}

export default TeamsPage;
