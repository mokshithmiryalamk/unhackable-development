import type { TrackSlug } from '@/types/portal';

interface SignalStreamFallbackProps {
  activeTrack: TrackSlug;
  viewMode: 'hero' | 'domain';
  theme: 'dark' | 'light';
  className?: string;
}

const DOMAIN_META: Record<TrackSlug, string> = {
  cybersecurity: 'Defend & Adapt // Signal Boundary Redirection',
  networking: 'Connect & Communicate // Distributed Spatial Routing',
  'artificial-intelligence': 'Learn & Evolve // Coordinated Computational Pathways',
};

export function SignalStreamFallback({
  activeTrack,
  viewMode,
  theme,
  className = '',
}: SignalStreamFallbackProps) {
  const isLight = theme === 'light';
  const primary = isLight ? '#0878F9' : '#00C8F5';
  const secondary = isLight ? '#007F9E' : '#0878F9';
  const deep = isLight ? '#0648B3' : '#062453';

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
      data-signal-fallback="true"
      data-view-mode={viewMode}
      data-track={activeTrack}
    >
      <svg
        viewBox="0 0 960 420"
        className="h-full w-full select-none"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        role="img"
        aria-label={
          viewMode === 'hero'
            ? 'UNHACKABLE 2027 flowing fiber-optic signal streams'
            : `UNHACKABLE 2027 ${DOMAIN_META[activeTrack]}`
        }
      >
        <defs>
          <linearGradient id="sig-ribbon-a" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={secondary} stopOpacity="0.06" />
            <stop offset="50%" stopColor={primary} stopOpacity={isLight ? '0.62' : '0.52'} />
            <stop offset="100%" stopColor={secondary} stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="sig-ribbon-b" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={deep} stopOpacity="0.05" />
            <stop offset="50%" stopColor={secondary} stopOpacity={isLight ? '0.55' : '0.45'} />
            <stop offset="100%" stopColor={primary} stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {viewMode === 'hero' && (
          <g>
            {/* Layered ribbon bands + fine filament strands */}
            {[-26, -14, -4, 6, 16, 28].map((dy, idx) => (
              <path
                key={`h1-${dy}`}
                d={`M-40 ${270 + dy} C 180 ${160 + dy * 0.7}, 340 ${340 + dy * 0.8}, 560 ${210 + dy * 0.6} C 740 ${110 + dy * 0.7}, 860 ${190 + dy * 0.5}, 1000 ${135 + dy}`}
                stroke={idx % 2 === 0 ? 'url(#sig-ribbon-a)' : 'url(#sig-ribbon-b)'}
                strokeWidth={idx === 2 || idx === 3 ? '2.4' : '1.2'}
              />
            ))}
            {[-18, -6, 6, 18].map((dy, idx) => (
              <path
                key={`h2-${dy}`}
                d={`M-40 ${225 + dy} C 210 ${310 + dy}, 410 ${140 + dy}, 610 ${245 + dy} C 790 ${320 + dy}, 890 ${160 + dy}, 1000 ${215 + dy}`}
                stroke={idx % 2 === 0 ? primary : secondary}
                strokeOpacity={isLight ? '0.38' : '0.32'}
                strokeWidth="1.2"
              />
            ))}
          </g>
        )}

        {viewMode === 'domain' && activeTrack === 'cybersecurity' && (
          <g>
            {[-18, -6, 6, 18].map((dx) => (
              <path
                key={`cb-${dx}`}
                d={`M${515 + dx} 45 C ${425 + dx} 140, ${425 + dx} 280, ${515 + dx} 375`}
                stroke={primary}
                strokeOpacity={isLight ? '0.68' : '0.58'}
                strokeWidth="2.0"
              />
            ))}
            {[-10, 0, 10].map((dy) => (
              <g key={`cd-${dy}`}>
                <path d={`M60 ${135 + dy} C 240 ${145 + dy}, 380 ${155 + dy}, 460 ${115 + dy} C 560 ${72 + dy}, 720 ${82 + dy}, 900 ${92 + dy}`} stroke="url(#sig-ribbon-a)" strokeWidth="1.8" />
                <path d={`M60 ${285 + dy} C 240 ${275 + dy}, 380 ${265 + dy}, 460 ${305 + dy} C 560 ${348 + dy}, 720 ${338 + dy}, 900 ${328 + dy}`} stroke="url(#sig-ribbon-b)" strokeWidth="1.8" />
              </g>
            ))}
          </g>
        )}

        {viewMode === 'domain' && activeTrack === 'networking' && (
          <g>
            <path d="M120 260 Q 280 110 460 160 T 830 140" stroke="url(#sig-ribbon-a)" strokeWidth="2.4" />
            <path d="M120 260 Q 320 320 510 275 T 830 280" stroke="url(#sig-ribbon-b)" strokeWidth="2.2" />
            <path d="M295 155 L 460 160 L 510 275 L 675 190 L 830 140" stroke={primary} strokeOpacity="0.48" strokeWidth="1.4" />
            <path d="M295 155 L 365 290 L 510 275 L 675 305 L 830 280" stroke={secondary} strokeOpacity="0.48" strokeWidth="1.4" />
            {[
              [120, 260], [295, 155], [365, 290], [460, 160],
              [510, 275], [675, 190], [675, 305], [830, 140], [830, 280],
            ].map(([cx, cy], idx) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={idx % 2 === 0 ? 5.5 : 4} fill={idx % 3 === 0 ? primary : secondary} />
            ))}
          </g>
        )}

        {viewMode === 'domain' && activeTrack === 'artificial-intelligence' && (
          <g>
            {[-65, -25, 0, 25, 65].map((dy, idx) => (
              <path
                key={`ai-${dy}`}
                d={`M90 ${210 + dy * 1.6} C 280 ${210 + dy * 0.9}, 440 ${210 - dy * 0.7}, 640 ${210 + dy * 0.4} C 740 ${210 + dy * 0.25}, 820 ${210 + dy * 0.1}, 900 210`}
                stroke={idx % 2 === 0 ? 'url(#sig-ribbon-a)' : 'url(#sig-ribbon-b)'}
                strokeWidth="2.0"
              />
            ))}
            <circle cx="900" cy="210" r="7" fill={primary} />
          </g>
        )}
      </svg>

      {viewMode === 'domain' && (
        <div
          className={`pointer-events-none absolute bottom-3 left-3 rounded border px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] tracking-wider ${
            isLight
              ? 'border-[#D6DFE9] bg-[#F2F5F8]/95 text-[#0B1930]'
              : 'border-[#DCEEFF]/15 bg-[#020817]/85 text-[#DCEEFF]'
          }`}
        >
          {DOMAIN_META[activeTrack]}
        </div>
      )}
    </div>
  );
}
