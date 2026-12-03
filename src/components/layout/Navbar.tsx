import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  Menu,
  Moon,
  Radio,
  Search,
  Sun,
  UserCheck,
  Wifi,
  X,
} from 'lucide-react';
import { NotificationCentre } from '@/components/shared/NotificationCentre';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const { snapshot } = usePortalContent();
  const { theme, lowDataMode, toggleTheme, toggleLowDataMode } = usePortalTheme();
  const { sectionVisibility, announcements, event } = snapshot;
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const hasEmergency = announcements.some(
    (item) => item.published && item.priority === 'emergency',
  );

  const primaryLinks = [
    { label: 'Home', to: ROUTES.HOME },
    { label: 'About', to: '/#about', isHash: true },
    { label: 'Live Hub', to: ROUTES.LIVE },
    { label: 'Schedule', to: ROUTES.SCHEDULE },
    { label: 'Challenges', to: ROUTES.CHALLENGES },
    ...(sectionVisibility.results
      ? [{ label: 'Results', to: ROUTES.RESULTS }]
      : []),
  ];

  const participantLinks = [
    { label: 'Registration Status', to: ROUTES.REGISTER_STATUS },
    { label: 'Activate Account', to: ROUTES.ACTIVATE },
    { label: 'Participant Login', to: ROUTES.LOGIN },
    { label: 'Team Workspace', to: ROUTES.PARTICIPANT },
  ];

  const moreLinks = [
    { label: 'About (Full)', to: ROUTES.ABOUT },
    { label: 'Guidelines & Rules', to: ROUTES.GUIDELINES },
    { label: 'Resources & Handbook', to: ROUTES.RESOURCES },
    { label: 'Venue & Campus Guide', to: ROUTES.VENUE },
    { label: 'Support Centre', to: ROUTES.SUPPORT },
    { label: 'Gallery', to: ROUTES.GALLERY },
    { label: 'FAQs', to: ROUTES.FAQ },
    { label: 'Venue Display Mode', to: ROUTES.DISPLAY },
  ];

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !moreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, moreOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? 'border-b border-[#DCEEFF]/12 bg-[#020817]/92 backdrop-blur-md'
          : 'border-b border-[#DCEEFF]/8 bg-[#020817]/65 backdrop-blur-sm'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <Link
          to={ROUTES.HOME}
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center gap-2.5 focus-visible:rounded"
        >
          <span
            aria-hidden="true"
            className="h-5 w-1 rounded-full bg-gradient-to-b from-[#00C8F5] to-[#0878F9]"
          />
          <div className="flex items-baseline gap-1.5">
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#F7FAFF] sm:text-xl">
              UNHACKABLE
            </span>
            <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#00C8F5]">
              2027
            </span>
          </div>
          <span className="hidden border-l border-[#DCEEFF]/15 pl-2.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase xl:inline">
            {event.institution}
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-0.5 lg:flex">
          {primaryLinks.map((item) => {
            if (item.isHash) {
              const isAboutActive =
                location.pathname === ROUTES.HOME && location.hash === '#about';
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-2.5 py-2 text-sm font-medium transition-colors ${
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
                  `relative whitespace-nowrap px-2.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#00C8F5] after:absolute after:inset-x-2.5 after:bottom-0 after:h-[2px] after:bg-[#00C8F5]'
                      : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}

          <NavLink
            to={ROUTES.REGISTER_STATUS}
            className={({ isActive }) =>
              `relative px-2.5 py-2 text-sm font-medium transition-colors ${
                isActive ? 'text-[#00C8F5]' : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
              }`
            }
          >
            Register
          </NavLink>

          {/* Grouped More Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-sm font-medium text-[#DCEEFF]/80 hover:text-[#F7FAFF]"
            >
              <span>Portal</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  moreOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {moreOpen && (
              <div
                onMouseLeave={() => setMoreOpen(false)}
                className="absolute left-0 z-50 mt-2 w-60 rounded-xl border border-[#DCEEFF]/18 bg-[#020817] p-2 shadow-2xl"
              >
                <div className="px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                  Participants
                </div>
                {participantLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMoreOpen(false)}
                    className="block rounded-lg px-3 py-1.5 text-xs font-medium text-[#DCEEFF] hover:bg-[#062453]/60"
                  >
                    {link.label}
                  </NavLink>
                ))}
                <div className="my-1.5 border-t border-[#DCEEFF]/12" />
                <div className="px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                  Information Centres
                </div>
                {moreLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMoreOpen(false)}
                    className="block rounded-lg px-3 py-1.5 text-xs font-medium text-[#DCEEFF] hover:bg-[#062453]/60"
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search portal (Ctrl+K)"
            title="Search (Ctrl+K)"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DCEEFF]/18 bg-[#04173A]/70 px-2.5 text-xs text-[#DCEEFF] transition-colors hover:border-[#00C8F5]/60 hover:text-[#F7FAFF]"
          >
            <Search className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
            <span className="hidden font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] xl:inline">
              Ctrl+K
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLowDataMode}
            aria-pressed={lowDataMode}
            aria-label={lowDataMode ? 'Disable low-data mode' : 'Enable low-data mode'}
            title={lowDataMode ? 'Low-Data Mode: On' : 'Low-Data Mode: Off'}
            className={`hidden h-9 w-9 items-center justify-center rounded-md border transition-colors sm:inline-flex ${
              lowDataMode
                ? 'border-[#00C8F5] bg-[#00C8F5]/15 text-[#00C8F5]'
                : 'border-[#DCEEFF]/18 bg-[#04173A]/70 text-[#93B4D8] hover:text-[#F7FAFF]'
            }`}
          >
            <Wifi className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCEEFF]/18 bg-[#04173A]/70 text-[#DCEEFF] transition-colors hover:border-[#00C8F5]/60 hover:text-[#F7FAFF]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#0878F9]" aria-hidden="true" />
            )}
          </button>

          <NotificationCentre />

          <Link
            to={ROUTES.PARTICIPANT}
            aria-label="Participant Portal"
            title="Participant Portal"
            className="hidden h-9 items-center gap-1.5 rounded-md border border-[#DCEEFF]/20 bg-[#04173A]/70 px-2.5 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF] hover:border-[#00C8F5]/60 xl:inline-flex"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
            <span>Team</span>
          </Link>

          <Link
            to={ROUTES.UPDATES}
            onClick={() => setMobileOpen(false)}
            className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold transition-colors sm:inline-flex ${
              hasEmergency
                ? 'border-[#EF4444]/50 bg-[#EF4444]/15 text-red-200'
                : 'border-[#00C8F5]/35 bg-[#062453]/70 text-[#DCEEFF] hover:border-[#00C8F5]/75'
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCEEFF]/18 bg-[#062453]/55 text-[#DCEEFF] transition-colors hover:border-[#00C8F5]/50 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[82vh] overflow-y-auto border-t border-[#DCEEFF]/12 bg-[#020817]/98 px-4 py-5 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#DCEEFF]/10">
              {[...primaryLinks, ...participantLinks, ...moreLinks].map((item, idx) =>
                'isHash' in item && item.isHash ? (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-baseline gap-4 py-3 font-[family-name:var(--font-display)] text-base font-semibold text-[#DCEEFF]"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === ROUTES.HOME}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-baseline gap-4 py-3 font-[family-name:var(--font-display)] text-base font-semibold ${
                        isActive ? 'text-[#00C8F5]' : 'text-[#DCEEFF]'
                      }`
                    }
                  >
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                ),
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCEEFF]/10 pt-4">
              <button
                type="button"
                onClick={toggleLowDataMode}
                className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]"
              >
                Low-Data: {lowDataMode ? 'On' : 'Off'}
              </button>
              <ShareEventButton variant="compact" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
