import { Component, Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { SignalStreamFallback } from '@/components/three/SignalStreamFallback';
import type { TrackSlug } from '@/types/portal';

const LazySignalStreamCanvas = lazy(() =>
  import('@/components/three/SignalStreamCanvas').then((mod) => ({
    default: mod.SignalStreamCanvas,
  })),
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class SignalErrorBoundary extends Component<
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

export interface SignalStreamStageProps {
  activeTrack: TrackSlug;
  viewMode: 'hero' | 'domain';
  scrollProgress: number;
  theme: 'dark' | 'light';
  lowDataMode: boolean;
  className?: string;
}

/**
 * Mounts the lightweight 2D Canvas 3D ASCII globe with an instant static ASCII
 * fallback underneath so first paint is immediate and Low-Data Mode stays lean.
 */
export function SignalStreamStage({
  activeTrack,
  viewMode,
  scrollProgress,
  theme,
  lowDataMode,
  className = '',
}: SignalStreamStageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [canvasReady, setCanvasReady] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false,
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const fallbackNode = (
    <SignalStreamFallback
      activeTrack={activeTrack}
      viewMode={viewMode}
      theme={theme}
      className={className}
    />
  );

  if (lowDataMode) {
    return fallbackNode;
  }

  return (
    <div className={`relative h-full w-full ${className}`}>
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          canvasReady ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden={canvasReady}
      >
        {fallbackNode}
      </div>

      <SignalErrorBoundary fallback={fallbackNode}>
        <Suspense fallback={null}>
          <div
            className={`relative h-full w-full transition-opacity duration-300 ${
              canvasReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <LazySignalStreamCanvas
              activeTrack={activeTrack}
              viewMode={viewMode}
              scrollProgress={scrollProgress}
              theme={theme}
              reducedMotion={prefersReducedMotion}
              isMobile={isMobile}
              onReady={handleReady}
            />
          </div>
        </Suspense>
      </SignalErrorBoundary>
    </div>
  );
}
