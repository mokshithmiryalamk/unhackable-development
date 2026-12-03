import { useEffect, useMemo, useState } from 'react';
import { usePortalContent } from '@/hooks/usePortalContent';
import { resolveLiveEventState } from '@/utils/eventLifecycle';

export function useLiveEventState() {
  const { snapshot, isOffline } = usePortalContent();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const live = useMemo(() => resolveLiveEventState(snapshot, nowMs), [snapshot, nowMs]);
  return { ...live, snapshot, isOffline };
}
