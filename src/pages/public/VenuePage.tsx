import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Info,
  Layers,
  MapPin,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { usePortalContent } from '@/hooks/usePortalContent';

type ZoneId = 'reporting' | 'hacking' | 'helpdesk' | 'dining' | 'auditorium';

export function VenuePage() {
  const { snapshot } = usePortalContent();
  const { venue, event } = snapshot;
  const [activeZoneId, setActiveZoneId] = useState<ZoneId>('reporting');

  const zones = useMemo(
    () => [
      {
        id: 'reporting' as const,
        code: 'Z-01',
        name: 'Reporting & Check-In Gate',
        x: '14%',
        y: '28%',
        status: venue.reportingLocation ? 'Configured' : 'Pending',
        description:
          venue.reportingLocation ||
          'Primary check-in lobby for QR Digital Pass scanning and ID verification. Exact hall number pending confirmation.',
      },
      {
        id: 'hacking' as const,
        code: 'Z-02',
        name: 'Competition & Hacking Bays',
        x: '52%',
        y: '24%',
        status: venue.competitionAreas ? 'Configured' : 'Pending',
        description:
          venue.competitionAreas ||
          'Dedicated power, high-speed Wi-Fi, and team tables across Cybersecurity, Networking, and AI tracks.',
      },
      {
        id: 'helpdesk' as const,
        code: 'Z-03',
        name: 'Help Desk & Ops Counter',
        x: '24%',
        y: '68%',
        status: venue.helpDeskInfo ? 'Configured' : 'Pending',
        description:
          venue.helpDeskInfo ||
          'On-campus organizer desk for badge issues, network troubleshooting, and emergency assistance.',
      },
      {
        id: 'dining' as const,
        code: 'Z-04',
        name: 'Food & Refreshments Zone',
        x: '76%',
        y: '64%',
        status: venue.foodAreas ? 'Configured' : 'Pending',
        description:
          venue.foodAreas ||
          'Scheduled meal and hydration station area; final catering hall assignments will be posted here.',
      },
      {
        id: 'auditorium' as const,
        code: 'Z-05',
        name: 'Opening & Judging Stage',
        x: '60%',
        y: '74%',
        status: venue.isConfirmed ? 'Confirmed' : 'Schematic',
        description:
          'Main assembly hall for opening ceremony, mentor briefings, final pitch demos, and awards.',
      },
    ],
    [venue]
  );

  const activeZone = zones.find((z) => z.id === activeZoneId) ?? zones[0];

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

        {/* Interactive Schematic Campus Map Demonstration */}
        <section
          aria-labelledby="schematic-map-heading"
          className="rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-[#00C8F5]" aria-hidden="true" />
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                  Interactive Campus Orientation
                </span>
                <h2
                  id="schematic-map-heading"
                  className="font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]"
                >
                  Schematic Campus Map Demonstration
                </h2>
              </div>
            </div>
            <Badge tone={venue.isConfirmed ? 'emerald' : 'amber'}>
              {venue.isConfirmed
                ? 'Confirmed Campus Layout'
                : 'Schematic Demonstration — Exact Halls Pending'}
            </Badge>
          </div>

          <p className="mt-3 flex items-start gap-2 rounded-lg border border-[#DCEEFF]/10 bg-[#020817]/60 px-3.5 py-2.5 text-xs text-[#93B4D8]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
            <span>
              Interactive schematic layout illustrating key event zones. Select any
              node on the diagram to inspect live organizer-configured zone details.
              Final room numbers will be published once confirmed.
            </span>
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            {/* Schematic Blueprint Canvas */}
            <div className="relative h-72 overflow-hidden rounded-xl border border-[#00C8F5]/25 bg-[#020817] sm:h-80">
              <svg
                viewBox="0 0 600 320"
                className="h-full w-full opacity-55"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id="campus-grid"
                    width="30"
                    height="30"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 30 0 L 0 0 0 30"
                      fill="none"
                      stroke="#00C8F5"
                      strokeOpacity="0.14"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="600" height="320" fill="url(#campus-grid)" />
                {/* Schematic Campus Corridors & Blocks */}
                <rect
                  x="40"
                  y="36"
                  width="170"
                  height="95"
                  rx="8"
                  fill="#03122E"
                  stroke="#0878F9"
                  strokeOpacity="0.45"
                />
                <rect
                  x="250"
                  y="28"
                  width="290"
                  height="115"
                  rx="8"
                  fill="#03122E"
                  stroke="#00C8F5"
                  strokeOpacity="0.4"
                />
                <rect
                  x="55"
                  y="180"
                  width="180"
                  height="100"
                  rx="8"
                  fill="#03122E"
                  stroke="#0878F9"
                  strokeOpacity="0.45"
                />
                <rect
                  x="280"
                  y="175"
                  width="260"
                  height="110"
                  rx="8"
                  fill="#03122E"
                  stroke="#00C8F5"
                  strokeOpacity="0.4"
                />
                <path
                  d="M 125 131 L 125 180 M 210 85 L 250 85 M 390 143 L 390 175"
                  stroke="#00C8F5"
                  strokeDasharray="4 4"
                  strokeOpacity="0.5"
                />
              </svg>

              {zones.map((zone) => {
                const isSelected = zone.id === activeZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    style={{ left: zone.x, top: zone.y }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold transition ${
                      isSelected
                        ? 'z-10 border-[#00C8F5] bg-[#0878F9] text-[#F7FAFF] shadow-lg shadow-[#00C8F5]/20'
                        : 'border-[#DCEEFF]/25 bg-[#03122E]/95 text-[#DCEEFF] hover:border-[#00C8F5]'
                    }`}
                  >
                    <span className="text-[#00C8F5]">{zone.code}</span>{' '}
                    <span className="hidden sm:inline">{zone.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Zone Inspector */}
            <div className="flex flex-col justify-between rounded-xl border border-[#DCEEFF]/15 bg-[#020817]/70 p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                    Zone {activeZone.code}
                  </span>
                  <Badge
                    tone={
                      activeZone.status === 'Confirmed' ||
                      activeZone.status === 'Configured'
                        ? 'emerald'
                        : 'amber'
                    }
                  >
                    {activeZone.status}
                  </Badge>
                </div>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                  {activeZone.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#93B4D8]">
                  {activeZone.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[#DCEEFF]/10 pt-4">
                {zones.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setActiveZoneId(z.id)}
                    className={`rounded-md px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] ${
                      z.id === activeZone.id
                        ? 'bg-[#0878F9] text-[#F7FAFF]'
                        : 'bg-[#03122E] text-[#93B4D8] hover:text-[#F7FAFF]'
                    }`}
                  >
                    {z.code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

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
