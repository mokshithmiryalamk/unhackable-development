import { ArrowRight, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { NOTICE_GROUPS, noticesInGroup } from '@/config/announcementCategories';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import { formatIstDateTime } from '@/utils/format';

export function AnnouncementsHubPage() {
  const { snapshot } = usePortalContent();
  const announcements = [...snapshot.announcements].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );

  return (
    <PublicLayout>
      <PageHeader
        eyebrow="Official Notice Board"
        title="Announcements"
        description="Browse organizer notices by category, or open the priority feed for pinned and emergency updates."
      />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] uppercase">
            {announcements.length} notice{announcements.length === 1 ? '' : 's'} published
          </p>
          <Link
            to={ROUTES.UPDATES}
            className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-secondary)] hover:underline"
          >
            <span>All updates &amp; alerts feed</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {announcements.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            badgeText="No Notices Yet"
            title="Official Announcements Pending"
            description="Official notifications from the UNHACKABLE 2027 organizing committee will appear here once published."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {NOTICE_GROUPS.map((group) => {
              const items = noticesInGroup(announcements, group);
              const latest = items[0];
              return (
                <Link
                  key={group.slug}
                  to={`${ROUTES.ANNOUNCEMENTS}/${group.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.16em] text-[var(--accent-secondary)] uppercase">
                        [{group.code}] {group.label}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)] tabular-nums">
                        {items.length}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {group.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[var(--border-hairline)] pt-3">
                    {latest ? (
                      <>
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {latest.title}
                        </p>
                        <p className="mt-1 font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                          {formatIstDateTime(latest.updatedAt)}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)]">No notices in this category yet.</p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-secondary)] group-hover:underline">
                      <span>Open {group.label}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default AnnouncementsHubPage;
