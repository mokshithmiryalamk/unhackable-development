import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

export function AboutPage() {
  const { snapshot } = usePortalContent();
  const { event, highlights, tracks, venue, people } = snapshot;
  const leadership = people.filter((p) => p.published && p.role === 'faculty');

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={`${event.institution} // ${event.category}`}
        title={`About ${event.name}`}
        description={event.aboutHeadline}
      />

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section className="space-y-6">
          <p className="text-lg leading-relaxed text-[var(--text-secondary)]">
            {event.aboutSummary}
          </p>

          <blockquote className="border-l-2 border-[var(--accent-secondary)] pl-5 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
            {event.primaryTagline} {event.secondaryTagline}
          </blockquote>
        </section>

        {highlights.length > 0 && (
          <section aria-labelledby="about-highlights-heading" className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
              At a Glance
            </span>
            <h2
              id="about-highlights-heading"
              className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]"
            >
              Key Highlights
            </h2>
            <ul className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
              {highlights.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-baseline gap-4 py-4 text-sm text-[var(--text-primary)]"
                >
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="grid gap-8 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-3">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[var(--accent-secondary)] uppercase">
              Competition Domains
            </span>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
              {tracks.length} Specialized Tracks
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {tracks.map((t) => t.name).join(' • ')}
            </p>
            <Link
              to={ROUTES.CHALLENGES}
              className="mt-4 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
            >
              <span>Explore Challenges</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[var(--accent-secondary)] uppercase">
              Host Campus
            </span>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
              {venue.campusName}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{venue.institution}</p>
            <Link
              to={`${ROUTES.EVENT_GUIDE}?tab=venue`}
              className="mt-4 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
            >
              <span>Venue &amp; Event Guide</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[var(--accent-secondary)] uppercase">
              Registration Rules
            </span>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
              ₹450 / Participant
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Solo or teams of 2–4 members. One team leader submits the external form for the team.
            </p>
            {snapshot.registration.externalUrl && snapshot.registration.buttonVisible ? (
              <a
                href={snapshot.registration.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
              >
                <span>Open Official Registration</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <Link
                to={ROUTES.EVENT_GUIDE}
                className="mt-4 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
              >
                <span>Event Guide</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>
        {leadership.length > 0 && (
          <section aria-labelledby="about-leadership-heading" className="border-t border-[var(--border-hairline)] pt-8">
            <h2
              id="about-leadership-heading"
              className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]"
            >
              Organizing Leadership
            </h2>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {leadership.map((person) => (
                <div key={person.id} className="border-l-2 border-[var(--border-strong)] pl-4">
                  <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {person.designation}
                  </dt>
                  <dd className="mt-1 font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
                    {person.name}
                  </dd>
                  <dd className="mt-0.5 text-xs text-[var(--text-secondary)]">{person.organization}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </PublicLayout>
  );
}

export default AboutPage;
