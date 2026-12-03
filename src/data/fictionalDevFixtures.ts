import type { RegistrationRecord } from '@/types/portal';

/**
 * Explicitly labelled FICTIONAL development fixtures used ONLY when
 * VITE_DATA_SOURCE_MODE=local in development/testing.
 * Never exposed as real KLH participants or production registrations.
 */
export const FICTIONAL_DEV_REGISTRATIONS: RegistrationRecord[] = [
  {
    id: 'fix-reg-001',
    registrationRef: 'UNH-DEMO-101',
    teamId: 'TEAM-DEMO-01',
    teamName: 'Fictional Alpha Sentinels',
    institution: 'Demo Engineering Institute',
    trackSlug: 'cybersecurity',
    leaderEmail: 'alpha.leader@example.test',
    members: [
      {
        email: 'alpha.leader@example.test',
        fullName: 'Demo Leader One',
        isLeader: true,
        requiresVerification: false,
      },
      {
        email: 'alpha.member@example.test',
        fullName: 'Demo Member Two',
        isLeader: false,
        requiresVerification: false,
      },
    ],
    status: 'confirmed',
    statusNote: 'Fictional local fixture: confirmed for development testing.',
    createdAt: '2026-12-03T09:00:00+05:30',
    updatedAt: '2026-12-03T09:00:00+05:30',
  },
];
