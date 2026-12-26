import { Link } from 'react-router-dom';
import { ArrowUpRight, Cpu, Network, Shield } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

interface TracksSectionProps {
  activeTrack?: TrackSlug;
  onSelectTrack?: (slug: TrackSlug) => void;
}

const TRACK_META: Record<
  TrackSlug,
  { Icon: typeof Shield; tags: string[] }
> = {
  cybersecurity: {
    Icon: Shield,
    tags: ['AppSec', 'Threat Model', 'Red & Blue'],
  },
  networking: {
    Icon: Network,
    tags: ['Zero-Trust', 'Packets', 'Protocols'],
  },
  'artificial-intelligence': {
    Icon: Cpu,
    tags: ['Anomaly AI', 'Adversarial', 'Auto Triage'],
  },
};

/**
 * Architectural editorial track cards — crisp icons, subtle hover sheen,
 * and concrete domain focus tags with zero filler repetition.
 */
export function TracksSection({ onSelectTrack }: TracksSectionProps = {}) {
  const { snapshot } = usePortalContent();
  const tracks = snapshot.tracks.filter((t) => t.published);

  if (tracks.length === 0) return null;

  return (
    <section
      id="tracks"
      aria-labelledby="tracks-heading"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.2em] text-[var(--accent-secondary)] uppercase">
              Tracks
            </span>
            <h2
              id="tracks-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.035em] text-[var(--text-primary)] sm:text-[2.6rem] sm:leading-[1.05]"
            >
              Pick your arena.
            </h2>
          </div>

          <Link
            to={ROUTES.CHALLENGES}
            className="inline-flex items-center gap-1.5 font-[family-name:var(--font-sans)] text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>Browse challenges</span>
            <ArrowUpRight className="h-4 w-4 text-[var(--accent-pulse)]" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {tracks.map((track, idx) => {
            const meta = TRACK_META[track.slug] ?? TRACK_META.cybersecurity;
            const Icon = meta.Icon;

            return (
              <Link
                key={track.id}
                to={`${ROUTES.CHALLENGES}?track=${track.slug}`}
                onMouseEnter={() => onSelectTrack?.(track.slug)}
                onFocus={() => onSelectTrack?.(track.slug)}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-[var(--panel-shadow)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-accent)]"
              >
                {/* Top specular hairline on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-pulse)] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-80"
                />

                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-well)] text-[var(--accent-pulse)] transition-colors group-hover:border-[var(--border-accent)] group-hover:bg-[var(--accent-glow)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--text-muted)]">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-6 font-[family-name:var(--font-display)] text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                    {track.name}
                  </h3>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {track.summary}
                  </p>
                </div>

                <div className="mt-8 flex min-h-[44px] items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
                  <div className="flex flex-wrap gap-1.5 lg:flex-nowrap">
                    {meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] whitespace-nowrap text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-pulse)]"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
