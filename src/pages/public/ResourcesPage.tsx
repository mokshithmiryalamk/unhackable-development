import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Eye,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { ResourceDocument } from '@/types/portal';

type HandbookChapterId =
  | 'overview'
  | 'checkin'
  | 'tracks'
  | 'judging'
  | 'conduct';

export function ResourcesPage({ embedded = false }: { embedded?: boolean } = {}) {
  const { snapshot } = usePortalContent();
  const {
    event,
    venue,
    tracks,
    rules,
    resources,
    certificates,
  } = snapshot;
  const [previewDoc, setPreviewDoc] = useState<ResourceDocument | null>(null);
  const [activeChapter, setActiveChapter] =
    useState<HandbookChapterId>('overview');
  const [docSearch, setDocSearch] = useState('');

  const chapters = useMemo(
    () => [
      {
        id: 'overview' as const,
        number: '01',
        title: 'Event Overview & Registration',
        summary: `${event.name} (${event.category}) — ${event.durationHours}-hour hackathon.`,
        points: [
          `Host Institution: ${event.institution}`,
          `Date & Venue Status: ${event.proposedDatesLabel} • ${event.venueName}`,
          'Registration is completed via the official external portal; once synced, participants sign in here to verify their team and Digital Pass.',
        ],
      },
      {
        id: 'checkin' as const,
        number: '02',
        title: 'Reporting & Digital Pass Check-In',
        summary: venue.isConfirmed
          ? `Confirmed at ${venue.campusName}`
          : `Proposed venue: ${venue.campusName} (final hall assignments pending).`,
        points: [
          `Reporting Area: ${venue.reportingLocation || 'Pending confirmation by KLH University organizers.'}`,
          'Every participant must present their QR Digital Pass (found in the Participant Portal) along with valid institutional ID at the check-in desk.',
          `Help Desk: ${venue.helpDeskInfo || 'On-campus help desk location and hours will be published before check-in opens.'}`,
        ],
      },
      {
        id: 'tracks' as const,
        number: '03',
        title: 'Tracks & Problem Statements',
        summary: `${tracks.length} core competition tracks active on the platform.`,
        points:
          tracks.length > 0
            ? tracks.map(
                (t) =>
                  `${t.name}: ${t.summary} (${t.published ? 'Active' : 'Draft'})`
              )
            : ['Official track briefs will appear once published by organizers.'],
      },
      {
        id: 'judging' as const,
        number: '04',
        title: 'Competition Rules',
        summary: `${rules.length} published competition rules and guidelines.`,
        points: [
          ...rules.slice(0, 4).map(
            (r) => `${r.title ? `${r.title}: ` : ''}${r.text}`
          ),
          ...(rules.length === 0
            ? ['Official competition rules will be published prior to hacking kickoff.']
            : []),
        ],
      },
      {
        id: 'conduct' as const,
        number: '05',
        title: 'Integrity, Support & Certificates',
        summary: `Certificate status: ${certificates.status.replace(/_/g, ' ')}.`,
        points: [
          rules[0]
            ? `${rules[0].title ? `${rules[0].title}: ` : ''}${rules[0].text}`
            : 'All teams must adhere to originality, fair play, and campus safety guidelines.',
          certificates.eligibilityNote,
          'Need help during the event? Raise a support ticket in the Participant Portal or visit the Help Desk.',
        ],
      },
    ],
    [event, venue, tracks, rules, certificates]
  );

  const selectedChapter =
    chapters.find((c) => c.id === activeChapter) ?? chapters[0];

  const filteredResources = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return resources;
    return resources.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.fileType.toLowerCase().includes(q)
    );
  }, [resources, docSearch]);

  const content = (
    <>
      <div className={embedded ? 'space-y-12' : 'mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:px-8'}>
        {/* Structured Interactive Event Handbook */}
        <section
          aria-labelledby="handbook-heading"
          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-[var(--panel-shadow)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] text-[var(--accent-secondary)]">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                  Digital Event Handbook
                </span>
                <h2
                  id="handbook-heading"
                  className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]"
                >
                  Interactive Participant Guide
                </h2>
              </div>
            </div>
            <Badge tone="cyan">Synced with Live Platform Data</Badge>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
            <nav
              aria-label="Handbook chapters"
              className="flex flex-row gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {chapters.map((chapter) => {
                const isActive = chapter.id === selectedChapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => setActiveChapter(chapter.id)}
                    className={`flex shrink-0 items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'border-[var(--border-strong)] bg-[var(--bg-well)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--accent-secondary)]">
                      {chapter.number}
                    </span>
                    <span className="text-xs font-semibold sm:text-sm">
                      {chapter.title}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-well)] p-6">
              <div className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                Chapter {selectedChapter.number}
              </div>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]">
                {selectedChapter.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {selectedChapter.summary}
              </p>
              <ul className="mt-5 space-y-3">
                {selectedChapter.points.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Document Library */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
                Official Files &amp; PDFs
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]">
                Document Library
              </h2>
            </div>

            {resources.length > 0 && (
              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Search handbooks or PDFs..."
                  aria-label="Search documents"
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              </div>
            )}
          </div>

          {resources.length === 0 ? (
            <EmptyState
              icon={FileText}
              badgeText="Pending Upload"
              title="Official Downloadable PDFs Pending Publication"
              description="Verified PDFs, rulebooks, and preparation guides will be viewable and downloadable here once approved and published by organizers."
            />
          ) : filteredResources.length === 0 ? (
            <EmptyState
              icon={FileText}
              badgeText="No Matches"
              title="No Documents Match Your Filter"
              description="Try clearing your search term to view all published event documents."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {filteredResources.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-strong)]"
                >
                  <div>
                    <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                      <span>{doc.fileType}</span>
                      {doc.fileSizeLabel && (
                        <span className="text-[var(--text-muted)]">{doc.fileSizeLabel}</span>
                      )}
                    </div>
                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                      {doc.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">{doc.description}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90"
                    >
                      <span>Download</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Certificate Information */}
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7">
          <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[var(--accent-secondary)] uppercase">
            Certificate Availability // {certificates.status.replace(/_/g, ' ')}
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
            Participation &amp; Winner Certificates
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {certificates.eligibilityNote}
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {certificates.distributionInstructions}
          </p>
        </section>
      </div>

      {/* Internal Document / PDF Preview Modal */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewDoc.title}`}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
              <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                {previewDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Close document preview"
                className="text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <iframe
              src={previewDoc.fileUrl}
              title={previewDoc.title}
              className="h-full w-full bg-white"
            />
          </div>
        </div>
      )}
    </>
  );

  if (embedded) return content;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Digital Handbook & Library"
        title="Event Handbook & Resources"
        description="Structured interactive handbook chapters, official guidelines, downloadable PDFs, and certificate instructions."
      />
      {content}
    </PublicLayout>
  );
}

export default ResourcesPage;
