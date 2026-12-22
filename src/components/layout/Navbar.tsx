import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Cpu,
  Menu,
  Moon,
  Network,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { NotificationCentre } from '@/components/shared/NotificationCentre';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import type { TrackSlug } from '@/types/portal';

const DOMAIN_ITEMS: Array<{
  slug: TrackSlug;
  label: string;
  shortLabel: string;
  tagline: string;
  to: string;
  Icon: typeof Shield;
}> = [
  {
    slug: 'cybersecurity',
    label: 'Cybersecurity',
    shortLabel: 'Cybersecurity',
    tagline: 'Defense, AppSec & resilience',
    to: `${ROUTES.CHALLENGES}?track=cybersecurity`,
    Icon: Shield,
  },
  {
    slug: 'networking',
    label: 'Networking',
    shortLabel: 'Networking',
    tagline: 'Zero-trust routing & protocols',
    to: `${ROUTES.CHALLENGES}?track=networking`,
    Icon: Network,
  },
  {
    slug: 'artificial-intelligence',
    label: 'Artificial Intelligence',
    shortLabel: 'AI',
    tagline: 'Anomaly detection & secure AI',
    to: `${ROUTES.CHALLENGES}?track=artificial-intelligence`,
    Icon: Cpu,
  },
];

const NAV_ITEM =
  'relative inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-[family-name:var(--font-display)] text-[13px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap transition-colors';
const ICON_BTN =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/10 hover:text-white';

