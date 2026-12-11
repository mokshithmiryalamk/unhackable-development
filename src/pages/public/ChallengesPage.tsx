import { useSearchParams } from 'react-router-dom';
import { Layers, Terminal } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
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
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[#00C8F5] uppercase">
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Proposed Tracks</span>
          </div>
          <h2
            id="tracks-detail-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]"
          >
            Three Core Engineering Tracks
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="rounded-xl border border-[#DCEEFF]/15 bg-[#04173A] p-6"
              >
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                  {track.focusLabel}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                  {track.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#92B2D6]">
                  {track.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Problem Statements */}
        {sectionVisibility.problemStatements && (
          <section aria-labelledby="problems-heading">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2
                  id="problems-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]"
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
                      ? 'bg-[#0878F9] text-[#F7FAFF]'
                      : 'border border-[#DCEEFF]/15 bg-[#04173A] text-[#92B2D6] hover:text-[#F7FAFF]'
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
                        ? 'bg-[#0878F9] text-[#F7FAFF]'
                        : 'border border-[#DCEEFF]/15 bg-[#04173A] text-[#92B2D6] hover:text-[#F7FAFF]'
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
                      className="rounded-xl border border-[#DCEEFF]/15 bg-[#04173A] p-6"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                          {ps.code}
                        </span>
                        {ps.difficulty && (
                          <span className="rounded border border-[#DCEEFF]/15 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#DCEEFF] uppercase">
                            {ps.difficulty}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                        {ps.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#92B2D6]">{ps.summary}</p>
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
