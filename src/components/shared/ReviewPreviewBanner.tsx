import { FlaskConical, Sparkles } from 'lucide-react';
import { appEnv } from '@/config/env';

export function ReviewPreviewBanner() {
  if (!appEnv.isReviewMode) return null;

  return (
    <div
      role="region"
      aria-label="Event Notice"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-well)] px-4 py-1.5 text-[11px] text-[var(--text-secondary)]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center">
        <Sparkles className="h-3 w-3 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-[var(--text-primary)]">UNHACKABLE 2027</strong>
          <span className="mx-1.5 opacity-40">·</span>
          <span>Registrations are OPEN · 23 January 2027 · KLH University, Aziz Nagar</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[9px] tracking-wider text-[var(--accent-secondary)] uppercase">
          <FlaskConical className="h-2.5 w-2.5" aria-hidden="true" />
          Preview Mode
        </span>
      </div>
    </div>
  );
}
