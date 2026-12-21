import type { AnnouncementCategory, AnnouncementItem } from '@/types/portal';

export type NoticeGroupSlug = 'general' | 'technical' | 'logistics';

export interface NoticeGroup {
  slug: NoticeGroupSlug;
  label: string;
  code: string;
  description: string;
  /** Raw announcement categories folded into this public notice group. */
  categories: AnnouncementCategory[];
}

export const NOTICE_GROUPS: NoticeGroup[] = [
  {
    slug: 'general',
    label: 'General',
    code: 'GEN',
    description: 'Registration, academic and team-wide organizer notices.',
    categories: ['general', 'registration', 'academic', 'team'],
  },
  {
    slug: 'technical',
    label: 'Technical',
    code: 'TEC',
    description: 'Platform advisories, track briefings and round instructions.',
    categories: ['technical', 'track', 'round'],
  },
  {
    slug: 'logistics',
    label: 'Logistics',
    code: 'LOG',
    description: 'Venue, check-in, food and travel-related updates.',
    categories: ['logistical'],
  },
];

export function findNoticeGroup(slug?: string): NoticeGroup | undefined {
  return NOTICE_GROUPS.find((group) => group.slug === slug);
}

/** Fallback to General so uncategorised notices never disappear. */
export function resolveNoticeGroup(category?: AnnouncementCategory): NoticeGroup {
  return (
    NOTICE_GROUPS.find((group) => category && group.categories.includes(category)) ??
    NOTICE_GROUPS[0]
  );
}

export function noticesInGroup(items: AnnouncementItem[], group: NoticeGroup): AnnouncementItem[] {
  return items.filter((item) => group.categories.includes(item.category ?? 'general') || (!item.category && group.slug === 'general'));
}
