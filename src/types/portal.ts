/**
 * Core domain types for UNHACKABLE 2027 public portal, participant portal,
 * registration verification, digital passes, check-in, support tickets,
 * live event hub, and organizer operations console.
 */

export type EventLifecycleStatus =
  | 'upcoming'
  | 'live'
  | 'judging'
  | 'completed'
  | 'paused';

export type EventPhase = 'before' | 'during' | 'after';
export type EventPhaseOverride = 'auto' | EventPhase;

export type AnnouncementPriority = 'normal' | 'pinned' | 'emergency';
export type AnnouncementCategory =
  | 'general'
  | 'technical'
  | 'academic'
  | 'logistical'
  | 'registration'
  | 'track'
  | 'round'
  | 'team';

export type TrackSlug = 'cybersecurity' | 'networking' | 'artificial-intelligence';

export type ScheduleActivityStatus = 'completed' | 'ongoing' | 'upcoming';

export type OrganizerRole = 'super_admin' | 'organizer' | 'editor' | 'volunteer';

export type DisplayMode = 'countdown' | 'schedule' | 'announcements' | 'emergency';

export type RegistrationStatusType =
  | 'not_found'
  | 'received'
  | 'under_verification'
  | 'confirmed'
  | 'action_required'
  | 'waitlisted'
  | 'rejected'
  | 'cancelled';

export type SupportTicketStatus =
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'awaiting_participant'
  | 'resolved'
  | 'closed';

export type SupportTicketCategory =
  | 'registration'
  | 'participant_accounts'
  | 'team_information'
  | 'technical'
  | 'connectivity'
  | 'venue'
  | 'schedule'
  | 'competition'
  | 'resources'
  | 'certificates'
  | 'general';

export type PortalSectionKey =
  | 'hero'
  | 'about'
  | 'countdown'
  | 'status'
  | 'highlights'
  | 'announcements'
  | 'schedule'
  | 'tracks'
  | 'problemStatements'
  | 'rules'
  | 'evaluationCriteria'
  | 'prizes'
  | 'judgesAndMentors'
  | 'organizersAndSponsors'
  | 'resources'
  | 'venue'
  | 'results'
  | 'gallery'
  | 'faqs'
  | 'contact';

export type SectionVisibilityMap = Record<PortalSectionKey, boolean>;

export interface RegistrationConfig {
  externalUrl?: string;
  openingIso?: string;
  closingIso?: string;
  registrationDeadlineLabel?: string;
  status: 'upcoming' | 'open' | 'closed' | 'paused';
  instructions: string;
  buttonVisible: boolean;
  isConfirmed: boolean;
}

export interface CertificateInfo {
  status: 'not_available' | 'processing' | 'available';
  eligibilityNote: string;
  distributionInstructions: string;
  expectedDateLabel?: string;
  isConfirmed: boolean;
}

export interface TimerConfig {
  startDateIso?: string;
  endDateIso?: string;
  currentRoundLabel: string;
  roundDeadlineIso?: string;
  submissionDeadlineIso?: string;
  resultsAnnouncementIso?: string;
  isPaused: boolean;
  pausedRemainingMs?: number;
  extensionMinutes: number;
  updatedAt: string;
}

export interface DisplayConfig {
  mode: DisplayMode;
  rotationIntervalSec: number;
  emergencyTakeoverEnabled: boolean;
  bannerMessage?: string;
}

export interface EventMetadata {
  name: string;
  institution: string;
  category: string;
  primaryTagline: string;
  secondaryTagline: string;
  aboutHeadline: string;
  aboutSummary: string;
  durationHours: number;
  proposedDatesLabel: string;
  startDateIso?: string;
  endDateIso?: string;
  venueName: string;
  status: EventLifecycleStatus;
  phaseOverride: EventPhaseOverride;
  currentRoundLabel: string;
  externalRegistrationUrl?: string;
  feedbackPublished?: boolean;
  isConfirmedByOrganizers: boolean;
}

export type AnnouncementAudience = 'all' | 'participants' | 'track' | 'team';

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  priority: AnnouncementPriority;
  category?: AnnouncementCategory;
  audience?: AnnouncementAudience;
  targetTrack?: TrackSlug;
  targetTeamId?: string;
  targetRound?: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ScheduleCategory =
  | 'ceremony'
  | 'workshop'
  | 'deadline'
  | 'evaluation'
  | 'food'
  | 'general';

export interface ScheduleItem {
  id: string;
  title: string;
  description?: string;
  dayLabel: string;
  category?: ScheduleCategory;
  trackSlug?: TrackSlug;
  startTimeIso: string;
  endTimeIso: string;
  previousStartTimeIso?: string;
  previousEndTimeIso?: string;
  location?: string;
  status: ScheduleActivityStatus;
  isCurrentRound?: boolean;
  isUpdated?: boolean;
  isConfirmed?: boolean;
  notes?: string;
  published: boolean;
  updatedAt: string;
}

