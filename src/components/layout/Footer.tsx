import { Link } from 'react-router-dom';
import { Calendar, Mail, MapPin } from 'lucide-react';
import { ShareEventButton } from '@/components/shared/ShareEventButton';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

export function Footer() {
  const { snapshot } = usePortalContent();
  const { event, venue, contact, sectionVisibility } = snapshot;

  return (
    <footer className="border-t border-[#DCEEFF]/12 bg-[#020817] text-[#93B4D8]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-5 w-1 rounded-full bg-gradient-to-b from-[#00C8F5] to-[#0878F9]"
              />
              <span className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#F7FAFF]">
                UNHACKABLE
              </span>
              <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#00C8F5]">
                2027
              </span>
            </div>
            <p className="mt-3 text-sm text-[#DCEEFF]/85">
              {event.institution} — {event.category}
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#93B4D8]">
              {event.primaryTagline} {event.secondaryTagline}
            </p>
            <div className="mt-5">
              <ShareEventButton variant="compact" />
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h2 className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[#DCEEFF] uppercase">
              Portal Index
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to={ROUTES.HOME} className="hover:text-[#00C8F5]">
                  Overview
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SCHEDULE} className="hover:text-[#00C8F5]">
                  Schedule
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CHALLENGES} className="hover:text-[#00C8F5]">
                  Tracks &amp; Challenges
                </Link>
              </li>
              <li>
                <Link to={ROUTES.GUIDELINES} className="hover:text-[#00C8F5]">
                  Guidelines &amp; FAQs
                </Link>
              </li>
              <li>
                <Link to={ROUTES.UPDATES} className="hover:text-[#00C8F5]">
                  Announcements
                </Link>
              </li>
              {sectionVisibility.results && (
                <li>
                  <Link to={ROUTES.RESULTS} className="hover:text-[#00C8F5]">
                    Results
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Event & Contact Column */}
          <div className="md:col-span-4">
            <h2 className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[#DCEEFF] uppercase">
              Event Information
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]"
                  aria-hidden="true"
                />
                <span>{event.proposedDatesLabel}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]"
                  aria-hidden="true"
                />
                <span>
                  {venue.campusName}, {venue.institution}
                </span>
              </li>
              {contact.isConfirmed && contact.officialEmail ? (
                <li className="flex items-start gap-2.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${contact.officialEmail}`}
                    className="hover:text-[#00C8F5]"
                  >
                    {contact.officialEmail}
                  </a>
                </li>
              ) : (
                <li className="text-xs leading-relaxed text-[#93B4D8]/85">
                  {contact.coordinatorNote}
                </li>
              )}
              {(contact.contactPhone || contact.helpDeskHours) && (
                <li className="text-xs leading-relaxed text-[#93B4D8]">
                  {contact.contactPhone && <span>Phone: {contact.contactPhone}</span>}
                  {contact.contactPhone && contact.helpDeskHours && <span> · </span>}
                  {contact.helpDeskHours && <span>Help Desk: {contact.helpDeskHours}</span>}
                </li>
              )}
            </ul>

            {contact.socialLinks && contact.socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {contact.socialLinks.map((social) => (
                  <a
                    key={social.url}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#DCEEFF] hover:text-[#00C8F5]"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#DCEEFF]/10 pt-6 text-xs text-[#93B4D8]/80 sm:flex-row sm:items-center">
          <p>
            © 2027 {event.name} — {event.institution}. All rights reserved.
          </p>
          <p className="font-[family-name:var(--font-mono)] text-[11px]">
            {snapshot.source === 'local'
              ? 'Content Mode: Preliminary Local Data'
              : snapshot.source === 'cache'
                ? 'Content Mode: Cached Snapshot'
                : 'Content Mode: Live Synchronized'}
          </p>
        </div>

        {/* Restrained Final Signal-Flow Motif & Oversized Wordmark (D21) */}
        <div
          aria-hidden="true"
          className="mt-8 overflow-hidden border-t border-[#DCEEFF]/10 pt-5 pb-6 text-center select-none"
        >
          <svg viewBox="0 0 1200 24" className="mx-auto mb-4 h-6 w-full max-w-4xl opacity-60" fill="none">
            <path
              d="M0 14 C 240 2, 420 22, 600 12 C 780 2, 960 22, 1200 10"
              stroke="#00C8F5"
              strokeWidth="1.2"
              strokeOpacity="0.45"
            />
            <path
              d="M0 18 C 280 24, 480 4, 680 14 C 860 22, 1020 8, 1200 16"
              stroke="#0878F9"
              strokeWidth="1"
              strokeOpacity="0.4"
            />
            <circle cx="600" cy="12" r="3" fill="#00C8F5" />
          </svg>
          <p className="font-[family-name:var(--font-display)] text-[clamp(2.4rem,11vw,8.5rem)] leading-none font-bold tracking-[-0.05em] text-[#DCEEFF]/12">
            UNHACKABLE
          </p>
        </div>
      </div>
    </footer>
  );
}
