import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { appEnv } from '@/config/env';
import { PRELIMINARY_PORTAL_SNAPSHOT } from '@/data/mockPortalData';
import { cacheService } from '@/services/cacheService';
import { getFirebaseRuntime } from '@/services/firebaseClient';
import type {
  AnnouncementItem,
  EvaluationCriterion,
  FaqItem,
  GalleryItem,
  PersonProfile,
  PortalSnapshot,
  ProblemStatement,
  ResourceDocument,
  RuleItem,
  ScheduleItem,
  ShortlistResultItem,
  SponsorItem,
} from '@/types/portal';

export interface ContentProvider {
  fetchPublicSnapshot: () => Promise<PortalSnapshot>;
  subscribe?: (onUpdate: (snapshot: PortalSnapshot) => void) => Unsubscribe;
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

async function fetchPublishedCollection<T>(
  collectionName: string,
): Promise<T[]> {
  const runtime = getFirebaseRuntime();
  if (!runtime) return [];

  const q = query(
    collection(runtime.db, collectionName),
    where('published', '==', true),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
}

const firestoreContentProvider: ContentProvider = {
  async fetchPublicSnapshot(): Promise<PortalSnapshot> {
    const runtime = getFirebaseRuntime();
    if (!runtime) {
      return filterPublishedContent(PRELIMINARY_PORTAL_SNAPSHOT);
    }

    const metaSnap = await getDoc(doc(runtime.db, 'portal_meta', 'public'));
    const metaData = metaSnap.exists()
      ? (metaSnap.data() as Partial<PortalSnapshot>)
      : {};

    const [
      announcements,
      schedule,
      problemStatements,
      results,
      rules,
      faqs,
      resources,
      gallery,
      people,
      sponsors,
      evaluationCriteria,
    ] = await Promise.all([
      fetchPublishedCollection<AnnouncementItem>('announcements'),
      fetchPublishedCollection<ScheduleItem>('schedule'),
      fetchPublishedCollection<ProblemStatement>('problem_statements'),
      fetchPublishedCollection<ShortlistResultItem>('results'),
      fetchPublishedCollection<RuleItem>('guidelines'),
      fetchPublishedCollection<FaqItem>('faqs'),
      fetchPublishedCollection<ResourceDocument>('resources'),
      fetchPublishedCollection<GalleryItem>('gallery'),
      fetchPublishedCollection<PersonProfile>('people'),
      fetchPublishedCollection<SponsorItem>('sponsors'),
      fetchPublishedCollection<EvaluationCriterion>('evaluation_criteria'),
    ]);

    const snapshot: PortalSnapshot = {
      ...PRELIMINARY_PORTAL_SNAPSHOT,
      ...metaData,
      event: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.event,
        ...(metaData.event ?? {}),
      },
      timer: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.timer,
        ...(metaData.timer ?? {}),
      },
      display: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.display,
        ...(metaData.display ?? {}),
      },
      sectionVisibility: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.sectionVisibility,
        ...(metaData.sectionVisibility ?? {}),
      },
      venue: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.venue,
        ...(metaData.venue ?? {}),
      },
      contact: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.contact,
        ...(metaData.contact ?? {}),
      },
      announcements,
      schedule,
      problemStatements,
      results,
      rules,
      faqs,
      resources,
      gallery,
      people,
      sponsors,
      evaluationCriteria:
        evaluationCriteria.length > 0
          ? evaluationCriteria
          : PRELIMINARY_PORTAL_SNAPSHOT.evaluationCriteria,
      lastUpdatedAt: metaData.lastUpdatedAt ?? new Date().toISOString(),
      source: runtime.isEmulator ? 'emulator' : 'remote',
    };

    return filterPublishedContent(snapshot);
  },

  subscribe(onUpdate: (snapshot: PortalSnapshot) => void): Unsubscribe {
    const runtime = getFirebaseRuntime();
    if (!runtime) {
      return () => {};
    }

    let current: PortalSnapshot = {
      ...PRELIMINARY_PORTAL_SNAPSHOT,
      source: runtime.isEmulator ? 'emulator' : 'remote',
    };

    const emit = () => {
      const filtered = filterPublishedContent({
        ...current,
        lastUpdatedAt: new Date().toISOString(),
      });
      cacheService.save(filtered);
      onUpdate(filtered);
    };

    const unsubMeta = onSnapshot(doc(runtime.db, 'portal_meta', 'public'), (snap) => {
      if (snap.exists()) {
        const meta = snap.data() as Partial<PortalSnapshot>;
        current = {
          ...current,
          ...meta,
          event: { ...current.event, ...(meta.event ?? {}) },
          timer: { ...current.timer, ...(meta.timer ?? {}) },
          display: { ...current.display, ...(meta.display ?? {}) },
          sectionVisibility: {
            ...current.sectionVisibility,
            ...(meta.sectionVisibility ?? {}),
          },
          venue: { ...current.venue, ...(meta.venue ?? {}) },
          contact: { ...current.contact, ...(meta.contact ?? {}) },
        };
        emit();
      }
    });

    const unsubAnnouncements = onSnapshot(
      query(collection(runtime.db, 'announcements'), where('published', '==', true)),
      (snap) => {
        current = {
          ...current,
          announcements: snap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as AnnouncementItem,
          ),
        };
        emit();
      },
    );

    const unsubSchedule = onSnapshot(
      query(collection(runtime.db, 'schedule'), where('published', '==', true)),
      (snap) => {
        current = {
          ...current,
          schedule: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ScheduleItem),
        };
        emit();
      },
    );

    const unsubChallenges = onSnapshot(
      query(
        collection(runtime.db, 'problem_statements'),
        where('published', '==', true),
      ),
      (snap) => {
        current = {
          ...current,
          problemStatements: snap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as ProblemStatement,
          ),
        };
        emit();
      },
    );

    const unsubResults = onSnapshot(
      query(collection(runtime.db, 'results'), where('published', '==', true)),
      (snap) => {
        current = {
          ...current,
          results: snap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as ShortlistResultItem,
          ),
        };
        emit();
      },
    );

    return () => {
      unsubMeta();
      unsubAnnouncements();
      unsubSchedule();
      unsubChallenges();
      unsubResults();
    };
  },
};

function getActiveProvider(): ContentProvider {
  if (appEnv.dataSourceMode === 'firebase' || appEnv.dataSourceMode === 'emulator') {
    if (getFirebaseRuntime()) {
      return firestoreContentProvider;
    }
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

  subscribePublicPortal(onUpdate: (snapshot: PortalSnapshot) => void): () => void {
    const provider = getActiveProvider();
    if (provider.subscribe) {
      return provider.subscribe(onUpdate);
    }
    return () => {};
  },
};
