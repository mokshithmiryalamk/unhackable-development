import { Link } from 'react-router-dom';
import { Eye, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { appEnv } from '@/config/env';
import { ROUTES } from '@/config/routes';

export function ReviewPreviewBanner() {
  if (!appEnv.isReviewMode) return null;

  return (
    <div
      role="region"
      aria-label="Development Preview Notice"
      className="border-b border-[#00C8F5]/25 bg-[#03122E] px-4 py-2 text-xs text-[#DCEEFF]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:px-2 lg:px-4">
        <div className="flex items-center gap-2">
          <Eye className="h-3.5 w-3.5 shrink-0 text-[#00C8F5]" aria-hidden="true" />
          <span>
            <strong className="text-[#F7FAFF]">
              Development Preview — UNHACKABLE 2027.
            </strong>{' '}
            Event information and functionality are provisional and subject to change.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={ROUTES.DEMO_PARTICIPANT}
            className="inline-flex items-center gap-1 rounded border border-[#00C8F5]/40 bg-[#0878F9]/15 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] hover:bg-[#0878F9]/30"
          >
            <LayoutDashboard className="h-3 w-3" aria-hidden="true" />
            <span>Participant Demo</span>
          </Link>
          <Link
            to={ROUTES.DEMO_ORGANIZER}
            className="inline-flex items-center gap-1 rounded border border-[#DCEEFF]/25 bg-[#020817]/60 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#DCEEFF] hover:border-[#00C8F5]/60"
          >
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            <span>Organizer Demo</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
