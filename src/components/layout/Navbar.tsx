import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { NotificationCentre } from '@/components/shared/NotificationCentre';
import { NOTICE_GROUPS } from '@/config/announcementCategories';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';

type MenuKey = 'event' | 'teams' | 'notices';

interface NavLinkItem {
  label: string;
  description: string;
  to: string;
}

const EVENT_LINKS: NavLinkItem[] = [
  { label: 'Day Guide', description: 'Hour-by-hour run of show and timings', to: ROUTES.DAY_GUIDE },
  { label: 'Full Schedule', description: 'Bookmark sessions and export .ics', to: ROUTES.SCHEDULE },
  { label: 'Venue Guide', description: 'Campus, desks and directions', to: ROUTES.VENUE },
  { label: 'Guidelines & Rules', description: 'Eligibility, rubric and handbooks', to: ROUTES.GUIDELINES },
  { label: 'About', description: 'Mission, tracks and organizers', to: ROUTES.ABOUT },
];

const NAV_ITEM =
  'relative inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 font-[family-name:var(--font-display)] text-[13px] font-semibold tracking-[0.08em] uppercase transition-colors';
const ICON_BTN =
  'inline-flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white';

const NAV_GLOW_CLASS =
  'pointer-events-none absolute -top-3 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-b-full bg-[#34D399] shadow-[0_0_10px_1px_rgba(52,211,153,0.55)]';

