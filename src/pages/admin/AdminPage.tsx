import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Calendar,
  Clock,
  Eye,
  FileText,
  History,
  Layers,
  LifeBuoy,
  Lock,
  LogOut,
  Megaphone,
  Monitor,
  Plus,
  QrCode,
  ShieldAlert,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { appEnv } from '@/config/env';
import { usePortalContent } from '@/hooks/usePortalContent';
import {
  CheckInTab,
  RegistrationImportTab,
  SupportQueueTab,
  TeamsAndCorrectionsTab,
} from '@/pages/admin/OrganizerOpsModules';
import { adminService, type AdminSessionState } from '@/services/adminService';
import { analyticsService } from '@/services/analyticsService';
import type {
  AnnouncementItem,
  AuditLogEntry,
  DisplayMode,
  EventPhaseOverride,
  PortalSectionKey,
  ProblemStatement,
  ProfileCorrectionRequest,
  RegistrationRecord,
  ScheduleItem,
  ShortlistResultItem,
  SupportTicket,
  TeamRecord,
} from '@/types/portal';

type AdminTab =
  | 'overview'
  | 'registrations'
  | 'teams'
  | 'checkin'
  | 'support'
  | 'lifecycle'
  | 'announcements'
  | 'schedule'
  | 'challenges'
  | 'results'
  | 'visibility'
  | 'analytics';

