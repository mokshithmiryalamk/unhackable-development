import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { usePortalTheme } from '@/hooks/usePortalTheme';

export function HowToParticipateSection() {
  const { snapshot } = usePortalContent();
  const { registration } = snapshot;
  const { lowDataMode } = usePortalTheme();
  const prefersReducedMotion = useReducedMotion() || lowDataMode;
  const regOpen = Boolean(registration?.externalUrl && registration?.buttonVisible);

  const steps = [
    {
      step: '01',
      title: 'Register',
      description: regOpen
        ? 'Submit your team on the official external registration portal.'
        : 'External registration opens once organizers publish the official form.',
      to: ROUTES.REGISTER_STATUS,
      cta: 'Registration info',
    },
    {
      step: '02',
      title: 'Verify registration',
      description: 'Confirm your imported registration reference and approval status.',
      to: ROUTES.REGISTER_STATUS,
      cta: 'Check status',
    },
    {
      step: '03',
      title: 'Activate account',
      description: 'Verify your registered email and set your portal credentials once approved.',
      to: ROUTES.ACTIVATE,
      cta: 'Activate',
    },
    {
      step: '04',
      title: 'Prepare team',
      description: 'Complete team profile details and receive your digital event pass.',
      to: ROUTES.PARTICIPANT,
      cta: 'Team portal',
    },
    {
      step: '05',
      title: 'Check in and build',
      description: 'Scan in at Aziz Nagar Campus and compete across the 24-hour sprint.',
      to: ROUTES.LIVE,
      cta: 'Live Hub',
    },
  ];

  return (
    <section
      aria-labelledby="journey-heading"
      className="border-b border-[#DCEEFF]/12 bg-[#03122E] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCEEFF]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              04 // Signal Progression
            </span>
            <h2
              id="journey-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF] sm:text-4xl"
            >
              From Registration to Kickoff
            </h2>
          </div>

          <Link
            to={ROUTES.REGISTER_STATUS}
            className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5] uppercase hover:underline"
          >
            <span>Check Registration Status</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Continuous Signal Conduit Line (Desktop) */}
        <div className="relative mt-10 hidden lg:block" aria-hidden="true">
          <svg viewBox="0 0 1200 28" className="h-7 w-full" fill="none">
            <line
              x1="40"
              y1="14"
              x2="1160"
              y2="14"
              stroke="#0878F9"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            {!prefersReducedMotion && (
              <circle r="3.5" cy="14" fill="#00C8F5">
                <animate attributeName="cx" values="40;1160" dur="4.2s" repeatCount="indefinite" />
              </circle>
            )}
            {[40, 320, 600, 880, 1160].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="14" r="6" fill="#03122E" stroke="#00C8F5" strokeWidth="1.5" />
                <circle cx={cx} cy="14" r="2.5" fill="#00C8F5" />
              </g>
            ))}
          </svg>
        </div>

        {/* Continuous 5-Step Editorial Timeline (No unrelated cards) */}
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-4 lg:grid-cols-5 lg:gap-5">
          {steps.map((item) => (
            <li
              key={item.step}
              className="flex flex-col justify-between border-l border-[#DCEEFF]/15 pl-4 lg:border-l-0 lg:pl-0"
            >
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.2em] text-[#00C8F5]">
                  {item.step}
                </span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#93B4D8] sm:text-sm">
                  {item.description}
                </p>
              </div>
              <Link
                to={item.to}
                className="mt-3 inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[#00C8F5] hover:underline"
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
