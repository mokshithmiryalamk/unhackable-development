import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, BellOff, CheckCheck, Pin } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { preferencesService } from '@/services/preferencesService';
import { pushService, type PushStatus } from '@/services/pushService';
import { formatIstDateTime } from '@/utils/format';

export function NotificationCentre() {
  const { snapshot } = usePortalContent();
  const announcements = snapshot.announcements.filter((a) => a.published);
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(() =>
    preferencesService.getReadNoticeIds(),
  );
  const [pushStatus, setPushStatus] = useState<PushStatus | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = announcements.filter((a) => !readIds.includes(a.id)).length;

  useEffect(() => {
    void pushService.getStatus().then(setPushStatus);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleMarkRead = (id: string) => {
    setReadIds(preferencesService.markNoticeRead(id));
  };

  const handleMarkAllRead = () => {
    setReadIds(
      preferencesService.markAllNoticesRead(announcements.map((a) => a.id)),
    );
  };

  const handleTogglePush = async () => {
    if (!pushStatus) return;
    const next = pushStatus.subscribed
      ? await pushService.unsubscribe()
      : await pushService.subscribe();
    setPushStatus(next);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
      >
        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--cta-bg)] px-1 font-[family-name:var(--font-mono)] text-[9px] font-bold text-[var(--cta-ink)] ring-2 ring-[var(--bg-canvas)]">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notification Centre"
          className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 shadow-[var(--panel-shadow)] sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                Notification Centre
              </h2>
              <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                {unreadCount} unread of {announcements.length} published
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {announcements.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
                No published announcements yet.
              </p>
            ) : (
              announcements.map((item) => {
                const isRead = readIds.includes(item.id);
                const isEmergency = item.priority === 'emergency';
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 transition-colors ${
                      isEmergency
                        ? 'border-[var(--state-emergency)]/40 bg-[var(--state-emergency)]/10'
                        : isRead
                          ? 'border-[var(--border-hairline)] bg-[var(--bg-well)] opacity-70'
                          : 'border-[var(--border-strong)] bg-[var(--bg-well)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase ${
                          isEmergency
                            ? 'text-[var(--state-emergency)]'
                            : 'text-[var(--accent-secondary)]'
                        }`}
                      >
                        {isEmergency ? (
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        ) : item.priority === 'pinned' ? (
                          <Pin className="h-3 w-3" aria-hidden="true" />
                        ) : null}
                        {item.priority}
                      </span>
                      {!isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(item.id)}
                          className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-secondary)] hover:text-[var(--accent-secondary)]"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.body}
                    </p>
                    <time className="mt-1.5 block font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                      {formatIstDateTime(item.updatedAt)}
                    </time>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
            {pushStatus?.supported ? (
              <button
                type="button"
                onClick={() => void handleTogglePush()}
                className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent-secondary)]"
              >
                {pushStatus.subscribed ? (
                  <>
                    <BellOff className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                    <span>Mute Alerts</span>
                  </>
                ) : (
                  <>
                    <Bell className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                    <span>Enable Alerts</span>
                  </>
                )}
              </button>
            ) : (
              <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                Push unsupported
              </span>
            )}

            <Link
              to={ROUTES.UPDATES}
              onClick={() => setOpen(false)}
              className="font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[var(--accent-secondary)] hover:underline"
            >
              View All →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
