import { useState } from 'react';
import { ArrowUpRight, Eye, FileText, X } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { ResourceDocument } from '@/types/portal';

export function ResourcesPage() {
  const { snapshot } = usePortalContent();
  const { resources, certificates } = snapshot;
  const [previewDoc, setPreviewDoc] = useState<ResourceDocument | null>(null);

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Official Downloads"
        title="Event Handbook & Resources"
        description="Organizer-published handbooks, official guidelines, schedule PDFs, certificate instructions, and preparation resources."
      />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {resources.length === 0 ? (
          <EmptyState
            icon={FileText}
            badgeText="Pending Upload"
            title="Official Event Handbook Pending Publication"
            description="Verified PDFs, rulebooks, and preparation guides will be viewable and downloadable here once approved and published by organizers."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {resources.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6"
              >
                <div>
                  <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                    <span>{doc.fileType}</span>
                    {doc.fileSizeLabel && (
                      <span className="text-[#93B4D8]">{doc.fileSizeLabel}</span>
                    )}
                  </div>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {doc.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#93B4D8]">{doc.description}</p>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#DCEEFF]/20 px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF] hover:border-[#00C8F5]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0878F9] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#F7FAFF]"
                  >
                    <span>Download</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Certificate Information */}
        <section className="rounded-xl border border-[#DCEEFF]/12 bg-[#04173A] p-7">
          <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
            Certificate Availability // {certificates.status.replace(/_/g, ' ')}
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
            Participation &amp; Winner Certificates
          </h2>
          <p className="mt-2 text-sm text-[#DCEEFF]/85">
            {certificates.eligibilityNote}
          </p>
          <p className="mt-2 text-xs text-[#93B4D8]">
            {certificates.distributionInstructions}
          </p>
        </section>
      </div>

      {/* Internal Document / PDF Preview Modal */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewDoc.title}`}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#DCEEFF]/20 bg-[#020817]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCEEFF]/12 px-5 py-3.5">
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#F7FAFF]">
                {previewDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Close document preview"
                className="text-[#93B4D8] hover:text-[#F7FAFF]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <iframe
              src={previewDoc.fileUrl}
              title={previewDoc.title}
              className="h-full w-full bg-white"
            />
          </div>
        </div>
      )}
    </PublicLayout>
  );
}

export default ResourcesPage;
