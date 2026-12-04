import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  QrCode,
  Trophy,
  Users,
} from 'lucide-react';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { ActionCentreCard, type ActionCentreItem } from '@/components/ui/ActionCentreCard';
import { PortalShell, type PortalNavGroup } from '@/components/ui/PortalShell';
import { ROUTES } from '@/config/routes';
import {
  DEMO_NON_OPERATIONAL_PASS_TOKEN,
  DEMO_PARTICIPANT_ANNOUNCEMENTS,
  DEMO_PARTICIPANT_MEMBER,
  DEMO_PARTICIPANT_TEAM,
  DEMO_RESULTS_ITEMS,
  DEMO_SCHEDULE_ITEMS,
  DEMO_SUPPORT_TICKETS,
} from '@/data/reviewDemoData';
import { usePortalContent } from '@/hooks/usePortalContent';

type DemoPartTab =
  | 'overview'
  | 'team'
  | 'schedule'
  | 'challenges'
  | 'results'
  | 'pass'
  | 'preparation'
  | 'announcements'
  | 'support'
  | 'account';

export function DemoParticipantPage() {
  const { snapshot } = usePortalContent();
  const navigate = useNavigate();
  const [tab, setTab] = useState<DemoPartTab>('overview');
  const [passQrUrl, setPassQrUrl] = useState('');
  const [prepChecks, setPrepChecks] = useState<Record<string, boolean>>({});
  const [simNote, setSimNote] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState(DEMO_PARTICIPANT_TEAM.projectTitle ?? '');

  useEffect(() => {
    void QRCode.toDataURL(DEMO_NON_OPERATIONAL_PASS_TOKEN, {
      width: 220,
      margin: 2,
      color: { dark: '#03122E', light: '#F7FAFF' },
    }).then(setPassQrUrl);
  }, []);

  const navGroups: PortalNavGroup<DemoPartTab>[] = [
    {
      group: 'Workspace',
      items: [
        { id: 'overview', label: 'Overview & Progress', icon: LayoutDashboard },
        { id: 'team', label: 'My Team & Profile', icon: Users },
      ],
    },
    {
      group: 'Competition',
      items: [
        { id: 'schedule', label: 'Personalized Timeline', icon: Calendar },
        { id: 'challenges', label: 'Challenges', icon: Layers },
        { id: 'results', label: 'Results', icon: Trophy },
      ],
    },
    {
      group: 'Participation',
      items: [
        { id: 'pass', label: 'Digital Pass & Venue', icon: QrCode },
        { id: 'preparation', label: 'Preparation', icon: ClipboardCheck },
      ],
    },
    {
      group: 'Communication',
      items: [
        {
          id: 'announcements',
          label: 'Announcements',
          icon: Bell,
          badge: DEMO_PARTICIPANT_ANNOUNCEMENTS.length,
        },
        { id: 'support', label: 'Support Tickets', icon: LifeBuoy, badge: 1 },
      ],
    },
    {
      group: 'Account',
      items: [{ id: 'account', label: 'Certificates & Account', icon: Award }],
    },
  ];

  const actionItems: ActionCentreItem[] = [
    {
      id: 'demo-act-1',
      title: 'Team profile completed (Sample)',
      description: `Project title: ${projectTitle}`,
      priority: 'completed',
      actionLabel: 'My Team',
      onAction: () => setTab('team'),
    },
    {
      id: 'demo-act-2',
      title: 'Preview Digital Pass (Non-Operational)',
      description: 'Sample QR pass for layout inspection only — not valid for check-in.',
      priority: 'recommended',
      actionLabel: 'Digital Pass',
      onAction: () => setTab('pass'),
    },
    {
      id: 'demo-act-3',
      title: '1 sample support conversation',
      description: 'Inspect two-way support ticket UI with sanitized preview data.',
      priority: 'awaiting_organizer',
      actionLabel: 'Support',
      onAction: () => setTab('support'),
    },
  ];

  const milestones = [
    { label: 'Registration Approved', done: true },
    { label: 'Participant Account Activated', done: true },
    { label: 'Team Profile Completed', done: true },
    { label: 'Venue Check-In', done: false },
    { label: 'Qualification / Results Published', done: false },
  ];

  return (
    <PortalShell
      brandLabel={DEMO_PARTICIPANT_TEAM.teamName}
      brandSublabel="REVIEW DEMO // SANITIZED"
      roleBadge="Demo Leader"
      userEmail={DEMO_PARTICIPANT_MEMBER.email}
      groups={navGroups}
      activeId={tab}
      onSelect={setTab}
      onSignOut={() => void navigate(ROUTES.HOME)}
      headerExtra={
        <Link
          to={ROUTES.DEMO_ORGANIZER}
          className="hidden rounded border border-[#00C8F5]/35 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] hover:bg-[#0878F9]/20 sm:inline-block"
        >
          Switch to Organizer Demo
        </Link>
      }
    >
      <div className="space-y-6">
        <div
          role="status"
          className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3 text-xs text-amber-200"
        >
          <strong>Participant Portal Demonstration (Read-Only / Simulated Preview):</strong>{' '}
          Displaying sanitized fictional data. No authentication is active and no backend writes are
          permitted.
        </div>

        {simNote && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
            {simNote}
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <EventCountdown compact />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
                {[
                  { label: 'Registration', value: 'Confirmed' },
                  { label: 'Account', value: 'Preview' },
                  { label: 'Venue Bay', value: 'Bay A-12' },
                  { label: 'Open Tickets', value: '1' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col justify-between rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] p-4"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                      {stat.label}
                    </span>
                    <span className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <ActionCentreCard
              title="Participant Action Centre"
              subtitle="Sample prioritized actions for review"
              items={actionItems}
            />

            <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
              <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                <ClipboardList className="h-5 w-5 text-[#00C8F5]" aria-hidden="true" />
                <span>Team Progress Tracker</span>
              </h2>
              <ul className="mt-4 divide-y divide-[#DCEEFF]/10">
                {milestones.map((m) => (
                  <li key={m.label} className="flex items-center justify-between py-3 text-sm">
                    <span className="text-[#DCEEFF]">{m.label}</span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs ${
                        m.done ? 'text-emerald-300' : 'text-[#93B4D8]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {m.done ? 'Completed' : 'Pending'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'team' && (
          <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Shared Team Profile (Local Simulation)
            </h2>
            <div>
              <label htmlFor="demo-project-title" className="block text-xs text-[#DCEEFF]">
                Project Working Title
              </label>
              <input
                id="demo-project-title"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="mt-1 w-full rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setSimNote('Simulated preview only: local state updated without backend writes.')
              }
              className="rounded-md bg-[#0878F9] px-4 py-2 text-xs font-semibold text-[#F7FAFF]"
            >
              Simulate Save Profile
            </button>
          </div>
        )}

        {tab === 'schedule' && (
          <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                Personalized Timeline // {DEMO_PARTICIPANT_TEAM.trackSlug}
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                My Competition &amp; Logistics Timeline (Preview)
              </h2>
            </div>
            <div className="grid gap-3 rounded-xl border border-[#DCEEFF]/10 bg-[#020817]/70 p-4 sm:grid-cols-2">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                  Reporting Desk
                </span>
                <p className="mt-1 text-xs font-semibold text-[#F7FAFF]">
                  {DEMO_PARTICIPANT_TEAM.reportingDesk}
                </p>
              </div>
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                  Assigned Hacking Bay
                </span>
                <p className="mt-1 text-xs font-semibold text-[#F7FAFF]">
                  {DEMO_PARTICIPANT_TEAM.venueRoom}
                </p>
              </div>
            </div>
            <div className="divide-y divide-[#DCEEFF]/10">
              {(snapshot.schedule.length > 0 ? snapshot.schedule : DEMO_SCHEDULE_ITEMS).map(
                (item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F7FAFF]">{item.title}</p>
                      <p className="text-xs text-[#93B4D8]">
                        {item.dayLabel} • {item.location}
                      </p>
                    </div>
                    {item.trackSlug && (
                      <span className="rounded border border-[#00C8F5]/30 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                        {item.trackSlug}
                      </span>
                    )}
                  </div>
                ),
              )}
            </div>
          </div>
        )}

        {tab === 'challenges' && (
          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Applicable Challenges (Cybersecurity)
            </h2>
            <p className="mt-2 text-sm text-[#93B4D8]">
              Official track problem statements will unlock when published during the event.
            </p>
          </div>
        )}

        {tab === 'results' && (
          <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Qualification &amp; Results (Sample Demonstration)
            </h2>
            <div className="divide-y divide-[#DCEEFF]/10">
              {DEMO_RESULTS_ITEMS.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-[#F7FAFF]">
                    {r.teamName} ({r.roundLabel})
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'pass' && (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <div className="overflow-hidden rounded-2xl border border-[#00C8F5]/35 bg-gradient-to-br from-[#062453] via-[#03122E] to-[#020817] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#DCEEFF]/15 bg-[#020817]/50 px-6 py-4">
                <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#00C8F5] uppercase">
                  UNHACKABLE 2027 // WALLET PASS PREVIEW
                </span>
                <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-amber-300 uppercase">
                  Non-Operational Preview Pass
                </span>
              </div>
              <div className="p-6 text-center">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
                  {DEMO_PARTICIPANT_MEMBER.fullName}
                </h2>
                <p className="mt-1 text-xs text-[#93B4D8]">
                  {DEMO_PARTICIPANT_TEAM.teamName} ({DEMO_PARTICIPANT_TEAM.teamId})
                </p>
                {passQrUrl && (
                  <div className="mt-5 inline-block rounded-xl border-4 border-[#00C8F5]/30 bg-[#F7FAFF] p-3.5 shadow-lg">
                    <img
                      src={passQrUrl}
                      alt="Non-operational sample QR preview"
                      className="h-44 w-44"
                    />
                  </div>
                )}
                <p className="mt-4 font-[family-name:var(--font-mono)] text-xs text-[#93B4D8]">
                  {DEMO_NON_OPERATIONAL_PASS_TOKEN}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                Sample Venue &amp; Reporting
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                  <dt className="text-[#93B4D8]">Campus</dt>
                  <dd className="text-[#F7FAFF]">{snapshot.venue.campusName}</dd>
                </div>
                <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                  <dt className="text-[#93B4D8]">Reporting Desk</dt>
                  <dd className="text-[#F7FAFF]">{DEMO_PARTICIPANT_TEAM.reportingDesk}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#93B4D8]">Room / Bay</dt>
                  <dd className="text-[#F7FAFF]">{DEMO_PARTICIPANT_TEAM.venueRoom}</dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {tab === 'preparation' && (
          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Preparation Checklist (Local Simulation)
            </h2>
            <div className="mt-4 space-y-2.5 text-sm text-[#DCEEFF]">
              {[
                'Verify institutional ID & digital pass QR',
                'Confirm laptop, chargers, and required development tools',
                'Review competition track guidelines & evaluation rubric',
              ].map((item) => (
                <label key={item} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={Boolean(prepChecks[item])}
                    onChange={(e) =>
                      setPrepChecks((prev) => ({ ...prev, [item]: e.target.checked }))
                    }
                  />
                  <span className={prepChecks[item] ? 'line-through opacity-70' : ''}>{item}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="space-y-3 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Targeted Announcements (Sample)
            </h2>
            {DEMO_PARTICIPANT_ANNOUNCEMENTS.map((a) => (
              <div key={a.id} className="rounded-lg border border-[#DCEEFF]/12 bg-[#020817] p-4">
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                  {a.priority} • Audience: {a.audience}
                </span>
                <h3 className="mt-1 font-semibold text-[#F7FAFF]">{a.title}</h3>
                <p className="mt-1 text-xs text-[#93B4D8]">{a.body}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'support' && (
          <div className="space-y-3">
            {DEMO_SUPPORT_TICKETS.map((t) => (
              <div key={t.id} className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-[family-name:var(--font-mono)] text-[#00C8F5]">
                    {t.ticketCode} • {t.category}
                  </span>
                  <span className="uppercase text-[#93B4D8]">{t.status.replace(/_/g, ' ')}</span>
                </div>
                <h3 className="mt-1 font-semibold text-[#F7FAFF]">{t.subject}</h3>
                <p className="mt-1 text-xs text-[#93B4D8]">{t.description}</p>
                <div className="mt-3 space-y-2 border-t border-[#DCEEFF]/10 pt-3">
                  {t.messages.map((m) => (
                    <div key={m.id} className="rounded bg-[#020817] px-3 py-2 text-xs">
                      <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                        {m.senderRole}:{' '}
                      </span>
                      <span className="text-[#DCEEFF]">{m.body}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'account' && (
          <div className="space-y-3 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Certificate Information &amp; Account
            </h2>
            <p className="text-sm text-[#93B4D8]">{snapshot.certificates.eligibilityNote}</p>
            <Link
              to={ROUTES.HOME}
              className="inline-block rounded-md border border-[#DCEEFF]/20 px-4 py-2 text-xs text-[#DCEEFF]"
            >
              Return to Public Website
            </Link>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

export default DemoParticipantPage;
