import type { PortalSnapshot } from '@/types/portal';

const CACHE_KEY = 'unhackable_2027_portal_snapshot_v1';

interface CachedRecord {
  cachedAt: number;
  snapshot: PortalSnapshot;
}

let memoryFallback: CachedRecord | null = null;

export const cacheService = {
  save(snapshot: PortalSnapshot): void {
    const record: CachedRecord = {
      cachedAt: Date.now(),
      snapshot: { ...snapshot, source: 'cache' },
    };
    memoryFallback = record;

    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota or private browsing errors; memory fallback remains active.
    }
  },

  load(maxAgeMs?: number): PortalSnapshot | null {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CachedRecord;
        if (parsed?.snapshot && typeof parsed.cachedAt === 'number') {
          if (maxAgeMs === undefined || Date.now() - parsed.cachedAt <= maxAgeMs) {
            return parsed.snapshot;
          }
        }
      }
    } catch {
      // Ignore malformed cache and fall back to in-memory copy.
    }

    if (memoryFallback) {
      if (maxAgeMs === undefined || Date.now() - memoryFallback.cachedAt <= maxAgeMs) {
        return memoryFallback.snapshot;
      }
    }

    return null;
  },

  clear(): void {
    memoryFallback = null;
    try {
      window.localStorage.removeItem(CACHE_KEY);
    } catch {
      // Ignore storage errors.
    }
  },
};
