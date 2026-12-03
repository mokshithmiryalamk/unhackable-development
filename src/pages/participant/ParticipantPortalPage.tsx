import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  QrCode,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { EventCountdown } from '@/components/sections/EventCountdown';
import { PageHeader } from '@/components/shared/PageHeader';
import { ROUTES } from '@/config/routes';
import { usePortalContent } from '@/hooks/usePortalContent';
import {
  participantService,
  type ParticipantSessionState,
} from '@/services/participantService';
import type { SupportTicket, SupportTicketCategory } from '@/types/portal';

type ParticipantTab = 'overview' | 'team' | 'pass' | 'support' | 'account';

export function ParticipantPortalPage() {
  const { snapshot } = usePortalContent();
  const [session, setSession] = useState<ParticipantSessionState>({
    user: null,
    member: null,
    team: null,
    pass: null,
    isActivated: false,
  });
  const [tab, setTab] = useState<ParticipantTab>('overview');
  const [passQrUrl, setPassQrUrl] = useState<string | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  // Leader edit state
  const [projectTitle, setProjectTitle] = useState('');
  const [repoNote, setRepoNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Sensitive correction request
  const [corrField, setCorrField] = useState<'teamName' | 'trackSlug' | 'leaderEmail' | 'memberReplacement' | 'other'>('teamName');
  const [corrValue, setCorrValue] = useState('');
  const [corrReason, setCorrReason] = useState('');

  // Support ticket
  const [ticketCat, setTicketCat] = useState<SupportTicketCategory>('technical');
  const [ticketSubj, setTicketSubj] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketShared, setTicketShared] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Preparation checklist (local persisted per team)
  const [prepChecks, setPrepChecks] = useState<Record<string, boolean>>({});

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
    if (!session.pass?.opaqueToken) {
      return;
    }
    void QRCode.toDataURL(session.pass.opaqueToken, {
      width: 220,
      margin: 2,
      color: { dark: '#03122E', light: '#F7FAFF' },
    }).then(setPassQrUrl);
  }, [session.pass?.opaqueToken]);

  useEffect(() => {
    if (!session.user || !session.isActivated) return;
    let active = true;
    void participantService.listMyTickets(session.user.uid).then((list) => {
      if (active) setTickets(list);
    });
    return () => {
      active = false;
    };
  }, [session.user, session.isActivated]);

  if (!session.user || !session.isActivated || !session.member || !session.team) {
    return (
      <PublicLayout>
        <PageHeader
          eyebrow="Private Participant Workspace"
          title="Participant Portal"
          description="Access your verified team profile, progress milestones, digital participant pass, and support tickets."
        />
        <div className="mx-auto max-w-xl px-4 py-12">
          <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-7">
            <div className="flex items-center gap-2 text-amber-300">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                {session.user
                  ? 'Account Pending Activation or Revoked'
                  : 'Participant Sign In Required'}
              </h2>
            </div>
            <p className="mt-3 text-sm text-[#93B4D8]">
              {session.user
                ? 'Your account does not currently have an active verified team membership.'
                : 'Sign in with your activated registered email and password, or activate your account after registration approval.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={ROUTES.LOGIN}
                className="rounded-md bg-[#0878F9] px-4 py-2.5 text-xs font-semibold text-[#F7FAFF]"
              >
                Participant Sign In
              </Link>
              <Link
                to={ROUTES.ACTIVATE}
                className="rounded-md border border-[#DCEEFF]/20 px-4 py-2.5 text-xs font-semibold text-[#DCEEFF]"
              >
                Activate Account
              </Link>
              <Link
                to={ROUTES.REGISTER_STATUS}
                className="rounded-md border border-[#DCEEFF]/20 px-4 py-2.5 text-xs font-semibold text-[#DCEEFF]"
              >
                Check Status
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

  const navItems: { id: ParticipantTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview & Progress', icon: LayoutDashboard },
    { id: 'team', label: 'My Team & Profile', icon: Users },
    { id: 'pass', label: 'Digital Pass & Venue', icon: QrCode },
    { id: 'support', label: 'Support Tickets', icon: LifeBuoy },
    { id: 'account', label: 'Certificates & Account', icon: Award },
  ];

  return (
    <PublicLayout>
      <PageHeader
        eyebrow={`Team ${team.teamId} // ${member.isLeader ? 'Team Leader' : 'Member'}`}
        title={team.teamName}
        description={`${team.institution} • Track: ${team.trackSlug}`}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {feedback && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
          >
            {feedback}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="space-y-2 lg:col-span-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${
                    tab === item.id
                      ? 'bg-[#0878F9] text-[#F7FAFF]'
                      : 'border border-[#DCEEFF]/12 bg-[#03122E] text-[#DCEEFF] hover:border-[#00C8F5]/40'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => void participantService.logout()}
              className="flex w-full items-center gap-3 rounded-lg border border-[#DCEEFF]/12 bg-[#020817] px-4 py-3 text-left text-sm text-[#93B4D8] hover:border-red-500/40 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </aside>

          {/* Main Workspace */}
          <div className="space-y-6 lg:col-span-9">
            {tab === 'overview' && (
              <div className="space-y-6">
                <EventCountdown compact />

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

                {/* Preparation Checklist */}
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
                        <span className={prepChecks[item] ? 'line-through opacity-70' : ''}>
                          {item}
                        </span>
                      </label>
                    ))}
                  </div>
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
                        <label className="block text-xs text-[#DCEEFF]">
                          Project Working Title (Leader Editable)
                        </label>
                        <input
                          value={projectTitle}
                          onChange={(e) => setProjectTitle(e.target.value)}
                          className="mt-1 w-full rounded border border-[#DCEEFF]/20 bg-[#020817] px-3 py-2 text-sm text-[#F7FAFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#DCEEFF]">
                          Repository / Technical Note
                        </label>
                        <input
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

            {tab === 'pass' && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6 text-center">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#00C8F5] uppercase">
                    Digital Participant Pass
                  </span>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F7FAFF]">
                    {member.fullName}
                  </h2>
                  <p className="text-xs text-[#93B4D8]">
                    {team.teamName} ({team.teamId})
                  </p>

                  {passQrUrl && (
                    <div className="mt-4 inline-block rounded-lg bg-[#F7FAFF] p-3">
                      <img src={passQrUrl} alt="Participant Check-In QR" className="h-44 w-44" />
                    </div>
                  )}

                  <p className="mt-3 font-[family-name:var(--font-mono)] text-xs text-[#DCEEFF]">
                    Status: {pass?.checkedIn ? 'Checked In' : pass?.status ?? 'Active'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                    Assigned Venue &amp; Reporting
                  </h3>
                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#93B4D8]">Campus</dt>
                      <dd className="text-[#F7FAFF]">{snapshot.venue.campusName}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#93B4D8]">Reporting Desk</dt>
                      <dd className="text-[#F7FAFF]">{team.reportingDesk ?? 'Pending assignment'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#93B4D8]">Room / Bay</dt>
                      <dd className="text-[#F7FAFF]">{team.venueRoom ?? 'Pending assignment'}</dd>
                    </div>
                  </dl>
                </div>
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
                      className="space-y-3 rounded-xl border border-[#DCEEFF]/12 bg-[#03122E] p-5"
                    >
                      <div className="flex justify-between font-[family-name:var(--font-mono)] text-xs text-[#00C8F5]">
                        <span>{t.ticketCode} • {t.category}</span>
                        <span className="uppercase">{t.status}</span>
                      </div>
                      <p className="font-semibold text-[#F7FAFF]">{t.subject}</p>
                      <p className="text-xs text-[#93B4D8]">{t.description}</p>

                      {t.messages && t.messages.length > 0 && (
                        <div className="space-y-2 border-t border-[#DCEEFF]/10 pt-3">
                          {t.messages.map((msg) => (
                            <div
                              key={msg.id}
                              className="rounded-lg bg-[#020817]/70 px-3 py-2 text-xs"
                            >
                              <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                                {msg.senderRole} ({msg.senderEmail})
                              </span>
                              <p className="mt-0.5 text-[#DCEEFF]">{msg.body}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {t.status !== 'closed' && (
                        <div className="flex gap-2">
                          <input
                            value={replyDrafts[t.id] ?? ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [t.id]: e.target.value,
                              }))
                            }
                            placeholder="Reply to organizer..."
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
              <div className="space-y-4 rounded-xl border border-[#DCEEFF]/15 bg-[#03122E] p-6">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#F7FAFF]">
                  Certificate Information &amp; Account
                </h2>
                <p className="text-sm text-[#93B4D8]">
                  Certificate Status: <strong className="text-[#F7FAFF]">{snapshot.certificates.status.replace(/_/g, ' ')}</strong>
                </p>
                <p className="text-xs text-[#93B4D8]">
                  {snapshot.certificates.eligibilityNote}
                </p>
                <p className="text-xs text-[#93B4D8]">
                  {snapshot.certificates.distributionInstructions}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export default ParticipantPortalPage;
