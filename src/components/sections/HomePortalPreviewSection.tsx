import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Check, Copy, FileText, Radio } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

const CHECK_CMD = 'unhackable status --campus aziz-nagar --date 2027-01-23';

/**
 * Combines 3 recolored UIverse silhouettes into one cohesive Portal Showcase:
 * - codebykay101 Fanned Glass Deck (Schedule / Live Hub / Rules)
 * - ilkhoeri Double-Bezel Terminal (Quick venue/status command snippet)
 * - Javierrocadev Docked-Footer Action Card (24h Sprint / Venue / Handbook)
 */
export function HomePortalPreviewSection() {
  const { snapshot } = usePortalContent();
  const { venue, event, schedule } = snapshot;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CHECK_CMD);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-labelledby="portal-directory-heading"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
            06 // Event Portal &amp; Access
          </span>
          <h2
            id="portal-directory-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            Everything in one place.
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* UIverse codebykay101: Fanned Glass Deck */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-7 lg:col-span-5">
            <div className="uh-fan-deck">
              <Link
                to={ROUTES.SCHEDULE}
                style={{ '--fan-angle': '-12deg' } as React.CSSProperties}
                className="uh-fan-item flex flex-col items-center justify-between p-4 text-center"
              >
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                  01
                </span>
                <Calendar className="h-6 w-6 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">Schedule</span>
              </Link>

              <Link
                to={ROUTES.LIVE}
                style={{ '--fan-angle': '0deg', zIndex: 2 } as React.CSSProperties}
                className="uh-fan-item flex flex-col items-center justify-between p-4 text-center"
              >
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-pulse)]">
                  [::] LIVE
                </span>
                <Radio className="h-6 w-6 text-[var(--accent-pulse)]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">Live Hub</span>
              </Link>

              <Link
                to={ROUTES.GUIDELINES}
                style={{ '--fan-angle': '12deg' } as React.CSSProperties}
                className="uh-fan-item flex flex-col items-center justify-between p-4 text-center"
              >
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                  03
                </span>
                <FileText className="h-6 w-6 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">Rules</span>
              </Link>
            </div>
            <p className="mt-2 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
              Hover to expand quick deck
            </p>
          </div>

          {/* Right Column: Double-Bezel Terminal + Docked-Footer Split Card */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* UIverse ilkhoeri: Double-Bezel Terminal */}
            <div className="uh-bezel-outer">
              <div className="uh-bezel-inner p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
                  <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                    portal // quick-check
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-secondary)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>COPY</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-4 overflow-x-auto font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[var(--text-primary)]">
                  <span className="text-[var(--text-muted)]">$ </span>
                  {CHECK_CMD}
                  {'\n'}
                  <span className="text-[var(--accent-secondary)]">✓ </span>
                  Venue: {venue.campusName} ({venue.isConfirmed ? 'Confirmed' : 'Proposed'})
                  {'\n'}
                  <span className="text-[var(--text-muted)]">→ </span>
                  {schedule.length > 0
                    ? `${schedule.length} sessions published (Asia/Kolkata)`
                    : 'Official 24-hour timetable pending committee publication'}
                </pre>
              </div>
            </div>

            {/* UIverse Javierrocadev: Docked-Footer Split Card */}
            <div className="uh-dock-card">
              <div className="p-6">
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-secondary)] uppercase">
                  {event.proposedDatesLabel} · Asia/Kolkata
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Kickoff, Mentorship &amp; {event.durationHours}-Hour Sprint
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Explore the full event timeline, check campus reporting directions, or review
                  official guidelines and downloadable handbooks.
                </p>
              </div>
              <div className="uh-dock-footer grid grid-cols-3 divide-x divide-[var(--border-hairline)] text-center font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-secondary)]">
                <Link
                  to={ROUTES.SCHEDULE}
                  className="py-3 transition-colors hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
                >
                  SCHEDULE
                </Link>
                <Link
                  to={ROUTES.VENUE}
                  className="py-3 transition-colors hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
                >
                  VENUE
                </Link>
                <Link
                  to={ROUTES.RESOURCES}
                  className="py-3 text-[var(--accent-secondary)] transition-colors hover:bg-[var(--bg-surface-2)]"
                >
                  HANDBOOK
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
