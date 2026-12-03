import type { EventLifecycleStatus } from '@/types/portal';

const STATUS_CONFIG: Record<
  EventLifecycleStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  upcoming: {
    label: 'Upcoming',
    dotClass: 'bg-[#00C8F5]',
    badgeClass: 'border-[#00C8F5]/35 bg-[#00C8F5]/10 text-[#DCEEFF]',
  },
  live: {
    label: 'Event Live',
    dotClass: 'bg-[#10B981]',
    badgeClass: 'border-[#10B981]/40 bg-[#10B981]/15 text-emerald-200',
  },
  judging: {
    label: 'Judging in Progress',
    dotClass: 'bg-[#F59E0B]',
    badgeClass: 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-amber-200',
  },
  completed: {
    label: 'Completed',
    dotClass: 'bg-[#92B2D6]',
    badgeClass: 'border-[#DCEEFF]/25 bg-[#062453]/60 text-[#DCEEFF]',
  },
  paused: {
    label: 'Paused',
    dotClass: 'bg-[#F59E0B]',
    badgeClass: 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-amber-200',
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
