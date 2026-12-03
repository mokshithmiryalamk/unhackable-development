import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUp, Calendar, Layers, Radio } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ROUTES } from '@/config/routes';

/**
 * Contextual floating quick-access bar appearing after scrolling past the hero.
 * Provides rapid access to Schedule, Challenges, Updates, and Back to Top
 * without obstructing mobile content.
 */
export function QuickAccessDock() {
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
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
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
          transition={{ duration: 0.22 }}
          className="fixed right-4 bottom-4 z-40 flex items-center gap-1 rounded-full border border-[#DCEEFF]/20 bg-[#020817]/90 p-1.5 shadow-[0_16px_40px_-10px_rgba(2,8,23,0.9)] backdrop-blur-md sm:right-6 sm:bottom-6"
          role="navigation"
          aria-label="Quick Access Navigation"
        >
          <NavLink
            to={ROUTES.SCHEDULE}
            className={({ isActive }) =>
              `hidden items-center gap-1.5 rounded-full px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-medium transition-colors sm:inline-flex ${
                isActive
                  ? 'bg-[#0878F9] text-[#F7FAFF]'
                  : 'text-[#DCEEFF]/85 hover:bg-[#062453] hover:text-[#F7FAFF]'
              }`
            }
          >
            <Calendar className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
            <span>Schedule</span>
          </NavLink>

          <NavLink
            to={ROUTES.CHALLENGES}
            className={({ isActive }) =>
              `hidden items-center gap-1.5 rounded-full px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-medium transition-colors sm:inline-flex ${
                isActive
                  ? 'bg-[#0878F9] text-[#F7FAFF]'
                  : 'text-[#DCEEFF]/85 hover:bg-[#062453] hover:text-[#F7FAFF]'
              }`
            }
          >
            <Layers className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
            <span>Tracks</span>
          </NavLink>

          <NavLink
            to={ROUTES.UPDATES}
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#0878F9] text-[#F7FAFF]'
                  : 'text-[#DCEEFF]/85 hover:bg-[#062453] hover:text-[#F7FAFF]'
              }`
            }
          >
            <Radio className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
            <span>Updates</span>
          </NavLink>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#00C8F5]/30 bg-[#062453]/80 text-[#00C8F5] transition-colors hover:bg-[#00C8F5] hover:text-[#020817]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