export function Navbar() {
  const { snapshot } = usePortalContent();
  const { theme, lowDataMode, toggleTheme, toggleLowDataMode } = usePortalTheme();
  const { announcements, registration, sectionVisibility } = snapshot;
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();

  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 12,
  );
  const headerRef = useRef<HTMLElement>(null);

  const hasEmergency = announcements.some(
    (item) => item.published && item.priority === 'emergency',
  );
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  const teamsLinks: NavLinkItem[] = [
    { label: 'Teams', description: 'Directory of participating teams', to: ROUTES.TEAMS },
    { label: 'Selected Teams', description: 'Round-wise shortlists and finalists', to: ROUTES.SELECTIONS },
    ...(sectionVisibility.results
      ? [{ label: 'Results', description: 'Final winners and standings', to: ROUTES.RESULTS }]
      : []),
  ];

  const noticesLinks: NavLinkItem[] = [
    { label: 'All Updates', description: 'Priority feed with pinned and emergency alerts', to: ROUTES.UPDATES },
    ...NOTICE_GROUPS.map((group) => ({
      label: group.label,
      description: group.description,
      to: `${ROUTES.ANNOUNCEMENTS}/${group.slug}`,
    })),
  ];

  const isGroupActive = (key: MenuKey) => {
    if (key === 'event') {
      return [ROUTES.DAY_GUIDE, ROUTES.SCHEDULE, ROUTES.VENUE, ROUTES.GUIDELINES, ROUTES.ABOUT].includes(
        location.pathname as never,
      );
    }
    if (key === 'teams') {
      return [ROUTES.TEAMS, ROUTES.SELECTIONS, ROUTES.RESULTS].includes(location.pathname as never);
    }
    if (key === 'notices') {
      return location.pathname === ROUTES.UPDATES || location.pathname.startsWith(ROUTES.ANNOUNCEMENTS);
    }
    return false;
  };

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const toggleMenu = (key: MenuKey) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const glow = (
    <motion.span
      layoutId="nav-glow"
      aria-hidden="true"
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { type: 'spring', stiffness: 420, damping: 34 }
      }
      className={NAV_GLOW_CLASS}
    />
  );

  const renderDropdown = (key: MenuKey, label: string, links: NavLinkItem[], columns = 2) => {
    const active = isGroupActive(key);
    const open = openMenu === key;
    return (
      <div className="relative">
        {active && glow}
        <button
          type="button"
          onClick={() => toggleMenu(key)}
          aria-expanded={open}
          aria-haspopup="true"
          aria-current={active ? 'page' : undefined}
          className={`${NAV_ITEM} ${
            open || active ? 'text-white' : 'text-white/55 hover:text-white'
          }`}
        >
          <span>{label}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute top-full left-0 mt-3 rounded-2xl border border-white/10 bg-[#0B0D12]/95 p-2 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl ${
                columns === 2 ? 'grid w-[430px] grid-cols-2 gap-1' : 'grid w-[250px] gap-1'
              }`}
            >
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpenMenu(null)}
                  className="flex flex-col gap-0.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.07]"
                >
                  <span className="text-[13px] font-medium text-white">
                    {link.label}
                  </span>
                  <span className="text-[11px] leading-snug text-white/50">
                    {link.description}
                  </span>
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const isHomeActive = location.pathname === ROUTES.HOME;
  const isLiveActive = location.pathname === ROUTES.LIVE;

  return (
    <header
      ref={headerRef}
      className={`sticky z-50 transition-[top,padding] duration-300 ease-out ${
        scrolled ? 'top-3 px-3 sm:px-4' : 'top-0 px-0'
      }`}
    >
      <div
        className={`mx-auto flex h-16 w-full items-center justify-between gap-2 text-white transition-[max-width,border-radius,padding,box-shadow,border-color,background-color] duration-300 ease-out ${
          scrolled
            ? 'max-w-5xl rounded-full border border-white/10 bg-[#0B0D12]/95 px-2.5 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:px-4'
            : 'max-w-[100vw] rounded-none border-x-0 border-t-0 border-b border-white/10 bg-[#0B0D12] px-4 shadow-none sm:px-6 lg:px-8'
        }`}
      >
        {/* Brand */}
        <Link
          to={ROUTES.HOME}
          onClick={() => {
            setOpenMenu(null);
            setMobileOpen(false);
          }}
          className="flex shrink-0 items-center gap-2 pl-2 font-[family-name:var(--font-mono)] text-xs sm:text-sm"
        >
          <span className="font-bold text-[var(--accent-pulse)]" aria-hidden="true">
            &gt;_
          </span>
          <span className="font-[family-name:var(--font-display)] font-bold tracking-[-0.02em] text-white">
            UNHACKABLE
          </span>
          <span className="hidden text-[11px] text-white/45 min-[420px]:inline">//27</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 lg:flex">
          <Link
            to={ROUTES.HOME}
            onClick={() => {
              setOpenMenu(null);
              setMobileOpen(false);
            }}
            aria-current={isHomeActive ? 'page' : undefined}
            className={`${NAV_ITEM} ${isHomeActive ? 'text-white' : 'text-white/55 hover:text-white'}`}
          >
            {isHomeActive && glow}
            <span>Home</span>
          </Link>

          {renderDropdown('event', 'Event', EVENT_LINKS, 2)}
          {renderDropdown('teams', 'Teams', teamsLinks, 2)}
          {renderDropdown('notices', 'Notices', noticesLinks, 2)}

          <Link
            to={ROUTES.LIVE}
            onClick={() => {
              setOpenMenu(null);
              setMobileOpen(false);
            }}
            aria-current={isLiveActive ? 'page' : undefined}
            className={`${NAV_ITEM} ${isLiveActive ? 'text-white' : 'text-white/55 hover:text-white'}`}
          >
            {isLiveActive && glow}
            <span className={hasEmergency ? 'text-red-400' : 'text-[var(--accent-pulse)]'} aria-hidden="true">
              ::
            </span>
            <span>Live</span>
          </Link>
        </nav>

        {/* Right utilities */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? 'Switch to daylight light theme' : 'Switch to dark theme'}
            className={ICON_BTN}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <NotificationCentre />

          {hasExternalReg ? (
            <a
              href={registration.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 hidden h-9 items-center gap-1.5 rounded-full bg-[#2563EB] px-4 font-[family-name:var(--font-display)] text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#1D4ED8] sm:inline-flex"
            >
              <span>Register</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <Link
              to={ROUTES.REGISTER_STATUS}
              className="ml-1 hidden h-9 items-center gap-1.5 rounded-full bg-[#2563EB] px-4 font-[family-name:var(--font-display)] text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#1D4ED8] sm:inline-flex"
            >
              <span>Status</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`${ICON_BTN} lg:hidden`}
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className={`mt-2 rounded-2xl border border-white/10 bg-[#0B0D12]/95 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:hidden ${
              scrolled ? 'mx-auto max-w-5xl' : 'mx-3 sm:mx-4'
            }`}
          >
            <div className="space-y-5 px-4 py-4">
              {[
                { title: 'Event', links: EVENT_LINKS },
                { title: 'Teams', links: teamsLinks },
                { title: 'Notices', links: noticesLinks },
              ].map((section) => (
                <div key={section.title}>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-white/45 uppercase">
                    {section.title}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {section.links.map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-xs text-white/65 transition-colors hover:bg-white/[0.07] hover:text-white"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={ROUTES.LIVE}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] text-white/70 uppercase"
                  >
                    <span className={hasEmergency ? 'text-red-400' : 'text-[var(--accent-pulse)]'}>::</span>
                    <span>Live</span>
                  </Link>
                  <button
                    type="button"
                    onClick={toggleLowDataMode}
                    className="rounded-full border border-white/15 px-3 py-1.5 font-[family-name:var(--font-mono)] text-[10px] text-white/70 uppercase"
                  >
                    LOW_DATA={lowDataMode ? '1' : '0'}
                  </button>
                </div>
                {hasExternalReg ? (
                  <a
                    href={registration.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-white uppercase"
                  >
                    <span>Register</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={ROUTES.REGISTER_STATUS}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-[#2563EB] px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-white uppercase"
                  >
                    Status
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
