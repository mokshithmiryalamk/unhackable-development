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
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 shadow-[var(--panel-shadow)] sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>{venue.institution}</span>
              </span>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--text-primary)]">
                {venue.campusName}
              </h2>
              {venue.addressLine && (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{venue.addressLine}</p>
              )}
              {venue.notes && (
                <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)]">{venue.notes}</p>
              )}
            </div>

            {venue.mapUrl && (
              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90"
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
          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                  Interactive Campus Orientation
                </span>
                <h2
                  id="schematic-map-heading"
                  className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]"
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

          <p className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>
              Interactive schematic layout illustrating key event zones. Select any
              node on the diagram to inspect live organizer-configured zone details.
              Final room numbers will be published once confirmed.
            </span>
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            {/* Clean Non-Overlapping Architectural Zone Grid */}
            <div className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-well)] p-4 sm:p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45 cyber-grid-pattern"
              />
              <div className="relative z-10 grid gap-3 sm:grid-cols-2">
                {zones.map((zone, idx) => {
                  const isSelected = zone.id === activeZone.id;
                  const isFullSpan = idx === zones.length - 1;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setActiveZoneId(zone.id)}
                      className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-200 ${
                        isFullSpan ? 'sm:col-span-2' : ''
                      } ${
                        isSelected
                          ? 'border-[var(--border-strong)] bg-[var(--accent-glow)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase ${
                            isSelected
                              ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                              : 'bg-[var(--bg-well)] text-[var(--accent-secondary)]'
                          }`}
                        >
                          {zone.code}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-[9px] tracking-wider text-[var(--text-muted)] uppercase">
                          {zone.status}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                          {zone.name}
                        </span>
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full transition ${
                            isSelected
                              ? 'bg-[var(--accent-pulse)]'
                              : 'bg-[var(--border-strong)] group-hover:bg-[var(--accent-secondary)]'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                <span>FLOW: Z-01 CHECK-IN → Z-02 HACKING BAYS → Z-05 STAGE</span>
                <span className="text-[var(--accent-secondary)]">KLH AZIZ NAGAR</span>
              </div>
            </div>

            {/* Selected Zone Inspector */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-well)] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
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
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                  {activeZone.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeZone.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-4">
                {zones.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setActiveZoneId(z.id)}
                    className={`rounded-md px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] transition-colors ${
                      z.id === activeZone.id
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                        : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
              >
                <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[var(--accent-secondary)] uppercase">
                  {item.label}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7">
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Campus Logistics Pending</span>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Exact reporting halls, competition bays, help desk numbers, and food area
              details will appear here once confirmed by KLH University organizers.
            </p>
          </div>
        )}

        {venue.emergencyContact && (
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <Phone className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                On-Campus Emergency Contact
              </span>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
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
