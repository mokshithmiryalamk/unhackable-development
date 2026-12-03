import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

function TrackArchitecturalSchematic({ slug }: { slug: TrackSlug }) {
  if (slug === 'cybersecurity') {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full" fill="none" aria-hidden="true">
        {/* Zero-Trust Concentric Perimeter */}
        <rect
          x="24"
          y="20"
          width="312"
          height="140"
          rx="4"
          stroke="#DCEEFF"
          strokeOpacity="0.14"
        />
        <rect
          x="64"
          y="42"
          width="232"
          height="96"
          rx="2"
          stroke="#0878F9"
          strokeOpacity="0.55"
          strokeDasharray="6 4"
        />
        <polygon
          points="180,50 232,74 232,106 180,130 128,106 128,74"
          fill="#062453"
          fillOpacity="0.5"
          stroke="#00C8F5"
          strokeWidth="1.5"
        />
        <line x1="24" y1="90" x2="128" y2="90" stroke="#00C8F5" strokeOpacity="0.4" />
        <line x1="232" y1="90" x2="336" y2="90" stroke="#00C8F5" strokeOpacity="0.4" />
        <circle cx="180" cy="90" r="8" fill="#00C8F5" />
        <circle cx="64" cy="90" r="3.5" fill="#0878F9" />
        <circle cx="296" cy="90" r="3.5" fill="#0878F9" />
      </svg>
    );
  }

  if (slug === 'networking') {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full" fill="none" aria-hidden="true">
        {/* Mesh Backbone & Packet Vectors */}
        <path
          d="M40 130 L118 52 L198 118 L272 44 L324 96"
          stroke="#00C8F5"
          strokeWidth="1.75"
        />
        <path
          d="M40 130 L198 118 L324 96 M118 52 L272 44"
          stroke="#0878F9"
          strokeOpacity="0.55"
          strokeDasharray="5 5"
        />
        <circle cx="40" cy="130" r="6" fill="#020817" stroke="#00C8F5" strokeWidth="1.75" />
        <circle cx="118" cy="52" r="6" fill="#020817" stroke="#0878F9" strokeWidth="1.75" />
        <circle cx="198" cy="118" r="6" fill="#020817" stroke="#00C8F5" strokeWidth="1.75" />
        <circle cx="272" cy="44" r="6" fill="#020817" stroke="#0878F9" strokeWidth="1.75" />
        <circle cx="324" cy="96" r="7" fill="#00C8F5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 180" className="h-44 w-full" fill="none" aria-hidden="true">
      {/* Neural Inference Lattice */}
      <path
        d="M56 44 L180 90 L304 44 M56 90 L180 90 L304 90 M56 136 L180 90 L304 136 M56 44 L180 140 L304 136"
        stroke="#00C8F5"
        strokeOpacity="0.4"
        strokeWidth="1.25"
      />
      <circle cx="56" cy="44" r="5" fill="#00C8F5" />
      <circle cx="56" cy="90" r="5" fill="#0878F9" />
      <circle cx="56" cy="136" r="5" fill="#00C8F5" />
      <circle cx="180" cy="90" r="10" fill="#0878F9" />
      <circle cx="180" cy="140" r="4.5" fill="#DCEEFF" fillOpacity="0.7" />
      <circle cx="304" cy="44" r="5" fill="#DCEEFF" />
      <circle cx="304" cy="90" r="5" fill="#00C8F5" />
      <circle cx="304" cy="136" r="5" fill="#DCEEFF" />
    </svg>
  );
}

export function TracksSection() {
  const { snapshot } = usePortalContent();
  const { tracks } = snapshot;
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(tracks[0]?.id ?? '');

  if (tracks.length === 0) {
    return null;
  }

  const activeTrack = tracks.find((t) => t.id === activeId) ?? tracks[0];
  const activeIndex = tracks.findIndex((t) => t.id === activeTrack.id);

  return (
    <section
      id="tracks"
      aria-labelledby="tracks-heading"
      className="relative border-b border-[#DCEEFF]/12 bg-[#03122E] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#DCEEFF]/12 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              03 // Competition Domains
            </span>
            <h2
              id="tracks-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF] sm:text-5xl"
            >
              Three Specialized Tracks
            </h2>
          </div>

          <Link
            to={ROUTES.CHALLENGES}
            className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[#00C8F5] uppercase hover:underline"
          >
            <span>Tracks &amp; Problem Statements</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop Interactive Dossier */}
        <div className="mt-12 hidden gap-10 lg:grid lg:grid-cols-12">
          <div className="divide-y divide-[#DCEEFF]/12 border-y border-[#DCEEFF]/12 lg:col-span-5">
            {tracks.map((track, idx) => {
              const isSelected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveId(track.id)}
                  onMouseEnter={() => setActiveId(track.id)}
                  className={`group flex w-full items-start justify-between gap-4 border-l-2 py-6 pr-4 pl-5 text-left transition-colors ${
                    isSelected
                      ? 'border-l-[#00C8F5] bg-[#062453]/35'
                      : 'border-l-transparent hover:bg-[#062453]/20'
                  }`}
                >
                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider text-[#00C8F5] uppercase">
                      0{idx + 1} // {track.focusLabel}
                    </span>
                    <h3
                      className={`mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold transition-colors ${
                        isSelected ? 'text-[#F7FAFF]' : 'text-[#DCEEFF]/75 group-hover:text-[#F7FAFF]'
                      }`}
                    >
                      {track.name}
                    </h3>
                  </div>
                  <ArrowUpRight
                    className={`mt-1 h-5 w-5 shrink-0 transition-transform ${
                      isSelected
                        ? 'translate-x-0.5 -translate-y-0.5 text-[#00C8F5]'
                        : 'text-[#93B4D8]/50'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeTrack.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="flex flex-col justify-between border border-[#DCEEFF]/12 bg-[#020817]/70 p-9 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-xs text-[#93B4D8]">
                <span className="text-[#00C8F5]">
                  DOMAIN 0{activeIndex + 1}
                </span>
                <span>{activeTrack.focusLabel}</span>
              </div>

              <div className="my-8 border-y border-[#DCEEFF]/10 py-6">
                <TrackArchitecturalSchematic slug={activeTrack.slug} />
              </div>

              <h3 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF]">
                {activeTrack.name}
              </h3>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#DCEEFF]/85">
                {activeTrack.summary}
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-[#DCEEFF]/10 pt-5">
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#93B4D8]">
                Problem statements pending organizer release
              </span>
              <Link
                to={ROUTES.CHALLENGES}
                className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5] hover:underline"
              >
                Open Challenges →
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Mobile Deliberate Stacked Composition (No Hover Required) */}
        <div className="mt-10 divide-y divide-[#DCEEFF]/14 border-y border-[#DCEEFF]/14 lg:hidden">
          {tracks.map((track, idx) => (
            <article key={track.id} className="py-8">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5]">
                  0{idx + 1}
                </span>
                <span className="text-right font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase">
                  {track.focusLabel}
                </span>
              </div>

              <div className="my-5 border border-[#DCEEFF]/10 bg-[#020817]/60 p-4">
                <TrackArchitecturalSchematic slug={track.slug} />
              </div>

              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
                {track.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#93B4D8]">
                {track.summary}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
