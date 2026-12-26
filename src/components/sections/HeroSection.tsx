import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { SignalStreamStage } from '@/components/three/SignalStreamStage';
import { ROUTES } from '@/config/routes';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import { formatInr } from '@/utils/format';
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
  const { event, registration, prizes } = snapshot;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);
  const totalPool = prizes.filter((p) => p.published).reduce((sum, p) => sum + p.amountInr, 0);

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative flex flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] pt-8 pb-6 sm:pt-12 lg:min-h-[calc(100svh-4.75rem)] lg:pt-14 lg:pb-8"
    >
      {/* Subtle keynote stage radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(ellipse 62% 58% at 72% 40%, rgba(2,132,199,0.08), transparent 68%), radial-gradient(ellipse 50% 42% at 18% 12%, rgba(9,11,16,0.03), transparent 65%)'
              : 'radial-gradient(ellipse 62% 58% at 70% 42%, rgba(56,189,248,0.12), transparent 68%), radial-gradient(ellipse 46% 36% at 14% 8%, rgba(255,255,255,0.05), transparent 65%)',
        }}
      />

      {/* Borderless ambient 3D point-cloud globe (full-bleed on desktop & mobile) */}
      <div
        className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-300 ${
          theme === 'light' ? 'opacity-45 lg:opacity-100' : 'opacity-65 lg:opacity-100'
        }`}
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 95% 75% at 72% 34%, black 35%, transparent 88%)',
          maskImage:
            'radial-gradient(ellipse 95% 75% at 72% 34%, black 35%, transparent 88%)',
        }}
      >
        <SignalStreamStage
          activeTrack={activeTrack}
          viewMode="hero"
          scrollProgress={scrollProgress}
          theme={theme}
          lowDataMode={lowDataMode}
        />
      </div>

      {/* Subtle directional vignette protecting editorial copy legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            theme === 'light'
              ? 'linear-gradient(90deg, rgba(248,249,251,0.92) 0%, rgba(248,249,251,0.58) 46%, rgba(248,249,251,0.02) 78%)'
              : 'linear-gradient(90deg, rgba(6,7,10,0.9) 0%, rgba(6,7,10,0.54) 46%, rgba(6,7,10,0.02) 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] hidden h-28 lg:block"
        style={{
          background: 'linear-gradient(to top, var(--bg-canvas), transparent)',
        }}
      />

      {/* Main Editorial Lockup */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[660px]">
          <h1
            id="hero-title"
            className="font-[family-name:var(--font-display)] text-[clamp(2.7rem,11vw,5.9rem)] leading-[0.92] font-bold tracking-[-0.05em] text-[var(--text-primary)]"
          >
            <span
              className={
                theme === 'light'
                  ? 'bg-gradient-to-b from-[#090B10] to-[#3B4254] bg-clip-text text-transparent'
                  : 'bg-gradient-to-b from-white via-[#F1F5F9] to-[#94A3B8] bg-clip-text text-transparent'
              }
            >
              UNHACKABLE
            </span>
            <span className="mt-3.5 block text-[clamp(1.25rem,3vw,2.15rem)] leading-[1.1] font-medium tracking-[-0.03em] text-[var(--text-secondary)]">
              Break the system.{' '}
              <span className="font-semibold text-[var(--text-primary)]">Build what lasts.</span>
            </span>
          </h1>

          <p className="mt-5 max-w-[42ch] text-[15px] leading-[1.6] text-[var(--text-secondary)] sm:text-[17px]">
            {event.durationHours} hours to ship real defenses across Cybersecurity, Networking,
            and AI.
          </p>

          {/* Unified pill CTAs (side-by-side row on mobile too) */}
          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:items-center sm:gap-3">
            {hasExternalReg ? (
              <a
                href={registration.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2.5 font-[family-name:var(--font-sans)] text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[var(--cta-ink)] shadow-[0_10px_28px_-12px_var(--accent-glow)] transition-all hover:scale-[1.015] hover:opacity-92 sm:min-h-[46px] sm:px-6 sm:py-3 sm:text-sm"
              >
                <span>Register Now</span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </a>
            ) : (
              <Link
                to={ROUTES.REGISTER_STATUS}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2.5 font-[family-name:var(--font-sans)] text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[var(--cta-ink)] transition-all hover:scale-[1.015] hover:opacity-92 sm:min-h-[46px] sm:px-6 sm:py-3 sm:text-sm"
              >
                <span>Check Status</span>
              </Link>
            )}

            <Link
              to={ROUTES.CHALLENGES}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/75 px-4 py-2.5 font-[family-name:var(--font-sans)] text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--bg-surface-2)] sm:min-h-[46px] sm:px-6 sm:py-3 sm:text-sm"
            >
              <span>View Tracks</span>
            </Link>
          </div>

          {/* Labeled dot-matrix countdown (frameless on mobile, subtle glass card on desktop) */}
          <div className="mt-7 flex flex-col items-start gap-2.5 sm:mt-8 sm:gap-2">
            <span className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Hacking Starts In
            </span>
            <EventCountdown compact />
          </div>
        </div>
      </div>

      {/* Quiet Bottom Hairline Facts Bar */}
      <div className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-4 pb-1 sm:mt-14 sm:px-6 lg:mt-16 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-4 sm:divide-x sm:divide-[var(--border-hairline)]">
          <div className="sm:pr-6">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Prize Pool
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              {totalPool > 0 ? `${formatInr(totalPool)}+` : 'TBA'}
            </p>
          </div>
          <div className="sm:px-6">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Entry
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              ₹450 <span className="text-xs font-normal text-[var(--text-muted)]">/ person</span>
            </p>
          </div>
          <div className="sm:px-6">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Team Size
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
              1–4 <span className="text-xs font-normal text-[var(--text-muted)]">builders</span>
            </p>
          </div>
          <div className="sm:pl-6">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Campus
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              KLH, Aziz Nagar
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
