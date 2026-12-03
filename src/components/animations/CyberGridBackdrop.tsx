import { motion, useReducedMotion } from 'motion/react';

/**
 * Single atmospheric background effect for the hero section:
 * layered technical grid + electric-blue/cyan ambient lighting.
 * Falls back to a static layer for reduced-motion users.
 */
export function CyberGridBackdrop() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Ambient radial lighting */}
      <div
        className="absolute inset-0"
        style={{ background: 'var(--gradient-hero-ambient)' }}
      />

      {/* Technical perspective grid */}
      <div className="cyber-grid-pattern absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_40%,transparent_100%)]" />

      {/* Subtle drifting cyan light beam (desktop / motion-enabled only) */}
      {!prefersReducedMotion && (
        <motion.div
          initial={{ opacity: 0.2, x: '-8%' }}
          animate={{ opacity: [0.2, 0.38, 0.2], x: ['-8%', '8%', '-8%'] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 left-1/4 hidden h-[420px] w-[560px] rounded-full bg-[#0878F9]/15 blur-[120px] md:block"
        />
      )}

      {/* Horizon vignette */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#03122E] to-transparent" />
    </div>
  );
}
