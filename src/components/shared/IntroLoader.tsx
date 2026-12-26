import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { usePortalTheme } from '@/hooks/usePortalTheme';

const SHUTTER_EASE: [number, number, number, number] = [0.83, 0, 0.17, 1];
const MASK_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Center-outward lift delays (ms) so the hero unveils from the middle outward.
const BLADE_META = [
  { label: '01', delay: 0.135, darkBg: '#0B0E15', lightBg: '#EAEEF5' },
  { label: '02', delay: 0.065, darkBg: '#0E121B', lightBg: '#EFF2F7' },
  { label: '03', delay: 0, darkBg: '#111622', lightBg: '#F4F6FA' },
  { label: '04', delay: 0.065, darkBg: '#0E121B', lightBg: '#EFF2F7' },
  { label: '05', delay: 0.135, darkBg: '#0B0E15', lightBg: '#EAEEF5' },
] as const;

const BOOT_DURATION_MS = 1150;
const HARD_CAP_MS = 2600;
const EXIT_TOTAL_MS = 960;

/**
 * Architectural 5-blade shutter preloader tuned to UNHACKABLE's
 * Obsidian Signal / Paper Precision palette.
 * - Distinct tonal blades with specular bottom leading edges
 * - Center-outward lift unveiling the live hero seamlessly
 * - Swiss editorial corner grid + left-aligned masked wordmark
 * - Synced to document.fonts.ready + window.load with a strict 2.6s cap
 */
