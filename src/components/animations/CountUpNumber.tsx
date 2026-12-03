import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface CountUpNumberProps {
  value: number;
  durationMs?: number;
  formatter?: (val: number) => string;
  className?: string;
}

/**
 * Smooth numeric count-up with requestAnimationFrame cleanup and
 * instant final value for reduced-motion preferences.
 */
export function CountUpNumber({
  value,
  durationMs = 900,
  formatter = (val) => String(Math.round(val)),
  className = '',
}: CountUpNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const [animatedValue, setAnimatedValue] = useState<number>(value);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(value * eased);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        setAnimatedValue(value);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [value, durationMs, prefersReducedMotion]);

  const output = prefersReducedMotion ? value : animatedValue;
  return <span className={className}>{formatter(output)}</span>;
}
