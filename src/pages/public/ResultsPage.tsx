import { Trophy } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';

export function ResultsPage() {
  const { snapshot } = usePortalContent();
  const { results, sectionVisibility } = snapshot;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Evaluation & Standings"
        title="Shortlists & Results"
        description="Round-wise team shortlists, finalists, and final prize winners published by the UNHACKABLE 2027 judging panel."
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {!sectionVisibility.results || results.length === 0 ? (
          <EmptyState
            icon={Trophy}
            badgeText="Results Pending"
            title="Shortlists and Final Results Not Yet Published"
            description="Round-wise shortlists and final evaluation standings will be published here once judging rounds conclude."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {results.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-[#DCEEFF]/15 bg-[#04173A] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                    {entry.roundLabel}
                  </span>
                  <span className="rounded border border-[#DCEEFF]/15 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#DCEEFF] uppercase">
                    {entry.status}
                  </span>
                </div>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                  {entry.teamName}
                </h2>
                {entry.rankLabel && (
                  <p className="mt-1 text-sm font-medium text-[#00C8F5]">
                    {entry.rankLabel}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default ResultsPage;
