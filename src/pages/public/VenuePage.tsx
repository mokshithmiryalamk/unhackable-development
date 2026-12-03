import { ArrowUpRight, Compass, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';

export function VenuePage() {
  const { snapshot } = usePortalContent();
  const { venue, event } = snapshot;

  const detailItems = [
    { label: 'Reporting Location', value: venue.reportingLocation },
    { label: 'Competition Areas', value: venue.competitionAreas },
    { label: 'Food & Refreshments', value: venue.foodAreas },
    { label: 'Help Desk', value: venue.helpDeskInfo },
  ].filter((item) => Boolean(item.value));

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={venue.isConfirmed ? 'Confirmed Campus Venue' : 'Proposed Venue'}
        title="Venue & Campus Guide"
        description={`Location, reporting areas, and campus logistics for ${event.name} at ${venue.institution}.`}
      />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-7 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>{venue.institution}</span>
              </span>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF]">
                {venue.campusName}
              </h2>
              {venue.addressLine && (
                <p className="mt-2 text-sm text-[#DCEEFF]/85">{venue.addressLine}</p>
              )}
              {venue.notes && (
                <p className="mt-3 max-w-2xl text-sm text-[#93B4D8]">{venue.notes}</p>
              )}
            </div>

            {venue.mapUrl && (
              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#0878F9] px-4 py-2.5 text-xs font-semibold text-[#F7FAFF] hover:bg-[#00C8F5] hover:text-[#020817]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Open Directions</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {detailItems.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {detailItems.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] p-6"
              >
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                  {item.label}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-[#DCEEFF]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#DCEEFF]/12 bg-[#04173A] p-7">
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Campus Logistics Pending</span>
            </div>
            <p className="mt-2 text-sm text-[#93B4D8]">
              Exact reporting halls, competition bays, help desk numbers, and food area
              details will appear here once confirmed by KLH University organizers.
            </p>
          </div>
        )}

        {venue.emergencyContact && (
          <div className="flex items-center gap-3 rounded-xl border border-[#00C8F5]/30 bg-[#062453]/40 p-5">
            <Phone className="h-5 w-5 text-[#00C8F5]" aria-hidden="true" />
            <div>
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                On-Campus Emergency Contact
              </span>
              <p className="text-sm font-semibold text-[#F7FAFF]">
                {venue.emergencyContact}
              </p>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default VenuePage;
