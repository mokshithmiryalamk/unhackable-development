import { useEffect, useState } from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AboutSection } from '@/components/sections/AboutSection';
import { AnnouncementTicker } from '@/components/sections/AnnouncementTicker';
import { EventOverviewSection } from '@/components/sections/EventOverviewSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { HomePortalPreviewSection } from '@/components/sections/HomePortalPreviewSection';
import { HowToParticipateSection } from '@/components/sections/HowToParticipateSection';
import { PrizesSection } from '@/components/sections/PrizesSection';
import { TracksSection } from '@/components/sections/TracksSection';
import { KineticMarquee } from '@/components/shared/KineticMarquee';
import { SectionContainer } from '@/components/shared/SectionContainer';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

export function HomePage() {
  const { snapshot, error } = usePortalContent();
  const { sectionVisibility } = snapshot;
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
      <SectionContainer
        id="hero-section"
        visible={sectionVisibility.hero}
        sectionName="Hero"
      >
        <HeroSection activeTrack={activeTrack} scrollProgress={scrollProgress} />
      </SectionContainer>

      <KineticMarquee />

      <SectionContainer
        id="announcements-ticker"
        visible={sectionVisibility.announcements}
        sectionName="Announcement Ticker"
      >
        <AnnouncementTicker />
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

      <SectionContainer
        id="overview-section"
        visible={sectionVisibility.status || sectionVisibility.countdown}
        sectionName="Event Overview"
      >
        <EventOverviewSection />
      </SectionContainer>

      <SectionContainer
        id="about-section"
        visible={sectionVisibility.about}
        sectionName="About"
      >
        <AboutSection />
      </SectionContainer>

      <SectionContainer
        id="tracks-section"
        visible={sectionVisibility.tracks}
        sectionName="Tracks"
      >
        <TracksSection activeTrack={activeTrack} onSelectTrack={setActiveTrack} />
      </SectionContainer>

      <SectionContainer
        id="journey-section"
        visible={true}
        sectionName="How to Participate"
      >
        <HowToParticipateSection />
      </SectionContainer>

      <SectionContainer
        id="prizes-section"
        visible={sectionVisibility.prizes}
        sectionName="Prizes"
      >
        <PrizesSection />
      </SectionContainer>

      <SectionContainer
        id="portal-preview-section"
        visible={true}
        sectionName="Portal Directory"
      >
        <HomePortalPreviewSection />
      </SectionContainer>
    </PublicLayout>
  );
}

export default HomePage;
