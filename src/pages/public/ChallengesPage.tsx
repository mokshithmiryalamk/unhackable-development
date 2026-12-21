import { useSearchParams } from 'react-router-dom';
import { Layers, Terminal } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

const VALID_TRACKS = new Set<TrackSlug>([
  'cybersecurity',
  'networking',
  'artificial-intelligence',
]);

export function ChallengesPage() {
  const { snapshot } = usePortalContent();
  const { tracks, problemStatements, sectionVisibility } = snapshot;
  const [searchParams, setSearchParams] = useSearchParams();
  const trackParam = searchParams.get('track');
  const selectedTrack: TrackSlug | 'all' =
    trackParam && VALID_TRACKS.has(trackParam as TrackSlug)
      ? (trackParam as TrackSlug)
      : 'all';

  const handleSelectTrack = (slug: TrackSlug | 'all') => {
    if (slug === 'all') {
      const next = new URLSearchParams(searchParams);
      next.delete('track');
      setSearchParams(next, { replace: true });
    } else {
      setSearchParams({ track: slug }, { replace: true });
    }
  };

  const filteredStatements =
    selectedTrack === 'all'
      ? problemStatements
      : problemStatements.filter((ps) => ps.trackSlug === selectedTrack);

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Competition Domains"
        title="Tracks & Problem Statements"
        description="Explore the proposed technical domains for UNHACKABLE 2027. Official problem statements will appear here once released by organizers."
      />

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Tracks Overview */}
        <section aria-labelledby="tracks-detail-heading">
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Proposed Tracks</span>
          </div>
          <h2
            id="tracks-detail-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl"
          >
            Three Core Engineering Tracks
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {tracks.map((track) => (
              <article
                key={track.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-strong)]"
              >
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                  {track.focusLabel}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                  {track.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {track.summary}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Problem Statements */}
        {sectionVisibility.problemStatements && (
          <section aria-labelledby="problems-heading">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
                  Challenge Briefs
                </span>
                <h2
                  id="problems-heading"
                  className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl"
                >
                  Problem Statements
                </h2>
              </div>

              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by track">
                <button
                  type="button"
                  onClick={() => handleSelectTrack('all')}
                  className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs transition-colors ${
                    selectedTrack === 'all'
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                      : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  All Tracks
                </button>
                {tracks.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track.slug)}
                    className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs transition-colors ${
                      selectedTrack === track.slug
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                        : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {track.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              {filteredStatements.length === 0 ? (
                <EmptyState
                  icon={Terminal}
                  badgeText="Awaiting Release"
                  title="Problem Statements Pending Publication"
                  description="Official challenge statements and track-specific evaluation prompts will be published by the organizing committee according to the event schedule."
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {filteredStatements.map((ps) => (
                    <article
                      key={ps.id}
                      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-strong)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)]">
                          {ps.code}
                        </span>
                        {ps.difficulty && (
                          <Badge tone="neutral">{ps.difficulty}</Badge>
                        )}
                      </div>
                      <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                        {ps.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {ps.summary}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  );
}

export default ChallengesPage;
