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

export function ResourcesPage() {
  const { snapshot } = usePortalContent();
  const {
    event,
    venue,
    tracks,
    rules,
    evaluationCriteria,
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
        title: 'Rules & Evaluation Criteria',
        summary: `${rules.length} published rules and ${evaluationCriteria.length} scoring dimensions.`,
        points: [
          ...evaluationCriteria.slice(0, 4).map(
            (c) =>
              `${c.title}${c.weightPercent ? ` (${c.weightPercent}%)` : ''}: ${c.description}`
          ),
          ...(evaluationCriteria.length === 0
            ? ['Evaluation rubric weights will be published prior to hacking kickoff.']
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
    [event, venue, tracks, rules, evaluationCriteria, certificates]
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

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Digital Handbook & Library"
        title="Event Handbook & Resources"
        description="Structured interactive handbook chapters, official guidelines, downloadable PDFs, and certificate instructions."
      />

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Structured Interactive Event Handbook */}
        <section
          aria-labelledby="handbook-heading"
          className="rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCEEFF]/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#00C8F5]/30 bg-[#062453] text-[#00C8F5]">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                  Digital Event Handbook
                </span>
                <h2
                  id="handbook-heading"
                  className="font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]"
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
                    className={`flex shrink-0 items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      isActive
                        ? 'border-[#00C8F5]/60 bg-[#062453] text-[#F7FAFF]'
                        : 'border-[#DCEEFF]/10 bg-[#020817]/40 text-[#93B4D8] hover:border-[#DCEEFF]/25 hover:text-[#DCEEFF]'
                    }`}
                  >
                    <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-[#00C8F5]">
                      {chapter.number}
                    </span>
                    <span className="text-xs font-semibold sm:text-sm">
                      {chapter.title}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="rounded-xl border border-[#DCEEFF]/12 bg-[#020817]/60 p-6">
              <div className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                Chapter {selectedChapter.number}
              </div>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
                {selectedChapter.title}
              </h3>
              <p className="mt-2 text-sm text-[#DCEEFF]/85">
                {selectedChapter.summary}
              </p>
              <ul className="mt-5 space-y-3">
                {selectedChapter.points.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#93B4D8]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]"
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
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                Official Files &amp; PDFs
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
                Document Library
              </h2>
            </div>

            {resources.length > 0 && (
              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#93B4D8]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Search handbooks or PDFs..."
                  aria-label="Search documents"
                  className="w-full rounded-lg border border-[#DCEEFF]/15 bg-[#03122E] py-2 pr-3 pl-9 text-xs text-[#F7FAFF] placeholder:text-[#93B4D8]/70 focus:border-[#00C8F5] focus:outline-none"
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
                  className="flex flex-col justify-between rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                      <span>{doc.fileType}</span>
                      {doc.fileSizeLabel && (
                        <span className="text-[#93B4D8]">{doc.fileSizeLabel}</span>
                      )}
                    </div>
                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                      {doc.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#93B4D8]">{doc.description}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#DCEEFF]/20 px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF] hover:border-[#00C8F5]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0878F9] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#F7FAFF]"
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
        <section className="rounded-xl border border-[#DCEEFF]/12 bg-[#04173A] p-7">
          <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
            Certificate Availability // {certificates.status.replace(/_/g, ' ')}
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
            Participation &amp; Winner Certificates
          </h2>
          <p className="mt-2 text-sm text-[#DCEEFF]/85">
            {certificates.eligibilityNote}
          </p>
          <p className="mt-2 text-xs text-[#93B4D8]">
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
            className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#DCEEFF]/20 bg-[#020817]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEEFF]/12 px-5 py-3.5">
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#F7FAFF]">
                {previewDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Close document preview"
                className="text-[#93B4D8] hover:text-[#F7FAFF]"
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
    </PublicLayout>
  );
}

export default ResourcesPage;
