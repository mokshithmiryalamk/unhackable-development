import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  Radio,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import heroNexusImg from '@/assets/hero-nexus.jpg';
import { SplitHeadline } from '@/components/animations/SplitHeadline';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ROUTES } from '@/config/routes';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import { usePortalTheme } from '@/hooks/usePortalTheme';

export function HeroSection() {
  const { snapshot, phaseTitle, currentActivity, nextActivity } = useLiveEventState();
  const { lowDataMode } = usePortalTheme();
  const { event, registration } = snapshot;
  const prefersReducedMotion = useReducedMotion() || lowDataMode;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#020817] py-10 sm:py-14 lg:py-16"
    >
      {/* Subtle Architectural Grid Backdrop */}
      <div
        aria-hidden="true"
        className="cyber-grid-pattern pointer-events-none absolute inset-0 opacity-35"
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

        {/* Editorial Split Composition: Left Typographic Identity & Actions, Right Framed Artwork + Live State */}
        <div className="mt-8 grid items-stretch gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <SplitHeadline
                as="h1"
                text="UNHACKABLE"
                className="font-[family-name:var(--font-display)] text-[clamp(2.35rem,7.2vw,5.75rem)] leading-[0.9] font-bold tracking-[-0.04em] text-[#F7FAFF]"
              />
              <div className="mt-3 flex items-center gap-4">
                <span className="font-[family-name:var(--font-mono)] text-2xl font-bold tracking-[0.26em] text-[#00C8F5] sm:text-3xl">
                  2027
                </span>
                <span
                  aria-hidden="true"
                  className="h-px max-w-[180px] flex-1 bg-gradient-to-r from-[#00C8F5]/75 via-[#0878F9]/40 to-transparent"
                />
                <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[#93B4D8] uppercase">
                  {phaseTitle}
                </span>
              </div>

              <p className="mt-7 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#F7FAFF] sm:text-3xl">
                {event.primaryTagline}
              </p>
              <p className="mt-1.5 font-[family-name:var(--font-mono)] text-sm tracking-wider text-[#93B4D8]">
                {event.secondaryTagline}
              </p>

              {/* Primary & Gateway Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                {hasExternalReg ? (
                  <a
                    href={registration.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#0878F9] px-5 py-2.5 text-sm font-semibold text-[#F7FAFF] shadow-lg shadow-[#0878F9]/25 transition hover:bg-[#00C8F5] hover:text-[#020817]"
                  >
                    <span>Register Team</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={ROUTES.REGISTER_STATUS}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0878F9] px-5 py-2.5 text-sm font-semibold text-[#F7FAFF] shadow-lg shadow-[#0878F9]/25 transition hover:bg-[#00C8F5] hover:text-[#020817]"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Registration Gateway</span>
                  </Link>
                )}

                <Link
                  to={ROUTES.REGISTER_STATUS}
                  className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#03122E] px-4 py-2.5 text-sm font-medium text-[#F7FAFF] transition hover:border-[#00C8F5]/60"
                >
                  <Activity className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Check Status</span>
                </Link>

                <Link
                  to={ROUTES.PARTICIPANT}
                  className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#03122E] px-4 py-2.5 text-sm font-medium text-[#F7FAFF] transition hover:border-[#00C8F5]/60"
                >
                  <UserCheck className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Participant Portal</span>
                </Link>

                <Link
                  to={ROUTES.LIVE}
                  className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#03122E] px-4 py-2.5 text-sm font-medium text-[#DCEEFF] transition hover:border-[#00C8F5]/60"
                >
                  <Radio className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Live Hub</span>
                </Link>

                <ShareEventButton variant="compact" />
              </div>
            </div>

            {/* Metadata Strip */}
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#DCEEFF]/12 pt-5 sm:grid-cols-3">
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                    Proposed Dates
                  </p>
                  <p className="text-xs font-semibold text-[#F7FAFF] sm:text-sm">
                    {event.proposedDatesLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                    Sprint Format
                  </p>
                  <p className="text-xs font-semibold text-[#F7FAFF] sm:text-sm">
                    {event.durationHours}-Hour Non-Stop Build
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                    Proposed Venue
                  </p>
                  <p className="text-xs font-semibold text-[#F7FAFF] sm:text-sm">
                    {event.venueName}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Architectural Artwork + Unified Countdown + Now & Next */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="relative h-56 overflow-hidden rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E] sm:h-64">
              {!lowDataMode ? (
                <img
                  src={heroNexusImg}
                  alt="UNHACKABLE 2027 architectural cyber-infrastructure artwork"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-center opacity-90"
                />
              ) : (
                <svg
                  viewBox="0 0 640 320"
                  className="h-full w-full opacity-55"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M80 280 L280 40 L480 240 L580 60" stroke="#00C8F5" strokeWidth="1.5" />
                  <rect x="180" y="60" width="280" height="200" stroke="#0878F9" strokeDasharray="6 4" />
                  <circle cx="320" cy="160" r="76" stroke="#DCEEFF" strokeOpacity="0.35" />
                </svg>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020817]/80 via-transparent to-transparent" />
              <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] text-[#DCEEFF]/85 uppercase">
                <span>Architecture // {event.currentRoundLabel}</span>
                <span className="text-[#00C8F5]">
                  {currentActivity
                    ? `NOW: ${currentActivity.title}`
                    : nextActivity
                      ? `NEXT: ${nextActivity.title}`
                      : 'IST SYNC READY'}
                </span>
              </div>
            </div>

            <EventCountdown />
          </div>
        </div>
      </div>
    </section>
  );
}
