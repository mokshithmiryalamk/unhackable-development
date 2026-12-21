import { appEnv } from '@/config/env';
import { PRELIMINARY_PORTAL_SNAPSHOT } from '@/data/mockPortalData';
import { SAMPLE_PORTAL_SNAPSHOT } from '@/data/samplePortalData';
import { cacheService } from '@/services/cacheService';
import { getFirebaseRuntime, isFirebaseModeEnabled } from '@/services/firebaseClient';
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
  subscribe?: (onUpdate: (snapshot: PortalSnapshot) => void) => () => void;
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
    publicTeams: (snapshot.publicTeams ?? []).filter((item) => item.published),
    gallery: snapshot.gallery.filter((item) => item.published),
    faqs: snapshot.faqs.filter((item) => item.published),
  };
}

const localContentProvider: ContentProvider = {
  async fetchPublicSnapshot(): Promise<PortalSnapshot> {
    return filterPublishedContent(SAMPLE_PORTAL_SNAPSHOT);
  },
};

const firestoreContentProvider: ContentProvider = {
  async fetchPublicSnapshot(): Promise<PortalSnapshot> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) {
      return filterPublishedContent(PRELIMINARY_PORTAL_SNAPSHOT);
    }

    const { collection, doc, getDoc, getDocs, query, where } = await import(
      'firebase/firestore'
    );

    const fetchPublished = async <T>(name: string): Promise<T[]> => {
      const q =
        name === 'announcements'
          ? query(
              collection(runtime.db, name),
              where('published', '==', true),
              where('audience', '==', 'all'),
            )
          : query(collection(runtime.db, name), where('published', '==', true));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
    };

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
      fetchPublished<AnnouncementItem>('announcements'),
      fetchPublished<ScheduleItem>('schedule'),
      fetchPublished<ProblemStatement>('problem_statements'),
      fetchPublished<ShortlistResultItem>('results'),
      fetchPublished<RuleItem>('guidelines'),
      fetchPublished<FaqItem>('faqs'),
      fetchPublished<ResourceDocument>('resources'),
      fetchPublished<GalleryItem>('gallery'),
      fetchPublished<PersonProfile>('people'),
      fetchPublished<SponsorItem>('sponsors'),
      fetchPublished<EvaluationCriterion>('evaluation_criteria'),
    ]);

    const snapshot: PortalSnapshot = {
      ...PRELIMINARY_PORTAL_SNAPSHOT,
      ...metaData,
      event: { ...PRELIMINARY_PORTAL_SNAPSHOT.event, ...(metaData.event ?? {}) },
      registration: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.registration,
        ...(metaData.registration ?? {}),
      },
      certificates: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.certificates,
        ...(metaData.certificates ?? {}),
      },
      timer: { ...PRELIMINARY_PORTAL_SNAPSHOT.timer, ...(metaData.timer ?? {}) },
      display: { ...PRELIMINARY_PORTAL_SNAPSHOT.display, ...(metaData.display ?? {}) },
      sectionVisibility: {
        ...PRELIMINARY_PORTAL_SNAPSHOT.sectionVisibility,
        ...(metaData.sectionVisibility ?? {}),
      },
      venue: { ...PRELIMINARY_PORTAL_SNAPSHOT.venue, ...(metaData.venue ?? {}) },
      contact: { ...PRELIMINARY_PORTAL_SNAPSHOT.contact, ...(metaData.contact ?? {}) },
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

  subscribe(onUpdate: (snapshot: PortalSnapshot) => void): () => void {
    let cancelled = false;
    const unsubs: Array<() => void> = [];

    void (async () => {
      const runtime = await getFirebaseRuntime();
      if (!runtime || cancelled) return;

      const { collection, doc, onSnapshot, query, where } = await import(
        'firebase/firestore'
      );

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

      unsubs.push(
        onSnapshot(doc(runtime.db, 'portal_meta', 'public'), (snap) => {
          if (snap.exists()) {
            const meta = snap.data() as Partial<PortalSnapshot>;
            current = {
              ...current,
              ...meta,
              event: { ...current.event, ...(meta.event ?? {}) },
              registration: { ...current.registration, ...(meta.registration ?? {}) },
              certificates: { ...current.certificates, ...(meta.certificates ?? {}) },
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
        }),
      );

      const watch = (col: string, apply: (docs: unknown[]) => void) => {
        const q =
          col === 'announcements'
            ? query(
                collection(runtime.db, col),
                where('published', '==', true),
                where('audience', '==', 'all'),
              )
            : query(collection(runtime.db, col), where('published', '==', true));
        unsubs.push(
          onSnapshot(q, (snap) => {
            apply(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            emit();
          }),
        );
      };

      watch('announcements', (docs) => {
        current = { ...current, announcements: docs as AnnouncementItem[] };
      });
      watch('schedule', (docs) => {
        current = { ...current, schedule: docs as ScheduleItem[] };
      });
      watch('problem_statements', (docs) => {
        current = { ...current, problemStatements: docs as ProblemStatement[] };
      });
      watch('results', (docs) => {
        current = { ...current, results: docs as ShortlistResultItem[] };
      });
    })();

    return () => {
      cancelled = true;
      unsubs.forEach((u) => u());
    };
  },
};

function getActiveProvider(): ContentProvider {
  if (
    (appEnv.dataSourceMode === 'firebase' || appEnv.dataSourceMode === 'emulator') &&
    isFirebaseModeEnabled()
  ) {
    return firestoreContentProvider;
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
