import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUp, Calendar, Compass, Layers, Radio, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ROUTES } from '@/config/routes';

/**
 * Compact expandable bottom-right quick-access control.
 * Keeps Schedule, Tracks, Updates, and Back to Top reachable without
 * obscuring centered prize columns, domain actions, or footer links.
 */
export function QuickAccessDock() {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const show = window.scrollY > 420;
      setVisible(show);
      if (!show) setExpanded(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const dockLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-medium transition-colors ${
      isActive
        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)] hover:text-[var(--text-primary)]'
    }`;

  const dockIconClass = (isActive: boolean) =>
    isActive ? 'text-current' : 'text-[var(--accent-secondary)]';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2 sm:right-5 sm:bottom-5"
          role="navigation"
          aria-label="Quick Access Navigation"
        >
          {expanded && (
            <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 p-1.5 shadow-[var(--panel-shadow)] backdrop-blur-md">
              <NavLink to={ROUTES.SCHEDULE} onClick={() => setExpanded(false)} className={dockLinkClass}>
                {({ isActive }) => (
                  <>
                    <Calendar className={`h-3.5 w-3.5 ${dockIconClass(isActive)}`} aria-hidden="true" />
                    <span>Schedule</span>
                  </>
                )}
              </NavLink>

              <NavLink to={ROUTES.CHALLENGES} onClick={() => setExpanded(false)} className={dockLinkClass}>
                {({ isActive }) => (
                  <>
                    <Layers className={`h-3.5 w-3.5 ${dockIconClass(isActive)}`} aria-hidden="true" />
                    <span>Tracks</span>
                  </>
                )}
              </NavLink>

              <NavLink to={ROUTES.UPDATES} onClick={() => setExpanded(false)} className={dockLinkClass}>
                {({ isActive }) => (
                  <>
                    <Radio className={`h-3.5 w-3.5 ${dockIconClass(isActive)}`} aria-hidden="true" />
                    <span>Updates</span>
                  </>
                )}
              </NavLink>
            </div>
          )}

          <div className="flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 p-1 shadow-[var(--panel-shadow)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Close quick navigation' : 'Open quick navigation'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-well)] hover:text-[var(--text-primary)]"
            >
              {expanded ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Compass className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-well)] text-[var(--accent-secondary)] transition-colors hover:bg-[var(--cta-bg)] hover:text-[var(--cta-ink)]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
