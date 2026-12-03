import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  Radio,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { SplitHeadline } from '@/components/animations/SplitHeadline';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { HeroTopologyArtwork } from '@/components/sections/HeroTopologyArtwork';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ROUTES } from '@/config/routes';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import { usePortalTheme } from '@/hooks/usePortalTheme';

export function HeroSection() {
  const { snapshot, phaseTitle, currentActivity, nextActivity } = useLiveEventState();
  const { lowDataMode } = usePortalTheme();
  const { event, registration, venue } = snapshot;
  const prefersReducedMotion = useReducedMotion() || lowDataMode;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#020817] pt-8 pb-14 sm:pt-12 sm:pb-18"
    >
      {/* Subtle Architectural Grid Backdrop */}
      <div
        aria-hidden="true"
        className="cyber-grid-pattern pointer-events-none absolute inset-0 opacity-30"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Institutional Telemetry Row */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCEEFF]/12 pb-4"
        >
          <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
            {event.institution} // {event.category}
          </span>
          <div className="flex items-center gap-2.5">
            {lowDataMode && (
              <span className="rounded border border-[#00C8F5]/35 bg-[#00C8F5]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#00C8F5] uppercase">
                Low-Data Active
              </span>
            )}
            <StatusBadge status={event.status} />
          </div>
        </motion.div>

        {/* Editorial Split Composition */}
        <div className="mt-8 grid items-start gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Commanding Event Identity, Actions & Inline Fact Strip */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <SplitHeadline
                as="h1"
                id="hero-title"
                text="UNHACKABLE"
                className="font-[family-name:var(--font-display)] text-[clamp(2.45rem,7.2vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.04em] text-[#F7FAFF]"
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="font-[family-name:var(--font-mono)] text-2xl font-bold tracking-[0.26em] text-[#00C8F5] sm:text-3xl">
                  2027
                </span>
                <span
                  aria-hidden="true"
                  className="h-px max-w-[140px] flex-1 bg-gradient-to-r from-[#00C8F5]/75 via-[#0878F9]/40 to-transparent"
                />
                <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[#93B4D8] uppercase">
                  {phaseTitle}
                </span>
              </div>

              <p className="mt-6 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#F7FAFF] sm:text-3xl">
                {event.primaryTagline}
              </p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#93B4D8] sm:text-base">
                {event.secondaryTagline} — 24 hours of security engineering, resilient networking,
                and applied AI at {venue.campusName}.
              </p>

              {/* Primary & Discovery CTAs */}
              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                {hasExternalReg ? (
                  <a
                    href={registration.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0878F9] px-5 py-3 text-sm font-semibold text-[#F7FAFF] shadow-lg shadow-[#0878F9]/25 transition hover:bg-[#00C8F5] hover:text-[#020817]"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Register Your Team</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={ROUTES.REGISTER_STATUS}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0878F9] px-5 py-3 text-sm font-semibold text-[#F7FAFF] shadow-lg shadow-[#0878F9]/25 transition hover:bg-[#00C8F5] hover:text-[#020817]"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Registration Gateway</span>
                  </Link>
                )}

                <Link
                  to={ROUTES.CHALLENGES}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCEEFF]/20 bg-[#03122E] px-4 py-3 text-sm font-medium text-[#DCEEFF] transition hover:border-[#00C8F5] hover:text-[#F7FAFF]"
                >
                  <span>Explore Domains</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <Link
                  to={ROUTES.PARTICIPANT}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCEEFF]/20 bg-[#03122E] px-4 py-3 text-sm font-medium text-[#DCEEFF] transition hover:border-[#00C8F5] hover:text-[#F7FAFF]"
                >
                  <UserCheck className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Participant Portal</span>
                </Link>

                <Link
                  to={ROUTES.LIVE}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCEEFF]/15 px-4 py-3 text-sm font-medium text-[#93B4D8] transition hover:border-[#00C8F5] hover:text-[#F7FAFF]"
                >
                  <Activity className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Live Hub</span>
                </Link>

                <div className="hidden sm:block">
                  <ShareEventButton variant="compact" />
                </div>
              </div>
            </div>

            {/* Inline Fact Strip */}
            <dl className="mt-9 grid grid-cols-1 gap-4 border-t border-[#DCEEFF]/12 pt-5 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                <div>
                  <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase">
                    Proposed Dates
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#F7FAFF]">
                    {event.proposedDatesLabel}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                <div>
                  <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase">
                    Sprint Format
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#F7FAFF]">
                    {event.durationHours}-Hour Non-Stop Build
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                <div>
                  <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase">
                    {venue.isConfirmed ? 'Confirmed Venue' : 'Proposed Venue'}
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#F7FAFF]">
                    {venue.campusName}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Right Column: Bespoke Computational Topology Artwork + Single Contextual Countdown */}
          <div className="space-y-4 lg:col-span-5">
            <div className="hidden sm:block">
              <HeroTopologyArtwork
                phaseLabel={
                  currentActivity
                    ? `NOW: ${currentActivity.title}`
                    : nextActivity
                      ? `NEXT: ${nextActivity.title}`
                      : 'IST SYNC READY'
                }
              />
            </div>

            <EventCountdown compact />

            {/* Deliberate Mobile Compact Artwork */}
            <div className="sm:hidden">
              <HeroTopologyArtwork compact phaseLabel="IST SYNC READY" />
            </div>

            {(currentActivity || nextActivity) && (
              <div className="flex items-center justify-between rounded-xl border border-[#00C8F5]/25 bg-[#03122E] px-4 py-3 text-xs">
                <div className="flex items-center gap-2 text-[#DCEEFF]">
                  <Radio className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
                  <span className="font-semibold">
                    {currentActivity
                      ? `Live: ${currentActivity.title}`
                      : `Up Next: ${nextActivity?.title}`}
                  </span>
                </div>
                <Link
                  to={ROUTES.LIVE}
                  className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] hover:underline"
                >
                  Live Hub →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
