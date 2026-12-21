import { ArrowUpRight, Calendar, MapPin, ShieldCheck, Trophy, Users } from 'lucide-react';
import { SpotlightCard } from '@/components/shared/SpotlightCard';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function EventOverviewSection() {
  const { snapshot } = usePortalContent();
  const { event, tracks, prizes, venue, registration } = snapshot;

  const totalPrizePool = prizes
    .filter((p) => p.published)
    .reduce((sum, p) => sum + p.amountInr, 0);

  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="relative scroll-mt-24 bg-[#05070B] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#00E5FF] uppercase">
              01 // At a Glance
            </span>
            <h2
              id="overview-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl"
            >
              Built for builders.
            </h2>
          </div>
          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[#94A3B8]">
            {event.isConfirmedByOrganizers
              ? 'Official poster details — registrations open'
              : 'Preliminary details — subject to official confirmation'}
          </p>
        </div>

        {/* Cursor-Spotlight Bento Grid */}
        <div className="mt-10 grid gap-4 md:grid-cols-6">
          {/* Giant Prize Pool Tile */}
          <SpotlightCard
            className="p-7 md:col-span-3 md:row-span-2"
            spotlightColor="rgba(0, 229, 255, 0.2)"
          >
            <div className="flex h-full flex-col justify-between">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#00E5FF]/35 bg-[#00E5FF]/12 text-[#00E5FF]">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="mt-8">
                <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[#94A3B8] uppercase">
                  Total Prize Pool
                </span>
                <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-[#00E5FF] tabular-nums sm:text-6xl">
                  {formatInr(totalPrizePool)}+
                </p>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#94A3B8]">
                  Cash rewards for top teams — ₹15,000 First, ₹10,000 Second, and ₹5,000 Third,
                  plus additional recognition and prizes.
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* Date Tile */}
          <SpotlightCard className="p-6 md:col-span-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#94A3B8] uppercase">
                  Event Date
                </span>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  {event.proposedDatesLabel}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Exact kickoff time will be published upon committee confirmation.
                </p>
              </div>
              <Calendar className="h-5 w-5 shrink-0 text-[#00E5FF]" aria-hidden="true" />
            </div>
          </SpotlightCard>

          {/* Venue Tile */}
          <SpotlightCard className="p-6 md:col-span-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#94A3B8] uppercase">
                  {venue.isConfirmed ? 'Confirmed Campus Venue' : 'Proposed Venue'}
                </span>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC]">
                  {venue.campusName}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Dept. of Computer Science &amp; Engineering, Hyderabad
                </p>
              </div>
              <MapPin className="h-5 w-5 shrink-0 text-[#00E5FF]" aria-hidden="true" />
            </div>
          </SpotlightCard>

          {/* 3 Domains Tile */}
          <SpotlightCard className="p-6 md:col-span-3">
            <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#94A3B8] uppercase">
              {tracks.filter((t) => t.published).length} Competition Domains
            </span>
            <div className="mt-4 flex flex-wrap gap-2">
              {tracks
                .filter((t) => t.published)
                .map((track) => (
                  <span
                    key={track.id}
                    className="rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[#F8FAFC]"
                  >
                    {track.name}
                  </span>
                ))}
            </div>
          </SpotlightCard>

          {/* Direct Registration Tile */}
          <SpotlightCard
            className="p-6 md:col-span-3"
            spotlightColor="rgba(10, 132, 255, 0.25)"
          >
            <div className="flex h-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#00E5FF] uppercase">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Registration Open</span>
                </span>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#F8FAFC]">
                  Solo or 2–4 Members · ₹450 / pax
                </p>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  One team leader submits the official form.
                </p>
              </div>
              {registration.externalUrl && registration.buttonVisible && (
                <a
                  href={registration.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0878F9] px-4 py-2.5 text-xs font-bold text-[#F8FAFC] transition hover:bg-[#00E5FF] hover:text-[#05070B]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Apply</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
