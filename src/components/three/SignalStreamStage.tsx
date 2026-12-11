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

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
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

export function SignalStreamStage({
  activeTrack,
  viewMode,
  scrollProgress,
  theme,
  lowDataMode,
  className = '',
}: SignalStreamStageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
    setCanvasReady(false);
  }, []);

  const handleReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const shouldRenderWebGL = webglSupported && !contextLost && !lowDataMode;
  const fallbackNode = (
    <SignalStreamFallback
      activeTrack={activeTrack}
      viewMode={viewMode}
      theme={theme}
      className={className}
    />
  );

  if (!shouldRenderWebGL) {
    return fallbackNode;
  }

  return (
    <div className={`relative h-full w-full ${className}`}>
      {/* Immediate signal-flow fallback prevents blank artwork area during Three.js chunk load (D08) */}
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
              onContextLost={handleContextLost}
              onReady={handleReady}
            />
          </div>
        </Suspense>
      </SignalErrorBoundary>
    </div>
  );
}
