import { ArrowUpRight, FileText } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';

export function ResourcesPage() {
  const { snapshot } = usePortalContent();
  const { resources } = snapshot;

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Official Downloads"
        title="Event Handbook & Resources"
        description="Organizer-published handbooks, official guidelines, schedule PDFs, and preparation resources."
      />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {resources.length === 0 ? (
          <EmptyState
            icon={FileText}
            badgeText="Pending Upload"
            title="Official Event Handbook Pending Publication"
            description="Verified PDFs, rulebooks, and preparation guides will be downloadable here once approved and published by organizers."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {resources.map((doc) => (
              <a
                key={doc.id}
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6 transition-colors hover:border-[#00C8F5]/55"
              >
                <div>
                  <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                    <span>{doc.fileType}</span>
                    {doc.fileSizeLabel && (
                      <span className="text-[#93B4D8]">{doc.fileSizeLabel}</span>
                    )}
                  </div>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF] group-hover:text-[#00C8F5]">
                    {doc.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#93B4D8]">{doc.description}</p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#00C8F5]">
                  <span>Download Resource</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default ResourcesPage;
