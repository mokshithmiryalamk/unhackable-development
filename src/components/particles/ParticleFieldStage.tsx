import { Component, Suspense, lazy, useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';

const LazyParticleFieldCanvas = lazy(() =>
  import('@/components/particles/ParticleFieldCanvas').then((mod) => ({
    default: mod.ParticleFieldCanvas,
  })),
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class ParticleErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface FallbackDot {
  cx: number;
  cy: number;
  r: number;
  fill: string;
  opacity: number;
}

interface FallbackLink {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  opacity: number;
}

/** Builds the static SVG dot field once at module load (deterministic). */
function buildFallbackArt(): { dots: FallbackDot[]; links: FallbackLink[] } {
  let seed = 1337;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const colors = ['var(--accent-primary)', 'var(--accent-pulse)', 'var(--accent-secondary)'];
  const dots: FallbackDot[] = [];
  for (let i = 0; i < 130; i++) {
    dots.push({
      cx: Math.round(random() * 1200),
      cy: Math.round(random() * 800),
      r: Number((0.9 + random() * 2.4).toFixed(2)),
      fill: colors[Math.floor(random() * colors.length)],
      opacity: Number((0.18 + random() * 0.5).toFixed(2)),
    });
  }
  const links: FallbackLink[] = [];
  for (let a = 0; a < dots.length && links.length < 26; a++) {
    for (let b = a + 1; b < dots.length && links.length < 26; b++) {
      const dx = dots[a].cx - dots[b].cx;
      const dy = dots[a].cy - dots[b].cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 70 || dist > 160 || random() > 0.1) continue;
      links.push({
        x1: dots[a].cx,
        y1: dots[a].cy,
        x2: dots[b].cx,
        y2: dots[b].cy,
        opacity: Number((0.1 + random() * 0.12).toFixed(2)),
      });
    }
  }
  return { dots, links };
}

const FALLBACK_ART = buildFallbackArt();

function ParticleFieldFallback({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none relative h-full w-full overflow-hidden ${className}`}
      data-particle-fallback="true"
      aria-hidden="true"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <g stroke="var(--accent-pulse)" strokeWidth="1" fill="none">
          {FALLBACK_ART.links.map((link, index) => (
            <line
              key={`link-${index}`}
              x1={link.x1}
              y1={link.y1}
              x2={link.x2}
              y2={link.y2}
              opacity={link.opacity}
            />
          ))}
        </g>
        <g fill="none">
          {FALLBACK_ART.dots.map((dot, index) => (
            <circle
              key={`dot-${index}`}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              fill={dot.fill}
              opacity={dot.opacity}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

export interface ParticleFieldStageProps {
  theme: 'dark' | 'light';
  lowDataMode: boolean;
  className?: string;
}

/**
 * Shows the static dot-field fallback underneath a lazy WebGL2 particle canvas
 * so first paint is instant and Low-Data Mode / reduced motion stay lean.
 */
export function ParticleFieldStage({
  theme,
  lowDataMode,
  className = '',
}: ParticleFieldStageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [canvasReady, setCanvasReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const handleFailure = useCallback(() => {
    setCanvasReady(false);
    setFailed(true);
  }, []);

  if (lowDataMode || prefersReducedMotion || failed) {
    return <ParticleFieldFallback className={className} />;
  }

  return (
    <div className={`relative h-full w-full ${className}`}>
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          canvasReady ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden={canvasReady}
      >
        <ParticleFieldFallback />
      </div>

      <ParticleErrorBoundary
        fallback={
          <div className="pointer-events-none absolute inset-0">
            <ParticleFieldFallback />
          </div>
        }
      >
        <Suspense fallback={null}>
          <div
            className={`relative h-full w-full transition-opacity duration-500 ${
              canvasReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <LazyParticleFieldCanvas
              theme={theme}
              onReady={handleReady}
              onFailure={handleFailure}
            />
          </div>
        </Suspense>
      </ParticleErrorBoundary>
    </div>
  );
}

export default ParticleFieldStage;
