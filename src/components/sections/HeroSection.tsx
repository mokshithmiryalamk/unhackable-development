import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Calendar,
  MapPin,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { SignalStreamStage } from '@/components/three/SignalStreamStage';
import { MagneticButton } from '@/components/shared/MagneticButton';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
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
  const { snapshot } = useLiveEventState();
  const { theme, lowDataMode } = usePortalTheme();
  const { event, registration, venue } = snapshot;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  const primaryCta = hasExternalReg ? (
    <MagneticButton className="w-full sm:w-auto">
      <a
        href={registration.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] px-6 py-3.5 text-sm font-bold text-[#05070B] shadow-[0_0_32px_-6px_rgba(0,229,255,0.65)] transition hover:bg-[#F8FAFC] hover:text-[#05070B] sm:w-auto"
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
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] px-6 py-3.5 text-sm font-bold text-[#05070B] shadow-[0_0_32px_-6px_rgba(0,229,255,0.65)] transition hover:bg-[#F8FAFC] sm:w-auto"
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
      className="relative overflow-hidden bg-[#05070B] pt-8 pb-12 sm:pt-10 sm:pb-16 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:items-center lg:py-12"
    >
      {/* Atmospheric Dual-Tone Gradient Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(ellipse 70% 60% at 75% 40%, rgba(8,120,249,0.12), transparent 68%), radial-gradient(ellipse 55% 45% at 15% 80%, rgba(0,127,158,0.08), transparent 70%)'
              : 'radial-gradient(ellipse 70% 60% at 78% 35%, rgba(0,229,255,0.16), rgba(8,120,249,0.09) 45%, transparent 72%), radial-gradient(ellipse 55% 50% at 12% 85%, rgba(10,132,255,0.14), transparent 70%)',
        }}
      />

      {/* Full-Bleed Interactive 3D Tactical Arena (Desktop) */}
      <div className="pointer-events-auto hidden lg:block">
        <div className="absolute inset-0 z-0 opacity-90">
          <SignalStreamStage
            activeTrack={activeTrack}
            viewMode="hero"
            scrollProgress={scrollProgress}
            theme={theme}
            lowDataMode={lowDataMode}
          />
        </div>
      </div>

      {/* Subtle Bottom Fade Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-28 bg-gradient-to-t from-[#05070B] to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Monumental Asymmetric Festival Lockup */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00E5FF] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00E5FF]" />
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.18em] text-[#00E5FF] uppercase sm:text-[11px]">
                Registrations Open · {event.proposedDatesLabel}
              </span>
            </div>

            <p className="mt-5 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#94A3B8] uppercase">
              {event.institution}
            </p>

            <h1
              id="hero-title"
              className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.85rem,8.4vw,6.8rem)] leading-[0.88] font-bold tracking-[-0.045em] text-[#F8FAFC] select-none"
            >
              <TextDecode text="UNHACKABLE" />
              <span className="mt-1 block bg-gradient-to-r from-[#00E5FF] via-[#38BDF8] to-[#0A84FF] bg-clip-text text-[clamp(2.2rem,5.4vw,4.35rem)] tracking-[0.06em] text-transparent">
                2027
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E2ECFF]/90 sm:text-lg">
              <strong className="font-semibold text-[#F8FAFC]">{event.primaryTagline}</strong>{' '}
              A national-level cybersecurity, networking, and artificial intelligence hackathon at{' '}
              <span className="text-[#00E5FF]">{venue.campusName}</span>.
            </p>

            {/* Primary CTA Stack */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {primaryCta}
              <Link
                to={ROUTES.LIVE}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.15] bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] backdrop-blur-md transition hover:border-[#00E5FF]/60 hover:bg-white/[0.08]"
              >
                <Activity className="h-4 w-4 text-[#00E5FF]" aria-hidden="true" />
                <span>Live Hub</span>
              </Link>
              <Link
                to={ROUTES.LOGIN}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] px-4 py-3.5 text-sm font-medium text-[#94A3B8] transition hover:border-white/30 hover:text-[#F8FAFC]"
              >
                <UserCheck className="h-4 w-4 text-[#00E5FF]" aria-hidden="true" />
                <span>Participant Sign In</span>
              </Link>
            </div>

            {/* Compact Event Meta Bar */}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-white/[0.1] pt-5 font-[family-name:var(--font-mono)] text-[11px] text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-[#00E5FF]" aria-hidden="true" />
                <span className="text-[#F8FAFC]">₹30,000+ Prizes</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[#00E5FF]" aria-hidden="true" />
                <span>Solo or 2–4 · ₹450/pax</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#00E5FF]" aria-hidden="true" />
                <span>{event.proposedDatesLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#00E5FF]" aria-hidden="true" />
                <span>Aziz Nagar, HYD</span>
              </span>
            </div>
          </div>

          {/* Right Column: Mobile 3D Scene + Floating Glass Countdown Card */}
          <div className="lg:col-span-5">
            <div className="mb-4 h-[230px] w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#05070B]/60 lg:hidden">
              <SignalStreamStage
                activeTrack={activeTrack}
                viewMode="hero"
                scrollProgress={scrollProgress}
                theme={theme}
                lowDataMode={lowDataMode}
              />
            </div>

            <div className="space-y-4">
              <EventCountdown />

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/[0.1] bg-[#070B14]/80 p-4 backdrop-blur-md">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#94A3B8] uppercase">
                    Entry Fee
                  </span>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC] tabular-nums">
                    ₹450
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">Per participant</p>
                </div>
                <div className="rounded-xl border border-white/[0.1] bg-[#070B14]/80 p-4 backdrop-blur-md">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#94A3B8] uppercase">
                    Total Prizes
                  </span>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#00E5FF] tabular-nums">
                    ₹30,000+
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">3 tracks + awards</p>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#94A3B8] uppercase">
                  {lowDataMode ? 'Low-Data Mode Active' : 'Interactive 3D Arena Active'}
                </span>
                <ShareEventButton variant="compact" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
