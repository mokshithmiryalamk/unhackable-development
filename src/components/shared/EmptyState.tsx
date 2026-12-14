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
    <div className="border-y border-[#DCEEFF]/15 px-6 py-10 text-center sm:px-10">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-[#00C8F5]/25 bg-[#03122E] text-[#00C8F5]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <span className="mt-4 inline-block font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-widest text-[#00C8F5] uppercase">
        {badgeText}
      </span>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[#F7FAFF]">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#92B2D6]">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
