import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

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

  if (!current) return null;

  return (
    <div
      aria-label="Latest Announcements"
      className={`border-y ${
        isEmergency
          ? 'border-[#EF4444]/40 bg-[#EF4444]/10'
          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/70'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className={`shrink-0 font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.16em] uppercase ${
              isEmergency ? 'text-red-400' : 'text-[var(--accent-secondary)]'
            }`}
          >
            {isEmergency ? '[ALERT]' : '[NOTICE]'}
          </span>

          <p className="min-w-0 truncate text-xs font-medium text-[var(--text-primary)] sm:text-sm">
            {current.title}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {count > 1 && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume announcement rotation' : 'Pause announcement rotation'}
              className="inline-flex h-6 w-6 items-center justify-center border border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {isPaused ? (
                <Play className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          )}

          <Link
            to={ROUTES.UPDATES}
            className="inline-flex items-center gap-1 whitespace-nowrap font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--accent-secondary)]"
          >
            <span>Updates</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
