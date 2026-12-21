import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function EventOverviewSection() {
  const { snapshot } = usePortalContent();
  const { event, tracks, prizes, venue, registration } = snapshot;

  const totalPrizePool = prizes
    .filter((p) => p.published)
    .reduce((sum, p) => sum + p.amountInr, 0);
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
              01 // At a Glance
            </span>
            <h2
              id="overview-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              Built for builders.
            </h2>
          </div>
          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
            {event.isConfirmedByOrganizers
              ? 'Official event details'
              : 'Preliminary details — subject to confirmation'}
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* UIverse themrsami: Nested Bento Telemetry Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--panel-shadow)] lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--text-primary)] uppercase">
                sys://telemetry
              </span>
              <span className="border border-[var(--border-strong)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                [{registration.status === 'open' ? 'OPEN' : 'PENDING'}]
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-well)] p-3.5">
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                  Prize Pool
                </p>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                  {totalPrizePool > 0 ? `${formatInr(totalPrizePool)}+` : 'TBA'}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-well)] p-3.5">
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                  Entry Fee
                </p>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                  ₹450
                </p>
              </div>
            </div>

            {/* Minimal ASCII readiness bar */}
            <div className="mt-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-3 font-[family-name:var(--font-mono)] text-[11px]">
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span>PORTAL_READY</span>
                <span className="text-[var(--accent-secondary)]">2027-01-23</span>
              </div>
              <p className="mt-1.5 tracking-[0.06em] text-[var(--accent-secondary)]">
                [████████████<span className="text-[var(--text-muted)]">░░░░</span>] <span className="text-[var(--text-primary)]">OPEN</span>
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                {tracks.filter((t) => t.published).length} domains · {event.durationHours}h sprint
              </span>
              {hasExternalReg ? (
                <a
                  href={registration.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[var(--cta-bg)] px-4 py-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.08em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90"
                >
                  <span>Apply</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  to={ROUTES.REGISTER_STATUS}
                  className="inline-flex items-center gap-1.5 bg-[var(--cta-bg)] px-4 py-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.08em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90"
                >
                  <span>Status</span>
                </Link>
              )}
            </div>
          </div>

          {/* Center: Campus Venue */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-3">
            <div className="flex-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
                Campus Venue
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                {venue.campusName}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {event.institution}
              </p>
              <Link
                to={ROUTES.VENUE}
                className="mt-4 inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] hover:underline"
              >
                <span>Campus Guide</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* UIverse dexter-st: Perforated Digital Event Entry Pass */}
          <div className="lg:col-span-4">
            <Link
              to={ROUTES.PARTICIPANT}
              className="uh-ticket block h-full px-6 py-7 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span className="uh-ticket-notch left-[-9px]" aria-hidden="true" />
              <span className="uh-ticket-notch right-[-9px]" aria-hidden="true" />

              <div className="flex items-start justify-between">
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.22em] text-[var(--accent-secondary)] uppercase">
                    Participant Pass
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    ENTRY PASS
                  </h3>
                </div>
                <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                  2027
                </span>
              </div>

              <div className="my-5 border-t border-dashed border-[var(--border-strong)]" />

              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="font-[family-name:var(--font-mono)] text-[var(--text-muted)]">DATE</span>
                  <span className="font-[family-name:var(--font-mono)] text-[var(--text-primary)]">
                    {event.proposedDatesLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-[family-name:var(--font-mono)] text-[var(--text-muted)]">CAMPUS</span>
                  <span className="text-[var(--text-primary)]">Aziz Nagar, KLH</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-[family-name:var(--font-mono)] text-[var(--text-muted)]">ACCESS</span>
                  <span className="text-[var(--accent-secondary)]">Individual QR Pass</span>
                </div>
              </div>

              <div className="mt-7 flex items-end justify-between gap-3">
                <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[var(--text-primary)]">
                  OPEN PORTAL →
                </span>
                <div className="uh-barcode h-8 w-24" aria-hidden="true" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
