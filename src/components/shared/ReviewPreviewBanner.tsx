import { Sparkles } from 'lucide-react';
import { appEnv } from '@/config/env';

export function ReviewPreviewBanner() {
  if (!appEnv.isReviewMode) return null;

  return (
    <div
      role="region"
      aria-label="Event Notice"
      className="border-b border-white/[0.08] bg-[#05070B] px-4 py-1.5 text-[11px] text-[#B8C4D9]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
        <Sparkles className="h-3 w-3 shrink-0 text-[#00E5FF]" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-[#F7FAFF]">UNHACKABLE 2027</strong>
          <span className="mx-1.5 opacity-40">·</span>
          <span>Registrations are OPEN · 23 January 2027 · KLH University, Aziz Nagar</span>
        </span>
      </div>
    </div>
  );
}
