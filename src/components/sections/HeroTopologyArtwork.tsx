import { usePortalTheme } from '@/hooks/usePortalTheme';

interface HeroTopologyArtworkProps {
  phaseLabel: string;
  compact?: boolean;
}

/**
 * Original architectural security & computational crest SVG for UNHACKABLE 2027.
 * Theme-adaptive across Dark (#020817/#03122E) and Light (#F4F7FC/#FFFFFF) surfaces,
 * with automatic simplification in Low-Data Mode.
 */
export function HeroTopologyArtwork({
  phaseLabel,
  compact = false,
}: HeroTopologyArtworkProps) {
  const { lowDataMode } = usePortalTheme();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E]">
      <svg
        viewBox={compact ? '0 0 420 156' : '0 0 540 320'}
        className={`w-full ${compact ? 'h-32' : 'h-64 sm:h-72'}`}
        fill="none"
        role="img"
        aria-label="UNHACKABLE 2027 computational network architecture diagram"
      >
        <defs>
          <pattern
            id="hero-topo-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#00C8F5"
              strokeOpacity="0.1"
              strokeWidth="0.75"
            />
          </pattern>
          <radialGradient id="hero-topo-core" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="#0878F9" stopOpacity="0.34" />
            <stop offset="60%" stopColor="#062453" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#020817" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#hero-topo-grid)" />
        <rect width="100%" height="100%" fill="url(#hero-topo-core)" />

        {/* Architectural Perimeter Rings & Orbital Arcs */}
        <g transform={compact ? 'translate(210,78)' : 'translate(270,158)'}>
          <circle
            r={compact ? 64 : 122}
            stroke="#0878F9"
            strokeOpacity="0.3"
            strokeDasharray="3 7"
          />
          <circle
            r={compact ? 50 : 96}
            stroke="#00C8F5"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path
            d={
              compact
                ? 'M -58 0 A 58 58 0 0 1 0 -58 M 58 0 A 58 58 0 0 1 0 58'
                : 'M -110 0 A 110 110 0 0 1 0 -110 M 110 0 A 110 110 0 0 1 0 110'
            }
            stroke="#00C8F5"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Layered Octagonal Bastion & Isometric Core */}
          <polygon
            points={
              compact
                ? '0,-36 31,-18 31,18 0,36 -31,18 -31,-18'
                : '0,-68 59,-34 59,34 0,68 -59,34 -59,-34'
            }
            fill="#062453"
            fillOpacity="0.72"
            stroke="#00C8F5"
            strokeWidth="1.75"
          />
          <polygon
            points={
              compact
                ? '0,-21 18,-10 18,10 0,21 -18,10 -18,-10'
                : '0,-40 35,-20 35,20 0,40 -35,20 -35,-20'
            }
            fill="#03122E"
            fillOpacity="0.85"
            stroke="#0878F9"
            strokeWidth="1.4"
          />
          <line
            x1={compact ? -18 : -35}
            y1="0"
            x2={compact ? 18 : 35}
            y2="0"
            stroke="#00C8F5"
            strokeOpacity="0.4"
          />
          <line
            x1="0"
            y1={compact ? -21 : -40}
            x2="0"
            y2={compact ? 21 : 40}
            stroke="#00C8F5"
            strokeOpacity="0.4"
          />
          <circle r={compact ? 5 : 8} fill="#00C8F5" />
          <circle r={compact ? 11 : 16} stroke="#00C8F5" strokeOpacity="0.35" />
        </g>

        {/* Computational Routing Paths & Domain Nodes (Skipped in Low-Data Mode) */}
        {!lowDataMode && !compact && (
          <g>
            <g stroke="#00C8F5" strokeOpacity="0.48" strokeWidth="1.2">
              <path d="M52 72 L162 124 L211 124" />
              <path d="M52 248 L162 192 L211 192" />
              <path d="M488 72 L378 124 L329 124" />
              <path d="M488 248 L378 192 L329 192" />
            </g>
            <circle cx="52" cy="72" r="5" fill="#0878F9" stroke="#DCEEFF" strokeWidth="1.5" />
            <circle cx="52" cy="248" r="5" fill="#00C8F5" stroke="#020817" strokeWidth="1.5" />
            <circle cx="488" cy="72" r="5" fill="#00C8F5" stroke="#020817" strokeWidth="1.5" />
            <circle cx="488" cy="248" r="5" fill="#0878F9" stroke="#DCEEFF" strokeWidth="1.5" />
            <text
              x="28"
              y="32"
              fill="#00C8F5"
              fontSize="10"
              fontFamily="monospace"
              letterSpacing="1.6"
            >
              01 // CYBERSECURITY
            </text>
            <text
              x="402"
              y="32"
              fill="#0878F9"
              fontSize="10"
              fontFamily="monospace"
              letterSpacing="1.6"
            >
              02 // NETWORKING
            </text>
            <text
              x="28"
              y="296"
              fill="#93B4D8"
              fontSize="10"
              fontFamily="monospace"
              letterSpacing="1.6"
            >
              03 // APPLIED AI
            </text>
            <text
              x="402"
              y="296"
              fill="#00C8F5"
              fontSize="10"
              fontFamily="monospace"
              letterSpacing="1.6"
            >
              24H NATIONAL SPRINT
            </text>
          </g>
        )}
      </svg>

      {/* bg-[#020817]/90 harmonizes cleanly in both Dark and html.light modes */}
      <div className="flex items-center justify-between border-t border-[#DCEEFF]/12 bg-[#020817]/90 px-4 py-2.5 font-[family-name:var(--font-mono)] text-[10px] tracking-widest uppercase">
        <span className="text-[#93B4D8]">KLH UNIVERSITY • HYDERABAD</span>
        <span className="font-semibold text-[#00C8F5]">{phaseLabel}</span>
      </div>
    </div>
  );
}
