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
  'relative z-10 inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 font-[family-name:var(--font-sans)] text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors';
const ICON_BTN =
  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-nav-track)] hover:text-[var(--text-primary)]';

export function Navbar() {
  const { snapshot } = usePortalContent();
  const { theme, lowDataMode, toggleTheme, toggleLowDataMode } = usePortalTheme();
  const { announcements, registration, sectionVisibility } = snapshot;
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoveredTrack, setHoveredTrack] = useState<TrackSlug | null>(null);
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
      className="sticky top-0 z-50 px-3 pt-3.5 pb-1 transition-[padding] duration-300 ease-out sm:px-6"
    >
      <div
        className={`relative mx-auto flex h-14 w-full items-center justify-between gap-2 overflow-visible rounded-full border border-[var(--border-nav)] px-3 text-[var(--text-primary)] backdrop-blur-2xl transition-[max-width,padding,box-shadow,background-color] duration-300 ease-out sm:px-4 ${
          scrolled
            ? 'max-w-5xl bg-[var(--bg-nav-scrolled)] shadow-[var(--nav-pill-shadow)]'
            : 'max-w-7xl bg-[var(--bg-nav)] shadow-[var(--nav-shadow)]'
        }`}
      >
        {/* Top machined-glass specular highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px rounded-full"
          style={{ background: 'var(--nav-specular)' }}
        />

        {/* Brand */}
        <Link
          to={ROUTES.HOME}
          onClick={() => setDrawerOpen(false)}
          className="flex shrink-0 items-center gap-2 rounded-full py-1 pr-2 pl-2.5 transition-opacity hover:opacity-85 sm:pl-3"
        >
          <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[-0.025em] text-[var(--text-primary)]">
            UNHACKABLE
          </span>
        </Link>

        {/* Desktop navigation — Recessed segmented glass track with gliding pill */}
        <nav
          aria-label="Competition Domains"
          onMouseLeave={() => setHoveredTrack(null)}
          className="hidden items-center gap-0.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-nav-track)] p-1 lg:flex"
        >
          {DOMAIN_ITEMS.map((domain) => {
            const active = activeTrackParam === domain.slug;
            const highlighted = hoveredTrack ? hoveredTrack === domain.slug : active;
            return (
              <Link
                key={domain.slug}
                to={domain.to}
                onMouseEnter={() => setHoveredTrack(domain.slug)}
                onFocus={() => setHoveredTrack(domain.slug)}
                aria-current={active ? 'page' : undefined}
                className={`${NAV_ITEM} ${
                  highlighted
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {highlighted && (
                  <motion.span
                    layoutId="nav-domain-pill"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 36 }
                    }
                    className="pointer-events-none absolute inset-0 -z-10 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-nav-active)] shadow-xs"
                  />
                )}
                <span>{domain.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right utilities + primary pill + menu */}
        <div className="flex shrink-0 items-center gap-1">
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

          <span
            aria-hidden="true"
            className="mx-1 hidden h-4 w-px bg-[var(--border-hairline)] sm:block"
          />

          {hasExternalReg ? (
            <a
              href={registration.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-9 shrink-0 items-center gap-1 rounded-full bg-[var(--cta-bg)] px-4 font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--cta-ink)] whitespace-nowrap shadow-xs transition-all hover:scale-[1.02] hover:opacity-95 sm:inline-flex"
            >
              <span>Register</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <Link
              to={ROUTES.REGISTER_STATUS}
              className="hidden h-9 shrink-0 items-center gap-1 rounded-full bg-[var(--cta-bg)] px-4 font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--cta-ink)] whitespace-nowrap shadow-xs transition-all hover:scale-[1.02] hover:opacity-95 sm:inline-flex"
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
              className="fixed top-0 right-0 z-50 flex h-dvh w-full max-w-sm flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-hairline)] px-5">
                <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.16em] text-[var(--text-secondary)] uppercase">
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
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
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
                              ? 'border-[var(--border-accent)] bg-[var(--accent-glow)] text-[var(--text-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-well)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-[var(--accent-pulse)]" aria-hidden="true" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">{domain.label}</p>
                            <p className="truncate text-[11px] text-[var(--text-secondary)]">{domain.tagline}</p>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Grouped Links */}
                {drawerGroups.map((group) => (
                  <div key={group.title}>
                    <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
                      {group.title}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {group.links.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          onClick={() => setDrawerOpen(false)}
                          className="flex min-h-[42px] items-center rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Drawer Footer Utilities */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border-hairline)] px-5 py-4">
                <button
                  type="button"
                  onClick={(e) => toggleTheme(e)}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[var(--border-strong)] px-3.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-primary)] uppercase hover:bg-[var(--bg-surface-2)]"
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
                  className="min-h-[38px] rounded-full border border-[var(--border-hairline)] px-3.5 font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-secondary)] uppercase hover:border-[var(--border-strong)]"
                >
                  LOW_DATA={lowDataMode ? '1' : '0'}
                </button>
              </div>
              {hasExternalReg && (
                <div className="shrink-0 border-t border-[var(--border-hairline)] px-5 pt-3 pb-4 sm:hidden">
                  <a
                    href={registration.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-4 font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--cta-ink)]"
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
