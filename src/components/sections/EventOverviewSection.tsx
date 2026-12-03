import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { CountUpNumber } from '@/components/animations/CountUpNumber';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function EventOverviewSection() {
  const { snapshot } = usePortalContent();
  const { event, tracks, prizes } = snapshot;
  const prefersReducedMotion = useReducedMotion();

  const totalPrizePool = prizes
    .filter((p) => p.published)
    .reduce((sum, p) => sum + p.amountInr, 0);

  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="relative scroll-mt-24 border-b border-[#DCEEFF]/12 bg-[#03122E] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
                01 // Event Scale
              </span>
              <h2
                id="overview-heading"
                className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.08] font-bold text-[#F7FAFF] sm:text-5xl"
              >
                Built for high-intensity security engineering.
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to={ROUTES.REGISTER_STATUS}
                className="inline-flex items-center gap-2 rounded-md border border-[#00C8F5]/35 px-4 py-2.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5] hover:bg-[#00C8F5]/10"
              >
                <span>Check Registration</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTES.LIVE}
                className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 px-4 py-2.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#DCEEFF] hover:border-[#00C8F5]"
              >
                <span>Open Live Hub</span>
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 divide-y divide-[#DCEEFF]/12 border-y border-[#DCEEFF]/12 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="py-6 sm:pr-6">
              <div className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-[#F7FAFF] tabular-nums">
                <CountUpNumber value={event.durationHours} />
                <span className="ml-1 font-[family-name:var(--font-mono)] text-base font-medium text-[#00C8F5]">
                  HRS
                </span>
              </div>
              <p className="mt-2 text-xs tracking-wide text-[#93B4D8] uppercase">
                Continuous Sprint
              </p>
            </div>

            <div className="py-6 sm:px-6">
              <div className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-[#F7FAFF] tabular-nums">
                0<CountUpNumber value={tracks.length} />
              </div>
              <p className="mt-2 text-xs tracking-wide text-[#93B4D8] uppercase">
                Competition Domains
              </p>
            </div>

            <div className="py-6 sm:px-6">
              <div className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[#00C8F5] tabular-nums sm:text-[2.6rem]">
                <CountUpNumber
                  value={totalPrizePool}
                  formatter={(v) => formatInr(Math.round(v))}
                />
              </div>
              <p className="mt-2 text-xs tracking-wide text-[#93B4D8] uppercase">
                Preliminary Pool
              </p>
            </div>

            <div className="py-6 sm:pl-6">
              <div className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#F7FAFF]">
                {event.proposedDatesLabel}
              </div>
              <p className="mt-2 text-xs tracking-wide text-[#93B4D8] uppercase">
                {event.venueName}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
