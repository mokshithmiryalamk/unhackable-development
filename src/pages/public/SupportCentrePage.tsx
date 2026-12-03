import { Link } from 'react-router-dom';
import { HelpCircle, LifeBuoy, Mail, PhoneCall, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';

export function SupportCentrePage() {
  const { snapshot } = usePortalContent();
  const { contact, venue } = snapshot;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Help Desk & Enquiries"
        title="Support Centre"
        description="Technical assistance, registration enquiries, venue help desk information, and internal participant support tickets."
      />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-7">
            <LifeBuoy className="h-5 w-5 text-[#00C8F5]" aria-hidden="true" />
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
              Internal Support Tickets
            </h2>
            <p className="mt-2 text-sm text-[#93B4D8]">
              Verified participants can raise, track, and reply to private or team-shared
              support tickets directly inside the Participant Portal.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to={ROUTES.PARTICIPANT}
                className="rounded-md bg-[#0878F9] px-4 py-2 text-xs font-semibold text-[#F7FAFF]"
              >
                Open Participant Support
              </Link>
              <Link
                to={ROUTES.REGISTER_STATUS}
                className="rounded-md border border-[#DCEEFF]/20 px-4 py-2 text-xs font-semibold text-[#DCEEFF]"
              >
                Registration Status
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-7">
            <HelpCircle className="h-5 w-5 text-[#00C8F5]" aria-hidden="true" />
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
              Official Contact &amp; FAQs
            </h2>
            {contact.isConfirmed && contact.officialEmail ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-[#DCEEFF]">
                <Mail className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <a href={`mailto:${contact.officialEmail}`} className="hover:underline">
                  {contact.officialEmail}
                </a>
              </p>
            ) : (
              <p className="mt-2 text-sm text-[#93B4D8]">{contact.coordinatorNote}</p>
            )}
            <Link
              to={ROUTES.FAQ}
              className="mt-5 inline-block font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] hover:underline"
            >
              Browse Official FAQs →
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCEEFF]/12 bg-[#04173A] p-7">
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
            {venue.emergencyContact ? (
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            )}
            <span>On-Campus Assistance &amp; Lost &amp; Found</span>
          </div>
          <p className="mt-2 text-sm text-[#93B4D8]">
            {venue.helpDeskInfo ??
              'On-campus help desk locations, lost & found notices, and emergency support numbers will appear here once published by organizers.'}
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

export default SupportCentrePage;
