import { createContext } from 'react';
import type { PortalSnapshot } from '@/types/portal';

export interface PortalContentContextValue {
  snapshot: PortalSnapshot;
  isLoading: boolean;
  isOffline: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const PortalContentContext =
  createContext<PortalContentContextValue | null>(null);
