import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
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
  ShieldAlert,
  Trophy,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { PageHeader } from '@/components/shared/PageHeader';
import { ActionCentreCard, type ActionCentreItem } from '@/components/ui/ActionCentreCard';
import { Badge } from '@/components/ui/Badge';
import { PortalShell, type PortalNavGroup } from '@/components/ui/PortalShell';
import { ROUTES } from '@/config/routes';
import { useLiveEventState } from '@/hooks/useLiveEventState';
import { participantService, type ParticipantSessionState } from '@/services/participantService';
import { preferencesService } from '@/services/preferencesService';
import type {
  AnnouncementAcknowledgement,
  AnnouncementItem,
  SupportTicket,
  SupportTicketCategory,
} from '@/types/portal';
import {
  canExportScheduleItem,
  downloadFullScheduleIcs,
  downloadScheduleIcs,
} from '@/utils/ics';

type ParticipantTab =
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

export function ParticipantPortalPage() {
  const {
    snapshot,
    isOffline,
    phase,
    phaseTitle,
    currentActivity,
    nextActivity,
    activeDeadline,
  } = useLiveEventState();
  const backendConfigured = participantService.isBackendConfigured();
  const [timelineFilter, setTimelineFilter] = useState<'all' | 'personalized'>('personalized');

  const [session, setSession] = useState<ParticipantSessionState>({
    user: null,
    member: null,
    team: null,
    pass: null,
    isActivated: false,
  });
  const [tab, setTab] = useState<ParticipantTab>('overview');
  const [passQrUrl, setPassQrUrl] = useState('');
  const [showManualToken, setShowManualToken] = useState(false);
  const [fullscreenQr, setFullscreenQr] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [privateAnnouncements, setPrivateAnnouncements] = useState<AnnouncementItem[]>([]);
  const [acknowledgements, setAcknowledgements] = useState<AnnouncementAcknowledgement[]>([]);

  const [projectTitle, setProjectTitle] = useState('');
  const [repoNote, setRepoNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [corrField, setCorrField] = useState<
    'teamName' | 'trackSlug' | 'leaderEmail' | 'memberReplacement' | 'other'
  >('teamName');
  const [corrValue, setCorrValue] = useState('');
  const [corrReason, setCorrReason] = useState('');

  const [ticketCat, setTicketCat] = useState<SupportTicketCategory>('technical');
  const [ticketSubj, setTicketSubj] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketShared, setTicketShared] = useState(true);
  const [feedbackRating, setFeedbackRating] = useState('5');
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [prepChecks, setPrepChecks] = useState<Record<string, boolean>>({});
  const [savedScheduleIds] = useState<string[]>(() =>
    preferencesService.getBookmarkedScheduleIds(),
  );

  useEffect(() => {
    return participantService.subscribeSession((next) => {
      setSession(next);
      if (next.team) {
        setProjectTitle(next.team.projectTitle ?? '');
        setRepoNote(next.team.githubOrRepoNote ?? '');
      }
    });
  }, []);

  useEffect(() => {
    if (!session.pass?.opaqueToken) return;
    void QRCode.toDataURL(session.pass.opaqueToken, {
      width: 220,
      margin: 2,
      color: { dark: '#03122E', light: '#F7FAFF' },
    }).then(setPassQrUrl);
  }, [session.pass?.opaqueToken]);

  useEffect(() => {
    if (!session.user || !session.isActivated || !session.team) return;
    let active = true;
    void Promise.all([
      participantService.listMyTickets(session.user.uid),
      participantService.listTargetedAnnouncements(session.team.teamId),
      participantService.listMyAcknowledgements(session.user.uid),
    ]).then(([list, targeted, acks]) => {
      if (active) {
        setTickets(list);
        setPrivateAnnouncements(targeted);
        setAcknowledgements(acks);
      }
    });
    return () => {
      active = false;
    };
  }, [session.user, session.isActivated, session.team]);

  const personalTimeline = useMemo(() => {
    const items = snapshot.schedule.filter((item) => {
      if (timelineFilter === 'all') return true;
      const matchesTrack = !item.trackSlug || item.trackSlug === session.team?.trackSlug;
      const isSaved = savedScheduleIds.includes(item.id);
      return matchesTrack || isSaved;
    });
    return items;
  }, [snapshot.schedule, timelineFilter, session.team?.trackSlug, savedScheduleIds]);

  if (!session.user || !session.isActivated || !session.member || !session.team) {
    return (
      <PublicLayout>
        <PageHeader
          eyebrow="Private Participant Workspace"
          title="Participant Portal"
          description="Access your verified team profile, progress milestones, digital participant pass, and support tickets."
        />
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-8">
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Authentication Required</span>
            </div>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
              Sign In or Activate Your Participant Account
            </h2>
            <p className="mt-2 text-sm text-[#93B4D8]">
              {!backendConfigured
                ? 'Firebase Authentication is inactive in local preview mode. Switch VITE_DATA_SOURCE_MODE to emulator or firebase to test live participant accounts.'
                : session.user && !session.isActivated
                  ? 'Your account is signed in, but team activation has not been completed yet. Complete email verification and activation first.'
                  : 'Use your activated registered email and password to open your private team workspace.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={ROUTES.LOGIN}
                className="rounded-md bg-[#0878F9] px-5 py-2.5 text-sm font-semibold text-[#F7FAFF]"
              >
                Participant Sign In
              </Link>
              <Link
                to={ROUTES.ACTIVATE}
                className="rounded-md border border-[#DCEEFF]/20 px-5 py-2.5 text-sm text-[#DCEEFF]"
              >
                Activate Account
              </Link>
              <Link
                to={ROUTES.REGISTER_STATUS}
                className="rounded-md border border-[#DCEEFF]/20 px-5 py-2.5 text-sm text-[#DCEEFF]"
              >
                Check Registration Status
              </Link>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const { member, team, pass } = session;

  const milestones = [
    { label: 'Registration Approved', done: team.registrationStatus === 'confirmed' },
    { label: 'Participant Account Activated', done: member.activationStatus === 'active' },
    { label: 'Team Profile Completed', done: team.profileCompleted },
    { label: 'Venue Check-In', done: team.checkedIn },
    { label: 'Qualification / Results Published', done: Boolean(team.qualificationStatus) },
  ];

  const openTicketCount = tickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed').length;

  const actionItems: ActionCentreItem[] = [
    {
      id: 'act-profile',
      title: team.profileCompleted ? 'Team profile completed' : 'Complete shared team profile',
      description: team.profileCompleted
        ? `Project title set: ${team.projectTitle || 'Recorded'}.`
        : member.isLeader
          ? 'Add your project working title and technical repository note.'
          : `Ask team leader (${team.leaderEmail}) to complete the team profile.`,
      priority: team.profileCompleted ? 'completed' : member.isLeader ? 'required' : 'recommended',
      actionLabel: 'My Team',
      onAction: () => setTab('team'),
    },
    {
      id: 'act-pass',
      title: team.checkedIn ? 'Venue check-in confirmed' : 'Keep Digital Pass ready for check-in',
      description: team.checkedIn
        ? `Checked in at ${team.venueRoom ?? 'assigned bay'}.`
        : `Assigned room: ${team.venueRoom ?? 'Pending assignment'}.`,
      priority: team.checkedIn ? 'completed' : 'recommended',
      actionLabel: 'Digital Pass',
      onAction: () => setTab('pass'),
    },
    ...(openTicketCount > 0
      ? [
          {
            id: 'act-tickets',
            title: `${openTicketCount} active support conversation(s)`,
            description: 'Review organizer responses or post an update in Support Tickets.',
            priority: 'awaiting_organizer' as const,
            actionLabel: 'Support',
            onAction: () => setTab('support'),
          },
        ]
      : []),
    ...(phase === 'during'
      ? [
          {
            id: 'act-challenges',
            title: `Review ${team.trackSlug} problem statements`,
            description: 'Competition phase is active — review track instructions and criteria.',
            priority: 'recommended' as const,
            actionLabel: 'Challenges',
            onAction: () => setTab('challenges'),
          },
        ]
      : []),
    ...(phase === 'after' || team.qualificationStatus
      ? [
          {
            id: 'act-results',
            title: 'Review qualification & published results',
            description: team.qualificationStatus
              ? `Current status: ${team.qualificationStatus}.`
              : 'Check official published standings and certificate eligibility.',
            priority: 'recommended' as const,
            actionLabel: 'Results',
            onAction: () => setTab('results'),
          },
        ]
      : []),
  ];

  const targetedAnnouncements = [...privateAnnouncements, ...snapshot.announcements].filter(
    (a, idx, arr) => {
      if (!a.published) return false;
      if (arr.findIndex((x) => x.id === a.id) !== idx) return false;
      const aud = a.audience ?? 'all';
      if (aud === 'all' || aud === 'participants') return true;
      if (aud === 'track') return !a.targetTrack || a.targetTrack === team.trackSlug;
      if (aud === 'team') return a.targetTeamId === team.teamId;
      return true;
    },
  );

  const applicableChallenges = snapshot.problemStatements.filter(
    (c) => c.published && c.trackSlug === team.trackSlug,
  );

  const handleSaveTeamProfile = async (e: FormEvent) => {
    e.preventDefault();
    await participantService.updateTeamProfileLeaderOnly(team.teamId, {
      projectTitle,
      githubOrRepoNote: repoNote,
      profileCompleted: Boolean(projectTitle.trim()),
    });
    setFeedback('Team profile updated.');
  };

  const handleCorrectionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await participantService.submitCorrectionRequest({
      teamId: team.teamId,
      requestedByUid: member.uid,
      requestedByEmail: member.email,
      field: corrField,
      currentValue: team.teamName,
      requestedValue: corrValue,
      reason: corrReason,
    });
    setCorrValue('');
    setCorrReason('');
    setFeedback('Sensitive correction request submitted for organizer review.');
  };

  const handleCreateTicket = async (e: FormEvent) => {
    e.preventDefault();
    await participantService.createSupportTicket({
      uid: member.uid,
      email: member.email,
      teamId: team.teamId,
      isTeamShared: ticketShared,
      category: ticketCat,
      subject: ticketSubj,
      description: ticketDesc,
    });
    setTicketSubj('');
    setTicketDesc('');
    setTickets(await participantService.listMyTickets(member.uid));
    setFeedback('Support ticket created.');
  };

  const navGroups: PortalNavGroup<ParticipantTab>[] = [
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
          badge: targetedAnnouncements.length,
        },
        {
          id: 'support',
          label: 'Support Tickets',
          icon: LifeBuoy,
          badge: openTicketCount,
        },
      ],
    },
    {
      group: 'Account',
      items: [{ id: 'account', label: 'Certificates & Account', icon: Award }],
    },
  ];

  return (
    <PortalShell
      brandLabel={team.teamName}
      brandSublabel={`${team.teamId} // ${team.trackSlug}`}
      roleBadge={member.isLeader ? 'Leader' : 'Member'}
      userEmail={member.email}
      groups={navGroups}
      activeId={tab}
      onSelect={(next) => {
        setTab(next);
        setFeedback(null);
      }}
      onSignOut={() => void participantService.logout()}
      isOffline={isOffline}
    >
      <div className="space-y-6">
        {/* Workspace Identity Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] px-6 py-5">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
              Phase: {phase} // {team.institution}
            </span>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F7FAFF]">
              {team.teamName}
            </h1>
            <p className="mt-0.5 text-xs text-[#93B4D8]">
              Team ID: {team.teamId} • Track: {team.trackSlug} • Registration:{' '}
              <strong className="text-[#F7FAFF]">{team.registrationStatus}</strong> • Payment:{' '}
              <strong className="text-[#F7FAFF]">
                {team.paymentVerificationStatus ?? 'pending verification'}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-md border border-[#DCEEFF]/15 bg-[#020817] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF]">
              Room: {team.venueRoom ?? 'Pending'}
            </span>
            <span className="rounded-md border border-[#DCEEFF]/15 bg-[#020817] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
              Check-In: {team.checkedIn ? 'Confirmed' : 'Pending'}
            </span>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
          >
            {feedback}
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
                  { label: 'Registration', value: team.registrationStatus },
                  {
                    label: 'Payment',
                    value: team.paymentVerificationStatus ?? 'pending',
                  },
                  { label: 'Account', value: member.activationStatus },
                  { label: 'Venue Bay', value: team.venueRoom ?? 'Pending' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col justify-between rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] p-4"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                      {stat.label}
                    </span>
                    <span className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF] capitalize">
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <ActionCentreCard
              title="Participant Action Centre"
              subtitle="Prioritized tasks derived from your team, pass, and competition status"
              items={actionItems}
            />

            {/* Lifecycle Event Brief */}
            <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                    Live Event Brief // {phaseTitle}
                  </span>
                  <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                    Your Status &amp; Next Logistics
                  </h2>
                </div>
                <Badge tone={phase === 'during' ? 'emerald' : phase === 'before' ? 'cyan' : 'amber'}>
                  {phase.toUpperCase()} PHASE
                </Badge>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-lg border border-[#DCEEFF]/10 bg-[#020817]/60 p-4">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                    Happening Now
                  </span>
                  <p className="mt-1 text-sm font-semibold text-[#F7FAFF]">
                    {currentActivity?.title ?? phaseTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#93B4D8]">
                    {currentActivity
                      ? `${currentActivity.dayLabel} • ${currentActivity.location}`
                      : 'Check your Personalized Timeline for upcoming check-in and kickoff windows.'}
                  </p>
                </div>
                <div className="rounded-lg border border-[#DCEEFF]/10 bg-[#020817]/60 p-4">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                    Up Next / Deadline
                  </span>
                  <p className="mt-1 text-sm font-semibold text-[#F7FAFF]">
                    {nextActivity?.title ?? activeDeadline?.title ?? 'Awaiting Schedule Publication'}
                  </p>
                  <p className="mt-1 text-xs text-[#93B4D8]">
                    {nextActivity?.dayLabel ?? activeDeadline?.dayLabel ?? snapshot.event.proposedDatesLabel}
                  </p>
                </div>
                <div className="rounded-lg border border-[#DCEEFF]/10 bg-[#020817]/60 p-4">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                    Reporting &amp; Track
                  </span>
                  <p className="mt-1 text-sm font-semibold text-[#F7FAFF]">
                    {team.venueRoom ?? team.reportingDesk ?? snapshot.venue.campusName}
                  </p>
                  <p className="mt-1 text-xs text-[#93B4D8]">
                    Track: {team.trackSlug} • {pass?.checkedIn ? 'Pass Checked In' : 'Pass Ready'}
                  </p>
                </div>
              </div>
            </div>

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
          <div className="space-y-6">
            <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                Shared Team Profile
              </h2>
              {member.isLeader ? (
                <form onSubmit={(e) => void handleSaveTeamProfile(e)} className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="team-project-title"
                      className="block text-xs text-[#DCEEFF]"
                    >
                      Project Working Title (Leader Editable)
                    </label>
                    <input
                      id="team-project-title"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      className="mt-1 w-full rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="team-repo-note" className="block text-xs text-[#DCEEFF]">
                      Repository / Technical Note
                    </label>
                    <input
                      id="team-repo-note"
                      value={repoNote}
                      onChange={(e) => setRepoNote(e.target.value)}
                      className="mt-1 w-full rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-md bg-[#0878F9] px-4 py-2 text-xs font-semibold text-[#F7FAFF]"
                  >
                    Save Team Profile
                  </button>
                </form>
              ) : (
                <p className="mt-3 text-sm text-[#93B4D8]">
                  Project Title: {team.projectTitle || 'Not set by team leader yet'}. Only the
                  designated team leader ({team.leaderEmail}) can edit shared team fields.
                </p>
              )}
            </div>

            {member.isLeader && (
              <form
                onSubmit={(e) => void handleCorrectionSubmit(e)}
                className="space-y-3 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6"
              >
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#F7FAFF]">
                  Request Sensitive Profile Correction (Requires Organizer Approval)
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={corrField}
                    onChange={(e) =>
                      setCorrField(
                        e.target.value as
                          | 'teamName'
                          | 'trackSlug'
                          | 'leaderEmail'
                          | 'memberReplacement'
                          | 'other',
                      )
                    }
                    className="rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                  >
                    <option value="teamName">Team Name</option>
                    <option value="trackSlug">Competition Track</option>
                    <option value="leaderEmail">Team Leader Change</option>
                    <option value="memberReplacement">Member Replacement</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    required
                    value={corrValue}
                    onChange={(e) => setCorrValue(e.target.value)}
                    placeholder="Requested new value"
                    className="rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                  />
                </div>
                <textarea
                  required
                  value={corrReason}
                  onChange={(e) => setCorrReason(e.target.value)}
                  placeholder="Reason for correction..."
                  className="w-full rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                />
                <button
                  type="submit"
                  className="rounded-md border border-[#00C8F5]/45 px-4 py-2 text-xs font-semibold text-[#00C8F5]"
                >
                  Submit Correction Request
                </button>
              </form>
            )}
          </div>
        )}

        {tab === 'schedule' && (
          <div className="space-y-5 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#00C8F5] uppercase">
                  Personalized Timeline // {team.trackSlug}
                </span>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                  My Competition &amp; Logistics Timeline
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTimelineFilter('personalized')}
                  className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs ${
                    timelineFilter === 'personalized'
                      ? 'bg-[#0878F9] text-[#F7FAFF]'
                      : 'border border-[#DCEEFF]/20 text-[#93B4D8]'
                  }`}
                >
                  My Track &amp; Saved
                </button>
                <button
                  type="button"
                  onClick={() => setTimelineFilter('all')}
                  className={`rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs ${
                    timelineFilter === 'all'
                      ? 'bg-[#0878F9] text-[#F7FAFF]'
                      : 'border border-[#DCEEFF]/20 text-[#93B4D8]'
                  }`}
                >
                  All Sessions
                </button>
                {snapshot.schedule.some(canExportScheduleItem) && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadFullScheduleIcs(
                        personalTimeline,
                        `unhackable-2027-${team.teamId.toLowerCase()}.ics`,
                      )
                    }
                    className="rounded-md border border-[#00C8F5]/40 bg-[#062453]/60 px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]"
                  >
                    Export Timeline (.ICS)
                  </button>
                )}
                <Link to={ROUTES.SCHEDULE} className="text-xs text-[#00C8F5] hover:underline">
                  Public Schedule
                </Link>
              </div>
            </div>

            {/* Team Logistics Summary Strip */}
            <div className="grid gap-3 rounded-xl border border-[#DCEEFF]/10 bg-[#020817]/70 p-4 sm:grid-cols-3">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                  Reporting Desk
                </span>
                <p className="mt-1 text-xs font-semibold text-[#F7FAFF]">
                  {team.reportingDesk ?? 'Pending assignment'}
                </p>
              </div>
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                  Assigned Hacking Bay
                </span>
                <p className="mt-1 text-xs font-semibold text-[#F7FAFF]">
                  {team.venueRoom ?? 'Pending assignment'}
                </p>
              </div>
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93B4D8] uppercase">
                  Next Active Deadline
                </span>
                <p className="mt-1 text-xs font-semibold text-[#00C8F5]">
                  {activeDeadline?.title ?? 'No active deadline published'}
                </p>
              </div>
            </div>

            {personalTimeline.length === 0 ? (
              <p className="text-sm text-[#93B4D8]">
                Official schedule sessions will appear here once published by organizers.
              </p>
            ) : (
              <div className="divide-y divide-[#DCEEFF]/10">
                {personalTimeline.map((item) => {
                  const isCurrent = currentActivity?.id === item.id;
                  const isNext = nextActivity?.id === item.id;
                  return (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#F7FAFF]">{item.title}</p>
                          {isCurrent && <Badge tone="emerald">Live Now</Badge>}
                          {isNext && !isCurrent && <Badge tone="cyan">Up Next</Badge>}
                          {item.trackSlug && <Badge tone="electric">{item.trackSlug}</Badge>}
                          {savedScheduleIds.includes(item.id) && (
                            <Badge tone="amber">Bookmarked</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#93B4D8]">
                          {item.dayLabel} • {item.location}
                        </p>
                      </div>
                      {canExportScheduleItem(item) && (
                        <button
                          type="button"
                          onClick={() => downloadScheduleIcs(item)}
                          className="rounded border border-[#DCEEFF]/20 px-2.5 py-1 text-xs text-[#DCEEFF] hover:border-[#00C8F5]"
                        >
                          Add .ICS
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'challenges' && (
          <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Applicable Challenges ({team.trackSlug})
            </h2>
            {applicableChallenges.length === 0 ? (
              <p className="text-sm text-[#93B4D8]">
                Problem statements for {team.trackSlug} will unlock when published by the organizing committee.
              </p>
            ) : (
              applicableChallenges.map((ch) => (
                <div key={ch.id} className="rounded-lg border border-[#DCEEFF]/12 bg-[#020817] p-4">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                    {ch.code} • {ch.difficulty}
                  </span>
                  <h3 className="mt-1 font-semibold text-[#F7FAFF]">{ch.title}</h3>
                  <p className="mt-1 text-xs text-[#93B4D8]">{ch.summary}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'results' && (
          <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Qualification &amp; Published Results
            </h2>
            <p className="text-sm text-[#93B4D8]">
              Team Qualification Status:{' '}
              <strong className="text-[#F7FAFF]">
                {team.qualificationStatus ?? 'Pending Evaluation'}
              </strong>
            </p>
            {snapshot.results.length === 0 ? (
              <p className="text-xs text-[#93B4D8]">No round results published yet.</p>
            ) : (
              <div className="divide-y divide-[#DCEEFF]/10">
                {snapshot.results.map((r) => (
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
            )}
          </div>
        )}

        {tab === 'pass' && (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            {/* Wallet-Style Digital Credential */}
            <div className="overflow-hidden rounded-2xl border border-[#00C8F5]/35 bg-gradient-to-br from-[#062453] via-[#03122E] to-[#020817] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#DCEEFF]/15 bg-[#020817]/50 px-6 py-4">
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest uppercase" style={{ color: '#00C8F5' }}>
                    UNHACKABLE 2027 // OFFICIAL PASS
                  </span>
                  <p className="text-xs" style={{ color: '#93B4D8' }}>{snapshot.venue.campusName}</p>
                </div>
                <Badge
                  tone={
                    pass?.status === 'revoked' || pass?.status === 'expired'
                      ? 'red'
                      : pass?.checkedIn
                        ? 'emerald'
                        : 'cyan'
                  }
                >
                  {pass?.status === 'revoked' || pass?.status === 'expired'
                    ? pass.status
                    : pass?.checkedIn
                      ? 'Checked In'
                      : pass?.status ?? 'Active'}
                </Badge>
              </div>

              <div className="p-6 text-center">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold" style={{ color: '#F7FAFF' }}>
                  {member.fullName}
                </h2>
                <p className="mt-1 text-xs" style={{ color: '#DCEEFF' }}>
                  {team.teamName} • {member.isLeader ? 'Team Leader' : 'Team Member'}
                </p>

                {pass?.status === 'revoked' || pass?.status === 'expired' ? (
                  <div className="mt-5 rounded-xl border border-red-500/40 bg-red-950/30 p-5 text-xs text-red-200">
                    This Digital Pass is currently <strong>{pass.status}</strong> and cannot be used
                    for venue check-in. Contact organizers via Support Tickets.
                  </div>
                ) : (
                  passQrUrl && (
                    <div className="mt-5 flex flex-col items-center gap-3">
                      <div className="inline-block rounded-xl border-4 border-[#00C8F5]/30 bg-[#F7FAFF] p-3.5 shadow-lg">
                        <img src={passQrUrl} alt="Participant Check-In QR" className="h-44 w-44" />
                      </div>
                      <div className="flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setFullscreenQr(true)}
                          className="rounded-md border border-[#00C8F5]/40 bg-[#062453]/60 px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] hover:bg-[#0878F9]"
                          style={{ color: '#00C8F5' }}
                        >
                          Fullscreen QR
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowManualToken((v) => !v)}
                          className="rounded-md border border-[#DCEEFF]/30 px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px]"
                          style={{ color: '#DCEEFF' }}
                        >
                          {showManualToken ? 'Hide Manual Token' : 'Reveal Manual Token'}
                        </button>
                      </div>
                    </div>
                  )
                )}

                <div
                  className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#DCEEFF]/15 p-3.5 text-left"
                  style={{ backgroundColor: 'rgba(2, 8, 23, 0.8)' }}
                >
                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase" style={{ color: '#93B4D8' }}>
                      Team ID
                    </span>
                    <p className="font-[family-name:var(--font-mono)] text-xs font-semibold" style={{ color: '#F7FAFF' }}>
                      {team.teamId}
                    </p>
                  </div>
                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase" style={{ color: '#93B4D8' }}>
                      Track
                    </span>
                    <p className="font-[family-name:var(--font-mono)] text-xs font-semibold" style={{ color: '#00C8F5' }}>
                      {team.trackSlug}
                    </p>
                  </div>
                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase" style={{ color: '#93B4D8' }}>
                      Manual Token
                    </span>
                    <p className="truncate font-[family-name:var(--font-mono)] text-xs" style={{ color: '#DCEEFF' }}>
                      {showManualToken ? pass?.opaqueToken ?? 'Pending' : '••••-••••-HIDDEN'}
                    </p>
                  </div>
                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase" style={{ color: '#93B4D8' }}>
                      Assigned Bay
                    </span>
                    <p className="font-[family-name:var(--font-mono)] text-xs" style={{ color: '#DCEEFF' }}>
                      {team.venueRoom ?? 'Pending'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {fullscreenQr && passQrUrl && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Fullscreen Participant QR Pass"
                onClick={() => setFullscreenQr(false)}
                className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/90 p-6"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="rounded-2xl bg-[#F7FAFF] p-6 text-center shadow-2xl"
                >
                  <img src={passQrUrl} alt="Fullscreen Participant Check-In QR" className="h-72 w-72" />
                  <p className="mt-3 font-[family-name:var(--font-display)] text-base font-bold text-[#03122E]">
                    {member.fullName} ({team.teamId})
                  </p>
                  <button
                    type="button"
                    onClick={() => setFullscreenQr(false)}
                    className="mt-4 rounded-lg bg-[#0878F9] px-5 py-2 text-xs font-semibold text-[#F7FAFF]"
                  >
                    Close Fullscreen
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-4 rounded-2xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                Assigned Venue &amp; Reporting
              </h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                  <dt className="text-[#93B4D8]">Campus</dt>
                  <dd className="text-right font-medium text-[#F7FAFF]">{snapshot.venue.campusName}</dd>
                </div>
                <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                  <dt className="text-[#93B4D8]">Reporting Desk</dt>
                  <dd className="text-right font-medium text-[#F7FAFF]">
                    {team.reportingDesk ?? 'Pending assignment'}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                  <dt className="text-[#93B4D8]">Room / Bay</dt>
                  <dd className="text-right font-medium text-[#F7FAFF]">
                    {team.venueRoom ?? 'Pending assignment'}
                  </dd>
                </div>
                {pass?.checkedInAt && (
                  <div className="flex justify-between border-b border-[#DCEEFF]/10 pb-2">
                    <dt className="text-[#93B4D8]">Checked In At</dt>
                    <dd className="text-right font-[family-name:var(--font-mono)] text-xs text-emerald-300">
                      {new Date(pass.checkedInAt).toLocaleString()}
                    </dd>
                  </div>
                )}
              </dl>
              <p className="rounded-lg border border-[#DCEEFF]/10 bg-[#020817]/60 p-3 text-xs leading-relaxed text-[#93B4D8]">
                Present this QR Digital Pass along with your valid institutional ID card at the
                reporting gate for on-campus check-in.
              </p>
              <Link
                to={ROUTES.VENUE}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00C8F5] hover:underline"
              >
                Open Interactive Venue &amp; Campus Map →
              </Link>
            </div>
          </div>
        )}

        {tab === 'preparation' && (
          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
              Preparation Checklist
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
                      setPrepChecks((prev) => ({
                        ...prev,
                        [item]: e.target.checked,
                      }))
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
              Team &amp; Participant Announcements ({targetedAnnouncements.length})
            </h2>
            {targetedAnnouncements.length === 0 ? (
              <p className="text-sm text-[#93B4D8]">No active announcements for your team.</p>
            ) : (
              targetedAnnouncements.map((a) => {
                const ackRecord = acknowledgements.find(
                  (ack) => ack.announcementId === a.id && ack.revisionUpdatedAt === a.updatedAt,
                );
                const needsAck =
                  a.priority === 'pinned' ||
                  a.priority === 'emergency' ||
                  a.audience === 'team' ||
                  a.audience === 'participants';
                return (
                  <div key={a.id} className="rounded-lg border border-[#DCEEFF]/12 bg-[#020817] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#00C8F5] uppercase">
                        {a.priority} • Audience: {a.audience ?? 'all'}
                        {a.targetTrack ? ` (${a.targetTrack})` : ''}
                        {a.targetTeamId ? ` (${a.targetTeamId})` : ''}
                      </span>
                      {needsAck &&
                        (ackRecord ? (
                          <Badge tone="emerald">
                            Acknowledged ({new Date(ackRecord.acknowledgedAt).toLocaleTimeString()})
                          </Badge>
                        ) : (
                          <button
                            type="button"
                            onClick={async () => {
                              await participantService.acknowledgeAnnouncement({
                                announcementId: a.id,
                                revisionUpdatedAt: a.updatedAt,
                                uid: member.uid,
                                email: member.email,
                                teamId: team.teamId,
                              });
                              setAcknowledgements(
                                await participantService.listMyAcknowledgements(member.uid),
                              );
                              setFeedback(`Acknowledged "${a.title}".`);
                            }}
                            className="rounded border border-[#00C8F5]/45 bg-[#062453]/60 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#00C8F5] hover:bg-[#0878F9] hover:text-[#F7FAFF]"
                          >
                            Acknowledge Instruction
                          </button>
                        ))}
                    </div>
                    <h3 className="mt-1.5 font-semibold text-[#F7FAFF]">{a.title}</h3>
                    <p className="mt-1 text-xs text-[#93B4D8]">{a.body}</p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'support' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => void handleCreateTicket(e)}
              className="space-y-3 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6"
            >
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                Raise Support Ticket
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={ticketCat}
                  onChange={(e) => setTicketCat(e.target.value as SupportTicketCategory)}
                  className="rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                >
                  <option value="technical">Technical Issue</option>
                  <option value="venue">Venue Assistance</option>
                  <option value="connectivity">Internet / Wi-Fi</option>
                  <option value="team_information">Team Information</option>
                  <option value="general">General Assistance</option>
                </select>
                <input
                  required
                  value={ticketSubj}
                  onChange={(e) => setTicketSubj(e.target.value)}
                  placeholder="Subject"
                  className="rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                />
              </div>
              <textarea
                required
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                placeholder="Describe your issue..."
                rows={3}
                className="w-full rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
              />
              <label className="flex items-center gap-2 text-xs text-[#93B4D8]">
                <input
                  type="checkbox"
                  checked={ticketShared}
                  onChange={(e) => setTicketShared(e.target.checked)}
                />
                Share this ticket with verified teammates
              </label>
              <button
                type="submit"
                className="rounded-md bg-[#0878F9] px-4 py-2 text-xs font-semibold text-[#F7FAFF]"
              >
                Submit Ticket
              </button>
            </form>

            <div className="space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-[family-name:var(--font-mono)] text-[#00C8F5]">
                      {t.ticketCode} • {t.category}
                    </span>
                    <span className="uppercase text-[#93B4D8]">{t.status.replace(/_/g, ' ')}</span>
                  </div>
                  <h3 className="mt-1 font-semibold text-[#F7FAFF]">{t.subject}</h3>
                  <p className="mt-1 text-xs text-[#93B4D8]">{t.description}</p>
                  {t.messages?.length > 0 && (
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
                  )}
                  {t.status !== 'resolved' && t.status !== 'closed' && (
                    <div className="mt-3 flex gap-2">
                      <input
                        value={replyDrafts[t.id] ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                        placeholder="Add follow-up message..."
                        className="flex-1 rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-1.5 text-xs text-[#F7FAFF]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const body = (replyDrafts[t.id] ?? '').trim();
                          if (!body) return;
                          await participantService.replyToSupportTicket(
                            t.id,
                            member.uid,
                            member.email,
                            t.messages ?? [],
                            body,
                          );
                          setReplyDrafts((prev) => ({ ...prev, [t.id]: '' }));
                          setTickets(await participantService.listMyTickets(member.uid));
                          setFeedback('Reply sent.');
                        }}
                        className="rounded bg-[#0878F9] px-3 py-1.5 text-xs font-semibold text-[#F7FAFF]"
                      >
                        Send Reply
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'account' && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                Certificate Information &amp; Account
              </h2>
              <p className="text-sm text-[#93B4D8]">
                Certificate Status:{' '}
                <strong className="text-[#F7FAFF]">
                  {snapshot.certificates.status.replace(/_/g, ' ')}
                </strong>
              </p>
              <p className="text-xs text-[#93B4D8]">{snapshot.certificates.eligibilityNote}</p>
              <p className="text-xs text-[#93B4D8]">
                {snapshot.certificates.distributionInstructions}
              </p>
            </div>

            <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                  Post-Event Feedback
                </h2>
                <span className="rounded border border-[#DCEEFF]/20 bg-[#020817] px-2.5 py-1 font-mono text-[10px] text-[#00C8F5] uppercase">
                  {snapshot.event.feedbackPublished ? 'Open' : 'Disabled Until Published'}
                </span>
              </div>
              {!snapshot.event.feedbackPublished ? (
                <p className="text-xs text-[#93B4D8]">
                  Post-event feedback is currently disabled and will open here once organizers
                  publish the feedback form after the event.
                </p>
              ) : feedbackSubmitted ? (
                <p className="text-xs text-emerald-300">
                  Thank you — your post-event feedback has been recorded for the organizing team.
                </p>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!feedbackNotes.trim()) return;
                    await participantService.createSupportTicket({
                      uid: member.uid,
                      email: member.email,
                      teamId: team.teamId,
                      isTeamShared: false,
                      category: 'general',
                      subject: `Post-Event Feedback (${feedbackRating}/5)`,
                      description: feedbackNotes.trim(),
                    });
                    setFeedbackSubmitted(true);
                    setFeedbackNotes('');
                    setFeedback('Post-event feedback submitted.');
                  }}
                  className="space-y-3 text-xs"
                >
                  <label className="block text-[#93B4D8]">
                    Overall Event Experience (1–5)
                    <select
                      value={feedbackRating}
                      onChange={(e) => setFeedbackRating(e.target.value)}
                      className="mt-1 block w-full max-w-xs rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-[#F7FAFF]"
                    >
                      <option value="5">5 — Excellent</option>
                      <option value="4">4 — Good</option>
                      <option value="3">3 — Satisfactory</option>
                      <option value="2">2 — Needs Improvement</option>
                      <option value="1">1 — Poor</option>
                    </select>
                  </label>
                  <label className="block text-[#93B4D8]">
                    Comments &amp; Suggestions
                    <textarea
                      required
                      rows={3}
                      value={feedbackNotes}
                      onChange={(e) => setFeedbackNotes(e.target.value)}
                      placeholder="Share feedback on schedule, venue, tracks, or support..."
                      className="mt-1 w-full rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-[#F7FAFF]"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0878F9] px-4 py-2 font-semibold text-[#F7FAFF]"
                  >
                    Submit Feedback
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

export default ParticipantPortalPage;
