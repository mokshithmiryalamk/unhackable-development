import { Sparkles } from 'lucide-react';
import { appEnv } from '@/config/env';

export function ReviewPreviewBanner() {
  if (!appEnv.isReviewMode) return null;

  return (
    <div
      role="region"
      aria-label="Event Notice"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 py-2 text-[11px] text-[var(--text-secondary)]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
        <Sparkles className="hidden h-3 w-3 shrink-0 text-[var(--accent-pulse)] sm:block" aria-hidden="true" />
        <p className="leading-snug whitespace-nowrap">
          <strong className="font-semibold text-[var(--text-primary)]">Registrations open</strong>
          <span className="mx-1.5 opacity-35">·</span>
          <span>24h sprint · 1–4 builders</span>
        </p>
      </div>
    </div>
  );
}
