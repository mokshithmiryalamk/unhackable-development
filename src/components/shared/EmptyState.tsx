import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  badgeText?: string;
  actionLabel?: string;
  actionTo?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Clock,
  badgeText = 'Pending Publication',
  actionLabel,
  actionTo,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-12 text-center sm:px-10">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-well)] text-[var(--accent-secondary)]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <span className="mt-4 inline-block font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
        {badgeText}
      </span>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--text-primary)]">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-well)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
