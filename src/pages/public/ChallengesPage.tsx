import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Cpu, Network, Shield } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { TrackSlug } from '@/types/portal';

const VALID_TRACKS = new Set<TrackSlug>([
  'cybersecurity',
  'networking',
  'artificial-intelligence',
]);

const DOMAIN_DETAILS: Record<
  TrackSlug,
  {
    Icon: typeof Shield;
    tagline: string;
    focusAreas: string[];
    judgesLookFor: string;
    bestFor: string;
  }
> = {
  cybersecurity: {
    Icon: Shield,
    tagline: 'Build systems that resist, detect, and recover from real attacks.',
    focusAreas: [
      'Application security & vulnerability remediation',
      'Threat modeling and zero-trust defense architectures',
      'Automated incident detection & forensics tooling',
      'Hardening cloud, API, or campus infrastructure',
    ],
    judgesLookFor: 'Practical security impact, clean threat model, working demo, and measurable risk reduction.',
    bestFor: 'Builders interested in AppSec, CTF-style defense, blue/red teaming, and systems hardening.',
  },
  networking: {
    Icon: Network,
    tagline: 'Design resilient, observable, and secure communication layers.',
    focusAreas: [
      'Zero-trust routing, segmentation, and access control',
      'Packet inspection & real-time traffic anomaly monitoring',
      'Protocol security and encrypted mesh communications',
      'Low-latency, fault-tolerant distributed networking',
    ],
    judgesLookFor: 'Reliability under load, clear architecture diagram, live traffic/demo proof, and protocol rigor.',
    bestFor: 'Students who enjoy TCP/IP, SDN, firewalls, observability, and distributed systems.',
  },
  'artificial-intelligence': {
    Icon: Cpu,
    tagline: 'Apply intelligence responsibly to automate defense and analysis.',
    focusAreas: [
      'AI-assisted anomaly, phishing, or intrusion detection',
      'Adversarial robustness & prompt-injection defense',
      'Automated alert triage and security copilots',
      'Privacy-preserving or edge-ready intelligent systems',
    ],
    judgesLookFor: 'Real problem fit, honest evaluation metrics, safety guardrails, and a working end-to-end prototype.',
    bestFor: 'ML builders, Python developers, and researchers combining AI with security or infrastructure.',
  },
};

export function ChallengesPage() {
  const { snapshot } = usePortalContent();
  const { tracks, problemStatements, sectionVisibility, registration } = snapshot;
  const [searchParams, setSearchParams] = useSearchParams();
  const trackParam = searchParams.get('track');
  const selectedTrack: TrackSlug =
    trackParam && VALID_TRACKS.has(trackParam as TrackSlug)
      ? (trackParam as TrackSlug)
      : 'cybersecurity';

  const handleSelectTrack = (slug: TrackSlug) => {
    setSearchParams({ track: slug }, { replace: true });
  };

  const activeTrackObj = tracks.find((t) => t.slug === selectedTrack) ?? tracks[0];
  const activeMeta = DOMAIN_DETAILS[selectedTrack];
  const hasExternalReg = Boolean(registration?.externalUrl && registration?.buttonVisible);
  const filteredStatements = problemStatements.filter((ps) => ps.trackSlug === selectedTrack);

  if (!activeTrackObj) return null;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={activeTrackObj.focusLabel}
        title={activeTrackObj.name}
        description={activeMeta.tagline}
      />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Clean 3-Domain Switcher */}
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Switch domain">
          {tracks.map((track) => {
            const active = track.slug === selectedTrack;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTrack(track.slug)}
                className={`rounded-full px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {track.name}
              </button>
            );
          })}
        </div>

        {/* Focused Single-Domain Card */}
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-9">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <activeMeta.Icon
                  className="h-5 w-5 text-[var(--accent-secondary)]"
                  aria-hidden="true"
                />
                <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-[0.16em] text-[var(--accent-secondary)] uppercase">
                  Domain Overview
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {activeTrackObj.summary}
              </p>

              <div>
                <h2 className="font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.16em] text-[var(--text-muted)] uppercase">
                  Focus Areas
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {activeMeta.focusAreas.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-[var(--border-hairline)] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="space-y-5">
                <div>
                  <h2 className="font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.16em] text-[var(--text-muted)] uppercase">
                    What Judges Look For
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeMeta.judgesLookFor}
                  </p>
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.16em] text-[var(--text-muted)] uppercase">
                    Best For
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeMeta.bestFor}
                  </p>
                </div>
                <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                  Solo or 2–4 members · ₹450 / participant · ₹30,000+ prize pool
                </p>
              </div>

              {hasExternalReg && (
                <a
                  href={registration.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90"
                >
                  <span>Register in {activeTrackObj.name}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Show Problem Statements ONLY once actually published */}
        {sectionVisibility.problemStatements && filteredStatements.length > 0 && (
          <section aria-labelledby="problems-heading" className="space-y-5">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
                Released Briefs
              </span>
              <h2
                id="problems-heading"
                className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]"
              >
                {activeTrackObj.name} Problem Statements
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {filteredStatements.map((ps) => (
                <article
                  key={ps.id}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)]">
                      {ps.code}
                    </span>
                    {ps.difficulty && <Badge tone="neutral">{ps.difficulty}</Badge>}
                  </div>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
                    {ps.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {ps.summary}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  );
}

export default ChallengesPage;
