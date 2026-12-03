import { getFirebaseRuntime, isFirebaseModeEnabled } from '@/services/firebaseClient';

const LOCAL_ANALYTICS_KEY = 'unhackable_2027_local_analytics_v1';

export interface LocalAnalyticsSummary {
  totalViews: number;
  byPath: Record<string, number>;
  byDevice: Record<'mobile' | 'tablet' | 'desktop', number>;
}

function detectDeviceCategory(): 'mobile' | 'tablet' | 'desktop' {
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

export const analyticsService = {
  recordPageView(path: string): void {
    const deviceCategory = detectDeviceCategory();

    try {
      const current = this.getLocalSummary();
      current.totalViews += 1;
      current.byPath[path] = (current.byPath[path] ?? 0) + 1;
      current.byDevice[deviceCategory] = (current.byDevice[deviceCategory] ?? 0) + 1;
      window.localStorage.setItem(LOCAL_ANALYTICS_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage errors.
    }

    if (isFirebaseModeEnabled()) {
      void (async () => {
        const runtime = await getFirebaseRuntime();
        if (!runtime) return;
        const { addDoc, collection } = await import('firebase/firestore');
        await addDoc(collection(runtime.db, 'analytics_events'), {
          path: path.slice(0, 120),
          deviceCategory,
          createdAt: new Date().toISOString(),
        }).catch(() => undefined);
      })();
    }
  },

  getLocalSummary(): LocalAnalyticsSummary {
    try {
      const raw = window.localStorage.getItem(LOCAL_ANALYTICS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LocalAnalyticsSummary;
        if (parsed && typeof parsed.totalViews === 'number') {
          return parsed;
        }
      }
    } catch {
      // Ignore malformed storage.
    }

    return {
      totalViews: 0,
      byPath: {},
      byDevice: { mobile: 0, tablet: 0, desktop: 0 },
    };
  },
};
