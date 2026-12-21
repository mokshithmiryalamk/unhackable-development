const ITEMS = [
  'CYBERSECURITY',
  'NETWORKING',
  'ARTIFICIAL INTELLIGENCE',
  '₹30,000+ PRIZE POOL',
  '23 JANUARY 2027',
  'KLH UNIVERSITY · AZIZ NAGAR',
  'REGISTRATIONS OPEN',
  'SOLO OR 2–4 MEMBERS',
];

/**
 * Full-width infinite kinetic festival marquee ticker.
 * Pauses cleanly on hover and respects prefers-reduced-motion via CSS.
 */
export function KineticMarquee() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      aria-label="Event highlights ticker"
      className="kinetic-marquee-bar relative overflow-hidden border-y border-[#00E5FF]/25 bg-[#0878F9] py-3 text-[#F8FAFC] select-none"
    >
      <div className="kinetic-marquee-track flex w-max items-center gap-8 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.22em] uppercase sm:text-sm">
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className="inline-flex items-center gap-8 whitespace-nowrap">
            <span>{label}</span>
            <span aria-hidden="true" className="text-[#05070B]/70">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
