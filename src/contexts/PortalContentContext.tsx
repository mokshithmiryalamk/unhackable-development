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
    const timerId = window.setInterval(() => {
      void syncSnapshot();
    }, SYNC_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(timerId);
    };
  }, []);

  const value = useMemo<PortalContentContextValue>(
    () => ({
      snapshot,
      isLoading,
      error,
      refresh,
    }),
    [snapshot, isLoading, error, refresh],
  );

  return (
    <PortalContentContext.Provider value={value}>
      {children}
    </PortalContentContext.Provider>
  );
}
