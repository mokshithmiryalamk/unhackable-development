import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function EventOverviewSection() {
  const { snapshot } = usePortalContent();
  const { event, tracks, prizes, venue } = snapshot;

  const totalPrizePool = prizes
    .filter((p) => p.published)
    .reduce((sum, p) => sum + p.amountInr, 0);

  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="relative scroll-mt-24 border-b border-[#DCEEFF]/12 bg-[#03122E] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5">
          <h2
            id="overview-heading"
            className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#00C8F5] uppercase"
          >
            01 // Event Facts
          </h2>
          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[#93B4D8]">
            {event.isConfirmedByOrganizers
              ? 'Official event poster details — registrations open'
              : 'Preliminary details — subject to official confirmation'}
          </p>
        </div>

        {/* Compact Horizontal Editorial Facts Band */}
        <dl className="grid grid-cols-2 divide-y divide-[#DCEEFF]/12 border-t border-b border-[#DCEEFF]/12 sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          <div className="py-4 pr-3 sm:py-5">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Duration (Provisional)
            </dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF] tabular-nums sm:text-3xl">
              {event.durationHours}h
            </dd>
          </div>

          <div className="py-4 pl-3 sm:px-5 sm:py-5">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Domains
            </dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF] tabular-nums sm:text-3xl">
              {tracks.filter((t) => t.published).length}
            </dd>
          </div>

          <div className="py-4 pr-3 sm:px-5 sm:py-5">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Prize Pool
            </dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#00C8F5] tabular-nums sm:text-3xl">
              {formatInr(totalPrizePool)}+
            </dd>
          </div>

          <div className="py-4 pl-3 sm:px-5 sm:py-5">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              Event Date
            </dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#F7FAFF] sm:text-lg">
              {event.proposedDatesLabel}
            </dd>
          </div>

          <div className="col-span-2 py-4 sm:col-span-1 sm:py-5 sm:pl-5">
            <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
              {venue.isConfirmed ? 'Confirmed Venue' : 'Proposed Venue'}
            </dt>
            <dd className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#F7FAFF] sm:text-lg">
              {venue.campusName}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
