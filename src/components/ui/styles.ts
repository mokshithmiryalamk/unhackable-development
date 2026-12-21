/** Shared Tailwind class strings aligned with the landing-page token system. */

export const PAGE_SHELL = 'mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-8';

export const CARD =
  'rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]';

export const CARD_INTERACTIVE = `${CARD} transition-colors hover:border-[var(--border-strong)]`;

export const EYEBROW =
  'font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.18em] text-[var(--accent-secondary)] uppercase';

export const SECTION_LABEL =
  'font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase';

export const META =
  'font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[var(--text-muted)] uppercase';

export const INPUT =
  'w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--border-strong)] focus:outline-none';

export const SELECT =
  'rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)] transition-colors focus:border-[var(--border-strong)] focus:outline-none';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.1em] text-[var(--cta-ink)] uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50';

export const BTN_OUTLINE =
  'inline-flex items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.08em] text-[var(--text-primary)] uppercase transition-colors hover:bg-[var(--bg-well)]';

export const LINK_ACCENT =
  'inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline';
