import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { appEnv } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { participantService } from '@/services/participantService';

export function LoginPage() {
  const navigate = useNavigate();
  const backendConfigured = participantService.isBackendConfigured();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await participantService.login(email, password);
      navigate(ROUTES.PARTICIPANT);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await participantService.sendPasswordReset(email);
      setInfo('If an account exists for that email, a password reset link has been sent.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Participant Access"
        title="Participant Sign In"
        description="Sign in with your activated registered email and password to access your private team workspace, digital pass, and support tickets."
      />

      <div className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
        {(!backendConfigured || appEnv.isReviewMode) && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-400"
          >
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>
                {appEnv.isReviewMode
                  ? 'Development Preview — Live Authentication Disabled'
                  : 'Local Preview Mode'}
              </span>
            </div>
            <p className="mt-1">
              {appEnv.isReviewMode ? (
                <>
                  Credential sign-in is disabled in this external review preview. Explore the
                  sanitized{' '}
                  <Link to={ROUTES.DEMO_PARTICIPANT} className="font-semibold underline">
                    Participant Portal Demo
                  </Link>{' '}
                  instead.
                </>
              ) : (
                <>
                  Firebase Authentication is inactive in local mode. Configure{' '}
                  <code>VITE_DATA_SOURCE_MODE=emulator</code> or <code>firebase</code> in{' '}
                  <code>.env.local</code>.
                </>
              )}
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 shadow-[var(--panel-shadow)]">
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] uppercase">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{resetMode ? 'Password Recovery' : 'Email & Password'}</span>
          </div>

          <form
            onSubmit={(e) => void (resetMode ? handleReset(e) : handleLogin(e))}
            className="mt-5 space-y-4"
          >
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                Registered Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>

            {!resetMode && (
              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs text-red-400">
                {error}
              </p>
            )}
            {info && (
              <p role="status" className="text-xs text-emerald-400">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !backendConfigured}
              className="w-full rounded-md bg-[var(--cta-bg)] px-5 py-3 text-sm font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy
                ? 'Processing...'
                : resetMode
                  ? 'Send Password Reset Email'
                  : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-secondary)]">
            <button
              type="button"
              onClick={() => {
                setResetMode((prev) => !prev);
                setError(null);
                setInfo(null);
              }}
              className="transition-colors hover:text-[var(--accent-secondary)]"
            >
              {resetMode ? 'Back to Sign In' : 'Forgot password?'}
            </button>

            <Link to={ROUTES.ACTIVATE} className="transition-colors hover:text-[var(--accent-secondary)]">
              Activate Account →
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export default LoginPage;
