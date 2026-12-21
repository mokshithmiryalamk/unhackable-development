const ITEMS = [
  'CYBERSECURITY',
  'NETWORKING',
  'ARTIFICIAL INTELLIGENCE',
  'KLH UNIVERSITY · DEPT. OF CSE',
  '23 JANUARY 2027',
  'INNOVATE. COMPETE. CONQUER.',
];

/**
 * Quiet single-line architectural ticker strip with edge fade masks.
 */
export function KineticMarquee() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      aria-label="Event highlights ticker"
      className="kinetic-marquee-bar marquee-edge-mask relative overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 py-3.5 select-none"
    >
      <div className="kinetic-marquee-track flex w-max items-center gap-10 pr-10 font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className="inline-flex items-center gap-10 whitespace-nowrap">
            <span>{label}</span>
            <span aria-hidden="true" className="text-[var(--accent-primary)]">
              /
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
