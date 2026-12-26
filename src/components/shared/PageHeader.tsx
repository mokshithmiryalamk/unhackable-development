interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
}

/**
 * Editorial page masthead using the same obsidian/steel/sapphire tokens,
 * display typography and quiet dot-grid atmosphere as the landing hero.
 */
export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div
        aria-hidden="true"
        className="dot-matrix pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-8%] h-72 w-72 rounded-full bg-[var(--accent-glow)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-16 lg:px-8">
        {eyebrow && (
          <div className="flex items-center gap-2.5">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--accent-pulse)]"
              aria-hidden="true"
            />
            <span className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.2em] text-[var(--accent-secondary)] uppercase">
              {eyebrow}
            </span>
          </div>
        )}

        <div className={`${eyebrow ? 'mt-5' : ''} grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-8`}>
          <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[0.96] font-semibold tracking-[-0.04em] text-[var(--text-primary)] sm:text-5xl lg:col-span-7 lg:text-6xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base lg:col-span-5">
            {description}
          </p>
        </div>
      </div>
    </header>
  );
}
