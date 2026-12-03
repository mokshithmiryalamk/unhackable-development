import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Radio, X } from 'lucide-react';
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasEmergency = announcements.some(
    (item) => item.published && item.priority === 'emergency',
  );

  const navItems: NavItem[] = [
    { label: 'Home', to: ROUTES.HOME },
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
      className={`sticky top-0 z-50 w-full transition-colors duration-300 ${
        isScrolled
          ? 'border-b border-[#DCEEFF]/12 bg-[#03122E]/90 backdrop-blur-md'
          : 'border-b border-transparent bg-[#03122E]/60 backdrop-blur-sm'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        {/* Temporary text-based wordmark until official branding assets are supplied */}
        <Link
          to={ROUTES.HOME}
          onClick={() => setMobileOpen(false)}
          className="group flex items-baseline gap-2 focus-visible:rounded"
        >
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#F7FAFF] sm:text-xl">
            UNHACKABLE
          </span>
          <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#00C8F5]">
            2027
          </span>
          <span className="hidden border-l border-[#DCEEFF]/20 pl-2 text-[11px] font-medium text-[#92B2D6] lg:inline">
            {event.institution}
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            if (item.isHash) {
              const isAboutActive =
                location.pathname === ROUTES.HOME && location.hash === '#about';
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isAboutActive
                      ? 'text-[#00C8F5]'
                      : 'text-[#DCEEFF]/80 hover:bg-[#062453]/60 hover:text-[#F7FAFF]'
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
                  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0878F9]/15 text-[#00C8F5]'
                      : 'text-[#DCEEFF]/80 hover:bg-[#062453]/60 hover:text-[#F7FAFF]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </div>

        {/* Right Utility / Updates CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <Link
            to={ROUTES.UPDATES}
            onClick={() => setMobileOpen(false)}
            className={`hidden items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors sm:inline-flex ${
              hasEmergency
                ? 'border-[#EF4444]/50 bg-[#EF4444]/15 text-red-200 hover:bg-[#EF4444]/25'
                : 'border-[#00C8F5]/35 bg-[#062453]/70 text-[#DCEEFF] hover:border-[#00C8F5]/70 hover:text-[#F7FAFF]'
            }`}
          >
            <Radio
              className={`h-3.5 w-3.5 ${
                hasEmergency ? 'text-[#EF4444]' : 'text-[#00C8F5]'
              }`}
              aria-hidden="true"
            />
            <span>Updates</span>
          </Link>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#DCEEFF]/15 bg-[#062453]/60 text-[#DCEEFF] transition-colors hover:border-[#00C8F5]/40 hover:text-[#F7FAFF] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#DCEEFF]/12 bg-[#03122E]/98 px-4 py-4 backdrop-blur-lg md:hidden"
          >
            <div className="flex flex-col space-y-1">
              {navItems.map((item) => {
                if (item.isHash) {
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-md px-3 py-2.5 text-sm font-medium text-[#DCEEFF] hover:bg-[#062453]/70"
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
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-md px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#0878F9]/20 text-[#00C8F5]'
                          : 'text-[#DCEEFF] hover:bg-[#062453]/70'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
