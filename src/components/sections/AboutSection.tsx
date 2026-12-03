import { motion, useReducedMotion } from 'motion/react';
import { usePortalContent } from '@/hooks/usePortalContent';

export function AboutSection() {
  const { snapshot } = usePortalContent();
  const { event, highlights } = snapshot;
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative scroll-mt-24 border-b border-[#DCEEFF]/12 bg-[#04173A] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Anchor */}
          <div className="lg:col-span-5">
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              02 // The Mission
            </span>

            <h2
              id="about-heading"
              className="mt-4 font-[family-name:var(--font-display)] text-3xl leading-[1.08] font-bold tracking-tight text-[#F7FAFF] sm:text-5xl"
            >
              {event.aboutHeadline}
            </h2>

            <blockquote className="mt-8 border-l-2 border-[#0878F9] pl-5 font-[family-name:var(--font-display)] text-lg font-medium text-[#DCEEFF]">
              &ldquo;Organizers publish. Participants build, defend, and innovate.&rdquo;
            </blockquote>

            <div className="mt-6 font-[family-name:var(--font-mono)] text-xs tracking-wider text-[#92B2D6] uppercase">
              {event.institution} • {event.venueName}
            </div>
          </div>

          {/* Right Editorial Narrative + Hairline Highlights */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-lg leading-relaxed text-[#DCEEFF]/90 sm:text-xl sm:leading-relaxed">
              {event.aboutSummary}
            </p>

            {highlights.length > 0 && (
              <ul className="mt-10 divide-y divide-[#DCEEFF]/12 border-t border-[#DCEEFF]/12">
                {highlights.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-baseline gap-5 py-4 text-sm text-[#DCEEFF]/85 sm:text-base"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
