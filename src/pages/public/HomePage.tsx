import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AboutSection, OrganizingLeadershipSection } from '@/components/sections/AboutSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { TracksSection } from '@/components/sections/TracksSection';
import { SectionContainer } from '@/components/shared/SectionContainer';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

export function HomePage() {
  const { snapshot, error } = usePortalContent();
  const { sectionVisibility, event, registration, venue } = snapshot;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);
  const [activeTrack, setActiveTrack] = useState<TrackSlug>('cybersecurity');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const maxScroll = Math.max(window.innerHeight * 1.8, 900);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(progress);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <PublicLayout>
      {/* 1. Hero & 2. Confirmed Event Highlights Bar */}
      <SectionContainer
        id="hero-section"
        visible={sectionVisibility.hero}
        sectionName="Hero"
      >
        <HeroSection activeTrack={activeTrack} scrollProgress={scrollProgress} />
      </SectionContainer>

      {error && (
        <div
          role="status"
          className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-3 text-sm text-amber-200">
            Displaying last-known portal snapshot ({error}).
          </div>
        </div>
      )}

      {/* 3. About the Event (#about) */}
      <SectionContainer
        id="about-section"
        visible={sectionVisibility.about}
        sectionName="About"
      >
        <AboutSection showLeadership={false} />
      </SectionContainer>

      {/* 4. Competition Domains (links to /challenges?track=...) */}
      <SectionContainer
        id="tracks-section"
        visible={sectionVisibility.tracks}
        sectionName="Tracks"
      >
        <TracksSection activeTrack={activeTrack} onSelectTrack={setActiveTrack} />
      </SectionContainer>

      {/* 5. Organizing Leadership (#leadership) */}
      <OrganizingLeadershipSection />

      {/* 6. Final Registration CTA */}
      <section
        id="register"
        aria-labelledby="final-cta-heading"
        className="scroll-mt-24 bg-[var(--bg-canvas)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:p-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--accent-secondary)] uppercase">
                Registrations Open · {event.proposedDatesLabel}
              </span>
              <h2
                id="final-cta-heading"
                className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
              >
                Ready to build at {event.name}?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Join us at {venue.campusName}. Solo or teams of 2–4 members · ₹450 per participant.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {hasExternalReg && (
                <a
                  href={registration.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[var(--cta-bg)] px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.1em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90"
                >
                  <span>&gt;_ Register Team</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              <Link
                to={ROUTES.EVENT_GUIDE}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-well)] px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.1em] text-[var(--text-primary)] uppercase transition-colors hover:bg-[var(--bg-surface-2)]"
              >
                <span>Event Guide</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export default HomePage;
