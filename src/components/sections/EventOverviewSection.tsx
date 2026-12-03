import { motion, useReducedMotion } from 'motion/react';
import { CountUpNumber } from '@/components/animations/CountUpNumber';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function EventOverviewSection() {
  const { snapshot } = usePortalContent();
  const { event, tracks, prizes, sectionVisibility } = snapshot;
  const prefersReducedMotion = useReducedMotion();

  const totalPrizePool = prizes
    .filter((p) => p.published)
    .reduce((sum, p) => sum + p.amountInr, 0);

  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="relative border-b border-[#DCEEFF]/12 bg-[#03122E] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-12 lg:grid-cols-12">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              01 // Event at a Glance
            </span>
            <h2
              id="overview-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.08] font-bold text-[#F7FAFF] sm:text-5xl"
            >
              Built for high-intensity security engineering.
            </h2>

            {/* Oversized Typographic Metrics separated by hairlines */}
            <div className="mt-10 grid grid-cols-1 divide-y divide-[#DCEEFF]/12 border-y border-[#DCEEFF]/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="py-6 sm:pr-6">
                <div className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-[#F7FAFF] tabular-nums">
                  <CountUpNumber value={event.durationHours} />
                  <span className="ml-1 font-[family-name:var(--font-mono)] text-base font-medium text-[#00C8F5]">
                    HRS
                  </span>
                </div>
                <p className="mt-2 text-xs tracking-wide text-[#92B2D6] uppercase">
                  Continuous Sprint
                </p>
              </div>

              <div className="py-6 sm:px-6">
                <div className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-[#F7FAFF] tabular-nums">
                  0<CountUpNumber value={tracks.length} />
                </div>
                <p className="mt-2 text-xs tracking-wide text-[#92B2D6] uppercase">
                  Proposed Tracks
                </p>
              </div>

              <div className="py-6 sm:pl-6">
                <div className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[#00C8F5] tabular-nums sm:text-[2.6rem]">
                  <CountUpNumber
                    value={totalPrizePool}
                    formatter={(v) => formatInr(Math.round(v))}
                  />
                </div>
                <p className="mt-2 text-xs tracking-wide text-[#92B2D6] uppercase">
                  Preliminary Pool
                </p>
              </div>
            </div>
          </motion.div>

          {/* Countdown / Schedule Window */}
          {sectionVisibility.countdown && (
            <div className="lg:col-span-5">
              <EventCountdown event={event} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
