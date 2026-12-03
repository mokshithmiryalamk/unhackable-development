import { motion, useReducedMotion } from 'motion/react';
import { Award } from 'lucide-react';
import ElectricBorder from '@/components/animations/reactbits/ElectricBorder';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import { formatInr } from '@/utils/format';

export function PrizesSection() {
  const { snapshot } = usePortalContent();
  const { lowDataMode } = usePortalTheme();
  const prefersReducedMotion = useReducedMotion() || lowDataMode;
  const prizes = [...snapshot.prizes].sort((a, b) => a.rank - b.rank);
  const totalPool = prizes.reduce((sum, prize) => sum + prize.amountInr, 0);

  if (prizes.length === 0) return null;

  const firstPrize = prizes.find((p) => p.rank === 1) ?? prizes[0];
  const secondPrize = prizes.find((p) => p.rank === 2);
  const thirdPrize = prizes.find((p) => p.rank === 3);

  const firstContent = (
    <div className="relative flex h-full flex-col justify-between rounded-2xl border border-[#00C8F5]/40 bg-[#03122E] p-8">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#00C8F5] uppercase">
            <Award className="h-4 w-4" aria-hidden="true" />
            01 // {firstPrize.tier}
          </span>
          <span className="rounded border border-[#00C8F5]/30 bg-[#00C8F5]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
            Champion
          </span>
        </div>
        <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF] sm:text-3xl">
          {firstPrize.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#93B4D8]">{firstPrize.description}</p>
      </div>
      <div className="mt-8 border-t border-[#DCEEFF]/12 pt-6">
        <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
          Preliminary Award
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-[#F7FAFF] tabular-nums sm:text-6xl">
          {formatInr(firstPrize.amountInr)}
        </p>
      </div>
    </div>
  );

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

        {/* Sculptural 3-Tier Architectural Podium */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mt-14 grid items-end gap-6 lg:grid-cols-12"
        >
          {/* Second Place (Left Stepped Pedestal) */}
          {secondPrize && (
            <div className="order-2 rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E]/85 p-7 lg:order-1 lg:col-span-3">
              <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#DCEEFF]/80 uppercase">
                02 // {secondPrize.tier}
              </span>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                {secondPrize.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#93B4D8]">
                {secondPrize.description}
              </p>
              <div className="mt-6 border-t border-[#DCEEFF]/12 pt-4 font-[family-name:var(--font-display)] text-4xl font-bold text-[#F7FAFF] tabular-nums">
                {formatInr(secondPrize.amountInr)}
              </div>
            </div>
          )}

          {/* First Place (Elevated Center Flagship Monolith) */}
          <div className="order-1 lg:order-2 lg:col-span-6 lg:-translate-y-4">
            {prefersReducedMotion ? (
              firstContent
            ) : (
              <ElectricBorder color="#00C8F5" borderRadius={16}>
                {firstContent}
              </ElectricBorder>
            )}
          </div>

          {/* Third Place (Right Stepped Pedestal) */}
          {thirdPrize && (
            <div className="order-3 rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E]/85 p-7 lg:col-span-3">
              <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#DCEEFF]/80 uppercase">
                03 // {thirdPrize.tier}
              </span>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                {thirdPrize.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#93B4D8]">
                {thirdPrize.description}
              </p>
              <div className="mt-6 border-t border-[#DCEEFF]/12 pt-4 font-[family-name:var(--font-display)] text-4xl font-bold text-[#F7FAFF] tabular-nums">
                {formatInr(thirdPrize.amountInr)}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
