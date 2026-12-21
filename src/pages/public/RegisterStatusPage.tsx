import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, HelpCircle, Search, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import {
  registrationService,
  type RegistrationCheckResult,
} from '@/services/registrationService';

const STATUS_BADGE_MAP: Record<string, string> = {
  confirmed: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400',
  received: 'border-[var(--border-strong)] bg-[var(--bg-well)] text-[var(--text-primary)]',
  under_verification: 'border-amber-500/40 bg-amber-500/15 text-amber-400',
  action_required: 'border-amber-500/50 bg-amber-500/20 text-amber-400',
  waitlisted: 'border-slate-500/40 bg-slate-500/15 text-slate-400',
  rejected: 'border-red-500/40 bg-red-500/15 text-red-400',
  cancelled: 'border-red-500/40 bg-red-500/15 text-red-400',
  not_found: 'border-[var(--border-hairline)] bg-[var(--bg-well)] text-[var(--text-muted)]',
};

export function RegisterStatusPage() {
  const { snapshot } = usePortalContent();
  const { registration } = snapshot;

  const [registrationRef, setRegistrationRef] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RegistrationCheckResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await registrationService.checkStatus(registrationRef, email);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Registration & Verification"
        title="Registration & Status Checker"
        description="Official registration is hosted externally. Verify your imported registration status here before activating your participant workspace."
      />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* External Registration Card */}
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 shadow-[var(--panel-shadow)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
                External Registration Status: {registration.status}
              </span>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]">
                Official External Registration
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
                {registration.instructions}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)]">
                <span className="border-l-2 border-[var(--accent-secondary)] pl-2.5">Fee: ₹450 / participant</span>
                <span className="border-l-2 border-[var(--accent-secondary)] pl-2.5">Team Size: Solo or 2–4 members</span>
                <span className="border-l-2 border-[var(--accent-secondary)] pl-2.5">One submission per team leader</span>
                {registration.registrationDeadlineLabel && (
                  <span className="border-l-2 border-[var(--accent-secondary)] pl-2.5">
                    Deadline: {registration.registrationDeadlineLabel}
                  </span>
                )}
              </div>
            </div>

            {registration.externalUrl && registration.buttonVisible ? (
              <a
                href={registration.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90"
              >
                <span>Open Official Registration</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2 font-[family-name:var(--font-mono)] text-xs text-amber-400 uppercase">
                Registration URL Pending Confirmation
              </span>
            )}
          </div>
        </section>

        {/* Internal Status Checker */}
        <section className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 lg:col-span-7"
          >
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Internal Verification</span>
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
              Check Registration Status
            </h2>

            <div>
              <label
                htmlFor="reg-ref"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Registration Reference / ID
              </label>
              <input
                id="reg-ref"
                required
                value={registrationRef}
                onChange={(e) => setRegistrationRef(e.target.value)}
                placeholder="e.g. UNH-DEMO-101"
                className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Registered Participant Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="participant@institution.edu"
                className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Checking...' : 'Verify Status'}</span>
            </button>
          </form>

          <div className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 lg:col-span-5">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text-primary)]">
              Verification Result
            </h3>

            {!result ? (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Enter both your registration reference and registered email address.
                If your registration was submitted recently, it may take time before
                organizers import the latest batch.
              </p>
            ) : (
              <div className="space-y-4">
                <span
                  className={`inline-block rounded-full border px-3 py-1 font-[family-name:var(--font-mono)] text-xs uppercase ${
                    STATUS_BADGE_MAP[result.status] ?? STATUS_BADGE_MAP.not_found
                  }`}
                >
                  {result.status.replace(/_/g, ' ')}
                </span>

                {result.isFictionalFixture && (
                  <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--state-warning)] uppercase">
                    Local Mode: Fictional Dev Fixture Check
                  </p>
                )}

                {result.status === 'not_found' ? (
                  <div className="space-y-2 text-sm text-[var(--text-secondary)]">
                    <p className="flex items-start gap-2">
                      <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                      <span>
                        No matching imported record found. A missing record does not
                        mean your external registration failed—records are imported in
                        verified batches by organizers.
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm text-[var(--text-primary)]">
                    {result.teamName && (
                      <p>
                        <strong>Team:</strong> {result.teamName} ({result.teamId})
                      </p>
                    )}
                    {result.statusNote && (
                      <p className="text-xs text-[var(--text-secondary)]">{result.statusNote}</p>
                    )}
                    {result.status === 'confirmed' && (
                      <Link
                        to={ROUTES.ACTIVATE}
                        className="mt-3 inline-flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Activate Participant Account →</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}

export default RegisterStatusPage;
