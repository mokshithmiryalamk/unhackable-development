import type {
  AnnouncementItem,
  AuditLogEntry,
  ProfileCorrectionRequest,
  RegistrationRecord,
  ScheduleItem,
  ShortlistResultItem,
  SupportTicket,
  TeamMemberRecord,
  TeamRecord,
} from '@/types/portal';

// 100% sanitized, non-operational demonstration fixtures for External Review Mode only.
// Contains zero real participant records, zero emulator seed accounts, and zero credentials.

export const DEMO_PARTICIPANT_MEMBER: TeamMemberRecord = {
  uid: 'demo-preview-member',
  email: 'reviewer-demo@preview.invalid',
  fullName: 'Aarav Sharma (Demo)',
  teamId: 'DEMO-TEAM-01',
  isLeader: true,
  activationStatus: 'active',
  emailVerified: true,
  requiresOrganizerVerification: false,
  updatedAt: '2026-12-03T10:00:00Z',
};

export const DEMO_PARTICIPANT_TEAM: TeamRecord = {
  teamId: 'DEMO-TEAM-01',
  teamName: 'CipherForge (Preview Team)',
  institution: 'KLH University (Sample)',
  trackSlug: 'cybersecurity',
  leaderUid: 'demo-preview-member',
  leaderEmail: 'reviewer-demo@preview.invalid',
  memberUids: ['demo-preview-member'],
  memberEmails: ['reviewer-demo@preview.invalid'],
  registrationStatus: 'confirmed',
  projectTitle: 'Zero-Trust Kernel Telemetry Monitor (Sample)',
  githubOrRepoNote: 'Sample workspace — edits in review mode are local simulations only.',
  profileCompleted: true,
  venueRoom: 'Bay A-12 (Sample)',
  reportingDesk: 'Desk 1 (Sample)',
  checkedIn: false,
  qualificationStatus: undefined,
  updatedAt: '2026-12-03T10:00:00Z',
};

export const DEMO_NON_OPERATIONAL_PASS_TOKEN = 'PREVIEW-NON-OPERATIONAL-PASS';

export const DEMO_SCHEDULE_ITEMS: ScheduleItem[] = [
  {
    id: 'demo-sch-1',
    title: 'Sample Check-In & Badge Verification',
    dayLabel: 'Day 1 (Sample)',
    category: 'ceremony',
    startTimeIso: '2027-01-23T08:00:00+05:30',
    endTimeIso: '2027-01-23T09:30:00+05:30',
    location: 'Desk 1 (Sample)',
    status: 'upcoming',
    published: true,
    updatedAt: '2026-12-03T09:00:00Z',
  },
  {
    id: 'demo-sch-2',
    title: 'Sample Cybersecurity Briefing & Rules Sync',
    dayLabel: 'Day 1 (Sample)',
    category: 'workshop',
    trackSlug: 'cybersecurity',
    startTimeIso: '2027-01-23T10:00:00+05:30',
    endTimeIso: '2027-01-23T11:00:00+05:30',
    location: 'Bay A-12 (Sample)',
    status: 'upcoming',
    published: true,
    updatedAt: '2026-12-03T09:00:00Z',
  },
  {
    id: 'demo-sch-3',
    title: 'Sample Mid-Sprint Checkpoint',
    dayLabel: 'Day 1 (Sample)',
    category: 'deadline',
    startTimeIso: '2027-01-23T20:00:00+05:30',
    endTimeIso: '2027-01-23T20:30:00+05:30',
    location: 'Main Hacking Hall (Sample)',
    status: 'upcoming',
    published: true,
    updatedAt: '2026-12-03T09:00:00Z',
  },
];

export const DEMO_RESULTS_ITEMS: ShortlistResultItem[] = [
  {
    id: 'demo-res-1',
    roundLabel: 'Round 1 Shortlist (Sample)',
    teamName: 'CipherForge (Preview Team)',
    trackSlug: 'cybersecurity',
    status: 'shortlisted',
    published: true,
    updatedAt: '2026-12-03T10:00:00Z',
  },
];

export const DEMO_PARTICIPANT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'demo-ann-1',
    title: 'Sample Team Briefing: Reporting Window',
    body: 'This is a demonstration announcement showing how participant-targeted updates appear inside the workspace.',
    priority: 'pinned',
    audience: 'participants',
    published: true,
    createdAt: '2026-12-03T09:00:00Z',
    updatedAt: '2026-12-03T09:00:00Z',
  },
  {
    id: 'demo-ann-2',
    title: 'Cybersecurity Track Hardware Note (Sample)',
    body: 'Track-targeted announcements appear only to teams registered in the matching domain.',
    priority: 'normal',
    audience: 'track',
    targetTrack: 'cybersecurity',
    published: true,
    createdAt: '2026-12-03T08:30:00Z',
    updatedAt: '2026-12-03T08:30:00Z',
  },
];

