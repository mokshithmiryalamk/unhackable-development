import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, describe, it } from 'vitest';

const runEmulatorSuite = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

describe.skipIf(!runEmulatorSuite)('Firestore Security Rules (Comprehensive Suite)', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: 'demo-unhackable-2027',
      firestore: { rules },
    });

    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'organizers/super1'), {
        uid: 'super1',
        email: 'super@klh.edu.in',
        displayName: 'Super Admin',
        role: 'super_admin',
        active: true,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'organizers/org1'), {
        uid: 'org1',
        email: 'org1@klh.edu.in',
        displayName: 'Organizer One',
        role: 'organizer',
        active: true,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'organizers/editor1'), {
        uid: 'editor1',
        email: 'editor1@klh.edu.in',
        displayName: 'Editor One',
        role: 'editor',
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
      await setDoc(doc(db, 'results/resDraft'), {
        roundLabel: 'Finals',
        teamName: 'Team A',
        status: 'winner',
        published: false,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'results/resPub'), {
        roundLabel: 'Round 1',
        teamName: 'Team A',
        status: 'shortlisted',
        published: true,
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
      await setDoc(doc(db, 'teams/TEAM-B'), {
        teamId: 'TEAM-B',
        teamName: 'Team B',
        institution: 'KLH',
        trackSlug: 'networking',
        leaderEmail: 'b1@example.test',
        memberUids: ['uB1'],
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
        activationStatus: 'active',
        emailVerified: true,
        requiresOrganizerVerification: false,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'team_members/uRevoked'), {
        uid: 'uRevoked',
        email: 'rev@example.test',
        fullName: 'Revoked User',
        teamId: 'TEAM-A',
        isLeader: false,
        activationStatus: 'revoked',
        emailVerified: true,
        requiresOrganizerVerification: false,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'participant_passes/uA1'), {
        id: 'uA1',
        opaqueToken: 'UNH27-TOKENA1',
        teamId: 'TEAM-A',
        teamName: 'Team A',
        participantUid: 'uA1',
        participantName: 'Leader A',
        status: 'active',
        checkedIn: false,
        issuedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'support_tickets/tktPrivate'), {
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
      await setDoc(doc(db, 'support_tickets/tktShared'), {
        ticketCode: 'TKT-100002',
        createdByUid: 'uA1',
        createdByEmail: 'a1@example.test',
        teamId: 'TEAM-A',
        isTeamShared: true,
        category: 'venue',
        priority: 'normal',
        subject: 'Desk',
        description: 'Shared desk question',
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
      await deleteDoc(doc(db, 'profile_corrections/corr1')).catch(() => undefined);
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('1. Public visitor reads published content and is denied drafts, results drafts, registrations, and teams', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(anonDb, 'announcements/pub1')));
    await assertSucceeds(getDoc(doc(anonDb, 'results/resPub')));
    await assertFails(getDoc(doc(anonDb, 'announcements/draft1')));
    await assertFails(getDoc(doc(anonDb, 'results/resDraft')));
    await assertFails(getDoc(doc(anonDb, 'registrations/TEAM-A')));
    await assertFails(getDoc(doc(anonDb, 'teams/TEAM-A')));
  });

  it('2. Unapproved/unlinked authenticated user cannot read teams or assign own membership', async () => {
    const randomDb = testEnv.authenticatedContext('uRandom', { email: 'rand@example.test' }).firestore();
    await assertFails(getDoc(doc(randomDb, 'teams/TEAM-A')));
    await assertFails(
      setDoc(doc(randomDb, 'team_members/uRandom'), {
        uid: 'uRandom',
        email: 'rand@example.test',
        fullName: 'Hacker',
        teamId: 'TEAM-A',
        isLeader: true,
        activationStatus: 'active',
        emailVerified: true,
        requiresOrganizerVerification: false,
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
  });

  it('3. Enforces cross-team isolation and denies revoked members', async () => {
    const leaderADb = testEnv.authenticatedContext('uA1', { email: 'a1@example.test' }).firestore();
    const leaderBDb = testEnv.authenticatedContext('uB1', { email: 'b1@example.test' }).firestore();
    const revokedDb = testEnv.authenticatedContext('uRevoked', { email: 'rev@example.test' }).firestore();

    await assertSucceeds(getDoc(doc(leaderADb, 'teams/TEAM-A')));
    await assertFails(getDoc(doc(leaderBDb, 'teams/TEAM-A')));
    await assertFails(getDoc(doc(revokedDb, 'teams/TEAM-A')));
  });

  it('4. Allows leader to edit allowed fields, blocks organizer-only fields, and blocks non-leader edits', async () => {
    const leaderADb = testEnv.authenticatedContext('uA1', { email: 'a1@example.test' }).firestore();
    const memberADb = testEnv.authenticatedContext('uA2', { email: 'a2@example.test' }).firestore();

    await assertSucceeds(
      updateDoc(doc(leaderADb, 'teams/TEAM-A'), {
        projectTitle: 'Zero Trust Mesh',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertFails(
      updateDoc(doc(leaderADb, 'teams/TEAM-A'), {
        checkedIn: true,
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertFails(
      updateDoc(doc(leaderADb, 'teams/TEAM-A'), {
        teamName: 'Renamed Without Approval',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertFails(
      updateDoc(doc(memberADb, 'teams/TEAM-A'), {
        projectTitle: 'Unauthorized Edit',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
  });

  it('5. Allows leader to submit pending sensitive correction request but denies non-leader or direct approval', async () => {
    const leaderADb = testEnv.authenticatedContext('uA1', { email: 'a1@example.test' }).firestore();
    const memberADb = testEnv.authenticatedContext('uA2', { email: 'a2@example.test' }).firestore();

    await assertSucceeds(
      setDoc(doc(leaderADb, 'profile_corrections/corr1'), {
        teamId: 'TEAM-A',
        requestedByUid: 'uA1',
        requestedByEmail: 'a1@example.test',
        field: 'teamName',
        currentValue: 'Team A',
        requestedValue: 'Team Alpha Prime',
        reason: 'Official typo',
        status: 'pending',
        createdAt: '2026-12-03T11:00:00Z',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertFails(
      setDoc(doc(memberADb, 'profile_corrections/corr2'), {
        teamId: 'TEAM-A',
        requestedByUid: 'uA2',
        requestedByEmail: 'a2@example.test',
        field: 'teamName',
        currentValue: 'Team A',
        requestedValue: 'Hijacked',
        reason: 'Test',
        status: 'pending',
        createdAt: '2026-12-03T11:00:00Z',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertFails(
      updateDoc(doc(leaderADb, 'profile_corrections/corr1'), {
        status: 'approved',
        updatedAt: '2026-12-03T11:05:00Z',
      }),
    );
  });

  it('6. Protects participant passes and check-in records from self-modification', async () => {
    const leaderADb = testEnv.authenticatedContext('uA1', { email: 'a1@example.test' }).firestore();
    const leaderBDb = testEnv.authenticatedContext('uB1', { email: 'b1@example.test' }).firestore();

    await assertSucceeds(getDoc(doc(leaderADb, 'participant_passes/uA1')));
    await assertFails(getDoc(doc(leaderBDb, 'participant_passes/uA1')));
    await assertFails(
      updateDoc(doc(leaderADb, 'participant_passes/uA1'), { checkedIn: true }),
    );
    await assertFails(
      setDoc(doc(leaderADb, 'check_ins/uA1'), {
        id: 'uA1',
        passId: 'uA1',
        teamId: 'TEAM-A',
        participantUid: 'uA1',
        method: 'manual',
        verifiedByUid: 'uA1',
        verifiedByEmail: 'a1@example.test',
        createdAt: '2026-12-03T11:00:00Z',
      }),
    );
  });

  it('7. Isolates private support tickets while permitting team-shared tickets for active teammates', async () => {
    const memberADb = testEnv.authenticatedContext('uA2', { email: 'a2@example.test' }).firestore();
    const leaderBDb = testEnv.authenticatedContext('uB1', { email: 'b1@example.test' }).firestore();
    const orgDb = testEnv.authenticatedContext('org1', { email: 'org1@klh.edu.in' }).firestore();

    await assertFails(getDoc(doc(memberADb, 'support_tickets/tktPrivate')));
    await assertSucceeds(getDoc(doc(memberADb, 'support_tickets/tktShared')));
    await assertFails(getDoc(doc(leaderBDb, 'support_tickets/tktShared')));
    await assertSucceeds(getDoc(doc(orgDb, 'support_tickets/tktPrivate')));
  });

  it('8. Enforces organizer role boundaries (editor cannot modify teams/organizers; only super_admin modifies organizers)', async () => {
    const editorDb = testEnv.authenticatedContext('editor1', { email: 'editor1@klh.edu.in' }).firestore();
    const orgDb = testEnv.authenticatedContext('org1', { email: 'org1@klh.edu.in' }).firestore();
    const superDb = testEnv.authenticatedContext('super1', { email: 'super@klh.edu.in' }).firestore();

    // Editor can read/publish announcements but cannot modify team records or organizer roles
    await assertSucceeds(getDoc(doc(editorDb, 'announcements/draft1')));
    await assertFails(
      updateDoc(doc(editorDb, 'teams/TEAM-A'), {
        checkedIn: true,
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertFails(
      updateDoc(doc(orgDb, 'organizers/editor1'), {
        role: 'super_admin',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertSucceeds(
      updateDoc(doc(superDb, 'organizers/editor1'), {
        active: true,
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
  });

  it('9. Protects immutable audit logs from organizer updates or deletes', async () => {
    const superDb = testEnv.authenticatedContext('super1', { email: 'super@klh.edu.in' }).firestore();
    await assertSucceeds(getDoc(doc(superDb, 'audit_logs/log1')));
    await assertFails(updateDoc(doc(superDb, 'audit_logs/log1'), { summary: 'tampered' }));
  });

  it('10. Enforces audience targeting on published announcements', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'announcements/annPart'), {
        title: 'Participants Only',
        body: 'Internal briefing',
        priority: 'normal',
        audience: 'participants',
        published: true,
        createdAt: '2026-12-03T10:00:00Z',
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'announcements/annTeamA'), {
        title: 'Team A Private',
        body: 'Room update for A',
        priority: 'normal',
        audience: 'team',
        targetTeamId: 'TEAM-A',
        published: true,
        createdAt: '2026-12-03T10:00:00Z',
        updatedAt: '2026-12-03T10:00:00Z',
      });
    });

    const anonDb = testEnv.unauthenticatedContext().firestore();
    const memberADb = testEnv.authenticatedContext('uA2', { email: 'a2@example.test' }).firestore();
    const leaderBDb = testEnv.authenticatedContext('uB1', { email: 'b1@example.test' }).firestore();

    await assertFails(getDoc(doc(anonDb, 'announcements/annPart')));
    await assertFails(getDoc(doc(anonDb, 'announcements/annTeamA')));
    await assertSucceeds(getDoc(doc(memberADb, 'announcements/annPart')));
    await assertSucceeds(getDoc(doc(memberADb, 'announcements/annTeamA')));
    await assertFails(getDoc(doc(leaderBDb, 'announcements/annTeamA')));
  });

  it('11. Enforces least-privilege volunteer role (read-only check-in/passes/teams, denied writes and admin docs)', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'organizers/vol1'), {
        uid: 'vol1',
        email: 'volunteer@klh.edu.in',
        displayName: 'Check-In Volunteer',
        role: 'volunteer',
        active: true,
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'participant_passes/uA1'), {
        id: 'uA1',
        opaqueToken: 'PASS-TOKEN-A1',
        teamId: 'TEAM-A',
        teamName: 'Team A',
        participantUid: 'uA1',
        participantName: 'Participant A1',
        status: 'active',
        checkedIn: false,
        issuedAt: '2026-12-03T10:00:00Z',
      });
    });

    const volDb = testEnv
      .authenticatedContext('vol1', { email: 'volunteer@klh.edu.in' })
      .firestore();

    // Volunteer can read own organizer profile ONLY; direct reads of teams, passes, and admin collections are DENIED
    await assertSucceeds(getDoc(doc(volDb, 'organizers/vol1')));
    await assertFails(getDoc(doc(volDb, 'teams/TEAM-A')));
    await assertFails(getDoc(doc(volDb, 'participant_passes/uA1')));

    // Volunteer cannot read support tickets, registrations, or audit logs, and cannot write
    await assertFails(getDoc(doc(volDb, 'support_tickets/tktPrivate')));
    await assertFails(getDoc(doc(volDb, 'audit_logs/log1')));
    await assertFails(
      updateDoc(doc(volDb, 'teams/TEAM-A'), {
        checkedIn: true,
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
    await assertFails(
      updateDoc(doc(volDb, 'announcements/pub1'), {
        title: 'Tampered',
        updatedAt: '2026-12-03T11:00:00Z',
      }),
    );
  });

  it('12. Restricts organizer_tasks and support_tickets internal_notes to active non-volunteer organizers', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'organizer_tasks/task1'), {
        title: 'Verify Stage A/V',
        area: 'venue',
        priority: 'high',
        status: 'todo',
        assignedToEmail: 'org1@klh.edu.in',
        createdByEmail: 'super@klh.edu.in',
        createdAt: '2026-12-03T10:00:00Z',
        updatedAt: '2026-12-03T10:00:00Z',
      });
      await setDoc(doc(db, 'support_tickets/tktShared/internal_notes/note1'), {
        authorUid: 'org1',
        authorEmail: 'org1@klh.edu.in',
        body: 'Internal organizer coordination note',
        createdAt: '2026-12-03T10:05:00Z',
      });
    });

    const orgDb = testEnv.authenticatedContext('org1', { email: 'org1@klh.edu.in' }).firestore();
    const volDb = testEnv
      .authenticatedContext('vol1', { email: 'volunteer@klh.edu.in' })
      .firestore();
    const memberADb = testEnv.authenticatedContext('uA1', { email: 'a1@example.test' }).firestore();

    // Organizers can read & create tasks and internal notes
    await assertSucceeds(getDoc(doc(orgDb, 'organizer_tasks/task1')));
    await assertSucceeds(getDoc(doc(orgDb, 'support_tickets/tktShared/internal_notes/note1')));
    await assertSucceeds(
      setDoc(doc(orgDb, 'support_tickets/tktShared/internal_notes/note2'), {
        authorUid: 'org1',
        authorEmail: 'org1@klh.edu.in',
        body: 'Follow-up internal note',
        createdAt: '2026-12-03T10:15:00Z',
      }),
    );

    // Participants (even on their own shared ticket) and volunteers are strictly denied
    await assertFails(getDoc(doc(memberADb, 'organizer_tasks/task1')));
    await assertFails(getDoc(doc(volDb, 'organizer_tasks/task1')));
    await assertFails(getDoc(doc(memberADb, 'support_tickets/tktShared/internal_notes/note1')));
    await assertFails(getDoc(doc(volDb, 'support_tickets/tktShared/internal_notes/note1')));
    await assertFails(
      setDoc(doc(memberADb, 'support_tickets/tktShared/internal_notes/noteHack'), {
        authorUid: 'uA1',
        authorEmail: 'a1@example.test',
        body: 'Attempted participant note',
        createdAt: '2026-12-03T10:20:00Z',
      }),
    );
  });

  it('13. Enforces announcement_acknowledgements ownership and scheduled_publications organizer isolation', async () => {
    const memberADb = testEnv.authenticatedContext('uA1', { email: 'a1@example.test' }).firestore();
    const leaderBDb = testEnv.authenticatedContext('uB1', { email: 'b1@example.test' }).firestore();
    const orgDb = testEnv.authenticatedContext('org1', { email: 'org1@klh.edu.in' }).firestore();
    const volDb = testEnv
      .authenticatedContext('vol1', { email: 'volunteer@klh.edu.in' })
      .firestore();

    // Active participant can acknowledge for own uid/teamId
    await assertSucceeds(
      setDoc(doc(memberADb, 'announcement_acknowledgements/annPart_uA1'), {
        announcementId: 'annPart',
        uid: 'uA1',
        email: 'a1@example.test',
        teamId: 'TEAM-A',
        revisionUpdatedAt: '2026-12-03T10:00:00Z',
        acknowledgedAt: '2026-12-03T10:05:00Z',
      }),
    );

    // Cannot acknowledge on behalf of another user or team, and cannot delete
    await assertFails(
      setDoc(doc(leaderBDb, 'announcement_acknowledgements/annPart_uA1_spoof'), {
        announcementId: 'annPart',
        uid: 'uA1',
        email: 'b1@example.test',
        teamId: 'TEAM-A',
        revisionUpdatedAt: '2026-12-03T10:00:00Z',
        acknowledgedAt: '2026-12-03T10:06:00Z',
      }),
    );
    await assertFails(getDoc(doc(leaderBDb, 'announcement_acknowledgements/annPart_uA1')));
    await assertSucceeds(getDoc(doc(orgDb, 'announcement_acknowledgements/annPart_uA1')));
    await assertFails(deleteDoc(doc(memberADb, 'announcement_acknowledgements/annPart_uA1')));

    // Scheduled publications: organizer-only
    await assertSucceeds(
      setDoc(doc(orgDb, 'scheduled_publications/sched1'), {
        targetCollection: 'announcements',
        targetId: 'draft1',
        title: 'Scheduled Draft Notice',
        publishAt: '2027-01-23T09:00:00Z',
        status: 'scheduled',
        createdByEmail: 'org1@klh.edu.in',
        createdAt: '2026-12-03T10:00:00Z',
        updatedAt: '2026-12-03T10:00:00Z',
      }),
    );
    await assertFails(getDoc(doc(memberADb, 'scheduled_publications/sched1')));
    await assertFails(getDoc(doc(volDb, 'scheduled_publications/sched1')));
  });

  it('14. Restricts registrations and import_batches strictly to organizer and super_admin roles', async () => {
    const orgDb = testEnv
      .authenticatedContext('org1', { email: 'org1@klh.edu.in' })
      .firestore();
    const editorDb = testEnv
      .authenticatedContext('ed1', { email: 'editor1@klh.edu.in' })
      .firestore();
    const memberADb = testEnv
      .authenticatedContext('uA1', { email: 'a1@example.test' })
      .firestore();
    const anonDb = testEnv.unauthenticatedContext().firestore();

    await assertSucceeds(
      setDoc(doc(orgDb, 'registrations/reg-29a-check'), {
        registrationRef: 'REG-29A-1',
        teamId: 'TEAM-A',
        teamName: 'Alpha',
        institution: 'KLH',
        trackSlug: 'cybersecurity',
        leaderEmail: 'a1@example.test',
        status: 'received',
        paymentVerificationStatus: 'pending',
        createdAt: '2026-12-11T10:00:00Z',
        updatedAt: '2026-12-11T10:00:00Z',
      }),
    );

    await assertFails(getDoc(doc(anonDb, 'registrations/reg-29a-check')));
    await assertFails(getDoc(doc(memberADb, 'registrations/reg-29a-check')));
    await assertFails(getDoc(doc(editorDb, 'registrations/reg-29a-check')));
    await assertFails(
      updateDoc(doc(editorDb, 'registrations/reg-29a-check'), {
        paymentVerificationStatus: 'verified',
      }),
    );
    await assertFails(
      setDoc(doc(editorDb, 'import_batches/batch-29a'), {
        fileName: 'test.csv',
        createdAt: '2026-12-11T10:00:00Z',
      }),
    );
  });

  it('15. Enforces sync_runs, check-in reconciliation, and feedback publication authorization', async () => {
    const orgDb = testEnv
      .authenticatedContext('org1', { email: 'org1@klh.edu.in' })
      .firestore();
    const editorDb = testEnv
      .authenticatedContext('ed1', { email: 'editor1@klh.edu.in' })
      .firestore();
    const volDb = testEnv
      .authenticatedContext('vol1', { email: 'volunteer@klh.edu.in' })
      .firestore();
    const leaderADb = testEnv
      .authenticatedContext('uA1', { email: 'a1@example.test' })
      .firestore();

    // sync_runs strictly organizer/super_admin
    await assertSucceeds(
      setDoc(doc(orgDb, 'sync_runs/run-1'), {
        sourceLabel: 'synthetic_google_sheet',
        status: 'completed',
        createdAt: '2026-12-12T10:00:00Z',
      }),
    );
    await assertFails(getDoc(doc(editorDb, 'sync_runs/run-1')));
    await assertFails(getDoc(doc(volDb, 'sync_runs/run-1')));
    await assertFails(getDoc(doc(leaderADb, 'sync_runs/run-1')));

    // Offline check-in field update denied for volunteer, editor, and team leader
    await assertFails(updateDoc(doc(volDb, 'teams/TEAM-A'), { checkedIn: true }));
    await assertFails(updateDoc(doc(editorDb, 'teams/TEAM-A'), { checkedIn: true }));
    await assertFails(updateDoc(doc(leaderADb, 'teams/TEAM-A'), { checkedIn: true }));

    // Feedback publication toggle in portal_meta denied for participant and volunteer
    await assertFails(
      setDoc(doc(leaderADb, 'portal_meta/config'), {
        event: { feedbackPublished: true },
        updatedAt: '2026-12-12T10:00:00Z',
      }),
    );
    await assertFails(
      setDoc(doc(volDb, 'portal_meta/config'), {
        event: { feedbackPublished: true },
        updatedAt: '2026-12-12T10:00:00Z',
      }),
    );
    await assertSucceeds(
      setDoc(doc(orgDb, 'portal_meta/config'), {
        event: { feedbackPublished: true },
        updatedAt: '2026-12-12T10:00:00Z',
      }),
    );
  });
});
