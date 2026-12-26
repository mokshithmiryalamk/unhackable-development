import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Calendar,
  HelpCircle,
  MapPin,
  Megaphone,
  ShieldCheck,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { SchedulePage } from '@/pages/public/SchedulePage';
import { GuidelinesPage } from '@/pages/public/GuidelinesPage';
import { VenuePage } from '@/pages/public/VenuePage';
import { UpdatesPage } from '@/pages/public/UpdatesPage';
import { FaqPage } from '@/pages/public/FaqPage';
import { ResourcesPage } from '@/pages/public/ResourcesPage';
import { usePortalContent } from '@/hooks/usePortalContent';

export type EventGuideTab =
  | 'schedule'
  | 'guidelines'
  | 'venue'
  | 'announcements'
  | 'faqs'
  | 'resources';

const VALID_TABS = new Set<EventGuideTab>([
  'schedule',
  'guidelines',
  'venue',
  'announcements',
  'faqs',
  'resources',
]);

const TABS: Array<{
  id: EventGuideTab;
  label: string;
  description: string;
  Icon: typeof Calendar;
}> = [
  {
    id: 'schedule',
    label: 'Schedule',
    description: 'Official IST timeline, session filters, bookmarks, and calendar export.',
    Icon: Calendar,
  },
  {
    id: 'guidelines',
    label: 'Guidelines',
    description: 'Searchable competition rules, eligibility criteria, and evaluation rubric.',
    Icon: ShieldCheck,
  },
  {
    id: 'venue',
    label: 'Venue',
    description: 'Confirmed campus location, reporting zones, and event-day logistics.',
    Icon: MapPin,
  },
  {
    id: 'announcements',
    label: 'Announcements',
    description: 'Official notices, pinned advisories, and event updates.',
    Icon: Megaphone,
  },
  {
    id: 'faqs',
    label: 'FAQs',
    description: 'Verified answers to common questions about UNHACKABLE 2027.',
    Icon: HelpCircle,
  },
  {
    id: 'resources',
    label: 'Resources',
    description: 'Interactive event handbook chapters, guides, and official documents.',
    Icon: BookOpen,
  },
];

export function EventGuidePage() {
  const { snapshot } = usePortalContent();
  const prefersReducedMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab')?.toLowerCase() as EventGuideTab | undefined;
  const activeTab: EventGuideTab = rawTab && VALID_TABS.has(rawTab) ? rawTab : 'schedule';
  const activeMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  const handleSelectTab = (tab: EventGuideTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    // Push history entry so browser back/forward switches tabs naturally.
    setSearchParams(next, { replace: false });
  };

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={`${snapshot.event.name} · Event Guide`}
        title={activeMeta.label}
        description={activeMeta.description}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Horizontal Tab Navigation */}
        <div className="relative">
          <div className="overflow-x-auto pb-2 pr-6 sm:pr-0">
            <div
              role="tablist"
              aria-label="Event Guide Sections"
              className="inline-flex min-w-max items-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5"
            >
              {TABS.map((tab) => {
                const Icon = tab.Icon;
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    id={`guide-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`guide-panel-${tab.id}`}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`relative inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs font-medium whitespace-nowrap transition-colors sm:px-4 ${
                      isActive
                        ? 'text-[var(--cta-ink)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="event-guide-active-tab"
                        aria-hidden="true"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 400, damping: 32 }
                        }
                        className="absolute inset-0 rounded-xl bg-[var(--cta-bg)]"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 bottom-2 w-10 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent md:hidden"
          />
        </div>

        {/* Active Tab Panel */}
        <div
          id={`guide-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`guide-tab-${activeTab}`}
          className="mt-8"
        >
          {activeTab === 'schedule' && <SchedulePage embedded />}
          {activeTab === 'guidelines' && <GuidelinesPage embedded />}
          {activeTab === 'venue' && <VenuePage embedded />}
          {activeTab === 'announcements' && <UpdatesPage embedded />}
          {activeTab === 'faqs' && <FaqPage embedded />}
          {activeTab === 'resources' && <ResourcesPage embedded />}
        </div>
      </div>
    </PublicLayout>
  );
}

export default EventGuidePage;
