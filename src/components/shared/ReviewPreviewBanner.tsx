import { Sparkles } from 'lucide-react';
import { appEnv } from '@/config/env';

export function ReviewPreviewBanner() {
  if (!appEnv.isReviewMode) return null;

  return (
    <div
      role="region"
      aria-label="Event Notice"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-well)] px-4 py-1.5 text-[11px] text-[var(--text-secondary)]"
    >
      <div className="mx-auto max-w-7xl text-center leading-snug">
        <span className="inline">
          <Sparkles
            className="mr-1.5 inline-block h-3 w-3 align-[-2px] text-[var(--accent-secondary)]"
            aria-hidden="true"
          />
          <strong className="font-semibold text-[var(--text-primary)]">UNHACKABLE 2027</strong>
          <span className="mx-1.5 opacity-40">·</span>
          <span>Registrations are OPEN · 23 January 2027 · KLH University, Aziz Nagar</span>
        </span>
      </div>
    </div>
  );
}