export function IntroLoader() {
  const { theme, lowDataMode } = usePortalTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const skip = lowDataMode || prefersReducedMotion;

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>(() =>
    skip ? 'done' : 'loading',
  );

  const startExit = useCallback(() => {
    setPhase('exiting');
  }, []);

  useEffect(() => {
    if (phase !== 'loading') return;

    let cancelled = false;
    let rafId = 0;
    let holdTimer = 0;
    let pageReady = document.readyState === 'complete';
    let fontsReady = !('fonts' in document);

    const onLoad = () => {
      pageReady = true;
    };
    if (!pageReady) {
      window.addEventListener('load', onLoad, { once: true });
    }
    if (!fontsReady && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        fontsReady = true;
      });
    }

    const start = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / BOOT_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 2.5);
      const ready = (pageReady && fontsReady) || elapsed >= HARD_CAP_MS;
      const next = ready ? Math.round(eased * 100) : Math.min(91, Math.round(eased * 94));
      setProgress(next);

      if (t >= 1 && ready) {
        setProgress(100);
        // Tiny beat at 100 so the eye registers completion before blades slice up.
        holdTimer = window.setTimeout(() => {
          if (!cancelled) startExit();
        }, 90);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (holdTimer) window.clearTimeout(holdTimer);
      window.removeEventListener('load', onLoad);
    };
  }, [phase, startExit]);

  useEffect(() => {
    if (phase !== 'exiting') return;
    const timer = window.setTimeout(() => setPhase('done'), EXIT_TOTAL_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase]);

  if (skip || phase === 'done') return null;

  const isLight = theme === 'light';
  const exiting = phase === 'exiting';
  const counterLabel = String(progress).padStart(2, '0');

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label={`Loading UNHACKABLE 2027, ${progress} percent`}
    >
      {/* 5 elevated shutter blades lifting center-outward */}
      <div className="flex h-full w-full">
        {BLADE_META.map((blade, idx) => {
          // Subtle phase offset per blade so internal hairlines fill in a tactile ripple.
          const offsetProgress = Math.max(
            0,
            Math.min(100, (progress - Math.abs(idx - 2) * 8) * 1.18),
          );

          return (
            <motion.div
              key={blade.label}
              initial={{ y: '0%' }}
              animate={{ y: exiting ? '-102%' : '0%' }}
              transition={{
                duration: 0.78,
                delay: exiting ? blade.delay : 0,
                ease: SHUTTER_EASE,
              }}
              style={{
                backgroundColor: isLight ? blade.lightBg : blade.darkBg,
                willChange: 'transform',
              }}
              className={`relative h-full flex-1 ${idx > 0 ? '-ml-px' : ''} ${
                idx < BLADE_META.length - 1
                  ? isLight
                    ? 'border-r border-slate-900/[0.07]'
                    : 'border-r border-white/[0.06]'
                  : ''
              }`}
            >
              {/* Quiet top blade index */}
              <motion.span
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: exiting ? 0 : 1, y: exiting ? -14 : 0 }}
                transition={{ duration: 0.35, delay: exiting ? 0 : 0.08 + idx * 0.04 }}
                className="absolute top-6 left-4 hidden font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[var(--text-muted)] sm:block"
              >
                {blade.label}
              </motion.span>

              {/* Vertical hairline fill tucked cleanly above the wordmark (never crosses letters) */}
              <span
                aria-hidden="true"
                className={`absolute top-14 left-4 hidden h-28 w-px overflow-hidden sm:block ${
                  isLight ? 'bg-slate-900/[0.08]' : 'bg-white/[0.07]'
                }`}
              >
                <span
                  className="block h-full w-full origin-top transition-transform duration-75"
                  style={{
                    transform: `scaleY(${offsetProgress / 100})`,
                    background:
                      idx === 2
                        ? 'var(--accent-pulse)'
                        : isLight
                          ? 'rgba(9, 11, 16, 0.24)'
                          : 'rgba(255, 255, 255, 0.22)',
                  }}
                />
              </span>

              {/* Razor-thin bottom specular edge visibly slicing across the hero on exit */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px"
                style={{
                  background:
                    idx === 2
                      ? 'linear-gradient(90deg, transparent, var(--accent-pulse), transparent)'
                      : isLight
                        ? 'linear-gradient(90deg, transparent, rgba(9, 11, 16, 0.22), transparent)'
                        : 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.32), transparent)',
                }}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Foreground Swiss editorial grid — glides upward seamlessly as blades lift */}
      <motion.div
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: exiting ? 0 : 1, y: exiting ? -42 : 0 }}
        transition={{ duration: exiting ? 0.36 : 0.3, ease: SHUTTER_EASE }}
        className="absolute inset-0 z-10 mx-auto flex max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        {/* Top corner metadata (tucked cleanly beside the outer blade rails) */}
        <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-secondary)] uppercase sm:pt-10">
          <span className="inline-flex items-center gap-2">
            <span className="uh-live-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" />
            <span>23 Jan 2027</span>
          </span>
          <span>KLH University</span>
        </div>

        {/* Left-anchored wordmark mirroring the hero's exact horizontal axis */}
        <div className="my-auto">
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: '112%', letterSpacing: '0.02em' }}
              animate={{
                y: '0%',
                letterSpacing: '-0.05em',
              }}
              transition={{ duration: 0.62, ease: MASK_EASE }}
              className="font-[family-name:var(--font-display)] text-[clamp(2.8rem,11vw,6.2rem)] leading-[0.9] font-bold text-[var(--text-primary)]"
            >
              UNHACKABLE
            </motion.p>
          </div>

          <div className="mt-3 overflow-hidden">
            <motion.p
              initial={{ y: '110%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.14, ease: MASK_EASE }}
              className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[var(--text-muted)] uppercase"
            >
              Cybersecurity · Networking · AI
            </motion.p>
          </div>
        </div>

        {/* Bottom editorial row: subtle event tag + monumental corner counter */}
        <div className="flex items-end justify-between gap-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.18 }}
            className="pb-1.5 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase"
          >
            24h · Aziz Nagar
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: MASK_EASE }}
            className={`font-[family-name:var(--font-display)] text-[clamp(3.6rem,11vw,7.5rem)] leading-[0.82] font-bold tracking-[-0.06em] tabular-nums transition-colors duration-150 ${
              progress === 100 ? 'text-[var(--accent-pulse)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {counterLabel}
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
}
