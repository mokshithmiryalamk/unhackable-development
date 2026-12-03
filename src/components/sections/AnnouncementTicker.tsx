import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Megaphone, Pause, Pin, Play } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatIstDateTime } from '@/utils/format';

export function AnnouncementTicker() {
  const { snapshot } = usePortalContent();
  const announcements = snapshot.announcements;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = announcements.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  const current = announcements[safeIndex];
  const isEmergency = current?.priority === 'emergency';
  const isPinned = current?.priority === 'pinned';

  return (
    <div
      aria-label="Latest Announcements"
      className={`border-b ${
        isEmergency
          ? 'border-[#EF4444]/40 bg-[#EF4444]/10'
          : 'border-[#DCEEFF]/12 bg-[#04173A]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        {current ? (
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-wider uppercase ${
                isEmergency
                  ? 'bg-[#EF4444]/20 text-red-200'
                  : isPinned
                    ? 'bg-[#0878F9]/20 text-[#00C8F5]'
                    : 'bg-[#062453] text-[#DCEEFF]'
              }`}
            >
              {isEmergency ? (
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              ) : isPinned ? (
                <Pin className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Megaphone className="h-3 w-3" aria-hidden="true" />
              )}
              {isEmergency
                ? 'Emergency'
                : isPinned
                  ? 'Pinned Notice'
                  : snapshot.source === 'remote'
                    ? 'Live Update'
                    : 'Portal Notice'}
            </span>

            <p className="min-w-0 flex-1 truncate text-sm text-[#DCEEFF]">
              <strong className="font-semibold text-[#F7FAFF]">{current.title}:</strong>{' '}
              <span className="text-[#92B2D6]">{current.body}</span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-[#92B2D6]">
            No official announcements published yet. Check back for organizer updates.
          </p>
        )}

        <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
          {current && (
            <span className="hidden font-[family-name:var(--font-mono)] text-[11px] text-[#92B2D6] lg:inline">
              {formatIstDateTime(current.updatedAt)}
            </span>
          )}

          {count > 1 && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume announcement rotation' : 'Pause announcement rotation'}
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#DCEEFF]/15 text-[#DCEEFF] hover:border-[#00C8F5]/50 hover:text-[#00C8F5]"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}

          <Link
            to={ROUTES.UPDATES}
            className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[#00C8F5] hover:underline"
          >
            <span>All Updates</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
