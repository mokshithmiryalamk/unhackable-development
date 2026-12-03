import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, Calendar, Layers, Radio, Trophy } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { computeMultiStageTimer } from '@/utils/countdown';
import { formatIstDateTime, formatIstTime } from '@/utils/format';

const PHASE_DESCRIPTIONS = {
  before: 'Pre-Event Preparation — Review tracks, guidelines, and venue details.',
  during: 'Hackathon Active — Follow live announcements, current round, and schedule.',
  after: 'Event Concluded — View published results, highlights, and gallery.',
} as const;

export function LiveHubPage() {
  const { snapshot } = usePortalContent();
  const { event, timer, announcements, schedule, problemStatements, results } = snapshot;

  const timerState = computeMultiStageTimer(event, timer);
  const emergencyAlerts = announcements.filter(
    (a) => a.published && a.priority === 'emergency',
  );
  const currentActivity = schedule.find((s) => s.status === 'ongoing' || s.isCurrentRound);
  const upcomingActivities = schedule.filter((s) => s.status === 'upcoming').slice(0, 3);
  const latestAnnouncements = announcements.slice(0, 4);

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={`Live Operations // ${timerState.phase.toUpperCase()} PHASE`}
        title="Live Hackathon Hub"
        description={PHASE_DESCRIPTIONS[timerState.phase]}
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Emergency Takeover Banner */}
        {emergencyAlerts.map((alert) => (
          <div
            key={alert.id}
            role="alert"
            className="rounded-xl border border-[#EF4444]/60 bg-[#EF4444]/15 p-5"
          >
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-bold text-red-200 uppercase">
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" aria-hidden="true" />
              <span>Emergency Alert</span>
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
              {alert.title}
            </h2>
            <p className="mt-1 text-sm text-red-100">{alert.body}</p>
          </div>
        ))}

        {/* Top Status & Countdown Row */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                <Activity className="h-4 w-4" aria-hidden="true" />
                <span>Event Lifecycle</span>
              </span>
              <StatusBadge status={event.status} />
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                <dt className="text-[#93B4D8]">Current Phase</dt>
                <dd className="font-semibold text-[#F7FAFF] capitalize">
                  {timerState.phase} Hackathon
                </dd>
              </div>
              <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                <dt className="text-[#93B4D8]">Current Round</dt>
                <dd className="font-semibold text-[#F7FAFF]">
                  {timer.currentRoundLabel || event.currentRoundLabel}
                </dd>
              </div>
              <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                <dt className="text-[#93B4D8]">Sync Mode</dt>
                <dd className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                  {snapshot.source}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#93B4D8]">Last Synchronized</dt>
                <dd className="font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF]">
                  {formatIstDateTime(snapshot.lastUpdatedAt)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <EventCountdown />
          </div>
        </div>

        {/* Active & Upcoming Schedule + Announcements */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                <Calendar className="h-5 w-5 text-[#00C8F5]" aria-hidden="true" />
                <span>Current &amp; Upcoming Schedule</span>
              </h2>
              <Link
                to={ROUTES.SCHEDULE}
                className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
              >
                Full Schedule →
              </Link>
            </div>

            {currentActivity ? (
              <div className="rounded-xl border border-[#00C8F5]/45 bg-[#062453]/45 p-5">
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#00C8F5] uppercase">
                  Ongoing Now
                </span>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                  {currentActivity.title}
                </h3>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF]">
                  {formatIstTime(currentActivity.startTimeIso)} –{' '}
                  {formatIstTime(currentActivity.endTimeIso)} IST
                </p>
              </div>
            ) : null}

            {upcomingActivities.length > 0 ? (
              <ul className="divide-y divide-[#DCEEFF]/12 rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] px-5">
                {upcomingActivities.map((item) => (
                  <li key={item.id} className="py-4">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                      {formatIstTime(item.startTimeIso)} IST
                    </span>
                    <p className="mt-0.5 font-semibold text-[#F7FAFF]">{item.title}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={Calendar}
                badgeText="Schedule Pending"
                title="No Confirmed Sessions Yet"
                description="Live schedule activities will appear here once published by organizers."
              />
            )}
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                <Radio className="h-5 w-5 text-[#00C8F5]" aria-hidden="true" />
                <span>Latest Announcements</span>
              </h2>
              <Link
                to={ROUTES.UPDATES}
                className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
              >
                All Updates →
              </Link>
            </div>

            {latestAnnouncements.length === 0 ? (
              <EmptyState
                icon={Radio}
                badgeText="Quiet Feed"
                title="No Announcements Published"
                description="Organizer announcements and emergency advisories will stream here."
              />
            ) : (
              <div className="space-y-3">
                {latestAnnouncements.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#00C8F5] uppercase">
                        {item.priority}
                      </span>
                      <time className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8]">
                        {formatIstDateTime(item.updatedAt)}
                      </time>
                    </div>
                    <h3 className="mt-1 font-semibold text-[#F7FAFF]">{item.title}</h3>
                    <p className="mt-1 text-xs text-[#93B4D8]">{item.body}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Phase-Specific Highlights */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                <Layers className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Released Problem Statements</span>
              </h2>
              <Link
                to={ROUTES.CHALLENGES}
                className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
              >
                Explore →
              </Link>
            </div>
            <p className="mt-2 text-sm text-[#93B4D8]">
              {problemStatements.length > 0
                ? `${problemStatements.length} problem statement(s) published.`
                : 'Problem statements have not been released yet.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                <Trophy className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Published Results</span>
              </h2>
              <Link
                to={ROUTES.RESULTS}
                className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
              >
                Standings →
              </Link>
            </div>
            <p className="mt-2 text-sm text-[#93B4D8]">
              {results.length > 0
                ? `${results.length} shortlist/result entries published.`
                : 'Shortlists and winners will appear after evaluation.'}
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export default LiveHubPage;
