import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Calendar,
  Clock,
  Layers,
  MapPin,
  Radio,
  Trophy,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { ROUTES } from '@/config/routes';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import type { EventPhase } from '@/types/portal';
import { formatIstDateTime, formatIstTime } from '@/utils/format';

const PHASE_DESCRIPTIONS: Record<EventPhase, string> = {
  before: 'Pre-Event Preparation — Complete registration, review domains, and inspect reporting details.',
  during: 'Competition Live — Track Now & Next activities, active deadlines, and official notices.',
  after: 'Event Concluded — Review published results, highlights, and certificate eligibility.',
};

export function LiveHubPage() {
  const {
    phase,
    phaseTitle,
    currentActivity,
    nextActivity,
    upcomingActivities,
    activeDeadline,
    snapshot,
    isOffline,
  } = useLiveEventState();

  const { event, announcements, problemStatements, results, venue } = snapshot;
  const emergencyAlerts = announcements.filter((a) => a.published && a.priority === 'emergency');
  const pinnedNotices = announcements.filter((a) => a.published && a.priority === 'pinned');
  const latestAnnouncements = announcements.filter((a) => a.published).slice(0, 4);

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={`Live Operations // ${phase.toUpperCase()} PHASE`}
        title="Live Hackathon Hub"
        description={PHASE_DESCRIPTIONS[phase]}
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Emergency Takeover Banner */}
        {emergencyAlerts.map((alert) => (
          <div
            key={alert.id}
            role="alert"
            className="rounded-2xl border border-[var(--state-emergency)]/55 bg-[var(--state-emergency)]/10 p-5"
          >
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-bold tracking-wider text-[var(--state-emergency)] uppercase">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Emergency Operational Alert</span>
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
              {alert.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{alert.body}</p>
          </div>
        ))}

        {/* Top Operational Grid: Countdown + Phase & Sync */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EventCountdown />
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-[var(--panel-shadow)] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
                  Event Lifecycle &amp; Sync
                </span>
                <StatusBadge status={event.status} />
              </div>

              <h2 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]">
                {event.currentRoundLabel}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{phaseTitle}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge tone={isOffline ? 'amber' : 'emerald'}>
                  {isOffline ? (
                    <>
                      <WifiOff className="h-3 w-3" aria-hidden="true" />
                      <span>Offline Cached</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="h-3 w-3" aria-hidden="true" />
                      <span>Synced ({snapshot.source})</span>
                    </>
                  )}
                </Badge>
                <Badge tone="neutral">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>{venue.campusName}</span>
                </Badge>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border-hairline)] pt-4">
              <Link
                to={ROUTES.DISPLAY}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <Radio className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Venue Display Mode</span>
              </Link>
              <Link
                to={ROUTES.SCHEDULE}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <Calendar className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Full Schedule</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Shared Now & Next + Active Deadline Strip */}
        <section aria-label="Now and Next Activities" className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
            <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[var(--accent-secondary)] uppercase">
              Now // Happening Currently
            </span>
            {currentActivity ? (
              <>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                  {currentActivity.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {formatIstTime(currentActivity.startTimeIso)} –{' '}
                  {formatIstTime(currentActivity.endTimeIso)} •{' '}
                  {currentActivity.location ?? venue.campusName}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                No live session running right now. Check Next Up or Schedule for confirmed IST
                timings.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[var(--text-secondary)] uppercase">
              Next // Up Next
            </span>
            {nextActivity ? (
              <>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                  {nextActivity.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {nextActivity.dayLabel} • {formatIstTime(nextActivity.startTimeIso)} •{' '}
                  {nextActivity.location ?? venue.campusName}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Upcoming activities will appear here once the 24-hour schedule is published.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[var(--state-warning)] uppercase">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Active Deadline</span>
            </span>
            {activeDeadline ? (
              <>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                  {activeDeadline.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Due {formatIstDateTime(activeDeadline.startTimeIso)}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Round deadlines are pending official schedule confirmation.
              </p>
            )}
          </div>
        </section>

        {/* Pinned Notices + Upcoming + Announcements */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                <Calendar className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Upcoming Schedule Queue</span>
              </h2>
              <Link
                to={ROUTES.SCHEDULE}
                className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
              >
                Full Schedule →
              </Link>
            </div>

            {upcomingActivities.length === 0 ? (
              <EmptyState
                icon={Calendar}
                badgeText="Schedule Pending"
                title="Upcoming Activities Pending"
                description="Official session timings will appear here automatically once confirmed by organizers."
              />
            ) : (
              <div className="space-y-3">
                {upcomingActivities.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                        {item.dayLabel} • {formatIstTime(item.startTimeIso)}
                      </span>
                      {item.isUpdated && <Badge tone="amber">Time Updated</Badge>}
                    </div>
                    <h3 className="mt-1 font-semibold text-[var(--text-primary)]">{item.title}</h3>
                    {item.location && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.location}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                <Activity className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Pinned &amp; Latest Notices</span>
              </h2>
              <Link
                to={ROUTES.UPDATES}
                className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
              >
                All Updates →
              </Link>
            </div>

            {latestAnnouncements.length === 0 ? (
              <EmptyState
                icon={Radio}
                badgeText="No Notices"
                title="No Announcements Published Yet"
                description="Live organizer announcements will synchronize here in real time."
              />
            ) : (
              <div className="space-y-3">
                {[...pinnedNotices, ...latestAnnouncements]
                  .filter((a, idx, arr) => arr.findIndex((x) => x.id === a.id) === idx)
                  .slice(0, 4)
                  .map((item) => (
                    <article
                      key={item.id}
                      className={`rounded-2xl border p-4 ${
                        item.priority === 'emergency'
                          ? 'border-[var(--state-emergency)]/45 bg-[var(--state-emergency)]/10'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-[family-name:var(--font-mono)] text-[10px] uppercase ${
                            item.priority === 'emergency'
                              ? 'text-[var(--state-emergency)]'
                              : 'text-[var(--accent-secondary)]'
                          }`}
                        >
                          {item.priority}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                          {formatIstDateTime(item.updatedAt)}
                        </span>
                      </div>
                      <h3 className="mt-1 font-semibold text-[var(--text-primary)]">{item.title}</h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.body}</p>
                    </article>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Challenges & Results Status Strip */}
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to={ROUTES.CHALLENGES}
            className="flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
          >
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                Competition Domains
              </span>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">
                {problemStatements.length > 0
                  ? `${problemStatements.length} Problem Statements Published`
                  : 'Problem Statements Pending Official Release'}
              </p>
            </div>
            <Layers className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
          </Link>

          <Link
            to={ROUTES.RESULTS}
            className="flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
          >
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                Results Status
              </span>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">
                {results.length > 0
                  ? `${results.length} Round Entries Published`
                  : 'Standings Awaiting Evaluation'}
              </p>
            </div>
            <Trophy className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

export default LiveHubPage;
