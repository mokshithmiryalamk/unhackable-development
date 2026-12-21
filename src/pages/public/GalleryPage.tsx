import { useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import type { GalleryItem } from '@/types/portal';

export function GalleryPage() {
  const { snapshot } = usePortalContent();
  const [category, setCategory] = useState<'all' | 'before' | 'during' | 'after'>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const items =
    category === 'all'
      ? snapshot.gallery
      : snapshot.gallery.filter((g) => g.category === category);

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Visual Archive"
        title="Event Gallery"
        description="Organizer-approved photographs and highlights from UNHACKABLE 2027."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter gallery by event phase"
        >
          {(['all', 'before', 'during', 'after'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                category === cat
                  ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            badgeText="Gallery Pending"
            title="No Approved Photographs Published Yet"
            description="Official event photography and highlights will be published here by organizers."
            actionLabel="View Event Updates"
            actionTo={ROUTES.UPDATES}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="aspect-video overflow-hidden bg-[var(--bg-well)]">
                  <img
                    src={item.imageUrl}
                    alt={item.caption ?? item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-secondary)] uppercase">
                    {item.category}
                  </span>
                  <h2 className="mt-1 font-semibold text-[var(--text-primary)]">{item.title}</h2>
                  {item.caption && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 rounded-full bg-[var(--bg-canvas)]/80 p-2 text-[var(--text-primary)] transition-colors hover:text-[var(--accent-secondary)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.caption ?? lightboxItem.title}
              className="max-h-[75vh] w-full rounded object-contain"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              {lightboxItem.title}
            </p>
            {lightboxItem.caption && (
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{lightboxItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </PublicLayout>
  );
}

export default GalleryPage;
