import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';

export function FaqPage({ embedded = false }: { embedded?: boolean } = {}) {
  const { snapshot } = usePortalContent();
  const sortedFaqs = [...snapshot.faqs].sort((a, b) => a.order - b.order);
  const [openId, setOpenId] = useState<string | null>(null);

  const content = (
    <div className={embedded ? 'max-w-4xl' : 'mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8'}>
        {sortedFaqs.length === 0 ? (
          <EmptyState
            icon={HelpCircle}
            badgeText="Pending Publication"
            title="Official FAQs Pending Confirmation"
            description="Verified answers covering eligibility, campus reporting, hardware/software rules, and judging will be published here."
            actionLabel="About UNHACKABLE 2027"
            actionTo="/#about"
          />
        ) : (
          <div className="space-y-3">
            {sortedFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-[var(--text-primary)]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[var(--accent-secondary)] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[var(--border-hairline)] px-5 py-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
    </div>
  );

  if (embedded) return content;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Participant Information"
        title="Frequently Asked Questions"
        description="Official answers to common questions regarding UNHACKABLE 2027."
      />
      {content}
    </PublicLayout>
  );
}

export default FaqPage;
