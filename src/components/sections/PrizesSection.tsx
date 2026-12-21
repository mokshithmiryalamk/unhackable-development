import { usePortalContent } from '@/hooks/usePortalContent';
import { formatInr } from '@/utils/format';

/**
 * UIverse bhaveshxrawat inspired Opposing Diagonal Corner-Bevel Monoliths.
 * Calm architectural prize hierarchy — zero sparkles, zero heavy glow clutter.
 */
export function PrizesSection() {
  const { snapshot } = usePortalContent();
  const prizes = [...snapshot.prizes].sort((a, b) => a.rank - b.rank);
  const totalPool = prizes.reduce((sum, prize) => sum + prize.amountInr, 0);

  if (prizes.length === 0) return null;

  const first = prizes.find((p) => p.rank === 1);
  const second = prizes.find((p) => p.rank === 2);
  const third = prizes.find((p) => p.rank === 3);
  const ordered = [second, first, third].filter(Boolean);

  return (
    <section
      id="prizes"
      aria-labelledby="prizes-heading"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
              05 // Prize Pool
            </span>
            <h2
              id="prizes-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl"
            >
              {formatInr(totalPool)}+ in awards.
            </h2>
          </div>
          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
            Plus recognition &amp; certificates
          </p>
        </div>

        <div className="mt-12 grid items-end gap-5 md:grid-cols-3">
          {ordered.map((prize) => {
            if (!prize) return null;
            const isFirst = prize.rank === 1;

            return (
              <div
                key={prize.id}
                className={`uh-bevel-monolith p-7 ${
                  isFirst ? 'uh-bevel-monolith--featured md:-mt-6 md:py-10' : 'md:py-7'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] uppercase ${
                      isFirst ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    0{prize.rank} // {prize.tier}
                  </span>
                  {isFirst && (
                    <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      Top Tier
                    </span>
                  )}
                </div>

                <p
                  className={`mt-6 font-[family-name:var(--font-display)] font-bold tracking-tight text-[var(--text-primary)] tabular-nums ${
                    isFirst ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl'
                  }`}
                >
                  {formatInr(prize.amountInr)}
                </p>

                <h3 className="mt-3 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                  {prize.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {prize.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
