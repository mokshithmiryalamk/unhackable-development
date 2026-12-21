import type { EventLifecycleStatus } from '@/types/portal';

const STATUS_CONFIG: Record<
  EventLifecycleStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  upcoming: {
    label: 'Upcoming',
    dotClass: 'bg-[var(--accent-pulse)]',
    badgeClass: 'border-[var(--border-strong)] bg-[var(--bg-well)] text-[var(--text-primary)]',
  },
  live: {
    label: 'Event Live',
    dotClass: 'bg-[var(--state-success)]',
    badgeClass:
      'border-[var(--state-success)]/40 bg-[var(--state-success)]/10 text-[var(--state-success)]',
  },
  judging: {
    label: 'Judging in Progress',
    dotClass: 'bg-[var(--state-warning)]',
    badgeClass:
      'border-[var(--state-warning)]/40 bg-[var(--state-warning)]/10 text-[var(--state-warning)]',
  },
  completed: {
    label: 'Completed',
    dotClass: 'bg-[var(--text-muted)]',
    badgeClass: 'border-[var(--border-hairline)] bg-[var(--bg-well)] text-[var(--text-secondary)]',
  },
  paused: {
    label: 'Paused',
    dotClass: 'bg-[var(--state-warning)]',
    badgeClass:
      'border-[var(--state-warning)]/40 bg-[var(--state-warning)]/10 text-[var(--state-warning)]',
  },
};

export function StatusBadge({ status }: { status: EventLifecycleStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium tracking-wide uppercase ${config.badgeClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
}
