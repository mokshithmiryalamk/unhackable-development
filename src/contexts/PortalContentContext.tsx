import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { PRELIMINARY_PORTAL_SNAPSHOT } from '@/data/mockPortalData';
import { cacheService } from '@/services/cacheService';
import { contentService } from '@/services/contentService';
import type { PortalSnapshot } from '@/types/portal';
import {
  PortalContentContext,
  type PortalContentContextValue,
} from '@/contexts/portalContentStore';

const SYNC_INTERVAL_MS = 60_000;

export function PortalContentProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<PortalSnapshot>(
    () => cacheService.load() ?? PRELIMINARY_PORTAL_SNAPSHOT,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const next = await contentService.getPublicPortalSnapshot();
      setSnapshot(next);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to synchronize portal content.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function syncSnapshot() {
      try {
        const next = await contentService.getPublicPortalSnapshot();
        if (active) {
          setSnapshot(next);
          setError(null);
        }
      } catch (err) {
        if (active) {
          const message =
            err instanceof Error
              ? err.message
              : 'Unable to synchronize portal content.';
          setError(message);
        }
      }
    }

    void syncSnapshot();

    const unsubscribeRealtime = contentService.subscribePublicPortal((next) => {
      if (active) {
        setSnapshot(next);
        setError(null);
      }
    });

    const timerId = window.setInterval(() => {
      if (navigator.onLine) {
        void syncSnapshot();
      }
    }, SYNC_INTERVAL_MS);

    const handleOnline = () => {
      setIsOffline(false);
      void syncSnapshot();
    };
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      active = false;
      unsubscribeRealtime();
      window.clearInterval(timerId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const value = useMemo<PortalContentContextValue>(
    () => ({
      snapshot,
      isLoading,
      isOffline,
      error,
      refresh,
    }),
    [snapshot, isLoading, isOffline, error, refresh],
  );

  return (
    <PortalContentContext.Provider value={value}>
      {children}
    </PortalContentContext.Provider>
  );
}
