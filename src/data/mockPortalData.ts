import type { PortalSnapshot } from '@/types/portal';

/**
 * Preliminary working data for local development.
 *
 * IMPORTANT:
 * - Event details reflect preliminary planning and must be confirmed against
 *   official organizer-approved materials before public launch.
 * - Exact start/end times are omitted until confirmed.
 * - Unconfirmed schedules, contacts, judges, sponsors, problem statements,
 *   gallery photos, and participant statistics are intentionally omitted.
 */
export const PRELIMINARY_PORTAL_SNAPSHOT: PortalSnapshot = {
  event: {
    name: 'UNHACKABLE 2027',
    institution: 'KLH University, Department of Computer Science and Engineering',
    category: 'Cybersecurity Hackathon',
    primaryTagline: 'Innovate. Compete. Conquer.',
    secondaryTagline: 'Think Different. Build Better.',
    aboutHeadline: 'Engineering Resilience in a Connected World',
    aboutSummary:
      'UNHACKABLE 2027 brings student builders, security researchers, and systems thinkers together at KLH University, Aziz Nagar for a cybersecurity, networking, and artificial intelligence hackathon.',
    durationHours: 24,
    proposedDatesLabel: '23 January 2027',
    venueName: 'KLH University, Aziz Nagar',
    status: 'upcoming',
    phaseOverride: 'auto',
    currentRoundLabel: 'Pre-Event Preparation',
    isConfirmedByOrganizers: true,
  },
  registration: {
    status: 'open',
    externalUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSf4lB4kyTMgy8EpZloHO-ZiglCCzTNqSdx0GPavAyt1Niyw8g/viewform',
    instructions:
      'Registration is hosted on the official external Google Form (₹450/participant, solo or 2–4 members). Once your registration is approved and imported, use your registered email to verify status and activate your participant workspace.',
    buttonVisible: true,
    isConfirmed: true,
  },
  certificates: {
    status: 'not_available',
    eligibilityNote:
      'Certificates are issued to verified participants who complete venue check-in and hackathon participation requirements.',
    distributionInstructions:
      'Certificate availability dates and collection instructions will be published after event conclusion.',
    isConfirmed: false,
  },
  timer: {
    currentRoundLabel: 'Pre-Event Planning',
    isPaused: false,
    extensionMinutes: 0,
    updatedAt: '2026-12-03T09:00:00+05:30',
  },
  display: {
    mode: 'countdown',
    rotationIntervalSec: 15,
    emergencyTakeoverEnabled: true,
    bannerMessage: 'UNHACKABLE 2027 — KLH University, Aziz Nagar Campus',
  },
  sectionVisibility: {
    hero: true,
    about: true,
    countdown: true,
    status: true,
    highlights: true,
    announcements: true,
    schedule: true,
    tracks: true,
    problemStatements: true,
    rules: true,
    evaluationCriteria: true,
    prizes: true,
    judgesAndMentors: false,
    organizersAndSponsors: true,
    resources: true,
    venue: true,
    results: false,
    gallery: false,
    faqs: true,
    contact: true,
  },
  highlights: [
    'Registrations OPEN — ₹450/participant (solo or 2–4 members)',
    'Date: 23 January 2027 · Venue: KLH University, Aziz Nagar',
    'Domains: Cybersecurity, Networking & Artificial Intelligence',
    'Prize Pool: ₹30,000+ (₹15,000 / ₹10,000 / ₹5,000 + rewards)',
  ],
  announcements: [
    {
      id: 'prelim-001',
      title: 'Registrations OPEN for UNHACKABLE 2027!',
      body: 'The Department of Computer Science and Engineering, KLH University, invites all students to UNHACKABLE 2027 – A Cybersecurity Hackathon on 23 January 2027 at KLH University, Aziz Nagar. Prize Pool: ₹30,000+. Domains: Cybersecurity, Networking, and Artificial Intelligence. Registration fee is ₹450 per participant (solo or 2–4 members). Register now via the official registration link!',
      priority: 'pinned',
      published: true,
      createdAt: '2026-12-03T09:00:00+05:30',
      updatedAt: '2026-12-21T17:38:00+05:30',
    },
  ],
  schedule: [],
  tracks: [
    {
      id: 'track-cybersecurity',
      slug: 'cybersecurity',
      name: 'Cybersecurity',
      focusLabel: 'Track 01 // Defense & Resilience',
      summary:
        'Defensive and offensive security engineering, vulnerability analysis, threat modeling, and hardened application architecture.',
      published: true,
    },
    {
      id: 'track-networking',
      slug: 'networking',
      name: 'Networking',
      focusLabel: 'Track 02 // Infrastructure & Protocols',
      summary:
        'Network defense, traffic inspection, zero-trust routing, protocol security, and resilient distributed infrastructure.',
      published: true,
    },
    {
      id: 'track-ai',
      slug: 'artificial-intelligence',
      name: 'Artificial Intelligence',
      focusLabel: 'Track 03 // Intelligent Security',
      summary:
        'AI-assisted anomaly detection, adversarial robustness, automated triage, and secure-by-design intelligent systems.',
      published: true,
    },
  ],
  problemStatements: [],
  rules: [],
  evaluationCriteria: [],
  prizes: [
    {
      id: 'prize-first',
      rank: 1,
      tier: 'First Prize',
      title: '1st Place',
      amountInr: 15000,
      description: 'First Prize award for the top-ranked team.',
      published: true,
    },
    {
      id: 'prize-second',
      rank: 2,
      tier: 'Second Prize',
      title: '2nd Place',
      amountInr: 10000,
      description: 'Second Prize runner-up team award.',
      published: true,
    },
    {
      id: 'prize-third',
      rank: 3,
      tier: 'Third Prize',
      title: '3rd Place',
      amountInr: 5000,
      description: 'Third Prize award for the third-ranked team.',
      published: true,
    },
  ],
  people: [
    {
      id: 'leader-chief-patron',
      name: 'Dr. Ramakrishna Akella',
      role: 'faculty',
      designation: 'Chief Patron · Principal',
      organization: 'KLH University',
      published: true,
    },
    {
      id: 'leader-convener',
      name: 'Dr. Sumalakshmi C H',
      role: 'faculty',
      designation: 'Convener · HOD-CSE',
      organization: 'KLH University',
      published: true,
    },
    {
      id: 'leader-co-convener-1',
      name: 'Dr. Rama Rao Narvaneni',
      role: 'faculty',
      designation: 'Co-Convener',
      organization: 'KLH University',
      published: true,
    },
    {
      id: 'leader-co-convener-2',
      name: 'Dr. Punna Rao Vuyyyuru',
      role: 'faculty',
      designation: 'Co-Convener',
      organization: 'KLH University',
      published: true,
    },
    {
      id: 'leader-co-convener-3',
      name: 'Dr. Pavan Kumar Pagadala',
      role: 'faculty',
      designation: 'Co-Convener',
      organization: 'KLH University',
      published: true,
    },
  ],
  sponsors: [],
  resources: [],
  venue: {
    campusName: 'KLH University, Aziz Nagar',
    institution: 'KLH University, Department of Computer Science and Engineering',
    notes: 'Confirmed venue: KLH University, Aziz Nagar. Exact reporting times and room allocations will be published prior to kickoff.',
    isConfirmed: true,
  },
  results: [],
  publicTeams: [],
  gallery: [],
  faqs: [],
  contact: {
    coordinatorNote:
      'Official organizer contact channels and faculty coordinator details will be published upon confirmation.',
    isConfirmed: false,
  },
  lastUpdatedAt: '2026-12-21T17:38:00+05:30',
  source: 'local',
};
