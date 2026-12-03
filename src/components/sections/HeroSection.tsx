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
import LightRays from '@/components/animations/reactbits/LightRays';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';

export function HeroSection() {
  const { snapshot } = usePortalContent();
  const { lowDataMode } = usePortalTheme();
  const { event, registration } = snapshot;
  const prefersReducedMotion = useReducedMotion() || lowDataMode;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#020817] pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20"
    >
      {/* Full-Bleed Architectural Artwork + Controlled Volumetric Lighting */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {!lowDataMode ? (
          <img
            src={heroNexusImg}
            alt=""
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-right opacity-85 sm:opacity-90"
          />
        ) : (
          /* Lightweight SVG architectural wireframe alternative for Low-Data Mode */
          <svg
            viewBox="0 0 1200 600"
            className="h-full w-full opacity-25"
            preserveAspectRatio="xMaxYMid slice"
            fill="none"
          >
            <path d="M720 0 L1200 480 M840 0 L1200 360 M600 600 L1200 0" stroke="#00C8F5" strokeWidth="1" />
            <rect x="760" y="90" width="320" height="320" stroke="#0878F9" strokeWidth="1" strokeDasharray="8 6" />
            <circle cx="920" cy="250" r="140" stroke="#DCEEFF" strokeOpacity="0.35" strokeWidth="1" />
          </svg>
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-[#020817] via-[#020817]/84 to-[#020817]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020817] via-transparent to-[#020817]/70" />
        <div className="cyber-grid-pattern absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_35%_40%,#000_25%,transparent_100%)]" />

        {!prefersReducedMotion && (
          <div className="absolute inset-0 hidden md:block">
            <LightRays
              raysOrigin="top-right"
              raysColor="#00C8F5"
              raysSpeed={0.65}
              lightSpread={0.8}
              rayLength={1.4}
              followMouse={true}
              mouseInfluence={0.1}
              opacity={0.28}
              maxDevicePixelRatio={1.5}
            />
          </div>
        )}
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Identifier Row */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCEEFF]/12 pb-5"
        >
          <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
            {event.institution} // {event.category}
          </span>
          <div className="flex items-center gap-3">
            {lowDataMode && (
              <span className="rounded border border-[#00C8F5]/35 bg-[#00C8F5]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#00C8F5] uppercase">
                Low-Data Active
              </span>
            )}
            <StatusBadge status={event.status} />
          </div>
        </motion.div>

        {/* Monumental Display Wordmark */}
        <div className="mt-8 sm:mt-12">
          <SplitHeadline
            as="h1"
            text="UNHACKABLE"
            className="font-[family-name:var(--font-display)] text-[clamp(2.25rem,10vw,8.25rem)] leading-[0.88] font-bold tracking-[-0.04em] text-[#F7FAFF]"
          />
          <div className="mt-3 flex items-center gap-5">
            <span className="font-[family-name:var(--font-mono)] text-2xl font-bold tracking-[0.28em] text-[#00C8F5] sm:text-4xl">
              2027
            </span>
            <span
              aria-hidden="true"
              className="h-px max-w-xs flex-1 bg-gradient-to-r from-[#00C8F5]/75 via-[#0878F9]/40 to-transparent"
            />
            <span className="hidden font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[#93B4D8] uppercase sm:inline">
              KLH Flagship Cyber Sprint
            </span>
          </div>
        </div>

        {/* Asymmetric Sub-Grid: Taglines + Gateway Actions on Left, Prominent Countdown on Right */}
        <div className="mt-10 grid items-end gap-8 lg:mt-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#F7FAFF] sm:text-3xl">
              {event.primaryTagline}
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-mono)] text-sm tracking-wider text-[#93B4D8]">
              {event.secondaryTagline}
            </p>

            {/* Primary & Gateway Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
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
                className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#03122E]/80 px-4 py-2.5 text-sm font-medium text-[#F7FAFF] transition hover:border-[#00C8F5]/60"
              >
                <Activity className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Check Status</span>
              </Link>

              <Link
                to={ROUTES.PARTICIPANT}
                className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#03122E]/80 px-4 py-2.5 text-sm font-medium text-[#F7FAFF] transition hover:border-[#00C8F5]/60"
              >
                <UserCheck className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Participant Portal</span>
              </Link>

              <Link
                to={ROUTES.LIVE}
                className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/20 bg-[#03122E]/80 px-4 py-2.5 text-sm font-medium text-[#DCEEFF] transition hover:border-[#00C8F5]/60"
              >
                <Radio className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Live Hub</span>
              </Link>

              <ShareEventButton variant="compact" />
            </div>
          </div>

          <div className="lg:col-span-5">
            <EventCountdown />
          </div>
        </div>

        {/* Hairline Telemetry Metadata Baseline */}
        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#DCEEFF]/12 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                Proposed Dates
              </p>
              <p className="text-sm font-medium text-[#F7FAFF]">{event.proposedDatesLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                Sprint Format
              </p>
              <p className="text-sm font-medium text-[#F7FAFF]">
                {event.durationHours}-Hour Non-Stop Build
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                Proposed Venue
              </p>
              <p className="text-sm font-medium text-[#F7FAFF]">
                {event.venueName}, {event.institution}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
