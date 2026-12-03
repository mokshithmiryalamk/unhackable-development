/**
 * Isolated Firebase Emulator seed script (FICTIONAL development fixtures ONLY).
 * Uses Firebase Admin SDK with explicit local emulator environment guards.
 * Never targets production Firebase. Safe and idempotent on repeated runs.
 */

import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const PROJECT_ID = 'demo-unhackable-2027';

process.env.FIREBASE_AUTH_EMULATOR_HOST =
  process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST =
  process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';

function assertLocalEmulatorHost(name, value) {
  if (!value || (!value.startsWith('127.0.0.1:') && !value.startsWith('localhost:'))) {
    throw new Error(
      `Refusing to seed: ${name} ("${value}") must point to a local emulator (127.0.0.1 or localhost).`,
    );
  }
}

assertLocalEmulatorHost('FIREBASE_AUTH_EMULATOR_HOST', process.env.FIREBASE_AUTH_EMULATOR_HOST);
assertLocalEmulatorHost('FIRESTORE_EMULATOR_HOST', process.env.FIRESTORE_EMULATOR_HOST);

const app = getApps().length > 0 ? getApps()[0] : initializeApp({ projectId: PROJECT_ID });
const auth = getAuth(app);
const db = getFirestore(app);

async function ensureEmulatorUser({ uid, email, password, displayName, emailVerified }) {
  try {
    await auth.getUser(uid);
    await auth.updateUser(uid, { email, password, displayName, emailVerified });
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'auth/user-not-found') {
      await auth.createUser({ uid, email, password, displayName, emailVerified });
    } else {
      throw err;
    }
  }
}

