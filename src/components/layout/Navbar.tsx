import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, Radio, X } from 'lucide-react';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

interface NavItem {
  label: string;
  to: string;
  isHash?: boolean;
}

export function Navbar() {
  const { snapshot } = usePortalContent();
  const { sectionVisibility, announcements, event } = snapshot;
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasEmergency = announcements.some(
    (item) => item.published && item.priority === 'emergency',
  );

  const navItems: NavItem[] = [
    { label: 'Overview', to: ROUTES.HOME },
    { label: 'About', to: '/#about', isHash: true },
    { label: 'Schedule', to: ROUTES.SCHEDULE },
    { label: 'Challenges', to: ROUTES.CHALLENGES },
    { label: 'Guidelines', to: ROUTES.GUIDELINES },
    { label: 'Updates', to: ROUTES.UPDATES },
    ...(sectionVisibility.results
      ? [{ label: 'Results', to: ROUTES.RESULTS }]
      : []),
  ];

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? 'border-b border-[#DCEEFF]/12 bg-[#020817]/90 backdrop-blur-md'
          : 'border-b border-[#DCEEFF]/8 bg-[#020817]/55 backdrop-blur-sm'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8"
      >
        {/* Brand Lockup */}
        <Link
          to={ROUTES.HOME}
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3 focus-visible:rounded"
        >
          <span
            aria-hidden="true"
            className="h-5 w-1 rounded-full bg-gradient-to-b from-[#00C8F5] to-[#0878F9]"
          />
          <div className="flex items-baseline gap-2">
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#F7FAFF] sm:text-xl">
              UNHACKABLE
            </span>
            <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#00C8F5]">
              2027
            </span>
          </div>
          <span className="hidden border-l border-[#DCEEFF]/15 pl-3 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase xl:inline">
            {event.institution}
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            if (item.isHash) {
              const isAboutActive =
                location.pathname === ROUTES.HOME && location.hash === '#about';
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative px-3.5 py-2 text-sm font-medium transition-colors ${
                    isAboutActive
                      ? 'text-[#00C8F5]'
                      : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.HOME}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#00C8F5] after:absolute after:inset-x-3.5 after:bottom-0 after:h-[2px] after:bg-[#00C8F5]'
                      : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </div>

        {/* Right Actions & Mobile Menu Button */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block">
            <ShareEventButton variant="compact" />
          </div>

          <Link
            to={ROUTES.UPDATES}
            onClick={() => setMobileOpen(false)}
            className={`hidden items-center gap-1.5 rounded-md border px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold transition-colors min-[360px]:inline-flex ${
              hasEmergency
                ? 'border-[#EF4444]/50 bg-[#EF4444]/15 text-red-200 hover:bg-[#EF4444]/25'
                : 'border-[#00C8F5]/35 bg-[#062453]/70 text-[#DCEEFF] hover:border-[#00C8F5]/75 hover:text-[#F7FAFF]'
            }`}
          >
            <Radio
              className={`h-3.5 w-3.5 ${
                hasEmergency ? 'text-[#EF4444]' : 'text-[#00C8F5]'
              }`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Live Feed</span>
            <span className="sm:hidden">Updates</span>
          </Link>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#DCEEFF]/15 bg-[#062453]/55 text-[#DCEEFF] transition-colors hover:border-[#00C8F5]/50 hover:text-[#F7FAFF] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#DCEEFF]/12 bg-[#020817]/98 px-4 py-6 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#DCEEFF]/10">
              {navItems.map((item, idx) => {
                if (item.isHash) {
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-baseline gap-4 py-3.5 font-[family-name:var(--font-display)] text-lg font-semibold text-[#DCEEFF] hover:text-[#00C8F5]"
                    >
                      <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                        0{idx + 1}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === ROUTES.HOME}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-baseline gap-4 py-3.5 font-[family-name:var(--font-display)] text-lg font-semibold ${
                        isActive ? 'text-[#00C8F5]' : 'text-[#DCEEFF]'
                      }`
                    }
                  >
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                      0{idx + 1}
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#DCEEFF]/10 pt-4">
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#93B4D8]">
                {event.institution}
              </span>
              <ShareEventButton variant="compact" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
