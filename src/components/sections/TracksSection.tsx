import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

interface TracksSectionProps {
  activeTrack?: TrackSlug;
  onSelectTrack?: (slug: TrackSlug) => void;
}

function TrackEmblem({ slug }: { slug: TrackSlug }) {
  if (slug === 'cybersecurity') {
    return (
      <pre
        aria-hidden="true"
        className="font-[family-name:var(--font-mono)] text-[10px] leading-[1.15] text-[var(--accent-secondary)] select-none"
      >{`  ┌───[SEC]───┐
  │ ░▒▓███▓▒░ │
  │  ╲ ▓▓▓ ╱  │
  └───╲ █ ╱───┘`}</pre>
    );
  }
  if (slug === 'networking') {
    return (
      <pre
        aria-hidden="true"
        className="font-[family-name:var(--font-mono)] text-[10px] leading-[1.15] text-[var(--accent-secondary)] select-none"
      >{` [N1]═══════[N2]
   ╲    ╳    ╱
    ╲ [GW]  ╱
 [N3]═══════[N4]`}</pre>
    );
  }
  return (
    <pre
      aria-hidden="true"
      className="font-[family-name:var(--font-mono)] text-[10px] leading-[1.15] text-[var(--accent-secondary)] select-none"
    >{`     ╱▲▲▲╲
  ──╡◆◇◆◇◆╞──
    ╡░▒▓▒░╞
     ╲▼▼▼╱`}</pre>
  );
}

/**
 * UIverse Smit-Prajapati (massive-insect-5) inspired Corner-Notched Stat Cards.
 * Clean, zero heavy secondary WebGL canvas, full keyboard & click accessibility.
 */
export function TracksSection({ onSelectTrack }: TracksSectionProps = {}) {
  const { snapshot } = usePortalContent();
  const tracks = snapshot.tracks.filter((t) => t.published);

  if (tracks.length === 0) return null;

  return (
    <section
      id="tracks"
      aria-labelledby="tracks-heading"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
              03 // Competition Domains
            </span>
            <h2
              id="tracks-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              Three focused tracks.
            </h2>
          </div>

          <Link
            to={ROUTES.CHALLENGES}
            className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
          >
            <span>All Problem Statements</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {tracks.map((track, idx) => (
            <Link
              key={track.id}
              to={`${ROUTES.CHALLENGES}?track=${track.slug}`}
              onMouseEnter={() => onSelectTrack?.(track.slug)}
              onFocus={() => onSelectTrack?.(track.slug)}
              className="uh-notched-card flex flex-col"
            >
              <div className="uh-notched-media flex h-28 items-end justify-end p-5">
                <span className="uh-notched-corner font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                  Track // 0{idx + 1}
                </span>
                <TrackEmblem slug={track.slug} />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 text-center">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--text-primary)]">
                    {track.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {track.summary}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-3 divide-x divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] pt-3.5 font-[family-name:var(--font-mono)]">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">0{idx + 1}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">Track</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {snapshot.event.durationHours}h
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)]">Sprint</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">1–4</p>
                    <p className="text-[10px] text-[var(--text-muted)]">Team</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