async function main() {
  const now = new Date().toISOString();

  // 1. Fictional Organizer & Super Admin accounts
  await ensureEmulatorUser({
    uid: 'uid-super-1',
    email: 'super@example.test',
    password: 'SuperPass!2027',
    displayName: 'Demo Super Admin',
    emailVerified: true,
  });
  await ensureEmulatorUser({
    uid: 'uid-org-1',
    email: 'org@example.test',
    password: 'OrgPass!2027',
    displayName: 'Demo Organizer',
    emailVerified: true,
  });

  await db.doc('organizers/uid-super-1').set(
    {
      uid: 'uid-super-1',
      email: 'super@example.test',
      displayName: 'Demo Super Admin',
      role: 'super_admin',
      active: true,
      updatedAt: now,
    },
    { merge: true },
  );
  await db.doc('organizers/uid-org-1').set(
    {
      uid: 'uid-org-1',
      email: 'org@example.test',
      displayName: 'Demo Organizer',
      role: 'organizer',
      active: true,
      updatedAt: now,
    },
    { merge: true },
  );

  // 2. Fictional Participants across 2 isolated teams
  await ensureEmulatorUser({
    uid: 'uid-alpha-1',
    email: 'alpha.leader@example.test',
    password: 'AlphaPass!2027',
    displayName: 'Alpha Leader',
    emailVerified: true,
  });
  await ensureEmulatorUser({
    uid: 'uid-alpha-2',
    email: 'alpha.member@example.test',
    password: 'AlphaPass!2027',
    displayName: 'Alpha Member',
    emailVerified: true,
  });
  await ensureEmulatorUser({
    uid: 'uid-beta-1',
    email: 'beta.leader@example.test',
    password: 'BetaPass!2027',
    displayName: 'Beta Leader',
    emailVerified: true,
  });

  await db.doc('registrations/TEAM-ALPHA').set(
    {
      registrationRef: 'UNH-DEMO-101',
      teamId: 'TEAM-ALPHA',
      teamName: 'Fictional Alpha Sentinels',
      institution: 'Demo Institute of Technology',
      trackSlug: 'cybersecurity',
      leaderEmail: 'alpha.leader@example.test',
      members: [
        { email: 'alpha.leader@example.test', fullName: 'Alpha Leader', isLeader: true, requiresVerification: false },
        { email: 'alpha.member@example.test', fullName: 'Alpha Member', isLeader: false, requiresVerification: false },
      ],
      status: 'confirmed',
      createdAt: now,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc('registrations/TEAM-BETA').set(
    {
      registrationRef: 'UNH-DEMO-102',
      teamId: 'TEAM-BETA',
      teamName: 'Fictional Beta Mesh',
      institution: 'Demo Science College',
      trackSlug: 'networking',
      leaderEmail: 'beta.leader@example.test',
      members: [
        { email: 'beta.leader@example.test', fullName: 'Beta Leader', isLeader: true, requiresVerification: false },
      ],
      status: 'confirmed',
      createdAt: now,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc('teams/TEAM-ALPHA').set(
    {
      teamId: 'TEAM-ALPHA',
      teamName: 'Fictional Alpha Sentinels',
      institution: 'Demo Institute of Technology',
      trackSlug: 'cybersecurity',
      leaderUid: 'uid-alpha-1',
      leaderEmail: 'alpha.leader@example.test',
      memberUids: ['uid-alpha-1', 'uid-alpha-2'],
      memberEmails: ['alpha.leader@example.test', 'alpha.member@example.test'],
      registrationStatus: 'confirmed',
      profileCompleted: true,
      projectTitle: 'Zero-Trust Telemetry Guard',
      reportingDesk: 'Desk A',
      venueRoom: 'Lab 204',
      checkedIn: false,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc('team_members/uid-alpha-1').set(
    {
      uid: 'uid-alpha-1',
      email: 'alpha.leader@example.test',
      fullName: 'Alpha Leader',
      teamId: 'TEAM-ALPHA',
      isLeader: true,
      activationStatus: 'active',
      emailVerified: true,
      requiresOrganizerVerification: false,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc('team_members/uid-alpha-2').set(
    {
      uid: 'uid-alpha-2',
      email: 'alpha.member@example.test',
      fullName: 'Alpha Member',
      teamId: 'TEAM-ALPHA',
      isLeader: false,
      activationStatus: 'active',
      emailVerified: true,
      requiresOrganizerVerification: false,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc('teams/TEAM-BETA').set(
    {
      teamId: 'TEAM-BETA',
      teamName: 'Fictional Beta Mesh',
      institution: 'Demo Science College',
      trackSlug: 'networking',
      leaderUid: 'uid-beta-1',
      leaderEmail: 'beta.leader@example.test',
      memberUids: ['uid-beta-1'],
      memberEmails: ['beta.leader@example.test'],
      registrationStatus: 'confirmed',
      profileCompleted: false,
      checkedIn: false,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc('team_members/uid-beta-1').set(
    {
      uid: 'uid-beta-1',
      email: 'beta.leader@example.test',
      fullName: 'Beta Leader',
      teamId: 'TEAM-BETA',
      isLeader: true,
      activationStatus: 'active',
      emailVerified: true,
      requiresOrganizerVerification: false,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc('participant_passes/uid-alpha-1').set(
    {
      id: 'uid-alpha-1',
      opaqueToken: 'UNH27-DEMOALPHA01',
      teamId: 'TEAM-ALPHA',
      teamName: 'Fictional Alpha Sentinels',
      participantUid: 'uid-alpha-1',
      participantName: 'Alpha Leader',
      status: 'active',
      checkedIn: false,
      issuedAt: now,
    },
    { merge: true },
  );

  await db.doc('participant_passes/uid-alpha-2').set(
    {
      id: 'uid-alpha-2',
      opaqueToken: 'UNH27-DEMOALPHA02',
      teamId: 'TEAM-ALPHA',
      teamName: 'Fictional Alpha Sentinels',
      participantUid: 'uid-alpha-2',
      participantName: 'Alpha Member',
      status: 'active',
      checkedIn: false,
      issuedAt: now,
    },
    { merge: true },
  );

  await db.doc('participant_passes/uid-beta-1').set(
    {
      id: 'uid-beta-1',
      opaqueToken: 'UNH27-DEMOBETA01',
      teamId: 'TEAM-BETA',
      teamName: 'Fictional Beta Mesh',
      participantUid: 'uid-beta-1',
      participantName: 'Beta Leader',
      status: 'active',
      checkedIn: false,
      issuedAt: now,
    },
    { merge: true },
  );

  console.log('Seeded fictional emulator fixtures into demo-unhackable-2027 (idempotent).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
