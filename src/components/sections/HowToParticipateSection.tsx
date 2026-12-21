import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

export function HowToParticipateSection() {
  const { snapshot } = usePortalContent();
  const { registration } = snapshot;
  const regOpen = Boolean(registration?.externalUrl && registration?.buttonVisible);

  const steps = [
    {
      step: '01',
      title: 'Register',
      description: regOpen
        ? 'Submit your team via the official external registration form.'
        : 'External registration opens once organizers publish the form.',
      to: ROUTES.REGISTER_STATUS,
      cta: 'Registration info',
    },
    {
      step: '02',
      title: 'Verify status',
      description: 'Confirm your registration reference and approval.',
      to: ROUTES.REGISTER_STATUS,
      cta: 'Check status',
    },
    {
      step: '03',
      title: 'Activate account',
      description: 'Set individual credentials for your workspace.',
      to: ROUTES.ACTIVATE,
      cta: 'Activate',
    },
    {
      step: '04',
      title: 'Prepare team',
      description: 'Review team profile and access your digital entry pass.',
      to: ROUTES.PARTICIPANT,
      cta: 'Team portal',
    },
    {
      step: '05',
      title: 'Check in & build',
      description: 'Scan in at Aziz Nagar Campus and start building.',
      to: ROUTES.LIVE,
      cta: 'Live Hub',
    },
  ];

  return (
    <section
      aria-labelledby="journey-heading"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
              04 // Participation Flow
            </span>
            <h2
              id="journey-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              From registration to kickoff.
            </h2>
          </div>

          <Link
            to={ROUTES.REGISTER_STATUS}
            className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
          >
            <span>Check Status</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
          {steps.map((item) => (
            <li
              key={item.step}
              className="flex flex-col justify-between border-l border-[var(--border-hairline)] pl-4 lg:border-l-0 lg:border-t lg:pt-5 lg:pl-0"
            >
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)]">
                  {item.step}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </div>
              <Link
                to={item.to}
                className="mt-3 inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--accent-secondary)]"
              >
                <span>{item.cta}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
