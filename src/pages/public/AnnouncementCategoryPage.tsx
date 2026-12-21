import { useState } from 'react';
import { AlertTriangle, Megaphone, Pin, Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  NOTICE_GROUPS,
  findNoticeGroup,
  noticesInGroup,
} from '@/config/announcementCategories';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatIstDateTime } from '@/utils/format';

export function AnnouncementCategoryPage() {
  const { category } = useParams<{ category: string }>();
  const { snapshot } = usePortalContent();
  const [query, setQuery] = useState('');

  const group = findNoticeGroup(category);

  if (!group) {
    return (
      <PublicLayout>
        <PageHeader
          eyebrow="Official Notice Board"
          title="Notice Category Not Found"
          description="That announcement category does not exist."
        />
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <EmptyState
            icon={Megaphone}
            badgeText="Unknown Category"
            title="This Notice Category Is Unavailable"
            description="Choose one of the official notice categories from the notice board."
            actionLabel="Open Notice Board"
            actionTo={ROUTES.ANNOUNCEMENTS}
          />
        </div>
      </PublicLayout>
    );
  }

  const rank = { emergency: 0, pinned: 1, normal: 2 };
  const groupItems = noticesInGroup(snapshot.announcements, group).sort((a, b) => {
    if (rank[a.priority] !== rank[b.priority]) {
      return rank[a.priority] - rank[b.priority];
    }
    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });

  const q = query.trim().toLowerCase();
  const filtered = groupItems.filter((item) => {
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.body.toLowerCase().includes(q) ||
      (item.category ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={`Notice Board • ${group.label}`}
        title={`${group.label} Announcements`}
        description={group.description}
      />

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Notice categories" className="flex flex-wrap gap-2">
            {NOTICE_GROUPS.map((item) => (
              <Link
                key={item.slug}
                to={`${ROUTES.ANNOUNCEMENTS}/${item.slug}`}
                aria-current={item.slug === group.slug ? 'page' : undefined}
                className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase transition-colors ${
                  item.slug === group.slug
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to={ROUTES.UPDATES}
              className="rounded-md border border-[var(--border-hairline)] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--text-secondary)] uppercase transition-colors hover:text-[var(--text-primary)]"
            >
              All Updates
            </Link>
          </nav>

          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${group.label.toLowerCase()} notices...`}
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-well)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            badgeText={q ? 'No Matches' : 'No Notices Yet'}
            title={q ? 'No Matching Notices Found' : `No ${group.label} Announcements Yet`}
            description={
              q
                ? 'Try a different search term or switch to another notice category.'
                : 'Official notices in this category will appear here once published by the organizing team.'
            }
            actionLabel="Open Notice Board"
            actionTo={ROUTES.ANNOUNCEMENTS}
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => {
              const isEmergency = item.priority === 'emergency';
              const isPinned = item.priority === 'pinned';

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-5 ${
                    isEmergency
                      ? 'border-[var(--state-emergency)]/45 bg-[var(--state-emergency)]/10'
                      : isPinned
                        ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase ${
                        isEmergency
                          ? 'bg-[var(--state-emergency)]/15 text-[var(--state-emergency)]'
                          : isPinned
                            ? 'bg-[var(--accent-primary)]/20 text-[var(--accent-secondary)]'
                            : 'bg-[var(--bg-well)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {isEmergency && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
                      {isPinned && <Pin className="h-3 w-3" aria-hidden="true" />}
                      {item.priority}
                      {item.category ? ` • ${item.category}` : ''}
                    </span>
                    <time
                      dateTime={item.updatedAt}
                      className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]"
                    >
                      {formatIstDateTime(item.updatedAt)}
                    </time>
                  </div>
                  <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.body}</p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default AnnouncementCategoryPage;
