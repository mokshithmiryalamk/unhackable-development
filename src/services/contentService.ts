import { appEnv } from '@/config/env';
import { PRELIMINARY_PORTAL_SNAPSHOT } from '@/data/mockPortalData';
import { cacheService } from '@/services/cacheService';
import type { PortalSnapshot } from '@/types/portal';

export interface ContentProvider {
  fetchPublicSnapshot: () => Promise<PortalSnapshot>;
}

function filterPublishedContent(snapshot: PortalSnapshot): PortalSnapshot {
  return {
    ...snapshot,
    announcements: snapshot.announcements.filter((item) => item.published),
    schedule: snapshot.schedule.filter((item) => item.published),
    tracks: snapshot.tracks.filter((item) => item.published),
    problemStatements: snapshot.problemStatements.filter((item) => item.published),
    rules: snapshot.rules.filter((item) => item.published),
    evaluationCriteria: snapshot.evaluationCriteria.filter((item) => item.published),
    prizes: snapshot.prizes.filter((item) => item.published),
    people: snapshot.people.filter((item) => item.published),
    sponsors: snapshot.sponsors.filter((item) => item.published),
    resources: snapshot.resources.filter((item) => item.published),
    results: snapshot.results.filter((item) => item.published),
    gallery: snapshot.gallery.filter((item) => item.published),
    faqs: snapshot.faqs.filter((item) => item.published),
  };
}

const localContentProvider: ContentProvider = {
  async fetchPublicSnapshot(): Promise<PortalSnapshot> {
    return filterPublishedContent(PRELIMINARY_PORTAL_SNAPSHOT);
  },
};

function getActiveProvider(): ContentProvider {
  if (appEnv.dataSourceMode === 'firebase') {
    // Firebase Firestore provider will be wired in Stage 3.
    // Until then, safely fall back to local provider without exposing unconfigured clients.
    return localContentProvider;
  }
  return localContentProvider;
}

export const contentService = {
  async getPublicPortalSnapshot(): Promise<PortalSnapshot> {
    const provider = getActiveProvider();
    try {
      const fresh = await provider.fetchPublicSnapshot();
      cacheService.save(fresh);
      return fresh;
    } catch (error) {
      const lastKnown = cacheService.load();
      if (lastKnown) {
        return lastKnown;
      }
      throw error;
    }
  },
};
