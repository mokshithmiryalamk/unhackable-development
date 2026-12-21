import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { GlobalSearchModal } from '@/components/shared/GlobalSearchModal';
import { QuickAccessDock } from '@/components/shared/QuickAccessDock';
import { ReviewPreviewBanner } from '@/components/shared/ReviewPreviewBanner';
import { SmoothScrollController } from '@/components/shared/SmoothScrollController';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatIstDateTime } from '@/utils/format';

export function PublicLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { isOffline, snapshot } = usePortalContent();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
      <SmoothScrollController />
      <ReviewPreviewBanner />
      <Navbar />

      {isOffline && (
        <div
          role="status"
          className="border-b border-[var(--state-warning)]/40 bg-[var(--state-warning)]/10 px-4 py-2 text-center font-[family-name:var(--font-mono)] text-xs text-[var(--state-warning)]"
        >
          <span className="inline-flex items-center gap-2">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Offline mode — showing cached information (last synced{' '}
            {formatIstDateTime(snapshot.lastUpdatedAt)}).
          </span>
        </div>
      )}

      <motion.main
        key={location.pathname}
        initial={prefersReducedMotion ? false : { opacity: 0.94, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1"
      >
        {children}
      </motion.main>

      <Footer />
      <QuickAccessDock />
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
