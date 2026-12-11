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
            <div className="flex flex-col gap-1 rounded-xl border border-[#DCEEFF]/20 bg-[#020817]/95 p-1.5 shadow-xl backdrop-blur-md">
              <NavLink
                to={ROUTES.SCHEDULE}
                onClick={() => setExpanded(false)}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0878F9] text-[#F7FAFF]'
                      : 'text-[#DCEEFF]/90 hover:bg-[#062453] hover:text-[#F7FAFF]'
                  }`
                }
              >
                <Calendar className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
                <span>Schedule</span>
              </NavLink>

              <NavLink
                to={ROUTES.CHALLENGES}
                onClick={() => setExpanded(false)}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0878F9] text-[#F7FAFF]'
                      : 'text-[#DCEEFF]/90 hover:bg-[#062453] hover:text-[#F7FAFF]'
                  }`
                }
              >
                <Layers className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
                <span>Tracks</span>
              </NavLink>

              <NavLink
                to={ROUTES.UPDATES}
                onClick={() => setExpanded(false)}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0878F9] text-[#F7FAFF]'
                      : 'text-[#DCEEFF]/90 hover:bg-[#062453] hover:text-[#F7FAFF]'
                  }`
                }
              >
                <Radio className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
                <span>Updates</span>
              </NavLink>
            </div>
          )}

          <div className="flex items-center gap-1 rounded-full border border-[#DCEEFF]/20 bg-[#020817]/92 p-1 shadow-[0_12px_32px_-8px_rgba(2,8,23,0.85)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Close quick navigation' : 'Open quick navigation'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#DCEEFF] transition-colors hover:bg-[#062453] hover:text-[#00C8F5]"
            >
              {expanded ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Compass className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#00C8F5]/30 bg-[#062453]/80 text-[#00C8F5] transition-colors hover:bg-[#00C8F5] hover:text-[#020817]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