export interface HackathonTrack {
  id: string;
  slug: TrackSlug;
  name: string;
  focusLabel: string;
  summary: string;
  published: boolean;
}

export interface ProblemStatement {
  id: string;
  trackSlug: TrackSlug;
  code: string;
  title: string;
  summary: string;
  roundLabel?: string;
  version?: string;
  difficulty?: 'foundational' | 'intermediate' | 'advanced';
  published: boolean;
  updatedAt: string;
}

export interface RuleItem {
  id: string;
  category: string;
  title?: string;
  text: string;
  order: number;
  published: boolean;
}

export interface EvaluationCriterion {
  id: string;
  title: string;
  description: string;
  weightPercent?: number;
  order: number;
  published: boolean;
}

export interface PrizeItem {
  id: string;
  rank: 1 | 2 | 3 | number;
  tier: string;
  title: string;
  amountInr: number;
  description: string;
  published: boolean;
}

export interface PersonProfile {
  id: string;
  name: string;
  role: 'judge' | 'mentor' | 'organizer' | 'faculty';
  designation: string;
  organization: string;
  avatarUrl?: string;
  profileUrl?: string;
  published: boolean;
}

export interface SponsorItem {
  id: string;
  name: string;
  tier: string;
  logoUrl?: string;
  websiteUrl?: string;
  published: boolean;
}

export interface ResourceDocument {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  fileType: string;
  fileSizeLabel?: string;
  revision?: string;
  category?: 'handbook' | 'guidelines' | 'schedule' | 'preparation' | 'problem';
  published: boolean;
  updatedAt: string;
}

export interface VenueInfo {
  campusName: string;
  institution: string;
  addressLine?: string;
  reportingLocation?: string;
  competitionAreas?: string;
  foodAreas?: string;
  helpDeskInfo?: string;
  wifiInstructions?: string;
  parkingInfo?: string;
  accessibilityInfo?: string;
  emergencyContact?: string;
  roomDetails?: string;
  mapUrl?: string;
  notes?: string;
  isConfirmed: boolean;
}

export interface ShortlistResultItem {
  id: string;
  roundLabel: string;
  teamName: string;
  teamId?: string;
  trackSlug?: TrackSlug;
  rankLabel?: string;
  score?: number;
  status: 'shortlisted' | 'finalist' | 'winner';
  published: boolean;
  updatedAt: string;
}

export interface PublicTeamItem {
  id: string;
  teamName: string;
  trackSlug?: TrackSlug;
  institution?: string;
  status?: 'confirmed' | 'shortlisted' | 'finalist' | 'winner';
  published: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  caption?: string;
  category: 'before' | 'during' | 'after';
  published: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
}

export interface SocialLinkItem {
  label: string;
  url: string;
}

export interface ContactInfo {
  officialEmail?: string;
  contactPhone?: string;
  helpDeskHours?: string;
  coordinatorNote: string;
  socialLinks?: SocialLinkItem[];
  isConfirmed: boolean;
}

export type PaymentVerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified'
  | 'flagged';

export interface RegistrationMemberEntry {
  email: string;
  fullName: string;
  isLeader: boolean;
  requiresVerification: boolean;
  phone?: string;
  college?: string;
  branch?: string;
  yearOfStudy?: string;
}

