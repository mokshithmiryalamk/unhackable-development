import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SpotlightSurface } from '@/components/animations/SpotlightSurface';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

function TrackBlueprintGraphic({ slug }: { slug: TrackSlug }) {
  if (slug === 'cybersecurity') {
    return (
      <svg viewBox="0 0 180 96" className="h-24 w-full" fill="none" aria-hidden="true">
        <polygon
          points="90,8 148,26 148,66 90,88 32,66 32,26"
          stroke="#00C8F5"
          strokeOpacity="0.55"
          strokeWidth="1.25"
        />
        <polygon
          points="90,22 128,34 128,58 90,74 52,58 52,34"
          stroke="#0878F9"
          strokeWidth="1.5"
          fill="#0878F9"
          fillOpacity="0.08"
        />
        <line x1="12" y1="48" x2="52" y2="48" stroke="#DCEEFF" strokeOpacity="0.25" strokeDasharray="3 3" />
        <line x1="128" y1="48" x2="168" y2="48" stroke="#DCEEFF" strokeOpacity="0.25" strokeDasharray="3 3" />
        <circle cx="90" cy="48" r="5" fill="#00C8F5" />
      </svg>
    );
  }

  if (slug === 'networking') {
    return (
      <svg viewBox="0 0 180 96" className="h-24 w-full" fill="none" aria-hidden="true">
        <path
          d="M24 68 L66 24 L118 68 L156 28"
          stroke="#00C8F5"
          strokeWidth="1.5"
        />
        <path
          d="M24 68 L118 68 M66 24 L156 28"
          stroke="#0878F9"
          strokeOpacity="0.65"
          strokeDasharray="4 4"
        />
        <circle cx="24" cy="68" r="5" fill="#03122E" stroke="#00C8F5" strokeWidth="1.5" />
        <circle cx="66" cy="24" r="5" fill="#03122E" stroke="#0878F9" strokeWidth="1.5" />
        <circle cx="118" cy="68" r="5" fill="#03122E" stroke="#00C8F5" strokeWidth="1.5" />
        <circle cx="156" cy="28" r="6" fill="#00C8F5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 96" className="h-24 w-full" fill="none" aria-hidden="true">
      <path
        d="M32 24 L90 48 L148 24 M32 72 L90 48 L148 72 M32 24 L90 76 L148 72"
        stroke="#00C8F5"
        strokeOpacity="0.45"
        strokeWidth="1.25"
      />
      <circle cx="32" cy="24" r="4.5" fill="#00C8F5" />
      <circle cx="32" cy="72" r="4.5" fill="#00C8F5" />
      <circle cx="90" cy="48" r="7" fill="#0878F9" />
      <circle cx="90" cy="76" r="4" fill="#DCEEFF" fillOpacity="0.7" />
      <circle cx="148" cy="24" r="4.5" fill="#DCEEFF" />
      <circle cx="148" cy="72" r="4.5" fill="#DCEEFF" />
    </svg>
  );
}

export function TracksSection() {
  const { snapshot } = usePortalContent();
  const { tracks } = snapshot;
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="tracks"
      aria-labelledby="tracks-heading"
      className="relative border-b border-[#DCEEFF]/12 bg-[#03122E] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#DCEEFF]/12 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              03 // Competition Domains
            </span>
            <h2
              id="tracks-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF] sm:text-5xl"
            >
              Three Specialized Tracks
            </h2>
          </div>

          <Link
            to={ROUTES.CHALLENGES}
            className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[#00C8F5] uppercase hover:underline"
          >
            <span>Tracks &amp; Problem Statements</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Staggered Asymmetric Track Composition */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {tracks.map((track, idx) => {
            const isLead = idx === 0;
            return (
              <motion.div
                key={track.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={isLead ? 'lg:col-span-6' : 'lg:col-span-3'}
              >
                <SpotlightSurface className="group flex h-full flex-col justify-between rounded-xl border border-[#DCEEFF]/14 bg-gradient-to-b from-[#062453]/45 to-[#03122E]/90 p-7 transition-colors hover:border-[#00C8F5]/50">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="shrink-0 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5]">
                        0{idx + 1}
                      </span>
                      <span className="text-right font-[family-name:var(--font-mono)] text-[10px] leading-snug tracking-wider text-[#92B2D6] uppercase">
                        {track.focusLabel}
                      </span>
                    </div>

                    <div className="my-6 rounded-lg border border-[#DCEEFF]/10 bg-[#03122E]/70 p-4">
                      <TrackBlueprintGraphic slug={track.slug} />
                    </div>

                    <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF] transition-colors group-hover:text-[#00C8F5]">
                      {track.name}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#92B2D6]">
                      {track.summary}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#DCEEFF]/10 pt-4">
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#DCEEFF]/70 group-hover:text-[#00C8F5]">
                      Domain Ready // Stage 3 Challenges
                    </span>
                  </div>
                </SpotlightSurface>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