export function Navbar() {
  const { snapshot } = usePortalContent();
  const { theme, lowDataMode, toggleTheme, toggleLowDataMode } = usePortalTheme();
  const { announcements, registration, sectionVisibility } = snapshot;
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 12,
  );
  const headerRef = useRef<HTMLElement>(null);

  const hasEmergency = announcements.some(
    (item) => item.published && item.priority === 'emergency',
  );
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  const activeTrackParam =
    location.pathname === ROUTES.CHALLENGES
      ? new URLSearchParams(location.search).get('track')
      : null;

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
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const hasPublishedTeams = (snapshot.publicTeams ?? []).some((t) => t.published);
  const hasPublishedResults =
    sectionVisibility.results && snapshot.results.some((r) => r.published);

  const drawerGroups = [
    {
      title: 'Event',
      links: [
        { label: 'Home', to: ROUTES.HOME },
        { label: 'Full Schedule', to: ROUTES.SCHEDULE },
        { label: 'Announcements', to: ROUTES.UPDATES },
        { label: 'Venue Guide', to: ROUTES.VENUE },
        { label: 'Guidelines & Rules', to: ROUTES.GUIDELINES },
        { label: 'About', to: ROUTES.ABOUT },
        {
          label: hasEmergency ? 'Live Hub (Alert)' : 'Live Hub',
          to: ROUTES.LIVE,
        },
      ],
    },
    ...(hasPublishedTeams || hasPublishedResults
      ? [
          {
            title: 'Teams',
            links: [
              ...(hasPublishedTeams
                ? [
                    { label: 'Teams Directory', to: ROUTES.TEAMS },
                    { label: 'Selected Teams', to: ROUTES.SELECTIONS },
                  ]
                : []),
              ...(hasPublishedResults ? [{ label: 'Results', to: ROUTES.RESULTS }] : []),
            ],
          },
        ]
      : []),
    {
      title: 'More',
      links: [
        { label: 'Check Registration', to: ROUTES.REGISTER_STATUS },
        { label: 'Participant Sign In', to: ROUTES.LOGIN },
        { label: 'FAQs', to: ROUTES.FAQ },
        { label: 'Support Centre', to: ROUTES.SUPPORT },
      ],
    },
  ];

  return (
    <header
      ref={headerRef}
      className={`sticky z-50 transition-[top,padding] duration-300 ease-out ${
        scrolled ? 'top-3 px-3 sm:px-4' : 'top-0 bg-[#0B0D12] border-b border-white/10 px-0'
      }`}
    >
      <div
        className={`mx-auto flex h-16 w-full items-center justify-between gap-2 text-white transition-[max-width,border-radius,padding,box-shadow,border-color,background-color] duration-300 ease-out ${
          scrolled
            ? 'max-w-5xl rounded-full border border-white/10 bg-[#0B0D12]/95 px-3 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:px-5'
            : 'max-w-7xl rounded-none border-x-0 border-t-0 border-b border-white/10 bg-[#0B0D12] px-4 shadow-none sm:px-6 lg:px-8'
        }`}
      >
        {/* Brand */}
        <Link
          to={ROUTES.HOME}
          onClick={() => setDrawerOpen(false)}
          className="flex shrink-0 items-center gap-2 pl-1 font-[family-name:var(--font-mono)] text-xs sm:pl-2 sm:text-sm"
        >
          <span className="font-bold text-[var(--accent-pulse)]" aria-hidden="true">
            &gt;_
          </span>
          <span className="font-[family-name:var(--font-display)] font-bold tracking-[-0.02em] text-white">
            UNHACKABLE
          </span>
          <span className="hidden text-[11px] text-white/45 min-[420px]:inline">//27</span>
        </Link>

        {/* Desktop navigation — ONLY the 3 domains */}
        <nav aria-label="Competition Domains" className="hidden items-center gap-1 lg:flex">
          {DOMAIN_ITEMS.map((domain) => {
            const active = activeTrackParam === domain.slug;
            return (
              <Link
                key={domain.slug}
                to={domain.to}
                aria-current={active ? 'page' : undefined}
                className={`${NAV_ITEM} ${
                  active ? 'text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                <span>{domain.label}</span>
                {active && (
                  <motion.span
                    layoutId="nav-domain-indicator"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="pointer-events-none absolute bottom-1 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-full bg-[#34D399] shadow-[0_0_10px_1px_rgba(52,211,153,0.6)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right utilities + universal hamburger */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`hidden sm:inline-flex ${ICON_BTN}`}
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
              className="ml-0.5 hidden h-9 shrink-0 items-center gap-1 rounded-full bg-[#2563EB] px-4 font-[family-name:var(--font-display)] text-[11px] font-semibold tracking-[0.08em] text-white uppercase whitespace-nowrap transition-colors hover:bg-[#1D4ED8] sm:inline-flex"
            >
              <span>Register</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <Link
              to={ROUTES.REGISTER_STATUS}
              className="ml-0.5 hidden h-9 shrink-0 items-center gap-1 rounded-full bg-[#2563EB] px-4 font-[family-name:var(--font-display)] text-[11px] font-semibold tracking-[0.08em] text-white uppercase whitespace-nowrap transition-colors hover:bg-[#1D4ED8] sm:inline-flex"
            >
              <span>Status</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={drawerOpen}
            className={ICON_BTN}
          >
            {drawerOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Slide-out Navigation Drawer (Desktop & Mobile) */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
              aria-hidden="true"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation menu"
              initial={prefersReducedMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed top-0 right-0 z-50 flex h-dvh w-full max-w-sm flex-col border-l border-white/10 bg-[#0B0D12] text-white shadow-2xl"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
                <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.16em] text-white/70 uppercase">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className={ICON_BTN}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
                {/* 3 Domains Featured Cards */}
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-white/45 uppercase">
                    Competition Domains
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {DOMAIN_ITEMS.map((domain) => {
                      const Icon = domain.Icon;
                      const active = activeTrackParam === domain.slug;
                      return (
                        <Link
                          key={domain.slug}
                          to={domain.to}
                          onClick={() => setDrawerOpen(false)}
                          className={`flex min-h-[52px] items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                            active
                              ? 'border-[#34D399]/60 bg-[#34D399]/10 text-white'
                              : 'border-white/10 bg-white/[0.03] text-white/85 hover:border-white/25 hover:bg-white/[0.06]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">{domain.label}</p>
                            <p className="truncate text-[11px] text-white/50">{domain.tagline}</p>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/40" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Grouped Links */}
                {drawerGroups.map((group) => (
                  <div key={group.title}>
                    <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-white/45 uppercase">
                      {group.title}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {group.links.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          onClick={() => setDrawerOpen(false)}
                          className="flex min-h-[42px] items-center rounded-lg px-2.5 py-2 text-xs font-medium text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Drawer Footer Utilities */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 px-5 py-4">
                <button
                  type="button"
                  onClick={(e) => toggleTheme(e)}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 px-3.5 font-[family-name:var(--font-mono)] text-[11px] text-white/80 uppercase hover:border-white/30"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleLowDataMode}
                  className="min-h-[38px] rounded-full border border-white/15 px-3.5 font-[family-name:var(--font-mono)] text-[10px] text-white/75 uppercase hover:border-white/30"
                >
                  LOW_DATA={lowDataMode ? '1' : '0'}
                </button>
              </div>
              {hasExternalReg && (
                <div className="shrink-0 border-t border-white/10 px-5 pt-0 pb-4 sm:hidden">
                  <a
                    href={registration.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] px-4 font-[family-name:var(--font-display)] text-xs font-semibold tracking-[0.08em] text-white uppercase"
                  >
                    <span>Register Team</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
