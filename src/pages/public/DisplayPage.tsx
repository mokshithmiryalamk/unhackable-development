import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Maximize2, Minimize2, ArrowLeft } from 'lucide-react';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatIstDateTime, formatIstTime } from '@/utils/format';

export function DisplayPage() {
  const { snapshot } = usePortalContent();
  const { event, timer, display, announcements, schedule } = snapshot;
  const [isFullscreen, setIsFullscreen] = useState(false);

  const emergencyAlert = announcements.find(
    (a) => a.published && a.priority === 'emergency',
  );
  const upcoming = schedule.filter((s) => s.status !== 'completed').slice(0, 4);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen denied or unsupported.
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-canvas)] p-6 text-[var(--text-primary)] sm:p-10">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div className="flex items-center gap-4">
          <span className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight sm:text-3xl">
            {event.name}
          </span>
          <StatusBadge status={event.status} />
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={ROUTES.LIVE}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exit Display</span>
          </Link>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Emergency Takeover */}
      {display.emergencyTakeoverEnabled && emergencyAlert ? (
        <main className="my-auto rounded-2xl border-2 border-[var(--state-emergency)] bg-[var(--state-emergency)]/10 p-10 text-center">
          <AlertTriangle
            className="mx-auto h-14 w-14 text-[var(--state-emergency)]"
            aria-hidden="true"
          />
          <span className="mt-4 inline-block font-[family-name:var(--font-mono)] text-sm font-bold tracking-widest text-[var(--state-emergency)] uppercase">
            Emergency Venue Notice
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold sm:text-6xl">
            {emergencyAlert.title}
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-xl text-[var(--text-secondary)]">
            {emergencyAlert.body}
          </p>
        </main>
      ) : (
        <main className="my-auto grid gap-8 py-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="font-[family-name:var(--font-mono)] text-xs tracking-widest text-[var(--accent-secondary)] uppercase">
              Active Round: {timer.currentRoundLabel || event.currentRoundLabel}
            </div>
            <EventCountdown />

            {announcements.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
                <h2 className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[var(--accent-secondary)] uppercase">
                  Latest Announcement
                </h2>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">
                  {announcements[0].title}
                </p>
                <p className="mt-1 text-base text-[var(--text-secondary)]">
                  {announcements[0].body}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
            <h2 className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[var(--accent-secondary)] uppercase">
              Upcoming Timeline (IST)
            </h2>
            {upcoming.length === 0 ? (
              <p className="mt-6 text-sm text-[var(--text-secondary)]">
                Awaiting confirmed schedule sessions from organizers.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
                {upcoming.map((item) => (
                  <li key={item.id} className="py-3.5">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)]">
                      {formatIstTime(item.startTimeIso)} IST
                    </span>
                    <p className="mt-0.5 text-lg font-semibold">{item.title}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </main>
      )}

      {/* Footer Telemetry */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
        <span>{display.bannerMessage ?? `${event.name} — ${event.venueName}`}</span>
        <span>Last Sync: {formatIstDateTime(snapshot.lastUpdatedAt)}</span>
      </footer>
    </div>
  );
}

export default DisplayPage;