export interface RegistrationRecord {
  id: string;
  registrationRef: string;
  teamId: string;
  teamName: string;
  institution: string;
  trackSlug: TrackSlug;
  leaderEmail: string;
  leaderName?: string;
  leaderPhone?: string;
  emergencyContact?: string;
  college?: string;
  branch?: string;
  yearOfStudy?: string;
  declaredTeamSize?: number;
  members: RegistrationMemberEntry[];
  status: RegistrationStatusType;
  statusNote?: string;
  paymentVerificationStatus?: PaymentVerificationStatus;
  totalFeeInr?: number;
  expectedFeeInr?: number;
  paymentUtr?: string;
  paymentScreenshotUrl?: string;
  declarationAccepted?: boolean;
  registrationSource?: string;
  importedAt?: string;
  reviewFlags?: string[];
  isIncomplete?: boolean;
  duplicateOfTeamId?: string;
  reviewResolutionNote?: string;
  importBatchId?: string;
  sourceId?: string;
  sourceFingerprint?: string;
  lastSyncedAt?: string;
  syncConflict?: boolean;
  syncConflictNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyncRunSummary {
  totalSourceRows: number;
  newCount: number;
  unchangedCount: number;
  updatedCount: number;
  conflictCount: number;
  incompleteCount: number;
  rejectedCount: number;
  failedCount: number;
}

export interface SyncRunRecord {
  id: string;
  sourceLabel: string;
  mode: 'preview' | 'sync';
  status: 'completed' | 'partial_failure' | 'failed';
  triggeredByUid: string;
  triggeredByEmail: string;
  startedAt: string;
  completedAt: string;
  summary: SyncRunSummary;
  errorSummary?: string;
}

export interface ImportBatchRecord {
  id: string;
  fileName: string;
  importedByEmail: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  createdAt: string;
}

export interface TeamRecord {
  teamId: string;
  teamName: string;
  institution: string;
  trackSlug: TrackSlug;
  leaderUid?: string;
  leaderEmail: string;
  memberUids: string[];
  memberEmails: string[];
  registrationStatus: RegistrationStatusType;
  paymentVerificationStatus?: PaymentVerificationStatus;
  profileCompleted: boolean;
  projectTitle?: string;
  githubOrRepoNote?: string;
  reportingDesk?: string;
  venueRoom?: string;
  checkedIn: boolean;
  checkedInAt?: string;
  checkedInByEmail?: string;
  qualificationStatus?: string;
  updatedAt: string;
}

export interface TeamMemberRecord {
  uid: string;
  email: string;
  fullName: string;
  teamId: string;
  isLeader: boolean;
  activationStatus: 'pending_activation' | 'active' | 'revoked';
  emailVerified: boolean;
  requiresOrganizerVerification: boolean;
  updatedAt: string;
}

export interface ProfileCorrectionRequest {
  id: string;
  teamId: string;
  requestedByUid: string;
  requestedByEmail: string;
  field: 'leaderEmail' | 'memberReplacement' | 'trackSlug' | 'teamName' | 'other';
  currentValue: string;
  requestedValue: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedByEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ParticipantPass {
  id: string;
  opaqueToken: string;
  teamId: string;
  teamName: string;
  participantUid: string;
  participantName: string;
  status: 'active' | 'revoked' | 'expired';
  checkedIn: boolean;
  checkedInAt?: string;
  issuedAt: string;
}

export interface CheckInRecord {
  id: string;
  passId: string;
  opaqueToken?: string;
  teamId: string;
  participantUid?: string;
  participantName?: string;
  method: 'qr' | 'manual';
  verifiedByUid: string;
  verifiedByEmail: string;
  createdAt: string;
}

export interface SupportMessage {
  id: string;
  senderUid: string;
  senderEmail: string;
  senderRole: 'participant' | 'organizer';
  body: string;
  createdAt: string;
}

export interface SupportInternalNote {
  id: string;
  authorUid: string;
  authorEmail: string;
  body: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  createdByUid: string;
  createdByEmail: string;
  teamId?: string;
  isTeamShared: boolean;
  category: SupportTicketCategory;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  subject: string;
  description: string;
  status: SupportTicketStatus;
  assignedToEmail?: string;
  messages: SupportMessage[];
  internalNotes?: SupportInternalNote[];
  createdAt: string;
  updatedAt: string;
}

export type OrganizerTaskStatus = 'todo' | 'in_progress' | 'done';

export interface OrganizerTask {
  id: string;
  title: string;
  description?: string;
  area: 'check_in' | 'content' | 'support' | 'venue' | 'judging' | 'general';
  priority: 'low' | 'normal' | 'high';
  status: OrganizerTaskStatus;
  assignedToEmail: string;
  dueAt?: string;
  notes?: string;
  createdByEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementAcknowledgement {
  id: string;
  announcementId: string;
  uid: string;
  email: string;
  teamId: string;
  revisionUpdatedAt: string;
  acknowledgedAt: string;
}

export type ScheduledPublicationStatus =
  | 'planned'
  | 'draft'
  | 'scheduled'
  | 'published'
  | 'failed'
  | 'cancelled';

export interface ScheduledPublication {
  id: string;
  targetCollection: 'announcements' | 'schedule' | 'problem_statements' | 'results';
  targetId: string;
  title: string;
  publishAt: string;
  status: ScheduledPublicationStatus;
  createdByEmail: string;
  executedAt?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CheckInRosterItem {
  teamId: string;
  teamName: string;
  trackSlug: string;
  venueRoom: string | null;
  reportingDesk: string | null;
  checkedIn: boolean;
  checkedInAt: string | null;
}

export interface OrganizerRecord {
  uid: string;
  email: string;
  displayName: string;
  role: OrganizerRole;
  active: boolean;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface PortalSnapshot {
  event: EventMetadata;
  registration: RegistrationConfig;
  certificates: CertificateInfo;
  timer: TimerConfig;
  display: DisplayConfig;
  sectionVisibility: SectionVisibilityMap;
  highlights: string[];
  announcements: AnnouncementItem[];
  schedule: ScheduleItem[];
  tracks: HackathonTrack[];
  problemStatements: ProblemStatement[];
  rules: RuleItem[];
  evaluationCriteria: EvaluationCriterion[];
  prizes: PrizeItem[];
  people: PersonProfile[];
  sponsors: SponsorItem[];
  resources: ResourceDocument[];
  venue: VenueInfo;
  results: ShortlistResultItem[];
  publicTeams?: PublicTeamItem[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  contact: ContactInfo;
  lastUpdatedAt: string;
  source: 'local' | 'cache' | 'emulator' | 'remote';
  /** True when snapshot contains fictional local/review sample data. */
  sampleData?: boolean;
}