export function AdminPage() {
  const { snapshot, refresh } = usePortalContent();
  const [session, setSession] = useState<AdminSessionState>({
    user: null,
    organizer: null,
    isAuthorized: false,
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Admin collection states
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [challenges, setChallenges] = useState<ProblemStatement[]>([]);
  const [results, setResults] = useState<ShortlistResultItem[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [corrections, setCorrections] = useState<ProfileCorrectionRequest[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Form inputs
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnBody, setNewAnnBody] = useState('');
  const [newAnnPriority, setNewAnnPriority] = useState<'normal' | 'pinned' | 'emergency'>('normal');

  const [newSchTitle, setNewSchTitle] = useState('');
  const [newSchDay, setNewSchDay] = useState('Day 1');
  const [newSchStart, setNewSchStart] = useState('');
  const [newSchEnd, setNewSchEnd] = useState('');

  const [newPsCode, setNewPsCode] = useState('');
  const [newPsTitle, setNewPsTitle] = useState('');
  const [newPsSummary, setNewPsSummary] = useState('');
  const [newPsTrack, setNewPsTrack] = useState<'cybersecurity' | 'networking' | 'artificial-intelligence'>('cybersecurity');

  const [newResTeam, setNewResTeam] = useState('');
  const [newResRound, setNewResRound] = useState('Round 1');
  const [newResStatus, setNewResStatus] = useState<'shortlisted' | 'finalist' | 'winner'>('shortlisted');

  useEffect(() => {
    return adminService.subscribeAuth(setSession);
  }, []);

  const loadAdminCollections = async () => {
    if (!session.isAuthorized) return;
    const [ann, sch, ps, res, regs, tms, corrs, tix, logs] = await Promise.all([
      adminService.listCollection<AnnouncementItem>('announcements'),
      adminService.listCollection<ScheduleItem>('schedule'),
      adminService.listCollection<ProblemStatement>('problem_statements'),
      adminService.listCollection<ShortlistResultItem>('results'),
      adminService.listCollection<RegistrationRecord>('registrations'),
      adminService.listCollection<TeamRecord>('teams'),
      adminService.listCollection<ProfileCorrectionRequest>('profile_corrections'),
      adminService.listCollection<SupportTicket>('support_tickets'),
      adminService.listAuditLogs(25),
    ]);
    setAnnouncements(ann);
    setSchedule(sch);
    setChallenges(ps);
    setResults(res);
    setRegistrations(regs);
    setTeams(tms);
    setCorrections(corrs);
    setSupportTickets(tix);
    setAuditLogs(logs);
  };

  useEffect(() => {
    if (!session.isAuthorized) return;
    let active = true;

    async function syncAdmin() {
      const [ann, sch, ps, res, regs, tms, corrs, tix, logs] = await Promise.all([
        adminService.listCollection<AnnouncementItem>('announcements'),
        adminService.listCollection<ScheduleItem>('schedule'),
        adminService.listCollection<ProblemStatement>('problem_statements'),
        adminService.listCollection<ShortlistResultItem>('results'),
        adminService.listCollection<RegistrationRecord>('registrations'),
        adminService.listCollection<TeamRecord>('teams'),
        adminService.listCollection<ProfileCorrectionRequest>('profile_corrections'),
        adminService.listCollection<SupportTicket>('support_tickets'),
        adminService.listAuditLogs(25),
      ]);
      if (!active) return;
      setAnnouncements(ann);
      setSchedule(sch);
      setChallenges(ps);
      setResults(res);
      setRegistrations(regs);
      setTeams(tms);
      setCorrections(corrs);
      setSupportTickets(tix);
      setAuditLogs(logs);
    }

    void syncAdmin();
    return () => {
      active = false;
    };
  }, [session.isAuthorized]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      await adminService.login(email, password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const actor = session.user
    ? { uid: session.user.uid, email: session.user.email ?? 'organizer' }
    : null;

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  const backendActive = adminService.isBackendConfigured();

  // Gate: Unauthenticated or Unauthorized
  if (!session.user || !session.isAuthorized) {
    return (
      <AdminLayout>
        <div className="mx-auto max-w-lg rounded-xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#00C8F5]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-xl font-bold text-white">
              Organizer Control Centre
            </h1>
          </div>

          {!backendActive && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-amber-500/35 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-200"
            >
              <strong>Backend Mode: Local ({appEnv.dataSourceMode})</strong>
              <p className="mt-1">
                Firebase Authentication &amp; Firestore are not active yet. Configure{' '}
                <code>.env.local</code> with <code>VITE_DATA_SOURCE_MODE=emulator</code> or{' '}
                <code>firebase</code> and provision an active organizer document in{' '}
                <code>organizers/&#123;uid&#125;</code>.
              </p>
            </div>
          )}

          {session.user && !session.isAuthorized && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-500/40 bg-red-950/30 p-3.5 text-xs text-red-200"
            >
              <div className="flex items-center gap-2 font-semibold">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <span>Access Denied</span>
              </div>
              <p className="mt-1">
                Signed in as {session.user.email}, but no active organizer record exists in{' '}
                <code>organizers/{session.user.uid}</code>.
              </p>
              <button
                type="button"
                onClick={() => void adminService.logout()}
                className="mt-2 font-semibold underline"
              >
                Sign out
              </button>
            </div>
          )}

          <form onSubmit={(e) => void handleLogin(e)} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-slate-300"
              >
                Organizer Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="organizer@klh.edu.in"
                className="mt-1.5 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-slate-300"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            {authError && (
              <p role="alert" className="text-xs text-red-400">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !backendActive}
              className="w-full rounded-md bg-[#0878F9] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00C8F5] hover:text-[#020817] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? 'Authenticating...' : 'Sign In to Organizer Console'}
            </button>
          </form>
        </div>
      </AdminLayout>
    );
  }

  const localAnalytics = analyticsService.getLocalSummary();

  const tabs: { id: AdminTab; label: string; icon: typeof Activity }[] = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'registrations', label: 'Imports & Approvals', icon: Upload },
    { id: 'teams', label: 'Teams & Corrections', icon: Users },
    { id: 'checkin', label: 'Venue Check-In', icon: QrCode },
    { id: 'support', label: 'Support Queue', icon: LifeBuoy },
    { id: 'lifecycle', label: 'Phase, Timer & Display', icon: Clock },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'challenges', label: 'Challenges', icon: Layers },
    { id: 'results', label: 'Results', icon: Trophy },
    { id: 'visibility', label: 'Section Visibility', icon: Eye },
    { id: 'analytics', label: 'Analytics & Audit', icon: BarChart3 },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div>
            <span className="font-mono text-xs text-[#00C8F5] uppercase">
              Role: {session.organizer?.role}
            </span>
            <h1 className="text-xl font-bold text-white">
              UNHACKABLE 2027 — Organizer Control Centre
            </h1>
            <p className="text-xs text-slate-400">{session.user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void adminService.logout()}
            className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:border-red-400"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-200"
          >
            {statusMessage}
          </div>
        )}

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium ${
                  activeTab === tab.id
                    ? 'bg-[#0878F9] text-white'
                    : 'border border-slate-800 bg-slate-900/50 text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <span className="text-xs text-slate-400">Announcements</span>
              <div className="mt-1 text-2xl font-bold text-white">{announcements.length}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <span className="text-xs text-slate-400">Schedule Items</span>
              <div className="mt-1 text-2xl font-bold text-white">{schedule.length}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <span className="text-xs text-slate-400">Challenges</span>
              <div className="mt-1 text-2xl font-bold text-white">{challenges.length}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <span className="text-xs text-slate-400">Result Entries</span>
              <div className="mt-1 text-2xl font-bold text-white">{results.length}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 sm:col-span-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span>Push Notifications &amp; Media Storage</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                FCM server-side broadcast triggers and external media uploads remain pending
                server credentials / storage configuration without enabling Blaze billing automatically.
              </p>
            </div>
          </div>
        )}

        {/* Registrations, Teams, Check-In & Support Tabs */}
        {activeTab === 'registrations' && actor && (
          <RegistrationImportTab
            registrations={registrations}
            actor={actor}
            onRefresh={loadAdminCollections}
            notify={notify}
          />
        )}

        {activeTab === 'teams' && actor && (
          <TeamsAndCorrectionsTab
            teams={teams}
            corrections={corrections}
            actor={actor}
            onRefresh={loadAdminCollections}
            notify={notify}
          />
        )}

        {activeTab === 'checkin' && (
          <CheckInTab
            teams={teams}
            notify={notify}
            onRefresh={loadAdminCollections}
          />
        )}

        {activeTab === 'support' && actor && (
          <SupportQueueTab
            tickets={supportTickets}
            actor={actor}
            onRefresh={loadAdminCollections}
            notify={notify}
          />
        )}

        {/* Lifecycle, Timer & Display Tab */}
        {activeTab === 'lifecycle' && actor && (
          <div className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <div>
              <h2 className="font-semibold text-white">Event Phase Override</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(['auto', 'before', 'during', 'after'] as EventPhaseOverride[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={async () => {
                      await adminService.updatePortalMeta(
                        { event: { ...snapshot.event, phaseOverride: mode } },
                        actor,
                        `Set phaseOverride to ${mode}`,
                      );
                      await refresh();
                      notify(`Phase override set to ${mode}.`);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs uppercase ${
                      snapshot.event.phaseOverride === mode
                        ? 'bg-[#0878F9] text-white'
                        : 'border border-slate-700 text-slate-300'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-800 pt-5">
              <h2 className="font-semibold text-white">Timer Pause / Extension</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    const nextPaused = !snapshot.timer.isPaused;
                    await adminService.updatePortalMeta(
                      {
                        timer: {
                          ...snapshot.timer,
                          isPaused: nextPaused,
                          updatedAt: new Date().toISOString(),
                        },
                      },
                      actor,
                      nextPaused ? 'Paused event timer' : 'Resumed event timer',
                    );
                    await refresh();
                    notify(nextPaused ? 'Timer paused.' : 'Timer resumed.');
                  }}
                  className="rounded-md border border-slate-700 px-3 py-2 text-xs text-white"
                >
                  {snapshot.timer.isPaused ? 'Resume Timer' : 'Pause Timer'}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const nextExt = snapshot.timer.extensionMinutes + 15;
                    await adminService.updatePortalMeta(
                      {
                        timer: {
                          ...snapshot.timer,
                          extensionMinutes: nextExt,
                          updatedAt: new Date().toISOString(),
                        },
                      },
                      actor,
                      `Extended timer by 15m (total ${nextExt}m)`,
                    );
                    await refresh();
                    notify(`Extended deadline (+15m, total ${nextExt}m).`);
                  }}
                  className="rounded-md border border-slate-700 px-3 py-2 text-xs text-white"
                >
                  +15 Min Extension (Current: {snapshot.timer.extensionMinutes}m)
                </button>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-5">
              <h2 className="flex items-center gap-2 font-semibold text-white">
                <Monitor className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Venue Display Mode (/display)</span>
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(['countdown', 'schedule', 'announcements', 'emergency'] as DisplayMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={async () => {
                      await adminService.updatePortalMeta(
                        { display: { ...snapshot.display, mode } },
                        actor,
                        `Set venue display mode to ${mode}`,
                      );
                      await refresh();
                      notify(`Display mode updated to ${mode}.`);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs uppercase ${
                      snapshot.display.mode === mode
                        ? 'bg-[#0878F9] text-white'
                        : 'border border-slate-700 text-slate-300'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Announcements Tab */}
        {activeTab === 'announcements' && actor && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const now = new Date().toISOString();
                await adminService.createItem(
                  'announcements',
                  {
                    title: newAnnTitle,
                    body: newAnnBody,
                    priority: newAnnPriority,
                    published: false,
                    createdAt: now,
                    updatedAt: now,
                  },
                  actor,
                  `Created announcement draft: ${newAnnTitle}`,
                );
                setNewAnnTitle('');
                setNewAnnBody('');
                await loadAdminCollections();
                notify('Draft announcement saved.');
              }}
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5"
            >
              <h2 className="font-semibold text-white">Create Announcement Draft</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  placeholder="Title"
                  className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-2"
                />
                <select
                  value={newAnnPriority}
                  onChange={(e) =>
                    setNewAnnPriority(e.target.value as 'normal' | 'pinned' | 'emergency')
                  }
                  className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="normal">Normal</option>
                  <option value="pinned">Pinned</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
              <textarea
                required
                value={newAnnBody}
                onChange={(e) => setNewAnnBody(e.target.value)}
                placeholder="Announcement message..."
                rows={2}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Draft</span>
              </button>
            </form>

            <div className="space-y-2.5">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4"
                >
                  <div>
                    <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                      {item.priority} • {item.published ? 'Published' : 'Draft'}
                    </span>
                    <p className="font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-slate-400">{item.body}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminService.updateItem(
                          'announcements',
                          item.id,
                          { published: !item.published, updatedAt: new Date().toISOString() },
                          actor,
                          `${item.published ? 'Unpublished' : 'Published'} announcement: ${item.title}`,
                        );
                        await loadAdminCollections();
                        await refresh();
                      }}
                      className="rounded border border-slate-700 px-2.5 py-1 text-xs text-white"
                    >
                      {item.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete "${item.title}"?`)) return;
                        await adminService.deleteItem(
                          'announcements',
                          item.id,
                          actor,
                          `Deleted announcement: ${item.title}`,
                        );
                        await loadAdminCollections();
                        await refresh();
                      }}
                      aria-label={`Delete ${item.title}`}
                      className="rounded border border-red-900/50 p-1.5 text-red-400 hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && actor && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminService.createItem(
                  'schedule',
                  {
                    title: newSchTitle,
                    dayLabel: newSchDay,
                    startTimeIso: newSchStart,
                    endTimeIso: newSchEnd,
                    status: 'upcoming',
                    published: false,
                    updatedAt: new Date().toISOString(),
                  },
                  actor,
                  `Created schedule draft: ${newSchTitle}`,
                );
                setNewSchTitle('');
                await loadAdminCollections();
                notify('Schedule draft saved.');
              }}
              className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5 sm:grid-cols-2"
            >
              <input
                required
                value={newSchTitle}
                onChange={(e) => setNewSchTitle(e.target.value)}
                placeholder="Session title"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                value={newSchDay}
                onChange={(e) => setNewSchDay(e.target.value)}
                placeholder="Day label (e.g. Day 1)"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                value={newSchStart}
                onChange={(e) => setNewSchStart(e.target.value)}
                placeholder="Start ISO (2027-01-23T09:00:00+05:30)"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                value={newSchEnd}
                onChange={(e) => setNewSchEnd(e.target.value)}
                placeholder="End ISO (2027-01-23T10:30:00+05:30)"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white sm:col-span-2"
              >
                Save Schedule Draft
              </button>
            </form>

            <div className="space-y-2">
              {schedule.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-4"
                >
                  <div>
                    <span className="font-mono text-[10px] text-[#00C8F5]">
                      {item.dayLabel} • {item.published ? 'Published' : 'Draft'}
                    </span>
                    <p className="font-semibold text-white">{item.title}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminService.updateItem(
                          'schedule',
                          item.id,
                          { published: !item.published, updatedAt: new Date().toISOString() },
                          actor,
                          `Toggled schedule publish: ${item.title}`,
                        );
                        await loadAdminCollections();
                        await refresh();
                      }}
                      className="rounded border border-slate-700 px-2.5 py-1 text-xs text-white"
                    >
                      {item.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete "${item.title}"?`)) return;
                        await adminService.deleteItem('schedule', item.id, actor, `Deleted schedule: ${item.title}`);
                        await loadAdminCollections();
                        await refresh();
                      }}
                      className="rounded border border-red-900/50 p-1.5 text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Challenges Tab */}
        {activeTab === 'challenges' && actor && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminService.createItem(
                  'problem_statements',
                  {
                    code: newPsCode,
                    title: newPsTitle,
                    summary: newPsSummary,
                    trackSlug: newPsTrack,
                    published: false,
                    updatedAt: new Date().toISOString(),
                  },
                  actor,
                  `Created challenge draft: ${newPsCode}`,
                );
                setNewPsCode('');
                setNewPsTitle('');
                setNewPsSummary('');
                await loadAdminCollections();
                notify('Challenge draft saved.');
              }}
              className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5 sm:grid-cols-3"
            >
              <input
                required
                value={newPsCode}
                onChange={(e) => setNewPsCode(e.target.value)}
                placeholder="Code (e.g. CYB-01)"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                value={newPsTitle}
                onChange={(e) => setNewPsTitle(e.target.value)}
                placeholder="Challenge title"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <select
                value={newPsTrack}
                onChange={(e) =>
                  setNewPsTrack(
                    e.target.value as 'cybersecurity' | 'networking' | 'artificial-intelligence',
                  )
                }
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="cybersecurity">Cybersecurity</option>
                <option value="networking">Networking</option>
                <option value="artificial-intelligence">Artificial Intelligence</option>
              </select>
              <textarea
                required
                value={newPsSummary}
                onChange={(e) => setNewPsSummary(e.target.value)}
                placeholder="Problem statement summary..."
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-3"
              />
              <button
                type="submit"
                className="rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white sm:col-span-3"
              >
                Save Challenge Draft
              </button>
            </form>

            <div className="space-y-2">
              {challenges.map((ps) => (
                <div
                  key={ps.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-4"
                >
                  <div>
                    <span className="font-mono text-[10px] text-[#00C8F5]">
                      {ps.code} • {ps.trackSlug} • {ps.published ? 'Published' : 'Draft'}
                    </span>
                    <p className="font-semibold text-white">{ps.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminService.updateItem(
                        'problem_statements',
                        ps.id,
                        { published: !ps.published, updatedAt: new Date().toISOString() },
                        actor,
                        `Toggled challenge publish: ${ps.code}`,
                      );
                      await loadAdminCollections();
                      await refresh();
                    }}
                    className="rounded border border-slate-700 px-2.5 py-1 text-xs text-white"
                  >
                    {ps.published ? 'Unpublish' : 'Publish'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results Tab */}
        {activeTab === 'results' && actor && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminService.createItem(
                  'results',
                  {
                    teamName: newResTeam,
                    roundLabel: newResRound,
                    status: newResStatus,
                    published: false,
                    updatedAt: new Date().toISOString(),
                  },
                  actor,
                  `Added draft result for ${newResTeam}`,
                );
                setNewResTeam('');
                await loadAdminCollections();
                notify('Result draft saved.');
              }}
              className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5 sm:grid-cols-3"
            >
              <input
                required
                value={newResTeam}
                onChange={(e) => setNewResTeam(e.target.value)}
                placeholder="Team Name"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                required
                value={newResRound}
                onChange={(e) => setNewResRound(e.target.value)}
                placeholder="Round Label"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <select
                value={newResStatus}
                onChange={(e) =>
                  setNewResStatus(e.target.value as 'shortlisted' | 'finalist' | 'winner')
                }
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="shortlisted">Shortlisted</option>
                <option value="finalist">Finalist</option>
                <option value="winner">Winner</option>
              </select>
              <button
                type="submit"
                className="rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white sm:col-span-3"
              >
                Save Draft Result
              </button>
            </form>

            <div className="space-y-2">
              {results.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-4"
                >
                  <div>
                    <span className="font-mono text-[10px] text-[#00C8F5]">
                      {r.roundLabel} • {r.status} • {r.published ? 'Published' : 'Draft'}
                    </span>
                    <p className="font-semibold text-white">{r.teamName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminService.updateItem(
                        'results',
                        r.id,
                        { published: !r.published, updatedAt: new Date().toISOString() },
                        actor,
                        `Toggled result publish: ${r.teamName}`,
                      );
                      await loadAdminCollections();
                      await refresh();
                    }}
                    className="rounded border border-slate-700 px-2.5 py-1 text-xs text-white"
                  >
                    {r.published ? 'Unpublish' : 'Publish'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section Visibility Tab */}
        {activeTab === 'visibility' && actor && (
          <div className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-6 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(snapshot.sectionVisibility) as PortalSectionKey[]).map((key) => {
              const enabled = snapshot.sectionVisibility[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={async () => {
                    const nextVisibility = {
                      ...snapshot.sectionVisibility,
                      [key]: !enabled,
                    };
                    await adminService.updatePortalMeta(
                      { sectionVisibility: nextVisibility },
                      actor,
                      `Toggled sectionVisibility.${key} = ${!enabled}`,
                    );
                    await refresh();
                    notify(`Updated ${key} visibility.`);
                  }}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3 text-left text-xs"
                >
                  <span className="font-mono text-slate-200">{key}</span>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                      enabled
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {enabled ? 'Visible' : 'Hidden'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Analytics & Audit Tab */}
        {activeTab === 'analytics' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
              <h2 className="flex items-center gap-2 font-semibold text-white">
                <FileText className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Aggregate Traffic (Local Session)</span>
              </h2>
              <p className="mt-2 text-2xl font-bold text-white">
                {localAnalytics.totalViews} Views
              </p>
              <div className="mt-3 text-xs text-slate-400">
                Desktop: {localAnalytics.byDevice.desktop} • Tablet:{' '}
                {localAnalytics.byDevice.tablet} • Mobile: {localAnalytics.byDevice.mobile}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
              <h2 className="flex items-center gap-2 font-semibold text-white">
                <History className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Recent Audit Logs</span>
              </h2>
              {auditLogs.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">No audit entries recorded yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs">
                  {auditLogs.map((log) => (
                    <li key={log.id} className="border-b border-slate-800 pb-2 text-slate-300">
                      <span className="font-mono text-[#00C8F5]">{log.action}</span> —{' '}
                      {log.summary} ({log.actorEmail})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            All administrative writes are enforced by Firestore Security Rules in firestore.rules.
          </span>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminPage;
