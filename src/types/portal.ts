/**
 * Core domain types for the UNHACKABLE 2027 public portal and future admin CMS.
 * Designed to decouple UI components from the underlying data source
 * (local mock provider in Stage 1-2, Firebase Firestore in Stage 3+).
 */

export type EventLifecycleStatus =
  | 'upcoming'
  | 'live'
  | 'judging'
  | 'completed'
  | 'paused';

export type AnnouncementPriority = 'normal' | 'pinned' | 'emergency';

export type TrackSlug = 'cybersecurity' | 'networking' | 'artificial-intelligence';

export type ScheduleActivityStatus = 'completed' | 'ongoing' | 'upcoming';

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
  /** Exact ISO timestamps; omitted until organizers confirm official start/end times. */
  startDateIso?: string;
  endDateIso?: string;
  venueName: string;
  status: EventLifecycleStatus;
  currentRoundLabel: string;
  externalRegistrationUrl?: string;
  isConfirmedByOrganizers: boolean;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  priority: AnnouncementPriority;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleItem {
  id: string;
  title: string;
  description?: string;
  dayLabel: string;
  startTimeIso: string;
  endTimeIso: string;
  location?: string;
  status: ScheduleActivityStatus;
  isCurrentRound?: boolean;
  isUpdated?: boolean;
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
  published: boolean;
  updatedAt: string;
}

export interface VenueInfo {
  campusName: string;
  institution: string;
  addressLine?: string;
  roomDetails?: string;
  mapUrl?: string;
  notes?: string;
  isConfirmed: boolean;
}

export interface ShortlistResultItem {
  id: string;
  roundLabel: string;
  teamName: string;
  trackSlug?: TrackSlug;
  rankLabel?: string;
  status: 'shortlisted' | 'finalist' | 'winner';
  published: boolean;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  caption?: string;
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
  coordinatorNote: string;
  socialLinks?: SocialLinkItem[];
  isConfirmed: boolean;
}

export interface PortalSnapshot {
  event: EventMetadata;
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
  gallery: GalleryItem[];
  faqs: FaqItem[];
  contact: ContactInfo;
  lastUpdatedAt: string;
  source: 'local' | 'cache' | 'remote';
}
