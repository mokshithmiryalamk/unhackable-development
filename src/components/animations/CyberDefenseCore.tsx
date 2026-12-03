import { motion, useReducedMotion } from 'motion/react';

/**
 * Multi-layered animated cybersecurity telemetry core for the hero.
 * Uses hardware-accelerated SVG transforms and falls back to static
 * rendering when prefers-reduced-motion is enabled.
 */
export function CyberDefenseCore() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex h-[320px] w-[320px] items-center justify-center sm:h-[380px] sm:w-[380px] lg:h-[420px] lg:w-[420px]">
      {/* Core Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-8 rounded-full bg-[radial-gradient(circle,rgba(8,120,249,0.28)_0%,rgba(0,200,245,0.08)_50%,transparent_75%)] blur-2xl"
      />

      <svg
        viewBox="0 0 400 400"
        className="relative z-10 h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="core-arc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00C8F5" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0878F9" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Outer Static Calibration Ring */}
        <circle
          cx="200"
          cy="200"
          r="182"
          stroke="#DCEEFF"
          strokeOpacity="0.12"
          strokeDasharray="2 8"
        />

        {/* Rotating Telemetry Ring 1 */}
        <motion.g
          style={{ transformOrigin: '200px 200px' }}
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 48, repeat: Infinity, ease: 'linear' }
          }
        >
          <circle
            cx="200"
            cy="200"
            r="158"
            stroke="url(#core-arc)"
            strokeWidth="1.5"
            strokeDasharray="110 45 30 45"
          />
          <circle cx="200" cy="42" r="3.5" fill="#00C8F5" />
          <circle cx="358" cy="200" r="3" fill="#0878F9" />
        </motion.g>

        {/* Counter-Rotating Defense Lattice Ring 2 */}
        <motion.g
          style={{ transformOrigin: '200px 200px' }}
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 34, repeat: Infinity, ease: 'linear' }
          }
        >
          <circle
            cx="200"
            cy="200"
            r="122"
            stroke="#00C8F5"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="18 12"
          />
          <polygon
            points="200,90 295,145 295,255 200,310 105,255 105,145"
            stroke="#0878F9"
            strokeOpacity="0.55"
            strokeWidth="1.25"
          />
        </motion.g>

        {/* Inner Geometric Core */}
        <polygon
          points="200,132 259,166 259,234 200,268 141,234 141,166"
          fill="#062453"
          fillOpacity="0.55"
          stroke="#00C8F5"
          strokeOpacity="0.85"
          strokeWidth="1.5"
        />

        {/* Crosshair Axes */}
        <line x1="200" y1="18" x2="200" y2="70" stroke="#DCEEFF" strokeOpacity="0.2" />
        <line x1="200" y1="330" x2="200" y2="382" stroke="#DCEEFF" strokeOpacity="0.2" />
        <line x1="18" y1="200" x2="70" y2="200" stroke="#DCEEFF" strokeOpacity="0.2" />
        <line x1="330" y1="200" x2="382" y2="200" stroke="#DCEEFF" strokeOpacity="0.2" />

        {/* Pulsing Center Node */}
        <motion.circle
          cx="200"
          cy="200"
          r="20"
          stroke="#00C8F5"
          strokeOpacity="0.45"
          strokeWidth="1.25"
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: [1, 1.18, 1], opacity: [0.45, 0.85, 0.45] }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transformOrigin: '200px 200px' }}
        />
        <circle cx="200" cy="200" r="8" fill="#00C8F5" />
      </svg>

      {/* Crisp Technical Callouts */}
      <div className="pointer-events-none absolute top-4 left-2 rounded border border-[#00C8F5]/25 bg-[#03122E]/85 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#DCEEFF] backdrop-blur-sm">
        KLH // AZIZ NAGAR
      </div>
      <div className="pointer-events-none absolute right-2 bottom-6 rounded border border-[#0878F9]/35 bg-[#03122E]/85 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#00C8F5] backdrop-blur-sm">
        24H SPRINT // 03 TRACKS
      </div>
    </div>
  );
}
