import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CountUpNumber } from '@/components/animations/CountUpNumber';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function EventOverviewSection() {
  const { snapshot } = usePortalContent();
  const { event, tracks, prizes } = snapshot;

  const totalPrizePool = prizes
    .filter((p) => p.published)
    .reduce((sum, p) => sum + p.amountInr, 0);

  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="relative scroll-mt-24 border-b border-[#DCEEFF]/12 bg-[#03122E] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              01 // Event Scale
            </span>
            <h2
              id="overview-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-[1.08] font-bold text-[#F7FAFF] sm:text-4xl"
            >
              Built for high-intensity security engineering.
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={ROUTES.REGISTER_STATUS}
              className="inline-flex items-center gap-2 rounded-md border border-[#00C8F5]/35 px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5] hover:bg-[#00C8F5]/10"
            >
              <span>Check Registration</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTES.LIVE}
              className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#DCEEFF] hover:border-[#00C8F5]"
            >
              <span>Open Live Hub</span>
            </Link>
          </div>
        </div>

        {/* Hairline-divided Typographic Metric Strip (No repetitive card boxes) */}
        <dl className="mt-10 grid grid-cols-2 divide-y divide-[#DCEEFF]/12 border-t border-b border-[#DCEEFF]/12 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="py-5 pr-4 sm:py-6">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Sprint Duration
            </dt>
            <dd className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold text-[#F7FAFF] tabular-nums">
              <CountUpNumber
                value={event.durationHours}
                formatter={(v) => `${Math.round(v)}h`}
              />
            </dd>
          </div>

          <div className="py-5 pl-4 sm:px-6 sm:py-6">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Engineering Domains
            </dt>
            <dd className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold text-[#F7FAFF] tabular-nums">
              <CountUpNumber value={tracks.filter((t) => t.published).length} />
            </dd>
          </div>

          <div className="py-5 pr-4 sm:px-6 sm:py-6">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Preliminary Prize Pool
            </dt>
            <dd className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#00C8F5] tabular-nums sm:text-4xl">
              {formatInr(totalPrizePool)}
            </dd>
          </div>

          <div className="py-5 pl-4 sm:py-6">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Current Stage
            </dt>
            <dd className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
              {event.currentRoundLabel}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
