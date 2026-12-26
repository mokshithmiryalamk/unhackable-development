import { useEffect, useRef } from 'react';
import type { TrackSlug } from '@/types/portal';

export interface SignalStreamCanvasProps {
  activeTrack: TrackSlug;
  viewMode: 'hero' | 'domain';
  scrollProgress: number;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  isMobile?: boolean;
  onContextLost?: () => void;
  onReady?: () => void;
  className?: string;
}

const CYBER_RAMP = '.:-=+*x#%$&@';
const GLITCH_CHARS = '01#@$%&X/\\|=+*<>^~';

function hash2(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Intense 3D Fully-Filled Rotating ASCII Cybersecurity Globe.
 * - Zero empty holes: every cell inside the sphere renders shaded ASCII telemetry,
 *   rotating latitude/longitude security grid lines, and binary data veins.
 * - Periodic horizontal glitch-slice tears with baby-blue/cyan chromatic ghosts.
 * - Sweeping scanner beam + subtle targeting reticle framing the sphere.
 */
export function SignalStreamCanvas({
  activeTrack,
  scrollProgress,
  theme,
  reducedMotion,
  isMobile = false,
  onReady,
  className = '',
}: SignalStreamCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef({
    scrollProgress,
    isLight: theme === 'light',
    reducedMotion,
    activeTrack,
    px: 0,
    py: 0,
    sx: 0,
    sy: 0,
  });

  useEffect(() => {
    stateRef.current.scrollProgress = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    stateRef.current.isLight = theme === 'light';
  }, [theme]);

  useEffect(() => {
    stateRef.current.reducedMotion = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    stateRef.current.activeTrack = activeTrack;
  }, [activeTrack]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let dpr = 1;

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.px = (e.clientX / window.innerWidth - 0.5) * 2;
      stateRef.current.py = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!isMobile) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    const startTime = performance.now();
    let signaledReady = false;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;

      const s = stateRef.current;
      const t = s.reducedMotion ? 0 : (now - startTime) * 0.001;
      s.sx += (s.px - s.sx) * 0.05;
      s.sy += (s.py - s.sy) * 0.05;

      ctx.clearRect(0, 0, width, height);

      const cellX = isMobile ? 7.2 : 8.4;
      const cellY = isMobile ? 10.6 : 12.2;
      const fontSize = isMobile ? 10 : 11.5;

      ctx.font = `600 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      const cx = isMobile ? width * 0.5 : width * 0.72 + s.sx * 16;
      const cy = height * 0.45 + s.sy * 10 - s.scrollProgress * 44;
      const radius = isMobile
        ? Math.min(width, height) * 0.42
        : Math.min(width * 0.26, height * 0.42);

      // Subtle atmospheric aura behind the globe in both dark and light themes
      const aura = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.32);
      if (s.isLight) {
        aura.addColorStop(0, 'rgba(37, 99, 235, 0.14)');
        aura.addColorStop(0.55, 'rgba(14, 165, 233, 0.08)');
        aura.addColorStop(1, 'rgba(250, 251, 253, 0)');
      } else {
        aura.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
        aura.addColorStop(0.55, 'rgba(37, 99, 235, 0.07)');
        aura.addColorStop(1, 'rgba(5, 8, 15, 0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.32, 0, Math.PI * 2);
      ctx.fill();

      const rotY = t * 0.42 + s.sx * 0.65;
      const rotX = 0.26 + s.sy * 0.35;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Key light + cool cyan rim light for punchy 3D depth
      const lx = -0.48;
      const ly = -0.42;
      const lz = 0.77;

      // Sweeping vertical security scanner beam (-1 -> +1)
      const scanNy = ((t * 0.38) % 2.4) - 1.2;

      // Periodic intense horizontal glitch burst (~220ms burst every ~2.1s)
      const glitchCycle = t % 2.15;
      const isGlitching = !s.reducedMotion && glitchCycle > 1.88;
      const glitchSeed = Math.floor(t / 2.15);

      const minCol = Math.max(0, Math.floor((cx - radius - cellX * 3) / cellX));
      const maxCol = Math.min(Math.ceil(width / cellX), Math.ceil((cx + radius + cellX * 3) / cellX));
      const minRow = Math.max(0, Math.floor((cy - radius - cellY) / cellY));
      const maxRow = Math.min(Math.ceil(height / cellY), Math.ceil((cy + radius + cellY) / cellY));

      for (let r = minRow; r <= maxRow; r++) {
        const py = r * cellY + cellY * 0.5;
        const nyRaw = (py - cy) / radius;
        if (Math.abs(nyRaw) > 1.02) continue;

        // Per-row horizontal glitch tear displacement
        let rowShift = 0;
        let rowGlitch = false;
        if (isGlitching) {
          const band = Math.floor(r / 2);
          const gRoll = hash2(band, glitchSeed * 13.7 + Math.floor(t * 28));
          if (gRoll > 0.72) {
            rowGlitch = true;
            rowShift = (gRoll - 0.86) * 145;
          }
        }

        // Scanner band intensity
        const distScan = Math.abs(nyRaw - scanNy);
        const scanBoost = Math.exp(-Math.pow(distScan * 10, 2));

        for (let c = minCol; c <= maxCol; c++) {
          const pxBase = c * cellX + cellX * 0.5;
          const nx = (pxBase - cx) / radius;
          const r2 = nx * nx + nyRaw * nyRaw;
          if (r2 > 1) continue;

          const nz = Math.sqrt(1 - r2);
          const drawX = pxBase + rowShift;

          // Object-space rotated coordinates for spherical grid & data texture
          const y1 = nyRaw * cosX - nz * sinX;
          const z1 = nyRaw * sinX + nz * cosX;
          const ox = nx * cosY + z1 * sinY;
          const oz = -nx * sinY + z1 * cosY;
          const oy = y1;

          const lon = Math.atan2(ox, oz); // -PI..PI
          const lat = Math.asin(Math.max(-1, Math.min(1, oy))); // -PI/2..PI/2

          // Crisp global lat/long cyber mesh lines
          const lonGrid = Math.abs(Math.sin(lon * 6)) < 0.085;
          const latGrid = Math.abs(Math.sin(lat * 6)) < 0.095;
          const isGrid = lonGrid || latGrid;

          // Continuous dense cyber surface noise (never leaves holes!)
          const wave =
            Math.sin(ox * 3.8 + t * 0.6) * Math.cos(oz * 3.4 - oy * 2.2) * 0.5 + 0.5;
          const diff = Math.max(0, nx * lx + nyRaw * ly + nz * lz);
          const rim = Math.pow(1 - nz, 2.0) * 0.78;

          let lum = 0.24 + diff * 0.62 + rim * 0.65 + wave * 0.16;
          if (isGrid) lum += 0.28;
          lum += scanBoost * 0.42;
          const shade = Math.min(0.999, lum);

          // Choose character: binary stream on scan/grid, intense glitch chars on tear, ramp elsewhere
          let ch: string;
          if (rowGlitch && hash2(c + t * 40, r) > 0.35) {
            const gIdx = Math.floor(hash2(c * 3.1, r + Math.floor(t * 36)) * GLITCH_CHARS.length);
            ch = GLITCH_CHARS[gIdx];
          } else if (scanBoost > 0.38 || (isGrid && hash2(c, r + Math.floor(t * 5)) > 0.68)) {
            ch = (c + r + Math.floor(t * 8)) % 2 === 0 ? '1' : '0';
          } else {
            const idx = Math.min(
              CYBER_RAMP.length - 1,
              Math.max(0, Math.floor(shade * CYBER_RAMP.length)),
            );
            ch = CYBER_RAMP[idx];
          }

          const alpha = s.isLight
            ? Math.min(0.98, 0.44 + shade * 0.54)
            : Math.min(1, 0.3 + shade * 0.7);

          // Chromatic baby-blue / white / electric-cyan ghost split during glitch bursts
          if (rowGlitch && !s.isLight) {
            ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.62})`;
            ctx.fillText(ch, drawX + 5, py);
            ctx.fillStyle = `rgba(186, 230, 253, ${alpha * 0.96})`;
            ctx.fillText(ch, drawX - 2, py);
          } else if (s.isLight) {
            ctx.fillStyle =
              scanBoost > 0.42
                ? `rgba(5, 150, 105, ${Math.min(1, alpha + 0.12)})`
                : isGrid
                  ? `rgba(15, 118, 110, ${Math.min(1, alpha + 0.12)})`
                  : rowGlitch
                    ? `rgba(2, 132, 199, ${alpha})`
                    : shade > 0.62
                      ? `rgba(29, 78, 216, ${alpha})`
                      : `rgba(15, 23, 42, ${alpha * 0.8})`;
            ctx.fillText(ch, drawX, py);
          } else {
            if (scanBoost > 0.42) {
              ctx.fillStyle = `rgba(52, 211, 153, ${Math.min(1, alpha + 0.18)})`;
            } else if (isGrid) {
              ctx.fillStyle = `rgba(45, 212, 191, ${Math.min(1, alpha + 0.16)})`;
            } else if (shade > 0.72) {
              ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`;
            } else if (shade > 0.44) {
              ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.88})`;
            } else {
              ctx.fillStyle = `rgba(37, 99, 235, ${alpha * 0.78})`;
            }
            ctx.fillText(ch, drawX, py);
          }
        }
      }

      // Subtle ASCII targeting reticle brackets flanking the globe
      const rx = radius * 1.12;
      const bracketCol = s.isLight
        ? 'rgba(29, 78, 216, 0.58)'
        : 'rgba(125, 211, 252, 0.42)';
      ctx.fillStyle = bracketCol;
      ctx.font = `500 11px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.fillText('┌─', cx - rx, cy - radius * 0.86);
      ctx.fillText('─┐', cx + rx, cy - radius * 0.86);
      ctx.fillText('└─', cx - rx, cy + radius * 0.86);
      ctx.fillText('─┘', cx + rx, cy + radius * 0.86);

      if (!signaledReady) {
        signaledReady = true;
        onReady?.();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [isMobile, onReady]);

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
