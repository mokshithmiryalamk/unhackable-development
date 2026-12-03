import { motion, useReducedMotion } from 'motion/react';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import { formatInr } from '@/utils/format';

export function PrizesSection() {
  const { snapshot } = usePortalContent();
  const { lowDataMode } = usePortalTheme();
  const prefersReducedMotion = useReducedMotion() || lowDataMode;
  const prizes = [...snapshot.prizes].sort((a, b) => a.rank - b.rank);
  const totalPool = prizes.reduce((sum, prize) => sum + prize.amountInr, 0);

  if (prizes.length === 0) {
    return null;
  }

  const firstPrize = prizes.find((p) => p.rank === 1) ?? prizes[0];
  const secondaryPrizes = prizes.filter((p) => p.id !== firstPrize.id);

  return (
    <section
      id="prizes"
      aria-labelledby="prizes-heading"
      className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#020817] py-24 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{ background: 'var(--gradient-stage-beam)' }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCEEFF]/12 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              04 // Competition Rewards
            </span>
            <h2
              id="prizes-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[#F7FAFF] sm:text-5xl"
            >
              {formatInr(totalPool)} Total Prize Pool
            </h2>
          </div>

          <p className="font-[family-name:var(--font-mono)] text-xs text-[#93B4D8]">
            Preliminary allocation — subject to organizer confirmation
          </p>
        </div>

        {/* Architectural Typographic First-Prize Stage (Non-Boxy) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="relative mt-14 border-b border-[#DCEEFF]/15 pb-14"
        >
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-block border-l-2 border-[#00C8F5] pl-3 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.22em] text-[#00C8F5] uppercase">
                01 // {firstPrize.tier}
              </span>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF] sm:text-4xl">
                {firstPrize.title}
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#93B4D8]">
                {firstPrize.description}
              </p>
            </div>

            <div className="lg:col-span-7 lg:text-right">
              <div className="font-[family-name:var(--font-display)] text-[clamp(3.75rem,9vw,7rem)] leading-none font-bold tracking-tight text-[#F7FAFF] tabular-nums">
                {formatInr(firstPrize.amountInr)}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Asymmetric Hairline Tiers for Second & Third Place */}
        {secondaryPrizes.length > 0 && (
          <div className="grid grid-cols-1 divide-y divide-[#DCEEFF]/12 border-b border-[#DCEEFF]/12 md:grid-cols-2 md:divide-x md:divide-y-0">
            {secondaryPrizes.map((prize, idx) => (
              <div
                key={prize.id}
                className={`py-10 ${idx === 0 ? 'md:pr-10' : 'md:pl-10'}`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#DCEEFF]/75 uppercase">
                    0{idx + 2} // {prize.tier}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                    {prize.title}
                  </span>
                </div>

                <div className="mt-4 font-[family-name:var(--font-display)] text-4xl font-bold text-[#F7FAFF] tabular-nums sm:text-5xl">
                  {formatInr(prize.amountInr)}
                </div>
                <p className="mt-2 text-sm text-[#93B4D8]">{prize.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
