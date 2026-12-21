import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SignalStreamStage } from '@/components/three/SignalStreamStage';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import type { TrackSlug } from '@/types/portal';

interface TracksSectionProps {
  activeTrack?: TrackSlug;
  onSelectTrack?: (slug: TrackSlug) => void;
}

const DOMAIN_BEHAVIOUR: Record<
  TrackSlug,
  { subtitle: string; detail: string; tags: string[] }
> = {
  cybersecurity: {
    subtitle: 'Defend and adapt',
    detail: 'Interwoven protective signal boundaries redirecting incoming pathways.',
    tags: ['AppSec & Defense', 'Threat Modeling', 'Hardened Systems'],
  },
  networking: {
    subtitle: 'Connect and communicate',
    detail: 'Distributed spatial routing nodes with alternative multi-hop pathways.',
    tags: ['Zero-Trust Routing', 'Packet Inspection', 'Protocol Security'],
  },
  'artificial-intelligence': {
    subtitle: 'Learn and evolve',
    detail: 'Spatially distributed computational nodes converging into coordinated intelligence.',
    tags: ['Anomaly Detection', 'Adversarial AI', 'Automated Triage'],
  },
};

export function TracksSection({
  activeTrack: controlledSlug,
  onSelectTrack,
}: TracksSectionProps = {}) {
  const { snapshot } = usePortalContent();
  const { theme, lowDataMode } = usePortalTheme();
  const tracks = snapshot.tracks;
  const [internalSlug, setInternalSlug] = useState<TrackSlug>(
    tracks[0]?.slug ?? 'cybersecurity',
  );
  const currentSlug = controlledSlug ?? internalSlug;
  const activeTrack = tracks.find((t) => t.slug === currentSlug) ?? tracks[0];

  const handleSelect = (slug: TrackSlug) => {
    setInternalSlug(slug);
    onSelectTrack?.(slug);
  };

  if (tracks.length === 0 || !activeTrack) return null;

  const behaviour = DOMAIN_BEHAVIOUR[activeTrack.slug];

  return (
    <section
      id="tracks"
      aria-labelledby="tracks-heading"
      className="border-b border-[#DCEEFF]/12 bg-[#020817] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCEEFF]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.18em] text-[#00C8F5] uppercase">
              03 // Competition Domains
            </span>
            <h2
              id="tracks-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F7FAFF] sm:text-5xl"
            >
              Three ways to innovate.
            </h2>
          </div>

          <Link
            to={ROUTES.CHALLENGES}
            className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
          >
            <span>All Problem Statements</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Editorial Selector + Integrated 3D Signal Visualization */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div
              role="tablist"
              aria-label="Competition domains"
              className="divide-y divide-[#DCEEFF]/12 border-t border-b border-[#DCEEFF]/12"
            >
              {tracks.map((track, idx) => {
                const selected = activeTrack.slug === track.slug;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleSelect(track.slug)}
                    className={`group relative flex min-h-[56px] w-full items-center justify-between gap-4 overflow-hidden px-4 py-4 text-left transition-colors ${
                      selected ? 'text-[#F7FAFF]' : 'text-[#93B4D8] hover:text-[#F7FAFF]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="active-track-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 -z-0 border-l-2 border-[#00E5FF] bg-white/[0.045]"
                      />
                    )}
                    <div className="relative z-10 flex items-baseline gap-4">
                      <span
                        className={`font-[family-name:var(--font-mono)] text-xs font-semibold ${
                          selected ? 'text-[#00E5FF]' : 'text-[#93B4D8]/70'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">
                        {track.name}
                      </span>
                    </div>
                    <span className="relative z-10 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase">
                      {selected ? 'Active' : 'Explore'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7" role="tabpanel" aria-label={activeTrack.name}>
              <p className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wide text-[#00C8F5] uppercase">
                {behaviour.subtitle}
              </p>
              <p className="mt-2.5 text-base leading-relaxed text-[#DCEEFF]/90">
                {activeTrack.summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {behaviour.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[#00E5FF]/25 bg-[#00E5FF]/10 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider text-[#00E5FF] uppercase"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#93B4D8]">{behaviour.detail}</p>

              <div className="mt-6">
                <Link
                  to={`${ROUTES.CHALLENGES}?track=${activeTrack.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0878F9] px-5 py-2.5 text-sm font-semibold text-[#F7FAFF] transition hover:bg-[#00C8F5] hover:text-[#020817]"
                >
                  <span>Explore {activeTrack.name} Challenges</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-white/[0.12] bg-[#070B14]/70 shadow-[0_0_50px_-20px_rgba(0,229,255,0.3)] backdrop-blur-sm sm:h-[370px] lg:h-[430px]">
              <SignalStreamStage
                activeTrack={activeTrack.slug}
                viewMode="domain"
                scrollProgress={0}
                theme={theme}
                lowDataMode={lowDataMode}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
