import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

export function Footer() {
  const { snapshot } = usePortalContent();
  const { event, venue, contact, registration, sectionVisibility } = snapshot;
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 sm:pt-20 lg:px-8">
        {/* Quiet Two-Tone Closing Statement (inspired by uploaded editorial reference) */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--border-hairline)] pb-14 md:flex-row md:items-end">
          <div>
            <p className="mb-3 font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)]">
              root@unhackable:~$ ./deploy --2027
            </p>
            <h2 className="max-w-xl font-[family-name:var(--font-display)] text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-muted)] sm:text-5xl">
              Build the defenses{' '}
              <span className="text-[var(--text-primary)]">modern systems</span>{' '}
              actually need.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasExternalReg ? (
              <a
                href={registration.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[var(--cta-bg)] px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.1em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90"
              >
                <span>Register Team</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <Link
                to={ROUTES.REGISTER_STATUS}
                className="inline-flex items-center gap-2 bg-[var(--cta-bg)] px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.1em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90"
              >
                <span>Registration Info</span>
              </Link>
            )}
          </div>
        </div>

        {/* Clean 4-Column Architectural Directory */}
        <div className="grid grid-cols-2 gap-10 py-12 md:grid-cols-4">
          <div>
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li><Link to={ROUTES.HOME} className="hover:text-[var(--text-primary)]">Overview</Link></li>
              <li><Link to={ROUTES.LIVE} className="hover:text-[var(--text-primary)]">Live Hub</Link></li>
              <li><Link to={ROUTES.DAY_GUIDE} className="hover:text-[var(--text-primary)]">Day Guide</Link></li>
              <li><Link to={ROUTES.SCHEDULE} className="hover:text-[var(--text-primary)]">24h Schedule</Link></li>
              <li><Link to={ROUTES.TEAMS} className="hover:text-[var(--text-primary)]">Teams</Link></li>
              <li><Link to={ROUTES.SELECTIONS} className="hover:text-[var(--text-primary)]">Selected Teams</Link></li>
              <li><Link to={ROUTES.ANNOUNCEMENTS} className="hover:text-[var(--text-primary)]">Announcements</Link></li>
              <li><Link to={ROUTES.CHALLENGES} className="hover:text-[var(--text-primary)]">Domains &amp; Challenges</Link></li>
              {sectionVisibility.results && (
                <li><Link to={ROUTES.RESULTS} className="hover:text-[var(--text-primary)]">Results</Link></li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Participants
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li><Link to={ROUTES.REGISTER_STATUS} className="hover:text-[var(--text-primary)]">Check Registration</Link></li>
              <li><Link to={ROUTES.ACTIVATE} className="hover:text-[var(--text-primary)]">Activate Account</Link></li>
              <li><Link to={ROUTES.LOGIN} className="hover:text-[var(--text-primary)]">Sign In</Link></li>
              <li><Link to={ROUTES.PARTICIPANT} className="hover:text-[var(--text-primary)]">Team Workspace</Link></li>
              <li><Link to={ROUTES.SUPPORT} className="hover:text-[var(--text-primary)]">Support Centre</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Information
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li><Link to={ROUTES.ABOUT} className="hover:text-[var(--text-primary)]">About &amp; Mission</Link></li>
              <li><Link to={ROUTES.GUIDELINES} className="hover:text-[var(--text-primary)]">Guidelines &amp; Rubric</Link></li>
              <li><Link to={ROUTES.RESOURCES} className="hover:text-[var(--text-primary)]">Handbook &amp; Resources</Link></li>
              <li><Link to={ROUTES.VENUE} className="hover:text-[var(--text-primary)]">Venue — {venue.campusName}</Link></li>
              <li><Link to={ROUTES.FAQ} className="hover:text-[var(--text-primary)]">FAQs</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              Event
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[var(--text-secondary)]">
              <li>{event.proposedDatesLabel}</li>
              <li>{venue.campusName}</li>
              <li>{event.institution}</li>
              {contact.isConfirmed && contact.officialEmail ? (
                <li>
                  <a href={`mailto:${contact.officialEmail}`} className="hover:text-[var(--text-primary)]">
                    {contact.officialEmail}
                  </a>
                </li>
              ) : (
                <li className="text-[var(--text-muted)]">{contact.coordinatorNote}</li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Hairline + Copyright + Quiet Ghost Wordmark */}
        <div className="flex flex-col items-start justify-between gap-2 border-t border-[var(--border-hairline)] pt-6 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase sm:flex-row sm:items-center">
          <p>© 2027 {event.name} · {event.institution}. All rights reserved.</p>
          <p>
            {snapshot.source === 'local'
              ? 'Preliminary Local Snapshot'
              : snapshot.source === 'cache'
                ? 'Cached Snapshot'
                : 'Live Synchronized'}
          </p>
        </div>

        <p
          aria-hidden="true"
          className="mt-8 overflow-hidden text-center font-[family-name:var(--font-display)] text-[clamp(2.4rem,11.5vw,8.8rem)] leading-none font-bold tracking-[-0.05em] text-[var(--text-primary)]/[0.06] select-none"
        >
          UNHACKABLE
        </p>
      </div>
    </footer>
  );
}
