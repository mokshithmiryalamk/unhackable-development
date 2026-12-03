import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function PrizesSection() {
  const { snapshot } = usePortalContent();
  const prizes = [...snapshot.prizes].sort((a, b) => a.rank - b.rank);
  const totalPool = prizes.reduce((sum, prize) => sum + prize.amountInr, 0);

  if (prizes.length === 0) return null;

  const firstPrize = prizes.find((p) => p.rank === 1) ?? prizes[0];
  const runnerUps = prizes.filter((p) => p.id !== firstPrize.id);

  return (
    <section
      id="prizes"
      aria-labelledby="prizes-heading"
      className="relative border-b border-[#DCEEFF]/12 bg-[#020817] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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

        {/* Editorial Typographic Prize Ledger */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between border-l-4 border-[#00C8F5] bg-[#03122E] p-7 sm:p-9 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] text-[#00C8F5] uppercase">
                  01 // {firstPrize.tier}
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#93B4D8] uppercase">
                  Champion
                </span>
              </div>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF] sm:text-3xl">
                {firstPrize.title}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#93B4D8]">
                {firstPrize.description}
              </p>
            </div>

            <div className="mt-8 border-t border-[#DCEEFF]/12 pt-5">
              <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#93B4D8] uppercase">
                Preliminary Award
              </span>
              <p className="mt-1 font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-[#F7FAFF] tabular-nums sm:text-6xl">
                {formatInr(firstPrize.amountInr)}
              </p>
            </div>
          </div>

          <div className="flex flex-col divide-y divide-[#DCEEFF]/12 border-t border-b border-[#DCEEFF]/12 lg:col-span-6">
            {runnerUps.map((prize) => (
              <div
                key={prize.id}
                className="flex flex-1 flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center sm:px-4"
              >
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.18em] text-[#0878F9] uppercase">
                    {String(prize.rank).padStart(2, '0')} // {prize.tier}
                  </span>
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {prize.title}
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-[#93B4D8]">{prize.description}</p>
                </div>
                <p className="shrink-0 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F7FAFF] tabular-nums sm:text-4xl">
                  {formatInr(prize.amountInr)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