export const DEMO_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'demo-tkt-1',
    ticketCode: 'TKT-PREVIEW-01',
    createdByUid: 'demo-preview-member',
    createdByEmail: 'reviewer-demo@preview.invalid',
    teamId: 'DEMO-TEAM-01',
    isTeamShared: true,
    category: 'technical',
    priority: 'normal',
    subject: 'Sample Wi-Fi VLAN Access Inquiry',
    description: 'Demonstration support conversation showing two-way participant/organizer replies.',
    status: 'in_progress',
    assignedToEmail: 'ops-demo@preview.invalid',
    messages: [
      {
        id: 'demo-msg-1',
        senderUid: 'demo-ops',
        senderEmail: 'ops-demo@preview.invalid',
        senderRole: 'organizer',
        body: 'Sample organizer response: Lab Bay A-12 credentials are distributed at Desk 1 during check-in.',
        createdAt: '2026-12-03T09:45:00Z',
      },
    ],
    createdAt: '2026-12-03T09:30:00Z',
    updatedAt: '2026-12-03T09:45:00Z',
  },
];

export const DEMO_ORGANIZER_REGISTRATIONS: RegistrationRecord[] = [
  {
    id: 'demo-reg-1',
    registrationRef: 'UNH-PREVIEW-101',
    teamId: 'DEMO-TEAM-01',
    teamName: 'CipherForge (Preview Team)',
    institution: 'KLH University (Sample)',
    trackSlug: 'cybersecurity',
    leaderEmail: 'reviewer-demo@preview.invalid',
    members: [
      {
        email: 'reviewer-demo@preview.invalid',
        fullName: 'Aarav Sharma (Demo)',
        isLeader: true,
        requiresVerification: false,
      },
    ],
    status: 'confirmed',
    createdAt: '2026-12-03T08:00:00Z',
    updatedAt: '2026-12-03T09:00:00Z',
  },
  {
    id: 'demo-reg-2',
    registrationRef: 'UNH-PREVIEW-102',
    teamId: 'DEMO-TEAM-02',
    teamName: 'MeshPulse (Preview Team)',
    institution: 'KLH University (Sample)',
    trackSlug: 'networking',
    leaderEmail: 'net-demo@preview.invalid',
    members: [
      {
        email: 'net-demo@preview.invalid',
        fullName: 'Diya Nair (Demo)',
        isLeader: true,
        requiresVerification: false,
      },
    ],
    status: 'received',
    createdAt: '2026-12-03T08:15:00Z',
    updatedAt: '2026-12-03T08:15:00Z',
  },
];

export const DEMO_ORGANIZER_TEAMS: TeamRecord[] = [
  DEMO_PARTICIPANT_TEAM,
  {
    teamId: 'DEMO-TEAM-02',
    teamName: 'MeshPulse (Preview Team)',
    institution: 'KLH University (Sample)',
    trackSlug: 'networking',
    leaderUid: 'demo-preview-member-2',
    leaderEmail: 'net-demo@preview.invalid',
    memberUids: ['demo-preview-member-2'],
    memberEmails: ['net-demo@preview.invalid'],
    registrationStatus: 'received',
    projectTitle: 'eBPF Packet Anomaly Router (Sample)',
    profileCompleted: true,
    venueRoom: '',
    checkedIn: false,
    updatedAt: '2026-12-03T09:00:00Z',
  },
];

export const DEMO_CORRECTIONS: ProfileCorrectionRequest[] = [
  {
    id: 'demo-corr-1',
    teamId: 'DEMO-TEAM-02',
    requestedByUid: 'demo-preview-member-2',
    requestedByEmail: 'net-demo@preview.invalid',
    field: 'teamName',
    currentValue: 'MeshPulse (Preview Team)',
    requestedValue: 'MeshPulse Zero (Preview)',
    reason: 'Sample correction request for UI review',
    status: 'pending',
    createdAt: '2026-12-03T09:15:00Z',
    updatedAt: '2026-12-03T09:15:00Z',
  },
];

export const DEMO_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'demo-log-1',
    actorUid: 'demo-ops',
    actorEmail: 'ops-demo@preview.invalid',
    action: 'preview_sample',
    targetCollection: 'registrations',
    targetId: 'UNH-PREVIEW-101',
    summary: 'Sample operational audit entry (read-only demonstration)',
    createdAt: '2026-12-03T09:00:00Z',
  },
];
