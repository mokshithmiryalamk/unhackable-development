import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, describe, it } from 'vitest';

const runEmulatorSuite = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

describe.skipIf(!runEmulatorSuite)('Firestore Security Rules (Emulator)', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: 'demo-unhackable-2027',
      firestore: { rules },
    });

    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'organizers/org1'), {
        uid: 'org1',
        email: 'org1@klh.edu.in',
        displayName: 'Organizer One',
        role: 'organizer',
        active: true,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'announcements/pub1'), {
        title: 'Published Notice',
        body: 'Visible to public',
        priority: 'normal',
        published: true,
        createdAt: '2026-12-03T10:00:00Z',
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'announcements/draft1'), {
        title: 'Draft Notice',
        body: 'Hidden from public',
        priority: 'normal',
        published: false,
        createdAt: '2026-12-03T10:00:00Z',
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'teams/TEAM-A'), {
        teamId: 'TEAM-A',
        teamName: 'Team A',
        institution: 'KLH',
        trackSlug: 'cybersecurity',
        leaderEmail: 'a1@example.test',
        memberUids: ['uA1', 'uA2'],
        registrationStatus: 'confirmed',
        profileCompleted: false,
        checkedIn: false,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'team_members/uA1'), {
        uid: 'uA1',
        email: 'a1@example.test',
        fullName: 'Leader A',
        teamId: 'TEAM-A',
        isLeader: true,
        activationStatus: 'active',
        emailVerified: true,
        requiresOrganizerVerification: false,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'team_members/uA2'), {
        uid: 'uA2',
        email: 'a2@example.test',
        fullName: 'Member A',
        teamId: 'TEAM-A',
        isLeader: false,
        activationStatus: 'active',
        emailVerified: true,
        requiresOrganizerVerification: false,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'team_members/uB1'), {
        uid: 'uB1',
        email: 'b1@example.test',
        fullName: 'Leader B',
        teamId: 'TEAM-B',
        isLeader: true,
        activationStatus: 'revoked',
        emailVerified: true,
        requiresOrganizerVerification: false,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'support_tickets/tkt1'), {
        ticketCode: 'TKT-100001',
        createdByUid: 'uA1',
        createdByEmail: 'a1@example.test',
        teamId: 'TEAM-A',
        isTeamShared: false,
        category: 'technical',
        priority: 'normal',
        subject: 'Help',
        description: 'Need help',
        status: 'open',
        messages: [],
        createdAt: '2026-12-03T10:00:00Z',
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'audit_logs/log1'), {
        actorUid: 'org1',
        actorEmail: 'org1@klh.edu.in',
        action: 'create',
        targetCollection: 'announcements',
        targetId: 'pub1',
        summary: 'Created notice',
        createdAt: '2026-12-03T10:00:00Z',
      });
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('allows public read of published content and denies drafts and registrations', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(anonDb, 'announcements/pub1')));
    await assertFails(getDoc(doc(anonDb, 'announcements/draft1')));
    await assertFails(getDoc(doc(anonDb, 'registrations/TEAM-A')));
    await assertFails(getDoc(doc(anonDb, 'teams/TEAM-A')));
  });

  it('enforces team isolation, leader-only edits, and revoked member denial', async () => {
    const leaderADb = testEnv.authenticatedContext('uA1', { email: 'a1@example.test' }).firestore();
    const memberADb = testEnv.authenticatedContext('uA2', { email: 'a2@example.test' }).firestore();
    const revokedBDb = testEnv.authenticatedContext('uB1', { email: 'b1@example.test' }).firestore();

    await assertSucceeds(getDoc(doc(leaderADb, 'teams/TEAM-A')));
    await assertSucceeds(getDoc(doc(memberADb, 'teams/TEAM-A')));
    await assertFails(getDoc(doc(revokedBDb, 'teams/TEAM-A')));

    // Leader can update allowed shared field
    await assertSucceeds(
      updateDoc(doc(leaderADb, 'teams/TEAM-A'), {
        projectTitle: 'Zero Trust Mesh',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );

    // Leader cannot self-check-in
    await assertFails(
      updateDoc(doc(leaderADb, 'teams/TEAM-A'), {
        checkedIn: true,
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );

    // Non-leader member cannot edit leader-only fields
    await assertFails(
      updateDoc(doc(memberADb, 'teams/TEAM-A'), {
        projectTitle: 'Hijacked',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
  });

  it('isolates private support tickets and protects audit logs from tampering', async () => {
    const memberADb = testEnv.authenticatedContext('uA2', { email: 'a2@example.test' }).firestore();
    const orgDb = testEnv.authenticatedContext('org1', { email: 'org1@klh.edu.in' }).firestore();

    // Private ticket (isTeamShared: false) cannot be read by teammate uA2
    await assertFails(getDoc(doc(memberADb, 'support_tickets/tkt1')));
    // Organizer can read
    await assertSucceeds(getDoc(doc(orgDb, 'support_tickets/tkt1')));
    // Even organizer cannot mutate immutable audit logs
    await assertFails(updateDoc(doc(orgDb, 'audit_logs/log1'), { summary: 'tampered' }));
  });
});
