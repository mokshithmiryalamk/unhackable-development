import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

export function HomePortalPreviewSection() {
  const { snapshot } = usePortalContent();
  const { venue, schedule, sectionVisibility, people, sponsors, faqs } = snapshot;

  const directoryItems = [
    {
      index: '01',
      title: 'Event Schedule',
      subtitle:
        schedule.length > 0
          ? `${schedule.length} scheduled sessions in Asia/Kolkata (IST).`
          : '24-hour session timeline pending official confirmation.',
      to: ROUTES.SCHEDULE,
      cta: 'View Schedule',
    },
    {
      index: '02',
      title: 'Tracks & Problem Statements',
      subtitle: 'Cybersecurity, Networking, and Artificial Intelligence domains.',
      to: ROUTES.CHALLENGES,
      cta: 'Explore Challenges',
    },
    {
      index: '03',
      title: 'Guidelines, Rules & FAQs',
      subtitle: 'Eligibility, evaluation rubric, official documents, and FAQs.',
      to: ROUTES.GUIDELINES,
      cta: 'Read Guidelines',
    },
    {
      index: '04',
      title: 'Announcements & Updates',
      subtitle: 'Official organizer notices, pinned advisories, and emergency alerts.',
      to: ROUTES.UPDATES,
      cta: 'View Updates',
    },
    ...(sectionVisibility.results
      ? [
          {
            index: '05',
            title: 'Shortlists & Results',
            subtitle: 'Round-wise team shortlists and final evaluation standings.',
            to: ROUTES.RESULTS,
            cta: 'View Results',
          },
        ]
      : []),
  ];

  return (
    <section
      aria-labelledby="portal-directory-heading"
      className="bg-[#03122E] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left: Venue Architectural Spotlight */}
          {sectionVisibility.venue && (
            <div className="lg:col-span-5">
              <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
                05 // Location &amp; Access
              </span>
              <h2
                id="portal-directory-heading"
                className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF] sm:text-4xl"
              >
                {venue.campusName}
              </h2>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium text-[#DCEEFF]">
                <MapPin className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>
                  {venue.institution} — {venue.isConfirmed ? 'Confirmed Venue' : 'Proposed Venue'}
                </span>
              </p>
              {venue.notes && (
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#92B2D6]">
                  {venue.notes}
                </p>
              )}
              {venue.mapUrl && (
                <a
                  href={venue.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5] uppercase hover:underline"
                >
                  <span>Open Campus Map</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          {/* Right: Editorial Index Rows (No repetitive box grid) */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[#DCEEFF]/12 border-y border-[#DCEEFF]/12">
              {directoryItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex flex-col justify-between gap-4 py-6 transition-colors sm:flex-row sm:items-center"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5]">
                      {item.index}
                    </span>
                    <div>
                      <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF] transition-colors group-hover:text-[#00C8F5]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#92B2D6]">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#DCEEFF] transition-transform group-hover:translate-x-1 group-hover:text-[#00C8F5]">
                    <span>{item.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Conditional People / Sponsors / FAQs Preview (hidden when empty) */}
        {sectionVisibility.judgesAndMentors && people.length > 0 && (
          <div className="mt-16 border-t border-[#DCEEFF]/12 pt-12">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
              Judges, Mentors &amp; Organizers
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {people.map((person) => (
                <div
                  key={person.id}
                  className="border-l-2 border-[#0878F9] pl-4"
                >
                  <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#00C8F5] uppercase">
                    {person.role}
                  </span>
                  <h3 className="mt-1 font-semibold text-[#F7FAFF]">{person.name}</h3>
                  <p className="text-xs text-[#92B2D6]">
                    {person.designation}, {person.organization}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {sectionVisibility.organizersAndSponsors && sponsors.length > 0 && (
          <div className="mt-16 border-t border-[#DCEEFF]/12 pt-12">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
              Sponsors &amp; Institutional Partners
            </h2>
            <div className="mt-6 flex flex-wrap gap-8">
              {sponsors.map((sponsor) => (
                <div key={sponsor.id}>
                  <span className="text-sm font-semibold text-[#F7FAFF]">
                    {sponsor.name}
                  </span>
                  <span className="ml-2 font-[family-name:var(--font-mono)] text-[10px] text-[#92B2D6] uppercase">
                    {sponsor.tier}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {sectionVisibility.faqs && faqs.length > 0 && (
          <div className="mt-16 border-t border-[#DCEEFF]/12 pt-12">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {faqs.slice(0, 4).map((faq) => (
                <div key={faq.id} className="border-t border-[#DCEEFF]/10 pt-4">
                  <h3 className="font-semibold text-[#F7FAFF]">{faq.question}</h3>
                  <p className="mt-2 text-sm text-[#92B2D6]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
