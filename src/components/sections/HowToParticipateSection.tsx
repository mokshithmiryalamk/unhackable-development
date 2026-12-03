import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/config/routes';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Register Externally',
    description:
      'Complete team registration on the official external platform once registration opens.',
    to: ROUTES.REGISTER_STATUS,
    cta: 'Registration Info',
  },
  {
    step: '02',
    title: 'Verify & Activate',
    description:
      'Verify your imported registration status and activate your individual participant account.',
    to: ROUTES.ACTIVATE,
    cta: 'Activate Workspace',
  },
  {
    step: '03',
    title: 'Check In & Build',
    description:
      'Access your digital pass, complete venue check-in at Aziz Nagar Campus, and compete for 24 hours.',
    to: ROUTES.PARTICIPANT,
    cta: 'Participant Portal',
  },
] as const;

export function HowToParticipateSection() {
  return (
    <section
      aria-labelledby="journey-heading"
      className="border-b border-[#DCEEFF]/12 bg-[#04173A] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCEEFF]/12 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.2em] text-[#00C8F5] uppercase">
              03 // Participant Journey
            </span>
            <h2
              id="journey-heading"
              className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7FAFF] sm:text-5xl"
            >
              How to Participate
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

        {/* Horizontal Editorial Step Timeline (Hairline-connected, no boxed cards) */}
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {JOURNEY_STEPS.map((item) => (
            <li
              key={item.step}
              className="relative flex flex-col justify-between border-t-2 border-[#00C8F5]/45 pt-6"
            >
              <div>
                <span className="font-[family-name:var(--font-mono)] text-xs font-bold tracking-[0.22em] text-[#00C8F5]">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#DCEEFF]/80">
                  {item.description}
                </p>
              </div>
              <Link
                to={item.to}
                className="mt-5 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5] hover:underline"
              >
                <span>{item.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
