import { usePortalContent } from '@/hooks/usePortalContent';

export function OrganizingLeadershipSection() {
  const { snapshot } = usePortalContent();
  const leadership = snapshot.people.filter((p) => p.published && p.role === 'faculty');

  if (leadership.length === 0) return null;

  return (
    <section
      id="leadership"
      aria-labelledby="leadership-heading"
      className="scroll-mt-24 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--accent-secondary)] uppercase">
              04 // Organizing Leadership
            </span>
            <h2
              id="leadership-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
            >
              KLH University Faculty Committee
            </h2>
          </div>
          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)] uppercase">
            Department of CSE
          </p>
        </div>

        <dl className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {leadership.map((person) => (
            <div
              key={person.id}
              className="border-l-2 border-[var(--border-strong)] pl-4 transition-colors hover:border-[var(--accent-secondary)]"
            >
              <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                {person.designation}
              </dt>
              <dd className="mt-1.5 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                {person.name}
              </dd>
              <dd className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {person.organization}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function AboutSection({ showLeadership = true }: { showLeadership?: boolean } = {}) {
  const { snapshot } = usePortalContent();
  const { event, highlights, people } = snapshot;
  const leadership = people.filter((p) => p.published && p.role === 'faculty');

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-24 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* UIverse Smit-Prajapati: Concentric Contour Wave Mission Card */}
          <div className="uh-wave-card flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
            <div className="uh-wave-ring h-48 w-48 -top-14 -right-14" aria-hidden="true" />
            <div className="uh-wave-ring h-36 w-36 -top-8 -right-8" aria-hidden="true" />
            <div className="uh-wave-ring h-24 w-24 -top-2 -right-2" aria-hidden="true" />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
                02 // The Mission
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[var(--accent-secondary)]">
                27
              </span>
            </div>

            <div className="relative z-10 mt-10">
              <h2
                id="about-heading"
                className="font-[family-name:var(--font-display)] text-3xl leading-[1.06] font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl"
              >
                {event.aboutHeadline}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {event.aboutSummary}
              </p>
            </div>
          </div>

          {/* Right: Quiet Highlights Column */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 lg:col-span-5">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
                Key Highlights
              </span>
              <ul className="mt-5 divide-y divide-[var(--border-hairline)]">
                {highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 py-3.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-6 border-t border-[var(--border-hairline)] pt-4 font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
              {event.primaryTagline} · {event.secondaryTagline}
            </p>
          </div>
        </div>

        {showLeadership && leadership.length > 0 && (
          <div className="mt-10 border-t border-[var(--border-hairline)] pt-8">
            <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
              Organizing Leadership · KLH University
            </span>
            <dl className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {leadership.map((person) => (
                <div key={person.id} className="border-l border-[var(--border-hairline)] pl-4">
                  <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    {person.designation}
                  </dt>
                  <dd className="mt-1 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
                    {person.name}
                  </dd>
                  <dd className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {person.organization}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
