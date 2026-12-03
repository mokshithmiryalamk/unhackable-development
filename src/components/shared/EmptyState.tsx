import type { LucideIcon } from 'lucide-react';
import { Clock } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  badgeText?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Clock,
  badgeText = 'Pending Publication',
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-[#DCEEFF]/12 bg-[#062453]/30 p-8 text-center sm:p-10">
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
    </div>
  );
}
