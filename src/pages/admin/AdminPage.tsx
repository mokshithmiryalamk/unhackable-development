import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Calendar,
  CheckSquare,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  History,
  Layers,
  LifeBuoy,
  Lock,
  Megaphone,
  Monitor,
  Plus,
  QrCode,
  Server,
  ShieldAlert,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ActionCentreCard, type ActionCentreItem } from '@/components/ui/ActionCentreCard';
import { Badge } from '@/components/ui/Badge';
import { PortalShell, type PortalNavGroup } from '@/components/ui/PortalShell';
import { appEnv } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import {
  CheckInTab,
  OrganizerTasksTab,
  RegistrationImportTab,
  SupportQueueTab,
  TeamsAndCorrectionsTab,
} from '@/pages/admin/OrganizerOpsModules';
import { adminService, type AdminSessionState } from '@/services/adminService';
import { analyticsService } from '@/services/analyticsService';
import { getFirebaseFunctions } from '@/services/firebaseClient';
import { computeRegistrationStats } from '@/utils/registrationImport';
import type {
  AnnouncementAudience,
  AnnouncementItem,
  AuditLogEntry,
  CheckInRosterItem,
  DisplayMode,
  EventPhaseOverride,
  OrganizerRecord,
  OrganizerTask,
  PortalSectionKey,
  ProblemStatement,
  ProfileCorrectionRequest,
  RegistrationRecord,
  ScheduleItem,
  ScheduledPublication,
  ShortlistResultItem,
  SupportTicket,
  SyncRunRecord,
  TeamMemberRecord,
  TeamRecord,
  TrackSlug,
} from '@/types/portal';

const AUDIT_ACTION_LABELS: Record<string, string> = {
  approve_registration: 'Registration approved',
  approve_correction: 'Correction approved',
  reject_correction: 'Correction rejected',
  revoke_membership: 'Membership revoked',
  venue_check_in: 'Team checked in',
  update_portal_meta: 'Website content updated',
  add_internal_note: 'Internal note added',
  execute_scheduled_publication: 'Scheduled item published',
  create: 'Record created',
  upsert: 'Record saved',
  update: 'Record updated',
  delete: 'Record removed',
};

function formatAuditAction(action: string): string {
  return AUDIT_ACTION_LABELS[action] ?? action.replace(/_/g, ' ');
}

type AdminTab =
  | 'overview'
  | 'registrations'
  | 'teams'
  | 'tasks'
  | 'checkin'
  | 'support'
  | 'lifecycle'
  | 'publishing'
  | 'content'
  | 'announcements'
  | 'schedule'
  | 'challenges'
  | 'results'
  | 'visibility'
  | 'analytics';

