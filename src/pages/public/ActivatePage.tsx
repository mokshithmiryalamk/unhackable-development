import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, KeyRound, MailCheck, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { appEnv } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { participantService } from '@/services/participantService';

export function ActivatePage() {
  const navigate = useNavigate();
  const backendConfigured = participantService.isBackendConfigured();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'create' | 'verify' | 'done'>('create');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await participantService.registerAndSendVerification(email, password);
      setStep('verify');
      setInfo('Verification email sent. Verify your inbox link, then click Complete Activation.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start activation.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteActivation = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await participantService.activateAfterVerification();
      setStep('done');
      navigate(ROUTES.PARTICIPANT);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Activation check failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Participant Onboarding"
        title="Activate Participant Account"
        description="Each approved team member activates their own account using their registered email, email ownership verification, and a personal password."
      />

      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
        {(!backendConfigured || appEnv.isReviewMode) && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-400"
          >
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>
                {appEnv.isReviewMode
                  ? 'Development Preview — Account Activation Disabled'
                  : 'Local Preview Mode'}
              </span>
            </div>
            <p className="mt-1">
              {appEnv.isReviewMode ? (
                <>
                  Live account creation and email verification are disabled in this external review
                  preview. Visit the{' '}
                  <Link to={ROUTES.DEMO_PARTICIPANT} className="font-semibold underline">
                    Participant Portal Demo
                  </Link>{' '}
                  to inspect the workspace experience.
                </>
              ) : (
                <>
                  Firebase Authentication is inactive in local mode. Configure{' '}
                  <code>VITE_DATA_SOURCE_MODE=emulator</code> or <code>firebase</code> in{' '}
                  <code>.env.local</code> to activate live participant accounts.
                </>
              )}
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 shadow-[var(--panel-shadow)]">
          {step === 'create' && (
            <form onSubmit={(e) => void handleCreateAccount(e)} className="space-y-4">
              <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>Step 1 // Create Personal Credentials</span>
              </div>

              <div>
                <label htmlFor="act-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Registered Email Address
                </label>
                <input
                  id="act-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@institution.edu"
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="act-password" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Create Password (min 8 characters)
                </label>
                <input
                  id="act-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || !backendConfigured}
                className="w-full rounded-md bg-[var(--cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? 'Creating Account...' : 'Create Account & Send Verification'}
              </button>
            </form>
          )}

          {step === 'verify' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
                <MailCheck className="h-4 w-4" aria-hidden="true" />
                <span>Step 2 // Verify Email &amp; Link Team</span>
              </div>

              {info && <p className="text-sm text-[var(--text-primary)]">{info}</p>}
              {error && (
                <p role="alert" className="text-xs text-red-400">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleCompleteActivation()}
                  className="rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90"
                >
                  {busy ? 'Verifying...' : 'Complete Activation'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void participantService.resendVerification()}
                  className="rounded-md border border-[var(--border-hairline)] px-4 py-2.5 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                >
                  Resend Verification
                </button>
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="flex items-center gap-3 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>Account activated! Redirecting to your team workspace...</span>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-secondary)]">
            <Link to={ROUTES.LOGIN} className="transition-colors hover:text-[var(--accent-secondary)]">
              Already activated? Sign In →
            </Link>
            <Link to={ROUTES.REGISTER_STATUS} className="transition-colors hover:text-[var(--accent-secondary)]">
              Check Status
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export default ActivatePage;
