import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+';

interface TextDecodeProps {
  text: string;
  className?: string;
  durationMs?: number;
}

/**
 * Cyber text-decode reveal: briefly scrambles characters before resolving cleanly
 * into the target headline. Skips animation automatically when reduced motion is preferred.
 */
export function TextDecode({ text, className = '', durationMs = 780 }: TextDecodeProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const length = text.length;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const resolvedCount = Math.floor(progress * length);
      let next = '';

      for (let i = 0; i < length; i++) {
        const ch = text[i];
        if (ch === ' ' || i < resolvedCount) {
          next += ch;
        } else {
          next += GLYPHS[(i * 7 + Math.floor(now * 0.04)) % GLYPHS.length];
        }
      }

      setDisplay(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [text, durationMs]);

  return (
    <span className={className} aria-label={text}>
      {display}
    </span>
  );
}
