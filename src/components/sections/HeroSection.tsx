import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Calendar,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { SignalStreamStage } from '@/components/three/SignalStreamStage';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MagneticButton } from '@/components/shared/MagneticButton';
import { TextDecode } from '@/components/shared/TextDecode';
import { ROUTES } from '@/config/routes';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import type { TrackSlug } from '@/types/portal';

interface HeroSectionProps {
  activeTrack?: TrackSlug;
  scrollProgress?: number;
}

export function HeroSection({
  activeTrack = 'cybersecurity',
  scrollProgress = 0,
}: HeroSectionProps) {
  const { snapshot, phaseTitle } = useLiveEventState();
  const { theme, lowDataMode } = usePortalTheme();
  const { event, registration, venue } = snapshot;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  const primaryCta = hasExternalReg ? (
    <MagneticButton className="w-full sm:w-auto">
      <a
        href={registration.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0878F9] px-5 py-3 text-sm font-semibold text-[#F7FAFF] shadow-lg shadow-[#0878F9]/30 transition hover:bg-[#00C8F5] hover:text-[#020817] hover:shadow-[#00C8F5]/35 sm:w-auto"
      >
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <span>Register Your Team</span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </MagneticButton>
  ) : (
    <MagneticButton className="w-full sm:w-auto">
      <Link
        to={ROUTES.REGISTER_STATUS}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0878F9] px-5 py-3 text-sm font-semibold text-[#F7FAFF] shadow-lg shadow-[#0878F9]/30 transition hover:bg-[#00C8F5] hover:text-[#020817] sm:w-auto"
      >
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <span>Registration Info</span>
      </Link>
    </MagneticButton>
  );

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#020817] pt-3 pb-7 sm:pt-5 sm:pb-9 lg:flex lg:min-h-[calc(100svh-4.25rem)] lg:flex-col lg:justify-between"
    >
      {/* Subtle Atmospheric Radial Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(ellipse 80% 65% at 50% 46%, rgba(8,120,249,0.09), rgba(0,127,158,0.04) 52%, transparent 82%)'
              : 'radial-gradient(ellipse 80% 65% at 50% 46%, rgba(8,120,249,0.22), rgba(0,200,245,0.07) 52%, transparent 82%)',
        }}
      />

      {/* Full-Width 3D Fiber-Optic Signal Environment (Desktop) */}
      <div className="pointer-events-auto hidden lg:block">
        <div className="absolute inset-x-0 top-[8%] bottom-[6%] z-0">
          <SignalStreamStage
            activeTrack={activeTrack}
            viewMode="hero"
            scrollProgress={scrollProgress}
            theme={theme}
            lowDataMode={lowDataMode}
          />
        </div>
      </div>

      {/* Upper Zone: Tight Festival Poster Typographic Lockup */}
      <div className="relative z-10 mx-auto w-full max-w-[94vw] px-2 text-center sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.18em] text-[#00C8F5] uppercase sm:text-xs">
            {event.institution} · {event.category}
          </span>
          <StatusBadge status={event.status} />
          {lowDataMode && (
            <span className="rounded border border-[#00C8F5]/35 bg-[#00C8F5]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#00C8F5] uppercase">
              Low-Data Active
            </span>
          )}
        </div>

        <h1
          id="hero-title"
          className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.35rem,12vw,10.2rem)] leading-[0.84] font-bold tracking-[-0.048em] text-[#F7FAFF] select-none"
        >
          <TextDecode text="UNHACKABLE" />
        </h1>

        <div className="mt-1.5 flex items-center justify-center gap-3 sm:mt-2">
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.22em] text-[#00C8F5] sm:text-3xl">
            2027
          </span>
          <span aria-hidden="true" className="h-px w-10 bg-[#00C8F5]/55 sm:w-16" />
          <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#93B4D8] uppercase sm:text-xs">
            {phaseTitle}
          </span>
        </div>
      </div>

      {/* Mobile & Tablet Intentional Composition (Registration above substantial 3D signal scene) */}
      <div className="relative z-10 mx-auto mt-4 w-full max-w-2xl px-4 lg:hidden">
        <div className="text-center">
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#F7FAFF] sm:text-xl">
            {event.primaryTagline}
          </p>
          <p className="mt-1 text-xs text-[#93B4D8] sm:text-sm">
            {event.secondaryTagline} — {event.proposedDatesLabel} at {venue.campusName}.
          </p>
        </div>

        <div className="mt-3.5 space-y-2">
          {primaryCta}
          <div className="grid grid-cols-2 gap-2">
            <Link
              to={ROUTES.PARTICIPANT}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DCEEFF]/20 bg-[#03122E] px-3 py-2.5 text-xs font-medium text-[#DCEEFF]"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
              <span>Participant Portal</span>
            </Link>
            <Link
              to={ROUTES.LIVE}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DCEEFF]/20 bg-[#03122E] px-3 py-2.5 text-xs font-medium text-[#DCEEFF]"
            >
              <Activity className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
              <span>Live Hub</span>
            </Link>
          </div>
        </div>

        <div className="mt-3 h-[230px] w-full sm:h-[280px]">
          <SignalStreamStage
            activeTrack={activeTrack}
            viewMode="hero"
            scrollProgress={scrollProgress}
            theme={theme}
            lowDataMode={lowDataMode}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 font-[family-name:var(--font-mono)] text-[11px] text-[#DCEEFF]">
          <span className="rounded border border-[#DCEEFF]/15 bg-[#03122E] px-2.5 py-1">
            {event.proposedDatesLabel}
          </span>
          <span className="rounded border border-[#DCEEFF]/15 bg-[#03122E] px-2.5 py-1 text-[#00C8F5]">
            {venue.campusName}
          </span>
        </div>

        <div className="mt-3">
          <EventCountdown compact />
        </div>
      </div>

      {/* Desktop Lower Framing: Open Editorial Blocks (No unnecessary bordered panels) */}
      <div className="relative z-10 mx-auto hidden w-full max-w-7xl items-end justify-between gap-8 px-6 lg:flex lg:px-8">
        <div className="max-w-md border-l-2 border-[#00C8F5]/60 pl-5">
          <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#F7FAFF]">
            {event.primaryTagline}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#DCEEFF]/85">
            {event.secondaryTagline} — building, collaborating, and solving real-world
            cybersecurity challenges (duration {event.durationHours}h provisional).
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {primaryCta}
            <Link
              to={ROUTES.PARTICIPANT}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEEFF]/20 bg-[#03122E]/85 px-3.5 py-3 text-xs font-medium text-[#DCEEFF] transition hover:border-[#00C8F5]"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
              <span>Portal</span>
            </Link>
            <Link
              to={ROUTES.LIVE}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEEFF]/20 bg-[#03122E]/85 px-3.5 py-3 text-xs font-medium text-[#DCEEFF] transition hover:border-[#00C8F5]"
            >
              <Activity className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
              <span>Live Hub</span>
            </Link>
            <ShareEventButton variant="compact" />
          </div>
        </div>

        <a
          href="#overview"
          className="mb-1 inline-flex flex-col items-center gap-1 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] text-[#93B4D8] uppercase transition hover:text-[#00C8F5]"
        >
          <span>Explore The Build</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#00C8F5]" aria-hidden="true" />
        </a>

        <div className="w-full max-w-sm space-y-2.5">
          <div className="grid grid-cols-2 gap-4 border-b border-[#DCEEFF]/15 pb-3">
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00C8F5]" aria-hidden="true" />
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase">
                  Event Date
                </p>
                <p className="text-xs font-semibold text-[#F7FAFF]">{event.proposedDatesLabel}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00C8F5]" aria-hidden="true" />
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase">
                  {venue.isConfirmed ? 'Confirmed Venue' : 'Proposed Venue'}
                </p>
                <p className="text-xs font-semibold text-[#F7FAFF]">{venue.campusName}</p>
              </div>
            </div>
          </div>

          <EventCountdown compact />
        </div>
      </div>
    </section>
  );
}
