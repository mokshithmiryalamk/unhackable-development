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

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const { snapshot } = usePortalContent();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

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
          to: ROUTES.RESULTS,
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
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  const safeIndex = results.length > 0 ? selectedIndex % results.length : 0;

  const handleSelect = (entry: SearchEntry) => {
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
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#DCEEFF]/20 bg-[#020817] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#DCEEFF]/12 px-4 py-3.5">
          <Search className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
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
            placeholder="Search tracks, schedule, announcements, venue, FAQs..."
            className="w-full bg-transparent text-sm text-[#F7FAFF] placeholder:text-[#93B4D8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-[#93B4D8] hover:text-[#F7FAFF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#93B4D8]">
              No matching published content found.
            </p>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  idx === safeIndex
                    ? 'bg-[#0878F9]/20 text-[#F7FAFF]'
                    : 'text-[#DCEEFF] hover:bg-[#062453]/50'
                }`}
              >
                <div className="min-w-0">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#00C8F5] uppercase">
                    {item.category}
                  </span>
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="truncate text-xs text-[#93B4D8]">{item.snippet}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
