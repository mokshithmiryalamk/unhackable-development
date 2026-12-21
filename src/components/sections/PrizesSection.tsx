import { Award, Medal, Trophy } from 'lucide-react';
import { SpotlightCard } from '@/components/shared/SpotlightCard';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function PrizesSection() {
  const { snapshot } = usePortalContent();
  const prizes = [...snapshot.prizes].sort((a, b) => a.rank - b.rank);
  const totalPool = prizes.reduce((sum, prize) => sum + prize.amountInr, 0);

  if (prizes.length === 0) return null;

  const first = prizes.find((p) => p.rank === 1);
  const second = prizes.find((p) => p.rank === 2);
  const third = prizes.find((p) => p.rank === 3);
  const podiumOrder = [second, first, third].filter(Boolean);

  return (
    <section
      id="prizes"
      aria-labelledby="prizes-heading"
      className="relative border-b border-white/[0.08] bg-[#05070B] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#00E5FF] uppercase">
            05 // Competition Rewards
          </span>
          <h2
            id="prizes-heading"
            className="mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-6xl"
          >
            <span className="bg-gradient-to-r from-[#00E5FF] via-[#38BDF8] to-[#0A84FF] bg-clip-text text-transparent">
              {formatInr(totalPool)}+
            </span>{' '}
            Prize Pool
          </h2>
          <p className="mt-3 text-sm text-[#94A3B8]">
            Official Prize Pool: ₹30,000+ · ₹15,000 / ₹10,000 / ₹5,000 + additional rewards
          </p>
        </div>

        {/* Dramatic Tiered Visual Podium */}
        <div className="mt-14 grid items-end gap-5 md:grid-cols-3">
          {podiumOrder.map((prize) => {
            if (!prize) return null;
            const isFirst = prize.rank === 1;
            const isSecond = prize.rank === 2;
            const Icon = isFirst ? Trophy : isSecond ? Medal : Award;
            const accent = isFirst
              ? 'rgba(0, 229, 255, 0.28)'
              : isSecond
                ? 'rgba(148, 163, 184, 0.22)'
                : 'rgba(245, 158, 11, 0.22)';

            return (
              <SpotlightCard
                key={prize.id}
                spotlightColor={accent}
                className={`p-7 sm:p-8 ${
                  isFirst
                    ? 'border-[#00E5FF]/55 bg-[#091224]/95 shadow-[0_0_50px_-14px_rgba(0,229,255,0.45)] md:-mt-8 md:py-12'
                    : isSecond
                      ? 'md:py-9'
                      : 'md:py-7'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] uppercase ${
                      isFirst ? 'text-[#00E5FF]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {String(prize.rank).padStart(2, '0')} // {prize.tier}
                  </span>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                      isFirst
                        ? 'border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#00E5FF]'
                        : isSecond
                          ? 'border-white/20 bg-white/[0.06] text-[#E2ECFF]'
                          : 'border-amber-400/35 bg-amber-400/10 text-amber-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>

                <p
                  className={`mt-6 font-[family-name:var(--font-display)] font-extrabold tracking-tight tabular-nums ${
                    isFirst
                      ? 'text-5xl text-[#00E5FF] sm:text-6xl'
                      : 'text-4xl text-[#F8FAFC] sm:text-5xl'
                  }`}
                >
                  {formatInr(prize.amountInr)}
                </p>

                <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F8FAFC]">
                  {prize.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
                  {prize.description}
                </p>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
