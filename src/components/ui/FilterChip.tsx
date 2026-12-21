import type { ButtonHTMLAttributes } from 'react';

interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

/** Token-based filter chip matching the landing-page button language. */
export function FilterChip({
  active = false,
  className = '',
  type = 'button',
  ...props
}: FilterChipProps) {
  return (
    <button
      type={type}
      {...props}
      className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs tracking-[0.06em] uppercase transition-colors ${
        active
          ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
          : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
      } ${className}`}
    />
  );
}