export function AdminPage() {
  const { snapshot, refresh, isOffline } = usePortalContent();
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
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [challenges, setChallenges] = useState<ProblemStatement[]>([]);
  const [results, setResults] = useState<ShortlistResultItem[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [syncRuns, setSyncRuns] = useState<SyncRunRecord[]>([]);
  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberRecord[]>([]);
  const [corrections, setCorrections] = useState<ProfileCorrectionRequest[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [tasks, setTasks] = useState<OrganizerTask[]>([]);
  const [organizers, setOrganizers] = useState<OrganizerRecord[]>([]);
  const [scheduledPublications, setScheduledPublications] = useState<ScheduledPublication[]>([]);
  const [checkInRoster, setCheckInRoster] = useState<CheckInRosterItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditFilter, setAuditFilter] = useState('');

  const [schedTargetCollection, setSchedTargetCollection] =
    useState<ScheduledPublication['targetCollection']>('announcements');
  const [schedDraftSearch, setSchedDraftSearch] = useState('');
  const [schedTargetId, setSchedTargetId] = useState('');
  const [schedDate, setSchedDate] = useState('');
  const [schedTime, setSchedTime] = useState('09:00');

  const [cmsTagline, setCmsTagline] = useState(snapshot.event.primaryTagline);
  const [cmsOverview, setCmsOverview] = useState(snapshot.event.aboutSummary);
  const [cmsCampus, setCmsCampus] = useState(snapshot.venue.campusName);
  const [cmsReporting, setCmsReporting] = useState(snapshot.venue.reportingLocation);
  const [cmsCompAreas, setCmsCompAreas] = useState(snapshot.venue.competitionAreas);
  const [cmsHelpDesk, setCmsHelpDesk] = useState(snapshot.venue.helpDeskInfo);
  const [cmsFoodAreas, setCmsFoodAreas] = useState(snapshot.venue.foodAreas ?? '');
  const [cmsVenueConfirmed, setCmsVenueConfirmed] = useState(snapshot.venue.isConfirmed);
  const [cmsRegStatus, setCmsRegStatus] = useState(snapshot.registration.status);
  const [cmsRegUrl, setCmsRegUrl] = useState(snapshot.registration.externalUrl ?? '');
  const [cmsRegDeadline, setCmsRegDeadline] = useState(
    snapshot.registration.registrationDeadlineLabel ?? '',
  );
  const [cmsRegBtn, setCmsRegBtn] = useState(snapshot.registration.buttonVisible);
  const [cmsFeedbackPublished, setCmsFeedbackPublished] = useState(
    Boolean(snapshot.event.feedbackPublished),
  );
  const [cmsCertStatus, setCmsCertStatus] = useState(snapshot.certificates.status);
  const [cmsContactEmail, setCmsContactEmail] = useState(snapshot.contact.officialEmail);
  const [cmsContactPhone, setCmsContactPhone] = useState(snapshot.contact.contactPhone ?? '');
  const [cmsHelpDeskHours, setCmsHelpDeskHours] = useState(snapshot.contact.helpDeskHours ?? '');

  const isVolunteer = session.organizer?.role === 'volunteer';

  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnBody, setNewAnnBody] = useState('');
  const [newAnnPriority, setNewAnnPriority] = useState<'normal' | 'pinned' | 'emergency'>('normal');
  const [newAnnAudience, setNewAnnAudience] = useState<AnnouncementAudience>('all');
  const [newAnnTrack, setNewAnnTrack] = useState<TrackSlug>('cybersecurity');
  const [newAnnTeamId, setNewAnnTeamId] = useState('');

  const [newSchTitle, setNewSchTitle] = useState('');
  const [newSchDay, setNewSchDay] = useState('Day 1');
  const [newSchStart, setNewSchStart] = useState('');
  const [newSchEnd, setNewSchEnd] = useState('');

  const [newPsCode, setNewPsCode] = useState('');
  const [newPsTitle, setNewPsTitle] = useState('');
  const [newPsSummary, setNewPsSummary] = useState('');
  const [newPsTrack, setNewPsTrack] = useState<TrackSlug>('cybersecurity');

  const [newResTeam, setNewResTeam] = useState('');
  const [newResRound, setNewResRound] = useState('Round 1');
  const [newResStatus, setNewResStatus] = useState<'shortlisted' | 'finalist' | 'winner'>(
    'shortlisted',
  );

  const effectiveTab: AdminTab = isVolunteer ? 'checkin' : activeTab;

  useEffect(() => {
    return adminService.subscribeAuth(setSession);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const loadAdminCollections = async () => {
    if (!session.isAuthorized) return;
    if (isVolunteer) {
      const functions = await getFirebaseFunctions();
      if (functions) {
        const { httpsCallable } = await import('firebase/functions');
        const fn = httpsCallable<{ query?: string }, { roster: CheckInRosterItem[] }>(
          functions,
          'lookupCheckInRoster',
        );
        const res = await fn({});
        setCheckInRoster(res.data.roster);
      }
      setLastSyncedAt(new Date().toISOString());
      return;
    }
    const canReadRegistrations =
      session.organizer?.role === 'super_admin' || session.organizer?.role === 'organizer';
    const [ann, sch, ps, res, regs, sRuns, tms, tMembers, corrs, tix, tsks, pubs, orgs, logs] =
      await Promise.all([
        adminService.listCollection<AnnouncementItem>('announcements'),
        adminService.listCollection<ScheduleItem>('schedule'),
        adminService.listCollection<ProblemStatement>('problem_statements'),
        adminService.listCollection<ShortlistResultItem>('results'),
        canReadRegistrations
          ? adminService.listCollection<RegistrationRecord>('registrations')
          : Promise.resolve([] as RegistrationRecord[]),
        canReadRegistrations
          ? adminService.listCollection<SyncRunRecord>('sync_runs')
          : Promise.resolve([] as SyncRunRecord[]),
        adminService.listCollection<TeamRecord>('teams'),
        adminService.listCollection<TeamMemberRecord>('team_members'),
        adminService.listCollection<ProfileCorrectionRequest>('profile_corrections'),
        adminService.listCollection<SupportTicket>('support_tickets'),
        adminService.listCollection<OrganizerTask>('organizer_tasks'),
        adminService.listCollection<ScheduledPublication>('scheduled_publications'),
        adminService.listCollection<OrganizerRecord>('organizers'),
        adminService.listAuditLogs(40),
      ]);
    setAnnouncements(ann);
    setSchedule(sch);
    setChallenges(ps);
    setResults(res);
    setRegistrations(regs);
    setSyncRuns(
      [...sRuns].sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')),
    );
    setTeams(tms);
    setTeamMembers(tMembers);
    setCorrections(corrs);
    setSupportTickets(tix);
    setTasks(tsks);
    setScheduledPublications(pubs);
    setOrganizers(orgs);
    setAuditLogs(logs);
    setLastSyncedAt(new Date().toISOString());
  };

  useEffect(() => {
    if (!session.isAuthorized) return;
    let active = true;

    async function syncAdmin() {
      if (isVolunteer) {
        const functions = await getFirebaseFunctions();
        if (functions) {
          const { httpsCallable } = await import('firebase/functions');
          const fn = httpsCallable<{ query?: string }, { roster: CheckInRosterItem[] }>(
            functions,
            'lookupCheckInRoster',
          );
          const res = await fn({});
          if (!active) return;
          setCheckInRoster(res.data.roster);
        }
        if (active) setLastSyncedAt(new Date().toISOString());
        return;
      }
      const canReadRegistrations =
        session.organizer?.role === 'super_admin' || session.organizer?.role === 'organizer';
      const [ann, sch, ps, res, regs, sRuns, tms, tMembers, corrs, tix, tsks, pubs, orgs, logs] =
        await Promise.all([
          adminService.listCollection<AnnouncementItem>('announcements'),
          adminService.listCollection<ScheduleItem>('schedule'),
          adminService.listCollection<ProblemStatement>('problem_statements'),
          adminService.listCollection<ShortlistResultItem>('results'),
          canReadRegistrations
            ? adminService.listCollection<RegistrationRecord>('registrations')
            : Promise.resolve([] as RegistrationRecord[]),
          canReadRegistrations
            ? adminService.listCollection<SyncRunRecord>('sync_runs')
            : Promise.resolve([] as SyncRunRecord[]),
          adminService.listCollection<TeamRecord>('teams'),
          adminService.listCollection<TeamMemberRecord>('team_members'),
          adminService.listCollection<ProfileCorrectionRequest>('profile_corrections'),
          adminService.listCollection<SupportTicket>('support_tickets'),
          adminService.listCollection<OrganizerTask>('organizer_tasks'),
          adminService.listCollection<ScheduledPublication>('scheduled_publications'),
          adminService.listCollection<OrganizerRecord>('organizers'),
          adminService.listAuditLogs(40),
        ]);
      if (!active) return;
      setAnnouncements(ann);
      setSchedule(sch);
      setChallenges(ps);
      setResults(res);
      setRegistrations(regs);
      setSyncRuns(
        [...sRuns].sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')),
      );
      setTeams(tms);
      setTeamMembers(tMembers);
      setCorrections(corrs);
      setSupportTickets(tix);
      setTasks(tsks);
      setScheduledPublications(pubs);
      setOrganizers(orgs);
      setAuditLogs(logs);
      setLastSyncedAt(new Date().toISOString());
    }

    void syncAdmin();
    return () => {
      active = false;
    };
  }, [session.isAuthorized, isVolunteer, session.organizer?.role]);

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

  const navGroups: PortalNavGroup<AdminTab>[] = useMemo(() => {
    if (isVolunteer) {
      return [
        {
          group: 'Check-In Desk',
          items: [{ id: 'checkin', label: 'Venue Check-In', icon: QrCode }],
        },
      ];
    }

    const pendingRegs = registrations.filter((r) => r.status === 'received').length;
    const pendingCorrs = corrections.filter((c) => c.status === 'pending').length;
    const openTix = supportTickets.filter(
      (t) => t.status !== 'resolved' && t.status !== 'closed',
    ).length;
    const openTasks = tasks.filter((t) => t.status !== 'done').length;

    return [
      {
        group: 'Overview',
        items: [{ id: 'overview', label: 'Overview', icon: Activity }],
      },
      {
        group: 'Registration & Teams',
        items: [
          {
            id: 'registrations',
            label: 'Imports & Approvals',
            icon: Upload,
            badge: pendingRegs,
          },
          {
            id: 'teams',
            label: 'Teams & Corrections',
            icon: Users,
            badge: pendingCorrs,
          },
          {
            id: 'tasks',
            label: 'Task Assignments',
            icon: CheckSquare,
            badge: openTasks,
          },
        ],
      },
      {
        group: 'Live Event',
        items: [
          { id: 'lifecycle', label: 'Phase, Timer & Display', icon: Clock },
          { id: 'publishing', label: 'Publishing Calendar', icon: Calendar },
          { id: 'schedule', label: 'Schedule', icon: Calendar },
          { id: 'challenges', label: 'Challenges', icon: Layers },
          { id: 'results', label: 'Results', icon: Trophy },
        ],
      },
      {
        group: 'Communications',
        items: [
          { id: 'announcements', label: 'Announcements', icon: Megaphone },
          { id: 'support', label: 'Support Queue', icon: LifeBuoy, badge: openTix },
        ],
      },
      {
        group: 'Logistics & System',
        items: [
          { id: 'checkin', label: 'Venue Check-In', icon: QrCode },
          { id: 'content', label: 'Website Content', icon: Globe },
          { id: 'visibility', label: 'Section Visibility', icon: Eye },
          { id: 'analytics', label: 'Analytics & Audit', icon: BarChart3 },
        ],
      },
    ];
  }, [isVolunteer, registrations, corrections, supportTickets, tasks]);

  if (!session.user || !session.isAuthorized) {
    return (
      <AdminLayout>
        <div className="mx-auto max-w-lg rounded-xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#00C8F5]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-xl font-bold text-white">Organizer Control Centre</h1>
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
              <label htmlFor="admin-email" className="block text-xs font-medium text-slate-300">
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
              <label htmlFor="admin-password" className="block text-xs font-medium text-slate-300">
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
  const regStats = computeRegistrationStats(registrations);
  const pendingRegs = regStats.pendingTeams;
  const checkedInTeams = teams.filter((t) => t.checkedIn).length;
  const activatedMembers = teamMembers.filter((m) => m.activationStatus === 'active').length;
  const outstandingTasks = tasks.filter((t) => t.status !== 'done').length;
  const missingRoomTeams = teams.filter((t) => !t.venueRoom?.trim()).length;
  const openTickets = supportTickets.filter(
    (t) => t.status !== 'resolved' && t.status !== 'closed',
  ).length;
  const pendingCorrs = corrections.filter((c) => c.status === 'pending').length;
  const draftAnns = announcements.filter((a) => !a.published).length;

  const actionItems: ActionCentreItem[] = [
    ...(pendingRegs > 0
      ? [
          {
            id: 'org-act-regs',
            title: `${pendingRegs} registration(s) awaiting confirmation`,
            description: 'Review newly imported registrations and confirm eligible teams.',
            priority: 'required' as const,
            actionLabel: 'Review Approvals',
            onAction: () => setActiveTab('registrations'),
          },
        ]
      : []),
    ...(pendingCorrs > 0
      ? [
          {
            id: 'org-act-corrs',
            title: `${pendingCorrs} sensitive profile correction request(s)`,
            description: 'Approve or reject team name, track, or leader change requests.',
            priority: 'required' as const,
            actionLabel: 'Review Corrections',
            onAction: () => setActiveTab('teams'),
          },
        ]
      : []),
    ...(openTickets > 0
      ? [
          {
            id: 'org-act-tix',
            title: `${openTickets} open support ticket(s)`,
            description: 'Respond to participant inquiries and resolve active threads.',
            priority: 'required' as const,
            actionLabel: 'Support Inbox',
            onAction: () => setActiveTab('support'),
          },
        ]
      : []),
    ...(missingRoomTeams > 0
      ? [
          {
            id: 'org-act-rooms',
            title: `${missingRoomTeams} team(s) missing venue room assignment`,
            description: 'Assign room/bay numbers so participants see reporting locations.',
            priority: 'recommended' as const,
            actionLabel: 'Assign Rooms',
            onAction: () => setActiveTab('teams'),
          },
        ]
      : []),
    ...(draftAnns > 0
      ? [
          {
            id: 'org-act-drafts',
            title: `${draftAnns} announcement draft(s) unpublished`,
            description: 'Review and publish or target pending announcement drafts.',
            priority: 'recommended' as const,
            actionLabel: 'Announcements',
            onAction: () => setActiveTab('announcements'),
          },
        ]
      : []),
  ];

  const allCmdItems = navGroups.flatMap((g) =>
    g.items.map((i) => ({ ...i, group: g.group })),
  );
  const filteredCmdItems = allCmdItems.filter((i) =>
    i.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()),
  );

  const exportTeamReadinessCsv = () => {
    const headers = ['teamId', 'teamName', 'track', 'registrationStatus', 'venueRoom', 'checkedIn'];
    const rows = teams.map((t) => [
      t.teamId,
      t.teamName,
      t.trackSlug,
      t.registrationStatus,
      t.venueRoom ?? '',
      t.checkedIn ? 'yes' : 'no',
    ]);
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
      '\n',
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'unhackable-team-readiness.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const completenessChecks = [
    { label: 'Event Registration URL configured', ok: Boolean(snapshot.registration.externalUrl) },
    { label: 'Confirmed schedule published', ok: schedule.some((s) => s.published) },
    { label: 'Problem statements published', ok: challenges.some((c) => c.published) },
    { label: 'Exact kickoff time set', ok: Boolean(snapshot.event.startDateIso) },
    { label: 'All registered teams assigned rooms', ok: teams.length > 0 && missingRoomTeams === 0 },
  ];

  return (
    <PortalShell
      brandLabel="Organizer Operations"
      brandSublabel="UNHACKABLE 2027 // Operations"
      roleBadge={session.organizer?.role ?? 'organizer'}
      userEmail={session.user.email ?? 'organizer'}
      groups={navGroups}
      activeId={effectiveTab}
      onSelect={(next) => {
        setActiveTab(next);
        setStatusMessage(null);
      }}
      onSignOut={() => void adminService.logout()}
      onOpenCommandPalette={() => setCmdOpen(true)}
      isOffline={isOffline}
    >
      <div className="space-y-6">
        {statusMessage && (
          <div
            role="status"
            className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-200"
          >
            {statusMessage}
          </div>
        )}

        {/* Overview Dashboard */}
        {effectiveTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: 'Imported & Approved',
                  value: `${regStats.approvedTeams} / ${regStats.totalTeams} teams`,
                  sub: `${regStats.approvedParticipants} approved • ${regStats.totalParticipants} imported pax`,
                  tab: 'registrations' as AdminTab,
                },
                {
                  label: 'Payment & Review Flags',
                  value: `${regStats.paymentVerifiedTeams} verified`,
                  sub: `${regStats.paymentUnverifiedOrPendingTeams + regStats.paymentFlaggedTeams} pending/flagged • ${regStats.incompleteTeams} incomplete`,
                  tab: 'registrations' as AdminTab,
                },
                {
                  label: 'Activation & Check-In',
                  value: `${activatedMembers} active • ${checkedInTeams} in`,
                  sub: `${regStats.approvedParticipants || teamMembers.length} expected pax • ${teams.length} verified teams`,
                  tab: 'checkin' as AdminTab,
                },
                {
                  label: 'Support & Organizer Tasks',
                  value: `${openTickets} open • ${outstandingTasks} tasks`,
                  sub: `${pendingCorrs} profile correction(s) pending`,
                  tab: (openTickets > 0 ? 'support' : 'tasks') as AdminTab,
                },
              ].map((kpi) => (
                <button
                  key={kpi.label}
                  type="button"
                  onClick={() => setActiveTab(kpi.tab)}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-left transition hover:border-[#00C8F5]/60"
                >
                  <span className="font-mono text-[10px] text-[#00C8F5] uppercase">{kpi.label}</span>
                  <div className="mt-1.5 text-xl font-bold text-white">{kpi.value}</div>
                  <p className="mt-1 text-xs text-slate-400">{kpi.sub}</p>
                </button>
              ))}
            </div>

            {/* Domain-wise Team & Participant Counts */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                  Domain-Wise Registration Breakdown
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('registrations')}
                  className="text-xs text-[#00C8F5] hover:underline"
                >
                  Open Registrations &amp; Reports →
                </button>
              </div>
              {registrations.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  No registration records imported yet (or restricted for your role).
                </p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      ['cybersecurity', 'Cybersecurity'],
                      ['networking', 'Networking'],
                      ['artificial-intelligence', 'Artificial Intelligence'],
                    ] as Array<[TrackSlug, string]>
                  ).map(([slug, label]) => {
                    const d = regStats.domainCounts[slug];
                    return (
                      <div
                        key={slug}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-slate-200">{label}</span>
                        <span className="font-mono text-slate-300">
                          {d.teams} teams • {d.participants} pax ({d.approvedTeams} ok)
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ActionCentreCard
                  title="Organizer Action Centre"
                  subtitle="Operational tasks requiring attention across registrations, venue, and support"
                  items={actionItems}
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 lg:col-span-5">
                <h2 className="flex items-center gap-2 font-semibold text-white">
                  <History className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Recent Operational Activity</span>
                </h2>
                {auditLogs.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-400">No recent activity recorded.</p>
                ) : (
                  <ul className="mt-3 space-y-2.5 text-xs">
                    {auditLogs.slice(0, 6).map((log) => (
                      <li key={log.id} className="border-b border-slate-800 pb-2 text-slate-300">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#00C8F5]">
                            {formatAuditAction(log.action)}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="mt-0.5 text-slate-300">{log.summary}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Event Readiness Monitor */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                    Event Readiness Monitor
                  </span>
                  <h2 className="mt-1 font-semibold text-white">
                    Launch &amp; Live Operations Checklist
                  </h2>
                </div>
                <Badge tone={completenessChecks.every((c) => c.ok) ? 'emerald' : 'amber'}>
                  {Math.round(
                    (completenessChecks.filter((c) => c.ok).length / completenessChecks.length) *
                      100,
                  )}
                  % Ready
                </Badge>
              </div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {completenessChecks.map((chk) => (
                  <div
                    key={chk.label}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs"
                  >
                    <span className="text-slate-200">{chk.label}</span>
                    <Badge tone={chk.ok ? 'emerald' : 'amber'}>
                      {chk.ok ? 'Ready' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {effectiveTab === 'registrations' && actor && (
          <RegistrationImportTab
            registrations={registrations}
            syncRuns={syncRuns}
            actor={actor}
            organizerRole={session.organizer?.role}
            onRefresh={loadAdminCollections}
            notify={notify}
          />
        )}

        {effectiveTab === 'teams' && actor && (
          <TeamsAndCorrectionsTab
            teams={teams}
            corrections={corrections}
            actor={actor}
            onRefresh={loadAdminCollections}
            notify={notify}
          />
        )}

        {effectiveTab === 'checkin' && (
          <CheckInTab
            teams={teams}
            roster={checkInRoster}
            actor={actor ?? undefined}
            notify={notify}
            onRefresh={loadAdminCollections}
          />
        )}

        {effectiveTab === 'support' && actor && (
          <SupportQueueTab
            tickets={supportTickets}
            actor={actor}
            onRefresh={loadAdminCollections}
            notify={notify}
          />
        )}

        {/* Event Control Room */}
        {effectiveTab === 'lifecycle' && actor && (
          <div className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                  Event Control Room
                </span>
                <h2 className="mt-1 text-lg font-bold text-white">
                  Live Lifecycle, Authoritative Timers &amp; Venue Display
                </h2>
              </div>
              <Link
                to={ROUTES.DISPLAY}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-3 py-1.5 text-xs text-[#00C8F5] hover:border-[#00C8F5]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Venue Display (/display)</span>
              </Link>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Event Phase Override</h3>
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
              <h3 className="text-sm font-semibold text-white">Timer Pause / Extension</h3>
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
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Monitor className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                <span>Venue Display Mode (/display)</span>
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(['countdown', 'schedule', 'announcements', 'emergency'] as DisplayMode[]).map(
                  (mode) => (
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
                  ),
                )}
              </div>
            </div>
          </div>
        )}

        {/* Audience-Targeted Announcements */}
        {effectiveTab === 'announcements' && actor && (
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
                    audience: newAnnAudience,
                    ...(newAnnAudience === 'track' ? { targetTrack: newAnnTrack } : {}),
                    ...(newAnnAudience === 'team' ? { targetTeamId: newAnnTeamId.trim() } : {}),
                    published: false,
                    createdAt: now,
                    updatedAt: now,
                  },
                  actor,
                  `Created announcement draft (${newAnnAudience}): ${newAnnTitle}`,
                );
                setNewAnnTitle('');
                setNewAnnBody('');
                setNewAnnTeamId('');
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
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  aria-label="Announcement audience"
                  value={newAnnAudience}
                  onChange={(e) => setNewAnnAudience(e.target.value as AnnouncementAudience)}
                  className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="all">Audience: All Visitors (Public)</option>
                  <option value="participants">Audience: Active Participants Only</option>
                  <option value="track">Audience: Specific Track</option>
                  <option value="team">Audience: Specific Team</option>
                </select>
                {newAnnAudience === 'track' && (
                  <select
                    value={newAnnTrack}
                    onChange={(e) => setNewAnnTrack(e.target.value as TrackSlug)}
                    className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    <option value="cybersecurity">Cybersecurity</option>
                    <option value="networking">Networking</option>
                    <option value="artificial-intelligence">Artificial Intelligence</option>
                  </select>
                )}
                {newAnnAudience === 'team' && (
                  <input
                    required
                    value={newAnnTeamId}
                    onChange={(e) => setNewAnnTeamId(e.target.value)}
                    placeholder="Target Team ID (e.g. TEAM-ALPHA)"
                    className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                )}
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
                      {item.priority} • {item.audience ?? 'all'}
                      {item.targetTrack ? ` (${item.targetTrack})` : ''}
                      {item.targetTeamId ? ` (${item.targetTeamId})` : ''} •{' '}
                      {item.published ? 'Published' : 'Draft'}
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
        {effectiveTab === 'schedule' && actor && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const startMs = Date.parse(newSchStart);
                const endMs = Date.parse(newSchEnd);
                if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs >= endMs) {
                  notify('Invalid schedule times: End time must be strictly after Start time.');
                  return;
                }
                const overlapping = schedule.filter((s) => {
                  const sStart = Date.parse(s.startTimeIso);
                  const sEnd = Date.parse(s.endTimeIso);
                  return Number.isFinite(sStart) && Number.isFinite(sEnd) && startMs < sEnd && endMs > sStart;
                });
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
                notify(
                  overlapping.length > 0
                    ? `Schedule draft saved (Note: overlaps ${overlapping.length} existing session(s)).`
                    : 'Schedule draft saved.',
                );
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
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Challenges Tab */}
        {effectiveTab === 'challenges' && actor && (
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
                onChange={(e) => setNewPsTrack(e.target.value as TrackSlug)}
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
        {effectiveTab === 'results' && actor && (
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

        {/* Section Visibility & Content Completeness */}
        {effectiveTab === 'visibility' && actor && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
              <h2 className="font-semibold text-white">Content Completeness Checker</h2>
              <ul className="mt-3 divide-y divide-slate-800 text-xs">
                {completenessChecks.map((c) => (
                  <li key={c.label} className="flex items-center justify-between py-2.5">
                    <span className="text-slate-200">{c.label}</span>
                    <span
                      className={`font-mono uppercase ${
                        c.ok ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {c.ok ? 'Complete' : 'Pending'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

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
          </div>
        )}

        {effectiveTab === 'tasks' && !isVolunteer && actor && (
          <OrganizerTasksTab
            tasks={tasks}
            organizers={organizers}
            actor={actor}
            onRefresh={loadAdminCollections}
            notify={notify}
          />
        )}

        {effectiveTab === 'publishing' && !isVolunteer && actor && (
          <div className="space-y-6">
            <div className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                    Editorial &amp; Content Pipeline
                  </span>
                  <h2 className="mt-1 font-semibold text-white">
                    Publishing Calendar &amp; Draft Queue
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="cyan">
                    {announcements.filter((a) => a.published).length +
                      schedule.filter((s) => s.published).length +
                      challenges.filter((c) => c.published).length +
                      results.filter((r) => r.published).length}{' '}
                    Published Items
                  </Badge>
                  <button
                    type="button"
                    onClick={async () => {
                      const functions = await getFirebaseFunctions();
                      if (!functions) return;
                      const { httpsCallable } = await import('firebase/functions');
                      const fn = httpsCallable<
                        undefined,
                        { publishedCount: number; failedCount: number; skippedFutureCount: number }
                      >(functions, 'processScheduledPublications');
                      const res = await fn();
                      await loadAdminCollections();
                      await refresh();
                      notify(
                        `Processed due publications: ${res.data.publishedCount} published, ${res.data.skippedFutureCount} future, ${res.data.failedCount} failed.`,
                      );
                    }}
                    className="rounded bg-[#0878F9] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Run Due Publications
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    title: 'Announcements',
                    tab: 'announcements' as const,
                    published: announcements.filter((a) => a.published).length,
                    drafts: announcements.filter((a) => !a.published).length,
                  },
                  {
                    title: 'Schedule Sessions',
                    tab: 'schedule' as const,
                    published: schedule.filter((s) => s.published).length,
                    drafts: schedule.filter((s) => !s.published).length,
                  },
                  {
                    title: 'Problem Statements',
                    tab: 'challenges' as const,
                    published: challenges.filter((c) => c.published).length,
                    drafts: challenges.filter((c) => !c.published).length,
                  },
                  {
                    title: 'Published Results',
                    tab: 'results' as const,
                    published: results.filter((r) => r.published).length,
                    drafts: results.filter((r) => !r.published).length,
                  },
                ].map((col) => (
                  <div
                    key={col.title}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{col.title}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {col.published} published • {col.drafts} draft(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab(col.tab)}
                      className="rounded border border-[#00C8F5]/40 px-3 py-1.5 font-mono text-xs text-[#00C8F5] hover:bg-[#062453]"
                    >
                      Manage
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* User-Friendly Scheduled Publications */}
            {(() => {
              const allByCollection: Record<
                ScheduledPublication['targetCollection'],
                Array<{ id: string; title: string; published: boolean }>
              > = {
                announcements: announcements.map((a) => ({
                  id: a.id,
                  title: a.title,
                  published: a.published,
                })),
                schedule: schedule.map((s) => ({
                  id: s.id,
                  title: `${s.dayLabel}: ${s.title}`,
                  published: s.published,
                })),
                problem_statements: challenges.map((c) => ({
                  id: c.id,
                  title: `${c.code}: ${c.title}`,
                  published: c.published,
                })),
                results: results.map((r) => ({
                  id: r.id,
                  title: `${r.teamName} (${r.roundLabel})`,
                  published: r.published,
                })),
              };
              const q = schedDraftSearch.trim().toLowerCase();
              const matchingDrafts = allByCollection[schedTargetCollection].filter(
                (item) => !q || item.title.toLowerCase().includes(q),
              );
              const selectedDraft =
                matchingDrafts.find((d) => d.id === schedTargetId) ?? matchingDrafts[0];
              const resolvedIso =
                schedDate && schedTime ? `${schedDate}T${schedTime}:00+05:30` : '';

              return (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!selectedDraft || !resolvedIso) {
                      notify('Select a draft item and a valid IST date/time.');
                      return;
                    }
                    const now = new Date().toISOString();
                    await adminService.createItem(
                      'scheduled_publications',
                      {
                        targetCollection: schedTargetCollection,
                        targetId: selectedDraft.id,
                        title: selectedDraft.title,
                        publishAt: resolvedIso,
                        status: 'scheduled',
                        createdByEmail: actor.email,
                        createdAt: now,
                        updatedAt: now,
                      },
                      actor,
                      `Scheduled "${selectedDraft.title}" for ${schedDate} ${schedTime} IST`,
                    );
                    setSchedTargetId('');
                    setSchedDate('');
                    await loadAdminCollections();
                    notify(`Scheduled "${selectedDraft.title}" for ${schedDate} ${schedTime} IST.`);
                  }}
                  className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">Schedule Draft Publication</h3>
                    <span className="text-[11px] text-slate-400">
                      All scheduled times use Asia/Kolkata (IST). Automated background triggers
                      require production scheduler setup; use &ldquo;Run Due Publications&rdquo; for
                      local execution.
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                      aria-label="Content type"
                      value={schedTargetCollection}
                      onChange={(e) => {
                        setSchedTargetCollection(
                          e.target.value as ScheduledPublication['targetCollection'],
                        );
                        setSchedTargetId('');
                      }}
                      className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    >
                      <option value="announcements">Announcements</option>
                      <option value="schedule">Schedule Sessions</option>
                      <option value="problem_statements">Problem Statements</option>
                      <option value="results">Results</option>
                    </select>
                    <input
                      type="search"
                      value={schedDraftSearch}
                      onChange={(e) => setSchedDraftSearch(e.target.value)}
                      placeholder="Filter items by title..."
                      aria-label="Filter drafts by title"
                      className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                    <select
                      aria-label="Select item to schedule"
                      value={selectedDraft?.id ?? ''}
                      onChange={(e) => setSchedTargetId(e.target.value)}
                      className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white sm:col-span-2"
                    >
                      {matchingDrafts.length === 0 ? (
                        <option value="">No items available in this category</option>
                      ) : (
                        matchingDrafts.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.title} ({d.published ? 'Published' : 'Draft'})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block text-slate-300">
                      Publish Date
                      <input
                        required
                        type="date"
                        value={schedDate}
                        onChange={(e) => setSchedDate(e.target.value)}
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                      />
                    </label>
                    <label className="block text-slate-300">
                      Publish Time (IST)
                      <input
                        required
                        type="time"
                        value={schedTime}
                        onChange={(e) => setSchedTime(e.target.value)}
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                      />
                    </label>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={!selectedDraft || !resolvedIso}
                        className="w-full rounded bg-[#0878F9] px-4 py-2 font-semibold text-white disabled:opacity-50"
                      >
                        Schedule Publication
                      </button>
                    </div>
                  </div>
                  {selectedDraft && resolvedIso && (
                    <div className="rounded-lg border border-[#00C8F5]/25 bg-[#020817]/60 px-3.5 py-2 text-slate-200">
                      Preview: <strong>{selectedDraft.title}</strong> will publish on{' '}
                      <span className="text-[#00C8F5]">
                        {new Date(resolvedIso).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}{' '}
                        IST
                      </span>
                    </div>
                  )}
                </form>
              );
            })()}

            {scheduledPublications.length > 0 && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-xs">
                <h3 className="font-semibold text-white">
                  Scheduled Queue ({scheduledPublications.length})
                </h3>
                {scheduledPublications.map((pub) => (
                  <div
                    key={pub.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3"
                  >
                    <div>
                      <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                        {pub.targetCollection.replace('_', ' ')} • {pub.status} •{' '}
                        {new Date(pub.publishAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}{' '}
                        IST
                      </span>
                      <p className="mt-0.5 font-semibold text-white">{pub.title}</p>
                    </div>
                    {pub.status === 'scheduled' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.updateItem(
                            'scheduled_publications',
                            pub.id,
                            { status: 'cancelled', updatedAt: new Date().toISOString() },
                            actor,
                            `Cancelled scheduled publication ${pub.id}`,
                          );
                          await loadAdminCollections();
                        }}
                        className="rounded border border-red-500/40 px-2.5 py-1 text-red-300"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {effectiveTab === 'content' && !isVolunteer && actor && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.updatePortalMeta(
                {
                  event: {
                    ...snapshot.event,
                    primaryTagline: cmsTagline,
                    aboutSummary: cmsOverview,
                    feedbackPublished: cmsFeedbackPublished,
                  },
                  venue: {
                    ...snapshot.venue,
                    campusName: cmsCampus,
                    reportingLocation: cmsReporting,
                    competitionAreas: cmsCompAreas,
                    helpDeskInfo: cmsHelpDesk,
                    foodAreas: cmsFoodAreas.trim() || undefined,
                    isConfirmed: cmsVenueConfirmed,
                  },
                  registration: {
                    ...snapshot.registration,
                    status: cmsRegStatus,
                    externalUrl: cmsRegUrl.trim() || undefined,
                    registrationDeadlineLabel: cmsRegDeadline.trim() || undefined,
                    buttonVisible: cmsRegBtn,
                  },
                  certificates: {
                    ...snapshot.certificates,
                    status: cmsCertStatus,
                  },
                  contact: {
                    ...snapshot.contact,
                    officialEmail: cmsContactEmail,
                    contactPhone: cmsContactPhone.trim() || undefined,
                    helpDeskHours: cmsHelpDeskHours.trim() || undefined,
                  },
                },
                actor,
                'Updated public website event, venue, registration, certificates, and contact content',
              );
              await refresh();
              notify('Public website content saved.');
            }}
            className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6"
          >
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <Globe className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
              <span>Website Content Management</span>
            </h2>
            <div className="space-y-3 text-xs">
              <label className="block text-slate-300">
                Event Tagline
                <input
                  value={cmsTagline}
                  onChange={(e) => setCmsTagline(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </label>
              <label className="block text-slate-300">
                Event Overview
                <textarea
                  rows={3}
                  value={cmsOverview}
                  onChange={(e) => setCmsOverview(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-slate-300">
                  Campus Name
                  <input
                    value={cmsCampus}
                    onChange={(e) => setCmsCampus(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Reporting Location
                  <input
                    value={cmsReporting}
                    onChange={(e) => setCmsReporting(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Competition Areas
                  <input
                    value={cmsCompAreas}
                    onChange={(e) => setCmsCompAreas(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Help Desk Info
                  <input
                    value={cmsHelpDesk}
                    onChange={(e) => setCmsHelpDesk(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Registration Status
                  <select
                    value={cmsRegStatus}
                    onChange={(e) =>
                      setCmsRegStatus(e.target.value as typeof cmsRegStatus)
                    }
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="open">Open</option>
                    <option value="paused">Paused</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
                <label className="block text-slate-300">
                  External Registration URL
                  <input
                    value={cmsRegUrl}
                    onChange={(e) => setCmsRegUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Certificate Availability
                  <select
                    value={cmsCertStatus}
                    onChange={(e) =>
                      setCmsCertStatus(e.target.value as typeof cmsCertStatus)
                    }
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    <option value="not_available">Not Available</option>
                    <option value="processing">Processing</option>
                    <option value="available">Available</option>
                  </select>
                </label>
                <label className="block text-slate-300">
                  Official Contact Email
                  <input
                    type="email"
                    value={cmsContactEmail}
                    onChange={(e) => setCmsContactEmail(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Coordinator Contact Phone
                  <input
                    type="tel"
                    value={cmsContactPhone}
                    onChange={(e) => setCmsContactPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Registration Deadline (Display Label)
                  <input
                    value={cmsRegDeadline}
                    onChange={(e) => setCmsRegDeadline(e.target.value)}
                    placeholder="e.g. 20 January 2027, 11:59 PM IST"
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300">
                  Help Desk Hours
                  <input
                    value={cmsHelpDeskHours}
                    onChange={(e) => setCmsHelpDeskHours(e.target.value)}
                    placeholder="e.g. 8:00 AM – 6:00 PM IST"
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="block text-slate-300 sm:col-span-2">
                  Food &amp; Refreshments Area
                  <input
                    value={cmsFoodAreas}
                    onChange={(e) => setCmsFoodAreas(e.target.value)}
                    placeholder="e.g. Main Cafeteria & Block-B Refreshment Counter"
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={cmsVenueConfirmed}
                    onChange={(e) => setCmsVenueConfirmed(e.target.checked)}
                  />
                  <span>Mark Campus Venue Confirmed</span>
                </label>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={cmsRegBtn}
                    onChange={(e) => setCmsRegBtn(e.target.checked)}
                  />
                  <span>Show External Registration Button</span>
                </label>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={cmsFeedbackPublished}
                    onChange={(e) => setCmsFeedbackPublished(e.target.checked)}
                  />
                  <span>Publish Post-Event Feedback Form</span>
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white"
            >
              Save Website Content
            </button>
          </form>
        )}

        {/* Analytics, System Health & Authorized Exports */}
        {effectiveTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
                <h2 className="flex items-center gap-2 font-semibold text-white">
                  <Server className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>System Health &amp; Connectivity</span>
                </h2>
                <dl className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Account Session</dt>
                    <dd className="text-emerald-300">Active ({session.user.email})</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Live Data Sync</dt>
                    <dd className={isOffline ? 'text-amber-300' : 'text-emerald-300'}>
                      {isOffline ? 'Offline (Cached)' : 'Connected'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Last Admin Sync</dt>
                    <dd className="font-mono text-slate-300">
                      {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString() : 'Pending'}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={exportTeamReadinessCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-white hover:border-[#00C8F5]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export Team Readiness CSV</span>
                  </button>
                </div>
              </div>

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
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-semibold text-white">
                  <History className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
                  <span>Recent Audit Logs</span>
                </h2>
                <input
                  type="search"
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                  placeholder="Filter by actor, action, entity..."
                  aria-label="Filter audit logs"
                  className="rounded border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                />
              </div>
              {auditLogs.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">No audit entries recorded yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs">
                  {auditLogs
                    .filter((log) => {
                      const q = auditFilter.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        log.action.toLowerCase().includes(q) ||
                        log.actorEmail.toLowerCase().includes(q) ||
                        log.summary.toLowerCase().includes(q) ||
                        log.targetCollection.toLowerCase().includes(q)
                      );
                    })
                    .map((log) => (
                      <li key={log.id} className="border-b border-slate-800 pb-2 text-slate-300">
                        <span className="font-semibold text-[#00C8F5]">
                          {formatAuditAction(log.action)}
                        </span>{' '}
                        — {log.summary} ({log.actorEmail} •{' '}
                        {new Date(log.createdAt).toLocaleString()})
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Organizer Command Palette (Ctrl+K) */}
      {cmdOpen && (
        <div
          role="dialog"
          aria-label="Organizer Command Palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-24 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#03122E] p-4 shadow-2xl">
            <input
              autoFocus
              value={cmdQuery}
              onChange={(e) => setCmdQuery(e.target.value)}
              placeholder="Jump to organizer module..."
              className="w-full rounded-lg border border-slate-700 bg-[#020817] px-3 py-2 text-xs text-white"
            />
            <div className="mt-3 max-h-64 space-y-1 overflow-y-auto">
              {filteredCmdItems.map((item) => (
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

export default AdminPage;
