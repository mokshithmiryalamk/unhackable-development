import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Calendar,
  CheckSquare,
  Clock,
  Eye,
  History,
  LifeBuoy,
  Megaphone,
  QrCode,
  Server,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { ActionCentreCard, type ActionCentreItem } from '@/components/ui/ActionCentreCard';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { PortalShell, type PortalNavGroup } from '@/components/ui/PortalShell';
import { ROUTES } from '@/config/routes';
import {
  DEMO_AUDIT_LOGS,
  DEMO_CORRECTIONS,
  DEMO_ORGANIZER_REGISTRATIONS,
  DEMO_ORGANIZER_TEAMS,
  DEMO_PARTICIPANT_ANNOUNCEMENTS,
  DEMO_SUPPORT_TICKETS,
} from '@/data/reviewDemoData';
import type { RegistrationRecord, TeamRecord } from '@/types/portal';

type DemoAdminTab =
  | 'overview'
  | 'registrations'
  | 'teams'
  | 'tasks'
  | 'lifecycle'
  | 'publishing'
  | 'announcements'
  | 'support'
  | 'checkin'
  | 'analytics';

export function DemoOrganizerPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<DemoAdminTab>('overview');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<TeamRecord | null>(null);
  const [simToast, setSimToast] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setSelectedTeam(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const notifySim = (msg: string) => {
    setSimToast(msg);
    window.setTimeout(() => setSimToast(null), 3000);
  };

  const navGroups: PortalNavGroup<DemoAdminTab>[] = [
    {
      group: 'Overview',
      items: [{ id: 'overview', label: 'Overview', icon: Activity }],
    },
    {
      group: 'Registration & Teams',
      items: [
        { id: 'registrations', label: 'Imports & Approvals', icon: Upload, badge: 1 },
        { id: 'teams', label: 'Teams & Corrections', icon: Users, badge: 1 },
        { id: 'tasks', label: 'Task Assignments', icon: CheckSquare, badge: 2 },
      ],
    },
    {
      group: 'Live Event',
      items: [
        { id: 'lifecycle', label: 'Phase, Timer & Display', icon: Clock },
        { id: 'publishing', label: 'Publishing Calendar', icon: Calendar },
      ],
    },
    {
      group: 'Communications',
      items: [
        { id: 'announcements', label: 'Announcements', icon: Megaphone },
        { id: 'support', label: 'Support Queue', icon: LifeBuoy, badge: 1 },
      ],
    },
    {
      group: 'Logistics & System',
      items: [
        { id: 'checkin', label: 'Venue Check-In', icon: QrCode },
        { id: 'analytics', label: 'Analytics & Audit', icon: BarChart3 },
      ],
    },
  ];

  const actionItems: ActionCentreItem[] = [
    {
      id: 'demo-org-1',
      title: '1 sample registration awaiting confirmation',
      description: 'UNH-PREVIEW-102 (MeshPulse) — interactive table preview.',
      priority: 'required',
      actionLabel: 'Registrations',
      onAction: () => setActiveTab('registrations'),
    },
    {
      id: 'demo-org-2',
      title: '1 sample profile correction request',
      description: 'DEMO-TEAM-02 team name correction preview.',
      priority: 'required',
      actionLabel: 'Teams',
      onAction: () => setActiveTab('teams'),
    },
    {
      id: 'demo-org-3',
      title: '1 sample support ticket open',
      description: 'TKT-PREVIEW-01 in Support Queue.',
      priority: 'recommended',
      actionLabel: 'Support Queue',
      onAction: () => setActiveTab('support'),
    },
  ];

  const regColumns: DataTableColumn<RegistrationRecord>[] = [
    {
      key: 'ref',
      header: 'Ref / Team',
      sortValue: (r) => r.registrationRef,
      render: (reg) => (
        <div>
          <span className="font-mono text-[11px] text-[#00C8F5]">{reg.registrationRef}</span>
          <p className="font-semibold text-white">{reg.teamName}</p>
          <p className="text-[11px] text-slate-400">
            {reg.teamId} • {reg.trackSlug}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.status,
      render: (reg) => (
        <span className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-[#00C8F5] uppercase">
          {reg.status}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Preview Action',
      render: () => (
        <button
          type="button"
          onClick={() => notifySim('Preview only: real registration approvals require organizer auth.')}
          className="rounded border border-slate-700 px-2.5 py-1 text-[10px] text-slate-300"
        >
          Simulated Review
        </button>
      ),
    },
  ];

  const teamColumns: DataTableColumn<TeamRecord>[] = [
    {
      key: 'team',
      header: 'Team',
      sortValue: (t) => t.teamName,
      render: (t) => (
        <div>
          <span className="font-mono text-[10px] text-[#00C8F5]">{t.teamId}</span>
          <p className="font-semibold text-white">{t.teamName}</p>
        </div>
      ),
    },
    {
      key: 'room',
      header: 'Room',
      sortValue: (t) => t.venueRoom ?? '',
      render: (t) => <span className="text-slate-300">{t.venueRoom || 'Unassigned'}</span>,
    },
    {
      key: 'profile',
      header: 'Details',
      render: (t) => (
        <button
          type="button"
          onClick={() => setSelectedTeam(t)}
          className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] text-[#00C8F5]"
        >
          <Eye className="h-3 w-3" aria-hidden="true" />
          <span>Profile</span>
        </button>
      ),
    },
  ];

  const allCmdItems = navGroups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })));
  const filteredCmd = allCmdItems.filter((i) =>
    i.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()),
  );

  return (
    <PortalShell
      brandLabel="Organizer Operations"
      brandSublabel="REVIEW DEMO // READ-ONLY"
      roleBadge="Demo Viewer"
      userEmail="ops-demo@preview.invalid"
      groups={navGroups}
      activeId={activeTab}
      onSelect={setActiveTab}
      onSignOut={() => void navigate(ROUTES.HOME)}
      onOpenCommandPalette={() => setCmdOpen(true)}
      headerExtra={
        <Link
          to={ROUTES.DEMO_PARTICIPANT}
          className="hidden rounded border border-[#00C8F5]/35 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] hover:bg-[#0878F9]/20 sm:inline-block"
        >
          Switch to Participant Demo
        </Link>
      }
    >
      <div className="space-y-6">
        <div
          role="status"
          className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3 text-xs text-amber-200"
        >
          <strong>Organizer Operations Demonstration (Sanitized Preview):</strong> All operational
          controls are read-only or local simulations. No organizer privileges or backend writes are
          exposed.
        </div>

        {simToast && (
          <div className="rounded-lg border border-[#00C8F5]/40 bg-[#0878F9]/15 px-4 py-2.5 text-xs text-[#DCEEFF]">
            {simToast}
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Sample Registrations', value: '1/2', sub: '1 pending review' },
                { label: 'Sample Teams', value: '0/2', sub: 'Check-in preview' },
                { label: 'Tickets / Corrections', value: '1 / 1', sub: 'Sample queue' },
                { label: 'Targeted Notices', value: '2', sub: 'Sample preview' },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
                  <span className="font-mono text-[10px] text-[#00C8F5] uppercase">{kpi.label}</span>
                  <div className="mt-1.5 text-2xl font-bold text-white">{kpi.value}</div>
                  <p className="mt-1 text-xs text-slate-400">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ActionCentreCard
                  title="Organizer Action Centre"
                  subtitle="Sample operational queue"
                  items={actionItems}
                />
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 lg:col-span-5">
                <h2 className="flex items-center gap-2 font-semibold text-white">
                  <History className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Sample Activity Feed</span>
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                  {DEMO_AUDIT_LOGS.map((l) => (
                    <li key={l.id}>
                      <span className="font-mono text-[#00C8F5]">{l.action}</span> — {l.summary}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'registrations' && (
          <DataTable
            rows={DEMO_ORGANIZER_REGISTRATIONS}
            getRowId={(r) => r.id}
            columns={regColumns}
            searchPlaceholder="Search sample registrations..."
            searchPredicate={(r, q) =>
              r.registrationRef.toLowerCase().includes(q) ||
              r.teamName.toLowerCase().includes(q) ||
              r.teamId.toLowerCase().includes(q)
            }
          />
        )}

        {activeTab === 'teams' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-xs">
              <h2 className="font-semibold text-white">Sample Correction Requests</h2>
              {DEMO_CORRECTIONS.map((c) => (
                <p key={c.id} className="mt-2 text-slate-300">
                  {c.teamId}: {c.currentValue} → <strong>{c.requestedValue}</strong> ({c.status})
                </p>
              ))}
            </div>
            <DataTable
              rows={DEMO_ORGANIZER_TEAMS}
              getRowId={(t) => t.teamId}
              columns={teamColumns}
              searchPlaceholder="Search sample teams..."
              searchPredicate={(t, q) =>
                t.teamId.toLowerCase().includes(q) || t.teamName.toLowerCase().includes(q)
              }
            />
          </div>
        )}

        {activeTab === 'lifecycle' && (
          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-xs">
            <h2 className="text-base font-bold text-white">Event Control Room (Preview)</h2>
            <p className="text-slate-400">
              Phase overrides, timer pause/resume, +15m extensions, and Venue Display mode controls
              are disabled in public review mode.
            </p>
            <button
              type="button"
              onClick={() => notifySim('Preview only: live timer mutations require organizer auth.')}
              className="rounded border border-slate-700 px-3 py-2 text-slate-300"
            >
              Simulate Phase Switch
            </button>
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-xs">
            <h2 className="text-base font-bold text-white">
              Audience-Targeted Announcements (Sample)
            </h2>
            {DEMO_PARTICIPANT_ANNOUNCEMENTS.map((a) => (
              <div key={a.id} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                  {a.priority} • {a.audience}
                </span>
                <p className="mt-1 font-semibold text-white">{a.title}</p>
                <p className="mt-1 text-slate-400">{a.body}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'support' && (
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-xs">
            <h2 className="text-base font-bold text-white">Support Inbox (Sample)</h2>
            {DEMO_SUPPORT_TICKETS.map((t) => (
              <div key={t.id} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                <span className="font-mono text-[#00C8F5]">
                  {t.ticketCode} • {t.status}
                </span>
                <p className="mt-1 font-semibold text-white">{t.subject}</p>
                <p className="mt-1 text-slate-400">{t.description}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'checkin' && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-xs">
            <h2 className="text-base font-bold text-white">Venue Check-In (Preview)</h2>
            <p className="mt-2 text-slate-400">
              QR and manual check-in verification via Cloud Functions is disabled in static review
              mode.
            </p>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-xs">
            <h2 className="text-base font-bold text-white">Organizer Task Assignments (Sample)</h2>
            {[
              { title: 'Verify Check-In Desk Scanners', area: 'check_in', status: 'in_progress' },
              { title: 'Confirm Judging Rubric Weights', area: 'judging', status: 'todo' },
            ].map((t) => (
              <div
                key={t.title}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3.5"
              >
                <div>
                  <span className="font-mono text-[10px] text-[#00C8F5] uppercase">{t.area}</span>
                  <p className="mt-1 font-semibold text-white">{t.title}</p>
                </div>
                <span className="rounded border border-slate-700 px-2 py-0.5 font-mono text-[10px] text-slate-300 uppercase">
                  {t.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'publishing' && (
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-xs">
            <h2 className="text-base font-bold text-white">Publishing Calendar (Sample)</h2>
            <p className="text-slate-400">
              Review draft vs published status across announcements, schedule sessions, challenges,
              and results before going live.
            </p>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Server className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
              <span>System Health (Review Mode)</span>
            </h2>
            <dl className="mt-4 space-y-2">
              <div className="flex justify-between">
                <dt className="text-slate-400">Runtime Mode</dt>
                <dd className="font-mono text-[#00C8F5]">REVIEW_PREVIEW (STATIC)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Backend Connectivity</dt>
                <dd className="text-amber-300">Intentionally Disconnected</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      {selectedTeam && (
        <div
          role="dialog"
          aria-label={`Team profile ${selectedTeam.teamName}`}
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-xs"
        >
          <div className="h-full w-full max-w-md border-l border-slate-800 bg-[#03122E] p-6 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-base font-bold text-white">{selectedTeam.teamName}</h3>
              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                aria-label="Close team profile"
                className="rounded border border-slate-700 p-1 text-slate-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5">
              <div className="flex justify-between">
                <dt className="text-slate-400">Team ID</dt>
                <dd className="font-mono text-white">{selectedTeam.teamId}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Track</dt>
                <dd className="text-white">{selectedTeam.trackSlug}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Room</dt>
                <dd className="text-white">{selectedTeam.venueRoom || 'Unassigned'}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {cmdOpen && (
        <div
          role="dialog"
          aria-label="Organizer Command Palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-24 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#03122E] p-4">
            <input
              autoFocus
              value={cmdQuery}
              onChange={(e) => setCmdQuery(e.target.value)}
              placeholder="Jump to organizer module..."
              className="w-full rounded-lg border border-slate-700 bg-[#020817] px-3 py-2 text-xs text-white"
            />
            <div className="mt-3 space-y-1">
              {filteredCmd.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setCmdOpen(false);
                    setCmdQuery('');
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-[#DCEEFF] hover:bg-[#0878F9]/25"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10px] text-[#93B4D8]">{item.group}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

export default DemoOrganizerPage;
