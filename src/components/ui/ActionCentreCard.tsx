import { ArrowRight, CheckCircle2, Clock, AlertCircle, Sparkles } from 'lucide-react';

export type ActionPriority = 'required' | 'recommended' | 'awaiting_organizer' | 'completed';

export interface ActionCentreItem {
  id: string;
  title: string;
  description: string;
  priority: ActionPriority;
  actionLabel?: string;
  onAction?: () => void;
}

const PRIORITY_STYLES: Record<
  ActionPriority,
  { label: string; badge: string; icon: typeof AlertCircle }
> = {
  required: {
    label: 'Required',
    badge: 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-amber-300',
    icon: AlertCircle,
  },
  recommended: {
    label: 'Recommended',
    badge: 'border-[#00C8F5]/35 bg-[#00C8F5]/10 text-[#00C8F5]',
    icon: Sparkles,
  },
  awaiting_organizer: {
    label: 'Awaiting Organizer',
    badge: 'border-[#0878F9]/35 bg-[#0878F9]/15 text-[#93B4D8]',
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    badge: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
    icon: CheckCircle2,
  },
};

export function ActionCentreCard({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: ActionCentreItem[];
}) {
  return (
    <section
      aria-label={title}
      className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DCEEFF]/10 pb-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#F7FAFF]">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-[#93B4D8]">{subtitle}</p>}
        </div>
        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
          {items.filter((i) => i.priority !== 'completed').length} Pending
        </span>
      </div>

      <div className="mt-3 divide-y divide-[#DCEEFF]/10">
        {items.length === 0 ? (
          <p className="py-4 text-xs text-[#93B4D8]">No pending actions.</p>
        ) : (
          items.map((item) => {
            const meta = PRIORITY_STYLES[item.priority];
            const Icon = meta.icon;
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F5]" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-[#F7FAFF]">{item.title}</p>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#93B4D8]">{item.description}</p>
                  </div>
                </div>
                {item.actionLabel && item.onAction && (
                  <button
                    type="button"
                    onClick={item.onAction}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#DCEEFF]/20 px-3 py-1.5 text-xs font-medium text-[#DCEEFF] hover:border-[#00C8F5] hover:text-[#F7FAFF]"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
