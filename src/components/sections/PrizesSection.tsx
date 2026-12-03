import { motion, useReducedMotion } from 'motion/react';
import ElectricBorder from '@/components/animations/reactbits/ElectricBorder';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function PrizesSection() {
  const { snapshot } = usePortalContent();
  const prefersReducedMotion = useReducedMotion();
  const prizes = [...snapshot.prizes].sort((a, b) => a.rank - b.rank);
  const totalPool = prizes.reduce((sum, prize) => sum + prize.amountInr, 0);

  if (prizes.length === 0) {
    return null;
  }

  const firstPrize = prizes.find((p) => p.rank === 1) ?? prizes[0];
  const secondPrize = prizes.find((p) => p.rank === 2);
  const thirdPrize = prizes.find((p) => p.rank === 3);

  return (
    <section
      id="prizes"
      aria-labelledby="prizes-heading"
      className="relative overflow-hidden border-b border-[#DCEEFF]/12 bg-[#04173A] py-24 sm:py-28"
    >
      {/* Focused Atmospheric Stage Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-96 w-[720px] -translate-x-1/2 rounded-full bg-[#0878F9]/15 blur-[130px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
            04 // Competition Rewards
          </span>
          <h2
            id="prizes-heading"
            className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[#F7FAFF] sm:text-6xl"
          >
            {formatInr(totalPool)} Prize Pool
          </h2>
          <p className="mx-auto mt-3 max-w-xl font-[family-name:var(--font-mono)] text-xs text-[#92B2D6]">
            Preliminary prize allocation — subject to official organizer confirmation.
          </p>
        </div>

        {/* Prestigious Podium Showcase */}
        <div className="mt-14 grid items-end gap-6 lg:grid-cols-12">
          {/* Second Prize — Left Podium */}
          {secondPrize && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="order-2 rounded-xl border border-[#DCEEFF]/18 bg-gradient-to-b from-[#062453]/65 to-[#03122E] p-7 lg:order-1 lg:col-span-3"
            >
              <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#DCEEFF]/80 uppercase">
                02 // {secondPrize.tier}
              </span>
              <div className="mt-5 font-[family-name:var(--font-display)] text-4xl font-bold text-[#F7FAFF] tabular-nums">
                {formatInr(secondPrize.amountInr)}
              </div>
              <p className="mt-2 text-sm font-medium text-[#00C8F5]">
                {secondPrize.title}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#92B2D6]">
                {secondPrize.description}
              </p>
            </motion.div>
          )}

          {/* First Prize — Commanding Centerpiece with React Bits ElectricBorder */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="order-1 lg:order-2 lg:col-span-6"
          >
            <ElectricBorder
              color="#00C8F5"
              glowColor="#0878F9"
              speed={0.85}
              chaos={0.22}
              borderRadius={14}
              active={!prefersReducedMotion}
              interactive={!prefersReducedMotion}
            >
              <div className="rounded-[14px] bg-gradient-to-b from-[#08306B] via-[#051E47] to-[#03122E] p-8 text-center sm:p-10">
                <span className="inline-block rounded-full border border-[#00C8F5]/40 bg-[#00C8F5]/12 px-3.5 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#00C8F5] uppercase">
                  01 // {firstPrize.tier}
                </span>

                <div className="mt-6 font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-[#F7FAFF] tabular-nums sm:text-7xl">
                  {formatInr(firstPrize.amountInr)}
                </div>

                <p className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold text-[#DCEEFF]">
                  {firstPrize.title}
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-[#92B2D6]">
                  {firstPrize.description}
                </p>
              </div>
            </ElectricBorder>
          </motion.div>

          {/* Third Prize — Right Podium */}
          {thirdPrize && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.16 }}
              className="order-3 rounded-xl border border-[#DCEEFF]/15 bg-gradient-to-b from-[#062453]/45 to-[#03122E] p-7 lg:col-span-3"
            >
              <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#92B2D6] uppercase">
                03 // {thirdPrize.tier}
              </span>
              <div className="mt-5 font-[family-name:var(--font-display)] text-4xl font-bold text-[#F7FAFF] tabular-nums">
                {formatInr(thirdPrize.amountInr)}
              </div>
              <p className="mt-2 text-sm font-medium text-[#00C8F5]">
                {thirdPrize.title}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#92B2D6]">
                {thirdPrize.description}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
