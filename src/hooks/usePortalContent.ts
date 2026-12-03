import { useContext } from 'react';
import {
  PortalContentContext,
  type PortalContentContextValue,
} from '@/contexts/portalContentStore';

export function usePortalContent(): PortalContentContextValue {
  const context = useContext(PortalContentContext);
  if (!context) {
    throw new Error('usePortalContent must be used within a PortalContentProvider');
  }
  return context;
}
