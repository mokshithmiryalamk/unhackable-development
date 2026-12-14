interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#020817] py-12 sm:py-16">
      {/* Subtle atmospheric glow + restrained fiber-optic SVG accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--gradient-stage-beam)' }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        fill="none"
      >
        <path
          d="M-60 145 C 260 65, 580 165, 920 95 C 1140 50, 1300 95, 1500 60"
          stroke="#0878F9"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <path
          d="M-60 162 C 300 95, 620 175, 960 112 C 1180 72, 1320 118, 1500 84"
          stroke="#00C8F5"
          strokeOpacity="0.28"
          strokeWidth="1.1"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00C8F5]" aria-hidden="true" />
          <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
            {eyebrow}
          </span>
        </div>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[#F7FAFF] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#DCEEFF]/85 sm:text-lg">
          {description}
        </p>
      </div>
    </div>
  );
}
