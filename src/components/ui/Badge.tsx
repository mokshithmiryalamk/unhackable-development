import type { ReactNode } from 'react';

export type BadgeTone = 'cyan' | 'electric' | 'emerald' | 'amber' | 'red' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  cyan: 'border-[var(--border-strong)] bg-[var(--bg-well)] text-[var(--accent-secondary)]',
  electric: 'border-[var(--accent-secondary)]/45 bg-[var(--accent-glow)] text-[var(--accent-secondary)]',
  emerald: 'border-[var(--state-success)]/40 bg-[var(--state-success)]/10 text-[var(--state-success)]',
  amber: 'border-[var(--state-warning)]/40 bg-[var(--state-warning)]/10 text-[var(--state-warning)]',
  red: 'border-[var(--state-emergency)]/45 bg-[var(--state-emergency)]/10 text-[var(--state-emergency)]',
  neutral: 'border-[var(--border-hairline)] bg-[var(--bg-well)] text-[var(--text-secondary)]',
};

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider uppercase ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
