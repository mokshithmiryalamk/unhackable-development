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
  const { event, registration, venue, prizes } = snapshot;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);
  const totalPool = prizes.filter((p) => p.published).reduce((sum, p) => sum + p.amountInr, 0);

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative flex min-h-[calc(100svh-4.75rem)] flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] pt-10 pb-4 sm:pt-14 sm:pb-6"
    >
      {/* Full-bleed stippled point-cloud terrain & Aegis sentinel crest */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <SignalStreamStage
          activeTrack={activeTrack}
          viewMode="hero"
          scrollProgress={scrollProgress}
          theme={theme}
          lowDataMode={lowDataMode}
        />
      </div>

      {/* Subtle directional vignette protecting left editorial copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            theme === 'light'
              ? 'linear-gradient(90deg, rgba(250,251,253,0.9) 0%, rgba(250,251,253,0.52) 48%, rgba(250,251,253,0.08) 100%)'
              : 'linear-gradient(90deg, rgba(5,8,15,0.88) 0%, rgba(5,8,15,0.48) 48%, rgba(5,8,15,0.06) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32"
        style={{
          background: 'linear-gradient(to top, var(--bg-canvas), transparent)',
        }}
      />

      {/* Main Minimalist Lockup */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1
            id="hero-title"
            className="font-[family-name:var(--font-display)] text-[clamp(2.9rem,8.2vw,6.2rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-[var(--text-primary)]"
          >
            UNHACKABLE
            <span className="mt-2 block text-[clamp(1.75rem,4vw,3.1rem)] font-medium tracking-[-0.03em] text-[var(--text-muted)]">
              Security built for{' '}
              <span className="text-[var(--text-primary)]">real-world scale.</span>
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {event.institution} presents a {event.durationHours}-hour national cybersecurity,
            networking, and AI hackathon at {venue.campusName}.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {hasExternalReg ? (
              <a
                href={registration.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[var(--cta-bg)] px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.1em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90"
              >
                <span>&gt;_ Register Team</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <Link
                to={ROUTES.REGISTER_STATUS}
                className="inline-flex items-center gap-2 bg-[var(--cta-bg)] px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.1em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90"
              >
                <span>&gt;_ Registration Info</span>
              </Link>
            )}

            <Link
              to={ROUTES.CHALLENGES}
              className="inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.1em] text-[var(--text-primary)] uppercase backdrop-blur-sm transition-colors hover:bg-[var(--bg-surface-2)]"
            >
              <span>[ Explore Domains ]</span>
            </Link>
          </div>

          {/* Live multi-stage countdown sits directly under the primary CTAs */}
          <div className="mt-5">
            <EventCountdown compact />
          </div>
        </div>
      </div>

      {/* Quiet Bottom Hairline Facts Bar */}
      <div className="relative z-10 mx-auto mt-16 w-full max-w-7xl px-4 pb-2 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-4">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Prize Pool
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)] tabular-nums">
              {totalPool > 0 ? `${formatInr(totalPool)}+` : 'TBA'}
            </p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Entry Fee
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)] tabular-nums">
              ₹450 <span className="text-xs font-normal text-[var(--text-muted)]">/ pax</span>
            </p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Format
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
              Solo or 2–4
            </p>
          </div>
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Venue
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
              Aziz Nagar
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
