import { usePortalContent } from '@/hooks/usePortalContent';

export function AboutSection() {
  const { snapshot } = usePortalContent();
  const { event, highlights } = snapshot;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative scroll-mt-24 border-b border-[#DCEEFF]/12 bg-[#020817] py-16 sm:py-20"
    >
      {/* Subtle architectural continuity linework */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto mb-8 max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 bg-[#00C8F5]" />
          <span className="h-px flex-1 bg-gradient-to-r from-[#00C8F5]/45 via-[#0878F9]/25 to-transparent" />
          <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] text-[#93B4D8] uppercase">
            02 // THE MISSION
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <h2
              id="about-heading"
              className="font-[family-name:var(--font-display)] text-3xl leading-[1.06] font-bold tracking-tight text-[#F7FAFF] sm:text-5xl"
            >
              {event.aboutHeadline}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#DCEEFF]/90 sm:text-lg">
              {event.aboutSummary}
            </p>
            {highlights.length > 0 && (
              <p className="mt-4 border-l-2 border-[#0878F9] pl-4 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#93B4D8]">
                {highlights.join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
