import { usePortalTheme } from '@/hooks/usePortalTheme';

interface HeroTopologyArtworkProps {
  phaseLabel: string;
  compact?: boolean;
}

/**
 * Bespoke computational network-defense SVG artwork for the UNHACKABLE 2027 Hero.
 * Theme-adaptive across Dark (#020817/#03122E) and Light (#F7FAFF/#E6EFFB) surfaces,
 * with zero raster weight and automatic simplification in Low-Data Mode.
 */
export function HeroTopologyArtwork({
  phaseLabel,
  compact = false,
}: HeroTopologyArtworkProps) {
  const { lowDataMode } = usePortalTheme();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E]">
      <svg
        viewBox={compact ? '0 0 420 180' : '0 0 520 310'}
        className={`w-full ${compact ? 'h-36' : 'h-60 sm:h-68'}`}
        fill="none"
        role="img"
        aria-label="UNHACKABLE 2027 computational network architecture diagram"
      >
        <defs>
          <pattern
            id="hero-topo-grid"
            width="26"
            height="26"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 26 0 L 0 0 0 26"
              fill="none"
              stroke="#00C8F5"
              strokeOpacity="0.1"
              strokeWidth="0.75"
            />
          </pattern>
          <radialGradient id="hero-topo-core" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#0878F9" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#062453" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#020817" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#hero-topo-grid)" />
        <rect width="100%" height="100%" fill="url(#hero-topo-core)" />

        {/* Architectural Perimeter Rings */}
        <g transform={compact ? 'translate(210,90)' : 'translate(260,152)'}>
          <circle
            r={compact ? 68 : 112}
            stroke="#0878F9"
            strokeOpacity="0.38"
            strokeDasharray="6 6"
          />
          <circle
            r={compact ? 46 : 78}
            stroke="#00C8F5"
            strokeOpacity="0.55"
            strokeWidth="1.25"
          />
          <polygon
            points={
              compact
                ? '0,-32 28,-16 28,16 0,32 -28,16 -28,-16'
                : '0,-52 45,-26 45,26 0,52 -45,26 -45,-26'
            }
            fill="#062453"
            fillOpacity="0.7"
            stroke="#00C8F5"
            strokeWidth="1.6"
          />
          <polygon
            points={
              compact
                ? '0,-18 16,-9 16,9 0,18 -16,9 -16,-9'
                : '0,-28 24,-14 24,14 0,28 -24,14 -24,-14'
            }
            stroke="#0878F9"
            strokeWidth="1.2"
          />
          <circle r={compact ? 5 : 7} fill="#00C8F5" />
        </g>

        {/* Computational Routing Paths & Nodes (Skipped in Low-Data Mode for minimal DOM) */}
        {!lowDataMode && !compact && (
          <g stroke="#00C8F5" strokeOpacity="0.45">
            <path d="M48 72 L148 152 L215 152" strokeWidth="1.1" />
            <path d="M48 236 L156 198 L215 178" strokeWidth="1.1" />
            <path d="M472 72 L372 152 L305 152" strokeWidth="1.1" />
            <path d="M472 236 L364 198 L305 178" strokeWidth="1.1" />
            <circle cx="48" cy="72" r="4.5" fill="#0878F9" stroke="#DCEEFF" />
            <circle cx="48" cy="236" r="4.5" fill="#00C8F5" stroke="#020817" />
            <circle cx="472" cy="72" r="4.5" fill="#00C8F5" stroke="#020817" />
            <circle cx="472" cy="236" r="4.5" fill="#0878F9" stroke="#DCEEFF" />
            <rect
              x="28"
              y="22"
              width="118"
              height="24"
              rx="4"
              fill="#020817"
              fillOpacity="0.82"
              stroke="#DCEEFF"
              strokeOpacity="0.2"
            />
            <text
              x="40"
              y="38"
              fill="#00C8F5"
              fontSize="9.5"
              fontFamily="monospace"
              letterSpacing="1.2"
            >
              SEC // NET // AI
            </text>
          </g>
        )}
      </svg>

      <div className="flex items-center justify-between border-t border-[#DCEEFF]/12 bg-[#020817]/75 px-4 py-2.5 font-[family-name:var(--font-mono)] text-[10px] tracking-widest uppercase">
        <span className="text-[#93B4D8]">KLH UNIVERSITY • HYDERABAD</span>
        <span className="text-[#00C8F5]">{phaseLabel}</span>
      </div>
    </div>
  );
}
