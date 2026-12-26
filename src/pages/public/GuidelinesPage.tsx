import { useState } from 'react';
import { ChevronDown, FileText, Scale, Search, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';

export function GuidelinesPage({ embedded = false }: { embedded?: boolean } = {}) {
  const { snapshot } = usePortalContent();
  const { rules, evaluationCriteria, resources, faqs } = snapshot;
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const sortedRules = [...rules]
    .sort((a, b) => a.order - b.order)
    .filter(
      (r) =>
        !q ||
        r.category.toLowerCase().includes(q) ||
        (r.title ?? '').toLowerCase().includes(q) ||
        r.text.toLowerCase().includes(q),
    );
  const sortedCriteria = [...evaluationCriteria].sort((a, b) => a.order - b.order);
  const sortedFaqs = [...faqs].sort((a, b) => a.order - b.order);

  const content = (
    <div className={embedded ? 'space-y-14' : 'mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8'}>
        {/* Searchable Rulebook Filter */}
        <div className="relative max-w-md">
          <Search
            className="absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rules and guidelines..."
            aria-label="Search rules and guidelines"
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] py-2 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>

        <section aria-labelledby="rules-heading">
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Rules &amp; Eligibility</span>
          </div>
          <h2
            id="rules-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]"
          >
            Competition Rules &amp; Code of Conduct
          </h2>

          <div className="mt-6">
            {sortedRules.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                badgeText="Pending Publication"
                title={
                  q
                    ? 'No Rules Matching Your Search'
                    : 'Official Rules & Eligibility Pending Confirmation'
                }
                description="Team size limits, eligibility criteria, and the official UNHACKABLE 2027 Code of Conduct will be published here once approved by organizers."
              />
            ) : (
              <ul className="space-y-3">
                {sortedRules.map((rule) => (
                  <li
                    key={rule.id}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] uppercase">
                      {rule.category}
                    </span>
                    {rule.title && (
                      <h3 className="mt-1 font-semibold text-[var(--text-primary)]">{rule.title}</h3>
                    )}
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {rule.text}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section aria-labelledby="evaluation-heading">
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>Judging Rubric</span>
          </div>
          <h2
            id="evaluation-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]"
          >
            Evaluation Criteria
          </h2>

          <div className="mt-6">
            {sortedCriteria.length === 0 ? (
              <EmptyState
                icon={Scale}
                badgeText="Pending Publication"
                title="Evaluation Rubric Pending Confirmation"
                description="Official judging parameters and scoring weightages will be published prior to the hackathon."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {sortedCriteria.map((criterion) => (
                  <div
                    key={criterion.id}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-[var(--text-primary)]">{criterion.title}</h3>
                      {criterion.weightPercent !== undefined && (
                        <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)]">
                          {criterion.weightPercent}%
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      {criterion.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="resources-heading">
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-[0.18em] text-[var(--accent-secondary)] uppercase">
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Downloads</span>
          </div>
          <h2
            id="resources-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]"
          >
            Official Documents &amp; Resources
          </h2>

          <div className="mt-6">
            {resources.length === 0 ? (
              <EmptyState
                icon={FileText}
                badgeText="No Files Yet"
                title="Official Brochures & Rulebooks Pending Upload"
                description="Verified PDFs, participant handbooks, and preparation guides will appear here once published."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {resources.map((doc) => (
                  <a
                    key={doc.id}
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-secondary)] uppercase">
                      {doc.fileType}
                    </span>
                    <h3 className="mt-1 font-semibold text-[var(--text-primary)]">{doc.title}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{doc.description}</p>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        {sortedFaqs.length > 0 && (
          <section aria-labelledby="faq-heading">
            <h2
              id="faq-heading"
              className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text-primary)]"
            >
              Frequently Asked Questions
            </h2>
            <div className="mt-6 space-y-3">
              {sortedFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const panelId = `faq-panel-${faq.id}`;
                return (
                  <div
                    key={faq.id}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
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
                      <div
                        id={panelId}
                        className="border-t border-[var(--border-hairline)] px-5 py-4 text-sm leading-relaxed text-[var(--text-secondary)]"
                      >
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
    </div>
  );

  if (embedded) return content;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Rules, Evaluation & Resources"
        title="Guidelines & FAQs"
        description="Searchable competition rules, eligibility requirements, evaluation criteria, official documents, and frequently asked questions."
      />
      {content}
    </PublicLayout>
  );
}

export default GuidelinesPage;
