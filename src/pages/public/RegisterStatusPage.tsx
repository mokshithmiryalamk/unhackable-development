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
  confirmed: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
  received: 'border-[#00C8F5]/40 bg-[#00C8F5]/15 text-[#DCEEFF]',
  under_verification: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  action_required: 'border-amber-500/50 bg-amber-500/20 text-amber-200',
  waitlisted: 'border-slate-500/40 bg-slate-500/15 text-slate-200',
  rejected: 'border-red-500/40 bg-red-500/15 text-red-200',
  cancelled: 'border-red-500/40 bg-red-500/15 text-red-200',
  not_found: 'border-[#DCEEFF]/20 bg-[#04173A] text-[#93B4D8]',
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
        <section className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                External Registration Status: {registration.status}
              </span>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
                Official External Registration
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#93B4D8]">
                {registration.instructions}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF]">
                <span className="border-l-2 border-[#00C8F5] pl-2.5">Fee: ₹450 / participant</span>
                <span className="border-l-2 border-[#0878F9] pl-2.5">Team Size: Solo or 2–4 members</span>
                <span className="border-l-2 border-[#00C8F5] pl-2.5">One submission per team leader</span>
                {registration.registrationDeadlineLabel && (
                  <span className="border-l-2 border-[#0878F9] pl-2.5">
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
                className="inline-flex items-center gap-2 rounded-md bg-[#0878F9] px-5 py-3 text-sm font-semibold text-[#F7FAFF] hover:bg-[#00C8F5] hover:text-[#020817]"
              >
                <span>Open Official Registration</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="rounded-md border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-2 font-[family-name:var(--font-mono)] text-xs text-amber-200 uppercase">
                Registration URL Pending Confirmation
              </span>
            )}
          </div>
        </section>

        {/* Internal Status Checker */}
        <section className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-7 lg:col-span-7"
          >
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Internal Verification</span>
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
              Check Registration Status
            </h2>

            <div>
              <label
                htmlFor="reg-ref"
                className="block text-xs font-medium text-[#DCEEFF]"
              >
                Registration Reference / ID
              </label>
              <input
                id="reg-ref"
                required
                value={registrationRef}
                onChange={(e) => setRegistrationRef(e.target.value)}
                placeholder="e.g. UNH-DEMO-101"
                className="mt-1.5 w-full rounded-md border border-[#DCEEFF]/20 bg-[#020817] px-3.5 py-2.5 text-sm text-[#F7FAFF]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-[#DCEEFF]"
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
                className="mt-1.5 w-full rounded-md border border-[#DCEEFF]/20 bg-[#020817] px-3.5 py-2.5 text-sm text-[#F7FAFF]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-[#0878F9] px-5 py-2.5 text-sm font-semibold text-[#F7FAFF] hover:bg-[#00C8F5] hover:text-[#020817] disabled:opacity-50"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Checking...' : 'Verify Status'}</span>
            </button>
          </form>

          <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#04173A] p-7 lg:col-span-5">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Verification Result
            </h3>

            {!result ? (
              <p className="text-sm leading-relaxed text-[#93B4D8]">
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
                  <p className="font-[family-name:var(--font-mono)] text-[10px] text-amber-200 uppercase">
                    Local Mode: Fictional Dev Fixture Check
                  </p>
                )}

                {result.status === 'not_found' ? (
                  <div className="space-y-2 text-sm text-[#93B4D8]">
                    <p className="flex items-start gap-2">
                      <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                      <span>
                        No matching imported record found. A missing record does not
                        mean your external registration failed—records are imported in
                        verified batches by organizers.
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm text-[#DCEEFF]">
                    {result.teamName && (
                      <p>
                        <strong>Team:</strong> {result.teamName} ({result.teamId})
                      </p>
                    )}
                    {result.statusNote && (
                      <p className="text-xs text-[#93B4D8]">{result.statusNote}</p>
                    )}
                    {result.status === 'confirmed' && (
                      <Link
                        to={ROUTES.ACTIVATE}
                        className="mt-3 inline-flex items-center gap-2 rounded-md bg-[#10B981]/20 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-[#10B981]/30"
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
