import type { TrackSlug } from '@/types/portal';

interface SignalStreamFallbackProps {
  activeTrack: TrackSlug;
  viewMode: 'hero' | 'domain';
  theme: 'dark' | 'light';
  className?: string;
}

interface CloudDot {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function buildStaticCloud(count: number): CloudDot[] {
  const dots: CloudDot[] = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const ringR = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    const x = Math.cos(theta) * ringR;
    const z = Math.sin(theta) * ringR;
    const elev = Math.max(
      0,
      Math.min(1, 0.48 + Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 2.8) * 0.4),
    );
    const depth01 = (z + 1) * 0.5;
    dots.push({
      cx: Number((100 + x * 60).toFixed(2)),
      cy: Number((100 + y * 60).toFixed(2)),
      r: Number((0.35 + elev * 0.42).toFixed(2)),
      opacity: Number((0.14 + depth01 * 0.38 + elev * 0.34).toFixed(2)),
    });
  }
  return dots;
}

const FALLBACK_DOTS = buildStaticCloud(680);

const FALLBACK_RELAYS: ReadonlyArray<[number, number]> = [
  [36, 78],
  [164, 122],
  [52, 134],
  [150, 62],
  [102, 26],
  [96, 174],
  [172, 92],
  [28, 108],
];

/**
 * Lightweight static SVG point-cloud globe fallback with 4 orbital shells
 * and relay nodes shown on first paint or when Low-Data Mode is active.
 */
export function SignalStreamFallback({
  activeTrack,
  viewMode,
  theme,
  className = '',
}: SignalStreamFallbackProps) {
  const dotFill = theme === 'light' ? '#1D4ED8' : '#7DD3FC';
  const ringStroke = theme === 'light' ? 'rgba(29, 78, 216, 0.22)' : 'rgba(125, 211, 252, 0.22)';
  const linkStroke = theme === 'light' ? 'rgba(2, 132, 199, 0.26)' : 'rgba(56, 189, 248, 0.26)';

  return (
    <div
      className={`pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden lg:justify-end lg:pr-[11%] ${className}`}
      data-signal-fallback="true"
      data-view-mode={viewMode}
      data-track={activeTrack}
      aria-hidden="true"
    >
      <svg
        className="h-[88%] max-h-[580px] w-auto"
        viewBox="0 0 200 200"
        aria-hidden="true"
        focusable="false"
      >
        <ellipse cx="100" cy="100" rx="70" ry="25" transform="rotate(-18 100 100)" fill="none" stroke={ringStroke} strokeWidth="0.65" />
        <ellipse cx="100" cy="100" rx="78" ry="20" transform="rotate(28 100 100)" fill="none" stroke={ringStroke} strokeWidth="0.6" strokeDasharray="2 3" />
        <ellipse cx="100" cy="100" rx="85" ry="44" transform="rotate(10 100 100)" fill="none" stroke={ringStroke} strokeWidth="0.55" />
        <ellipse cx="100" cy="100" rx="92" ry="18" transform="rotate(-44 100 100)" fill="none" stroke={ringStroke} strokeWidth="0.55" strokeDasharray="1.5 3.5" />

        <g stroke={linkStroke} strokeWidth="0.5" fill="none">
          <line x1="36" y1="78" x2="52" y2="134" />
          <line x1="36" y1="78" x2="102" y2="26" />
          <line x1="150" y1="62" x2="172" y2="92" />
          <line x1="164" y1="122" x2="96" y2="174" />
          <line x1="164" y1="122" x2="172" y2="92" />
          <line x1="28" y1="108" x2="52" y2="134" />
        </g>

        <g fill={dotFill}>
          {FALLBACK_DOTS.map((dot, idx) => (
            <circle key={idx} cx={dot.cx} cy={dot.cy} r={dot.r} opacity={dot.opacity} />
          ))}
          {FALLBACK_RELAYS.map(([x, y], idx) => (
            <circle key={`r-${idx}`} cx={x} cy={y} r="1.6" opacity="0.82" />
          ))}
        </g>
      </svg>
    </div>
  );
}
