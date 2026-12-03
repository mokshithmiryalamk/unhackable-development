import type { ReactNode } from 'react';

export type BadgeTone = 'cyan' | 'electric' | 'emerald' | 'amber' | 'red' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  cyan: 'border-[#00C8F5]/35 bg-[#00C8F5]/10 text-[#00C8F5]',
  electric: 'border-[#0878F9]/40 bg-[#0878F9]/15 text-[#DCEEFF]',
  emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  amber: 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-amber-300',
  red: 'border-red-500/40 bg-red-500/15 text-red-200',
  neutral: 'border-[#DCEEFF]/20 bg-[#03122E] text-[#93B4D8]',
};

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider uppercase ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
