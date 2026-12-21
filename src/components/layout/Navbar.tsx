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
import { getFirebaseRuntime, isFirebaseModeEnabled } from '@/services/firebaseClient';

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const { snapshot } = usePortalContent();
  const { theme, lowDataMode, toggleTheme, toggleLowDataMode } = usePortalTheme();
  const { sectionVisibility, announcements } = snapshot;
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'event' | 'participants' | null>(null);
  const [accountLabel, setAccountLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseModeEnabled()) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void getFirebaseRuntime().then(async (runtime) => {
      if (!runtime || !active) return;
      const { onAuthStateChanged } = await import('firebase/auth');
      unsubscribe = onAuthStateChanged(runtime.auth, (user) => {
        if (!active) return;
        if (!user) {
          setAccountLabel(null);
          return;
        }
        const raw = user.displayName?.trim() || user.email?.split('@')[0] || 'Account';
        setAccountLabel(raw.length > 16 ? `${raw.slice(0, 14)}…` : raw);
      });
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const hasEmergency = announcements.some(
    (item) => item.published && item.priority === 'emergency',
  );

  const eventLinks = [
    { label: 'Schedule', to: ROUTES.SCHEDULE },
    { label: 'Challenges', to: ROUTES.CHALLENGES },
    { label: 'Guidelines & Rules', to: ROUTES.GUIDELINES },
    { label: 'Venue & Campus Guide', to: ROUTES.VENUE },
    { label: 'Resources & Handbook', to: ROUTES.RESOURCES },
    { label: 'Updates & Notices', to: ROUTES.UPDATES },
    { label: 'Gallery', to: ROUTES.GALLERY },
    { label: 'FAQs', to: ROUTES.FAQ },
    { label: 'Venue Display Mode', to: ROUTES.DISPLAY },
  ];

  const participantLinks = [
    { label: 'Participant Portal', to: ROUTES.PARTICIPANT },
    { label: 'Check Registration', to: ROUTES.REGISTER_STATUS },
    { label: 'Activate Account', to: ROUTES.ACTIVATE },
    { label: 'Participant Sign In', to: ROUTES.LOGIN },
    { label: 'Support Centre', to: ROUTES.SUPPORT },
  ];

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !openMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, openMenu]);

  const isAboutActive =
    (location.pathname === ROUTES.HOME && location.hash === '#about') ||
    location.pathname === ROUTES.ABOUT;

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? 'border-b border-[#DCEEFF]/12 bg-[#020817]/92 backdrop-blur-md'
          : 'border-b border-[#DCEEFF]/8 bg-[#020817]/70 backdrop-blur-sm'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:px-8"
      >
        <Link
          to={ROUTES.HOME}
          onClick={() => {
            setMobileOpen(false);
            setOpenMenu(null);
          }}
          className="flex shrink-0 items-center gap-2 focus-visible:rounded sm:gap-2.5"
        >
          <span
            aria-hidden="true"
            className="h-5 w-1 rounded-full bg-gradient-to-b from-[#00C8F5] to-[#0878F9]"
          />
          <div className="flex items-baseline gap-1.5">
            <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[#F7FAFF] sm:text-xl">
              UNHACKABLE
            </span>
            <span className="hidden font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#00C8F5] min-[360px]:inline">
              2027
            </span>
          </div>
          <span className="hidden border-l border-[#DCEEFF]/15 pl-2.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#93B4D8] uppercase xl:inline">
            KLH University
          </span>
        </Link>

        {/* Refined 6-Item Top-Level Desktop Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          <NavLink
            to={ROUTES.HOME}
            end
            className={({ isActive }) =>
              `px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive && location.hash !== '#about'
                  ? 'text-[#00C8F5]'
                  : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
              }`
            }
          >
            Home
          </NavLink>

          <Link
            to="/#about"
            className={`px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              isAboutActive ? 'text-[#00C8F5]' : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
            }`}
          >
            About
          </Link>

          {/* Event Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'event' ? null : 'event'))}
              aria-expanded={openMenu === 'event'}
              className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                openMenu === 'event' ? 'text-[#00C8F5]' : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
              }`}
            >
              <span>Event</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {openMenu === 'event' && (
              <div
                role="menu"
                onMouseLeave={() => setOpenMenu(null)}
                className="absolute left-0 mt-2 w-56 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-2 shadow-xl"
              >
                {eventLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpenMenu(null)}
                    className="block rounded-lg px-3 py-2 text-xs font-medium text-[#DCEEFF] hover:bg-[#062453]/70 hover:text-[#00C8F5]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink
            to={ROUTES.LIVE}
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive ? 'text-[#00C8F5]' : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
              }`
            }
          >
            <Radio
              className={`h-3.5 w-3.5 ${hasEmergency ? 'text-red-400' : 'text-[#00C8F5]'}`}
              aria-hidden="true"
            />
            <span>Live Hub</span>
          </NavLink>

          {/* Participants Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'participants' ? null : 'participants'))}
              aria-expanded={openMenu === 'participants'}
              className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                openMenu === 'participants'
                  ? 'text-[#00C8F5]'
                  : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
              }`}
            >
              <span>Participants</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {openMenu === 'participants' && (
              <div
                role="menu"
                onMouseLeave={() => setOpenMenu(null)}
                className="absolute left-0 mt-2 w-56 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-2 shadow-xl"
              >
                {participantLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpenMenu(null)}
                    className="block rounded-lg px-3 py-2 text-xs font-medium text-[#DCEEFF] hover:bg-[#062453]/70 hover:text-[#00C8F5]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {sectionVisibility.results && (
            <NavLink
              to={ROUTES.RESULTS}
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'text-[#00C8F5]' : 'text-[#DCEEFF]/80 hover:text-[#F7FAFF]'
                }`
              }
            >
              Results
            </NavLink>
          )}
        </div>

        {/* Utility Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search portal (Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#DCEEFF]/15 bg-[#03122E]/80 px-2.5 py-2 text-xs text-[#93B4D8] hover:border-[#00C8F5]/50 hover:text-[#F7FAFF]"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden font-[family-name:var(--font-mono)] text-[10px] xl:inline">
              Ctrl+K
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLowDataMode}
            aria-label={lowDataMode ? 'Disable low-data mode' : 'Enable low-data mode'}
            aria-pressed={lowDataMode}
            title={lowDataMode ? 'Low-Data Mode ON' : 'Low-Data Mode OFF'}
            className={`hidden rounded-md border p-2 transition-colors sm:inline-flex ${
              lowDataMode
                ? 'border-[#00C8F5]/60 bg-[#00C8F5]/15 text-[#00C8F5]'
                : 'border-[#DCEEFF]/15 bg-[#03122E]/80 text-[#93B4D8] hover:border-[#00C8F5]/50 hover:text-[#F7FAFF]'
            }`}
          >
            <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex rounded-md border border-[#DCEEFF]/15 bg-[#03122E]/80 p-2 text-[#93B4D8] hover:border-[#00C8F5]/50 hover:text-[#F7FAFF]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <NotificationCentre />

          <Link
            to={accountLabel ? ROUTES.PARTICIPANT : ROUTES.LOGIN}
            aria-label={accountLabel ? `Signed in as ${accountLabel}` : 'Sign in to account'}
            className="hidden shrink-0 items-center gap-1.5 rounded-md border border-[#DCEEFF]/20 bg-[#03122E]/85 px-3 py-2 text-xs font-medium whitespace-nowrap text-[#DCEEFF] hover:border-[#00C8F5]/60 sm:inline-flex"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#00C8F5]" aria-hidden="true" />
            <span>{accountLabel ?? 'Sign In'}</span>
          </Link>

          <Link
            to={ROUTES.REGISTER_STATUS}
            className="hidden shrink-0 items-center gap-1.5 rounded-md bg-[#0878F9] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#F7FAFF] hover:bg-[#00C8F5] hover:text-[#020817] md:inline-flex"
          >
            <span>
              {snapshot.registration?.externalUrl && snapshot.registration?.buttonVisible
                ? 'Register'
                : 'Registration Info'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex rounded-md border border-[#DCEEFF]/15 bg-[#03122E]/80 p-2 text-[#DCEEFF] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-[#DCEEFF]/12 bg-[#020817] px-4 py-5 lg:hidden"
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={ROUTES.HOME}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#DCEEFF]/12 bg-[#03122E] px-3 py-2 text-xs font-semibold text-[#F7FAFF]"
                >
                  Home
                </Link>
                <Link
                  to="/#about"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#DCEEFF]/12 bg-[#03122E] px-3 py-2 text-xs font-semibold text-[#F7FAFF]"
                >
                  About
                </Link>
                <Link
                  to={ROUTES.LIVE}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#DCEEFF]/12 bg-[#03122E] px-3 py-2 text-xs font-semibold text-[#00C8F5]"
                >
                  Live Hub
                </Link>
                <Link
                  to={ROUTES.RESULTS}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#DCEEFF]/12 bg-[#03122E] px-3 py-2 text-xs font-semibold text-[#F7FAFF]"
                >
                  Results
                </Link>
              </div>

              <div>
                <p className="mb-2 font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                  Event
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {eventLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-md px-2.5 py-1.5 text-xs text-[#DCEEFF]/85 hover:bg-[#03122E]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                  Participants
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {participantLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-md px-2.5 py-1.5 text-xs text-[#DCEEFF]/85 hover:bg-[#03122E]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCEEFF]/12 pt-3">
                <button
                  type="button"
                  onClick={toggleLowDataMode}
                  className="rounded-md border border-[#DCEEFF]/15 px-3 py-1.5 text-xs text-[#DCEEFF]"
                >
                  Low-Data: {lowDataMode ? 'ON' : 'OFF'}
                </button>
                <ShareEventButton variant="compact" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
