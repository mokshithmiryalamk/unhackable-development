import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

interface SearchEntry {
  id: string;
  category: string;
  title: string;
  snippet: string;
  to: string;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const RECENT_SEARCHES_KEY = 'unhackable_recent_searches_v1';

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-[var(--accent-glow)] px-0.5 text-[var(--text-primary)]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const { snapshot } = usePortalContent();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const index = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [
      {
        id: 'nav-live',
        category: 'Live Hub',
        title: 'Live Hackathon Hub',
        snippet: 'Event phase, current round, countdowns, and real-time updates.',
        to: ROUTES.LIVE,
      },
      {
        id: 'nav-day-guide',
        category: 'Day Guide',
        title: 'Event Day Guide',
        snippet: 'Hour-by-hour run of show, timings, rooms and checkpoints.',
        to: ROUTES.DAY_GUIDE,
      },
      {
        id: 'nav-venue',
        category: 'Venue',
        title: `${snapshot.venue.campusName} — ${snapshot.venue.institution}`,
        snippet: snapshot.venue.notes ?? 'Campus venue and reporting details.',
        to: ROUTES.VENUE,
      },
      {
        id: 'nav-display',
        category: 'Display',
        title: 'Full-Screen Venue Display',
        snippet: 'Projector & auditorium display mode.',
        to: ROUTES.DISPLAY,
      },
    ];

    snapshot.announcements
      .filter((a) => a.published)
      .forEach((a) =>
        entries.push({
          id: `ann-${a.id}`,
          category: 'Announcement',
          title: a.title,
          snippet: a.body,
          to: ROUTES.UPDATES,
        }),
      );

    snapshot.schedule
      .filter((s) => s.published)
      .forEach((s) =>
        entries.push({
          id: `sch-${s.id}`,
          category: 'Schedule',
          title: s.title,
          snippet: `${s.dayLabel}${s.location ? ` • ${s.location}` : ''}`,
          to: ROUTES.SCHEDULE,
        }),
      );

    snapshot.tracks
      .filter((t) => t.published)
      .forEach((t) =>
        entries.push({
          id: `trk-${t.id}`,
          category: 'Track',
          title: t.name,
          snippet: t.summary,
          to: ROUTES.CHALLENGES,
        }),
      );

    snapshot.problemStatements
      .filter((p) => p.published)
      .forEach((p) =>
        entries.push({
          id: `ps-${p.id}`,
          category: 'Challenge',
          title: `${p.code}: ${p.title}`,
          snippet: p.summary,
          to: ROUTES.CHALLENGES,
        }),
      );

    snapshot.rules
      .filter((r) => r.published)
      .forEach((r) =>
        entries.push({
          id: `rule-${r.id}`,
          category: 'Guideline',
          title: r.title ?? r.category,
          snippet: r.text,
          to: ROUTES.GUIDELINES,
        }),
      );

    snapshot.resources
      .filter((r) => r.published)
      .forEach((r) =>
        entries.push({
          id: `res-${r.id}`,
          category: 'Resource',
          title: r.title,
          snippet: r.description,
          to: ROUTES.RESOURCES,
        }),
      );

    snapshot.faqs
      .filter((f) => f.published)
      .forEach((f) =>
        entries.push({
          id: `faq-${f.id}`,
          category: 'FAQ',
          title: f.question,
          snippet: f.answer,
          to: ROUTES.FAQ,
        }),
      );

    snapshot.results
      .filter((r) => r.published)
      .forEach((r) =>
        entries.push({
          id: `reslt-${r.id}`,
          category: 'Result',
          title: r.teamName,
          snippet: `${r.roundLabel} — ${r.status}`,
          to: ROUTES.SELECTIONS,
        }),
      );

    (snapshot.publicTeams ?? [])
      .filter((t) => t.published)
      .forEach((t) =>
        entries.push({
          id: `team-${t.id}`,
          category: 'Team',
          title: t.teamName,
          snippet: t.institution ?? 'Participating team',
          to: ROUTES.TEAMS,
        }),
      );

    return entries;
  }, [snapshot]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 8);
    return index
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.snippet.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q),
      )
      .slice(0, 10);
  }, [index, query]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);

    const handleTrap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleTrap);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleTrap);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const safeIndex = results.length > 0 ? selectedIndex % results.length : 0;

  const handleSelect = (entry: SearchEntry) => {
    const trimmed = query.trim();
    if (trimmed) {
      const next = [trimmed, ...recentQueries.filter((q) => q !== trimmed)].slice(0, 5);
      setRecentQueries(next);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }
    onClose();
    setQuery('');
    navigate(entry.to);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Portal Search"
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--panel-shadow)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown' && results.length > 0) {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % results.length);
              }
              if (e.key === 'ArrowUp' && results.length > 0) {
                e.preventDefault();
                setSelectedIndex(
                  (prev) => (prev - 1 + results.length) % results.length,
                );
              }
              if (e.key === 'Enter' && results[safeIndex]) {
                e.preventDefault();
                handleSelect(results[safeIndex]);
              }
            }}
            placeholder="Search tracks, teams, schedule, announcements, venue, FAQs..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!query.trim() && recentQueries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-hairline)] px-4 py-2 text-[11px]">
            <span className="font-[family-name:var(--font-mono)] text-[var(--text-muted)] uppercase">
              Recent:
            </span>
            {recentQueries.map((rq) => (
              <button
                key={rq}
                type="button"
                onClick={() => {
                  setQuery(rq);
                  setSelectedIndex(0);
                }}
                className="rounded border border-[var(--border-hairline)] bg-[var(--bg-well)] px-2 py-0.5 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                {rq}
              </button>
            ))}
          </div>
        )}

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
              No matching published content found.
            </p>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  idx === safeIndex
                    ? 'bg-[var(--bg-well)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)]/60 hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="min-w-0">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[var(--accent-secondary)] uppercase">
                    {item.category}
                  </span>
                  <p className="truncate text-sm font-medium">
                    {highlightMatch(item.title, query)}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {highlightMatch(item.snippet, query)}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
