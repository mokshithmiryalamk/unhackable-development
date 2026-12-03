import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import type { TrackSlug } from '@/types/portal';

function TrackArchitecturalSchematic({
  slug,
  animated,
}: {
  slug: TrackSlug;
  animated: boolean;
}) {
  if (slug === 'cybersecurity') {
    return (
      <svg viewBox="0 0 360 190" className="h-48 w-full" fill="none" aria-hidden="true">
        {/* Zero-Trust Concentric Perimeter & Defensive Bastion */}
        <rect
          x="22"
          y="18"
          width="316"
          height="154"
          rx="6"
          stroke="#DCEEFF"
          strokeOpacity="0.14"
        />
        <rect
          x="52"
          y="36"
          width="256"
          height="118"
          rx="4"
          stroke="#0878F9"
          strokeOpacity="0.45"
          strokeDasharray="6 4"
        />
        <polygon
          points="180,38 242,68 242,122 180,152 118,122 118,68"
          fill="#062453"
          fillOpacity="0.55"
          stroke="#00C8F5"
          strokeWidth="1.6"
        />
        <polygon
          points="180,58 218,77 218,113 180,132 142,113 142,77"
          stroke="#0878F9"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        <line x1="22" y1="95" x2="118" y2="95" stroke="#00C8F5" strokeOpacity="0.45" />
        <line x1="242" y1="95" x2="338" y2="95" stroke="#00C8F5" strokeOpacity="0.45" />
        <line x1="180" y1="18" x2="180" y2="38" stroke="#00C8F5" strokeOpacity="0.4" />
        <line x1="180" y1="152" x2="180" y2="172" stroke="#00C8F5" strokeOpacity="0.4" />
        <circle cx="180" cy="95" r={animated ? 9 : 8} fill="#00C8F5" />
        <circle cx="180" cy="95" r="18" stroke="#00C8F5" strokeOpacity="0.35" strokeDasharray="3 3" />
        <circle cx="52" cy="95" r="4" fill="#0878F9" />
        <circle cx="308" cy="95" r="4" fill="#0878F9" />
      </svg>
    );
  }

  if (slug === 'networking') {
    return (
      <svg viewBox="0 0 360 190" className="h-48 w-full" fill="none" aria-hidden="true">
        {/* Distributed Mesh Backbone & Signal Routing Arcs */}
        <path
          d="M44 136 L116 48 L194 126 L266 42 L322 102"
          stroke="#00C8F5"
          strokeWidth="1.8"
        />
        <path
          d="M44 136 L194 126 L322 102 M116 48 L266 42 M116 48 L116 146 L266 146 L266 42"
          stroke="#0878F9"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <path
          d="M44 136 Q180 18 322 102"
          stroke="#00C8F5"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        {[
          [44, 136],
          [116, 48],
          [116, 146],
          [194, 126],
          [266, 42],
          [266, 146],
          [322, 102],
        ].map(([cx, cy], idx) => (
          <g key={cx + '-' + cy}>
            <circle cx={cx} cy={cy} r="10" stroke="#0878F9" strokeOpacity="0.35" />
            <circle cx={cx} cy={cy} r={idx % 2 === 0 ? 5 : 4} fill="#00C8F5" />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 190" className="h-48 w-full" fill="none" aria-hidden="true">
      {/* Neural Tensor Lattice & Adaptive Inference Graph */}
      {[56, 100, 144].map((y1) =>
        [44, 95, 146].map((y2) => (
          <line
            key={`${y1}-${y2}`}
            x1="64"
            y1={y1}
            x2="180"
            y2={y2}
            stroke="#0878F9"
            strokeOpacity="0.35"
          />
        )),
      )}
      {[44, 95, 146].map((y2) =>
        [68, 122].map((y3) => (
          <line
            key={`${y2}-${y3}`}
            x1="180"
            y1={y2}
            x2="296"
            y2={y3}
            stroke="#00C8F5"
            strokeOpacity="0.45"
          />
        )),
      )}
      {[56, 100, 144].map((y) => (
        <circle key={`in-${y}`} cx="64" cy={y} r="6" fill="#062453" stroke="#0878F9" strokeWidth="1.5" />
      ))}
      {[44, 95, 146].map((y) => (
        <circle key={`hid-${y}`} cx="180" cy={y} r="7.5" fill="#03122E" stroke="#00C8F5" strokeWidth="1.7" />
      ))}
      {[68, 122].map((y) => (
        <circle key={`out-${y}`} cx="296" cy={y} r="8" fill="#00C8F5" />
      ))}
    </svg>
  );
}

export function TracksSection() {
  const { snapshot } = usePortalContent();
  const { lowDataMode } = usePortalTheme();
  const tracks = snapshot.tracks;
  const [activeId, setActiveId] = useState<string>(tracks[0]?.id ?? '');
  const prefersReducedMotion = useReducedMotion() || lowDataMode;
  const activeTrack = tracks.find((t) => t.id === activeId) ?? tracks[0];

  if (tracks.length === 0) return null;

  return (
    <section
      id="tracks"
      aria-labelledby="tracks-heading"
      className="border-b border-[#DCEEFF]/12 bg-[#020817] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCEEFF]/12 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              03 // Competition Domains
            </span>
            <h2
              id="tracks-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F7FAFF] sm:text-5xl"
            >
              Three Specialized Battlegrounds
            </h2>
          </div>
          <Link
            to={ROUTES.CHALLENGES}
            className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
          >
            <span>Explore Problem Statements</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop Interactive Domain Dossier */}
        <div className="mt-10 hidden gap-8 lg:grid lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {tracks.map((track, idx) => {
              const selected = activeTrack?.id === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveId(track.id)}
                  className={`w-full rounded-xl border p-5 text-left transition ${
                    selected
                      ? 'border-[#00C8F5]/60 bg-[#03122E] shadow-lg shadow-[#0878F9]/10'
                      : 'border-[#DCEEFF]/12 bg-[#020817] hover:border-[#DCEEFF]/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                      0{idx + 1} // {track.slug.toUpperCase()}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                      {track.focusLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {track.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#93B4D8]">{track.summary}</p>
                </button>
              );
            })}
          </div>

          {activeTrack && (
            <motion.div
              key={activeTrack.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col justify-between rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E] p-8 lg:col-span-7"
            >
              <div>
                <div className="rounded-xl border border-[#DCEEFF]/12 bg-[#020817]/80 p-4">
                  <TrackArchitecturalSchematic
                    slug={activeTrack.slug}
                    animated={!prefersReducedMotion}
                  />
                </div>
                <span className="mt-6 inline-block font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                  Domain Schematic // {activeTrack.slug}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF]">
                  {activeTrack.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#DCEEFF]/85">
                  {activeTrack.summary}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="rounded-md border border-[#0878F9]/35 bg-[#0878F9]/12 px-3 py-1 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF]">
                    {activeTrack.focusLabel}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[#DCEEFF]/12 pt-5">
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#93B4D8]">
                  Official track briefs published in Challenges
                </span>
                <Link
                  to={`${ROUTES.CHALLENGES}?track=${activeTrack.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0878F9] px-4 py-2 text-xs font-semibold text-[#F7FAFF] hover:bg-[#00C8F5] hover:text-[#020817]"
                >
                  <span>View {activeTrack.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          )}
        </div>

        {/* Mobile & Tablet Stacked Cards with Readable Schematics */}
        <div className="mt-8 space-y-5 lg:hidden">
          {tracks.map((track, idx) => (
            <div
              key={track.id}
              className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-5"
            >
              <div className="rounded-lg border border-[#DCEEFF]/10 bg-[#020817]/80 p-3">
                <TrackArchitecturalSchematic slug={track.slug} animated={false} />
              </div>
              <span className="mt-4 inline-block font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5]">
                0{idx + 1} // {track.slug.toUpperCase()}
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                {track.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#93B4D8]">{track.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="rounded border border-[#DCEEFF]/15 bg-[#020817] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#DCEEFF]">
                  {track.focusLabel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
