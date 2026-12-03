import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, Calendar, Clock, MapPin, Radio } from 'lucide-react';
import { CyberDefenseCore } from '@/components/animations/CyberDefenseCore';
import { SplitHeadline } from '@/components/animations/SplitHeadline';
import LightRays from '@/components/animations/reactbits/LightRays';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

export function HeroSection() {
  const { snapshot } = usePortalContent();
  const { event } = snapshot;
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#03122E] pt-10 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      {/* Single Controlled Atmospheric Background: Static fallback on mobile/reduced-motion, React Bits LightRays on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{ background: 'var(--gradient-hero-ambient)' }}
        />
        <div className="cyber-grid-pattern absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_35%,#000_35%,transparent_100%)]" />
        {!prefersReducedMotion && (
          <div className="absolute inset-0 hidden md:block">
            <LightRays
              raysOrigin="top-center"
              raysColor="#00C8F5"
              raysSpeed={0.75}
              lightSpread={0.85}
              rayLength={1.35}
              followMouse={true}
              mouseInfluence={0.12}
              opacity={0.48}
              maxDevicePixelRatio={1.5}
            />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#03122E] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Dominant Typographic Column */}
          <div className="lg:col-span-7 xl:col-span-8">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-wrap items-center gap-3"
            >
              <span className="inline-flex items-center gap-2 rounded border border-[#00C8F5]/30 bg-[#062453]/60 px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.16em] text-[#00C8F5] uppercase">
                {event.institution} // {event.category}
              </span>
              <StatusBadge status={event.status} />
            </motion.div>

            <div className="mt-6">
              <SplitHeadline
                as="h1"
                text="UNHACKABLE"
                className="font-[family-name:var(--font-display)] text-[clamp(3.15rem,9vw,6.75rem)] leading-[0.9] font-bold tracking-[-0.035em] text-[#F7FAFF]"
              />
              <div className="mt-2 flex items-center gap-4">
                <span className="font-[family-name:var(--font-mono)] text-2xl font-bold tracking-[0.25em] text-[#00C8F5] sm:text-3xl">
                  2027
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 max-w-[180px] bg-gradient-to-r from-[#00C8F5]/70 to-transparent"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#DCEEFF] sm:text-2xl">
                {event.primaryTagline}
              </p>
              <span
                aria-hidden="true"
                className="hidden h-1.5 w-1.5 rounded-full bg-[#0878F9] sm:inline-block"
              />
              <p className="font-[family-name:var(--font-mono)] text-sm tracking-wide text-[#92B2D6]">
                {event.secondaryTagline}
              </p>
            </div>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#overview"
                className="inline-flex items-center gap-2 rounded-md bg-[#0878F9] px-6 py-3.5 text-sm font-semibold text-[#F7FAFF] shadow-[0_0_32px_-6px_rgba(8,120,249,0.75)] transition-all hover:bg-[#00C8F5] hover:text-[#03122E]"
              >
                <span>Explore Event</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <Link
                to={ROUTES.UPDATES}
                className="inline-flex items-center gap-2 rounded-md border border-[#DCEEFF]/25 bg-[#062453]/60 px-6 py-3.5 text-sm font-semibold text-[#DCEEFF] backdrop-blur-sm transition-colors hover:border-[#00C8F5]/70 hover:text-[#F7FAFF]"
              >
                <Radio className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Live Updates</span>
              </Link>

              {event.externalRegistrationUrl && (
                <a
                  href={event.externalRegistrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#00C8F5]/45 px-5 py-3.5 text-sm font-semibold text-[#00C8F5] transition-colors hover:bg-[#00C8F5]/10"
                >
                  Official Registration
                </a>
              )}
            </div>
          </div>

          {/* Animated Cybersecurity Defense Core */}
          <div className="lg:col-span-5 xl:col-span-4">
            <CyberDefenseCore />
          </div>
        </div>

        {/* Architectural Bottom Telemetry Strip */}
        <dl className="mt-12 grid grid-cols-1 divide-y divide-[#DCEEFF]/12 border-y border-[#DCEEFF]/12 bg-[#04173A]/55 backdrop-blur-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center gap-3.5 px-5 py-4">
            <Calendar className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
            <div>
              <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#92B2D6] uppercase">
                {event.isConfirmedByOrganizers ? 'Event Dates' : 'Proposed Dates'}
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#F7FAFF]">
                {event.proposedDatesLabel}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-5 py-4">
            <Clock className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
            <div>
              <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#92B2D6] uppercase">
                Sprint Format
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#F7FAFF]">
                {event.durationHours}-Hour Non-Stop Build
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-5 py-4">
            <MapPin className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
            <div>
              <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#92B2D6] uppercase">
                {event.isConfirmedByOrganizers ? 'Venue' : 'Proposed Venue'}
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#F7FAFF]">
                {event.venueName}, {event.institution}
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </section>
  );
}
