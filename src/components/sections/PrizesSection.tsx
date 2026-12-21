import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

export function PrizesSection() {
  const { snapshot } = usePortalContent();
  const prizes = [...snapshot.prizes].sort((a, b) => a.rank - b.rank);
  const totalPool = prizes.reduce((sum, prize) => sum + prize.amountInr, 0);

  if (prizes.length === 0) return null;

  return (
    <section
      id="prizes"
      aria-labelledby="prizes-heading"
      className="relative border-b border-[#DCEEFF]/12 bg-[#020817] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 border-b border-[#DCEEFF]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              05 // Competition Rewards
            </span>
            <h2
              id="prizes-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F7FAFF] sm:text-5xl"
            >
              {formatInr(totalPool)}+ Total Prize Pool
            </h2>
          </div>

          <p className="font-[family-name:var(--font-mono)] text-xs text-[#93B4D8]">
            Official Prize Pool: ₹30,000+ · ₹15,000 / ₹10,000 / ₹5,000
          </p>
        </div>

        {/* Pure Typographic Three-Placement Ledger (No glowing card) */}
        <div className="mt-10 grid divide-y divide-[#DCEEFF]/12 border-b border-[#DCEEFF]/12 md:grid-cols-3 md:divide-x md:divide-y-0">
          {prizes.slice(0, 3).map((prize) => {
            const isFirst = prize.rank === 1;
            return (
              <div
                key={prize.id}
                className={`flex flex-col justify-between py-6 md:px-7 md:py-8 ${
                  isFirst ? 'md:pl-0' : ''
                }`}
              >
                <div>
                  <span
                    className={`font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.2em] uppercase ${
                      isFirst ? 'text-[#00C8F5]' : 'text-[#93B4D8]'
                    }`}
                  >
                    {String(prize.rank).padStart(2, '0')} // {prize.tier}
                  </span>

                  <p
                    className={`mt-4 font-[family-name:var(--font-display)] font-extrabold tracking-tight tabular-nums ${
                      isFirst
                        ? 'text-5xl text-[#00C8F5] sm:text-6xl'
                        : 'text-4xl text-[#F7FAFF] sm:text-5xl'
                    }`}
                  >
                    {formatInr(prize.amountInr)}
                  </p>

                  <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {prize.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#93B4D8]">
                    {prize.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
