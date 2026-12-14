import { getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const runIntegration = Boolean(process.env.RUN_EMULATOR_INTEGRATION);

const PROJECT_ID = 'demo-unhackable-2027';
const AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
const FUNCTIONS_BASE = `http://127.0.0.1:5001/${PROJECT_ID}/us-central1`;

async function signInEmulatorUser(email: string, password: string): Promise<string> {
  const res = await fetch(
    `http://${AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-unhackable-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  if (!res.ok) {
    throw new Error(`Emulator sign-in failed for ${email}: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { idToken: string };
  return data.idToken;
}

async function callFunction<T = unknown>(
  name: string,
  data: Record<string, unknown>,
  idToken?: string,
): Promise<{ status: number; ok: boolean; result?: T; error?: { status: string; message: string } }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
  }
  const res = await fetch(`${FUNCTIONS_BASE}/${name}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ data }),
  });
  const json = (await res.json()) as {
    result?: T;
    error?: { status: string; message: string };
  };
  return { status: res.status, ok: res.ok, result: json.result, error: json.error };
}

describe.skipIf(!runIntegration)('Cloud Functions Emulator Integration Suite', () => {
  let adminApp: App;
  const tempUidUnverified = 'uid-int-unverified-1';
  const tempUidNewLeader = 'uid-int-newleader-1';
  const tempEmailUnverified = 'int.unverified@example.test';
  const tempEmailNewLeader = 'int.newleader@example.test';
  const tempPass = 'IntTestPass!2027';
  const tempRegId = 'reg-int-1';
  const tempRegRef = 'UNH-INT-901';
  const tempTeamId = 'TEAM-INT-901';
  const tempCorrId = 'corr-int-1';
  const tempEditorUid = 'uid-int-editor-1';
  const tempEditorEmail = 'int.editor@example.test';

  let superToken = '';
  let orgToken = '';
  let editorToken = '';
  let participantToken = '';
  let unverifiedToken = '';
  let newLeaderToken = '';

  beforeAll(async () => {
    process.env.FIREBASE_AUTH_EMULATOR_HOST = AUTH_EMULATOR_HOST;
    process.env.FIRESTORE_EMULATOR_HOST = FIRESTORE_EMULATOR_HOST;

    adminApp =
      getApps().find((a) => a.name === 'integration-test') ??
      initializeApp({ projectId: PROJECT_ID }, 'integration-test');

    const auth = getAuth(adminApp);
    const db = getFirestore(adminApp);
    const now = new Date().toISOString();

    const ensureUser = async (uid: string, email: string, emailVerified: boolean) => {
      try {
        await auth.getUser(uid);
        await auth.updateUser(uid, { email, password: tempPass, emailVerified });
      } catch {
        await auth.createUser({ uid, email, password: tempPass, emailVerified });
      }
    };

    await ensureUser(tempUidUnverified, tempEmailUnverified, false);
    await ensureUser(tempUidNewLeader, tempEmailNewLeader, true);
    await ensureUser(tempEditorUid, tempEditorEmail, true);

    await db.doc(`organizers/${tempEditorUid}`).set({
      uid: tempEditorUid,
      email: tempEditorEmail,
      displayName: 'Fictional Integration Editor',
      role: 'editor',
      active: true,
      createdAt: now,
    });

    await db.doc(`registrations/${tempRegId}`).set({
      id: tempRegId,
      registrationRef: tempRegRef,
      teamId: tempTeamId,
      teamName: 'Fictional Integration Hawks',
      institution: 'KLH University (Test)',
      trackSlug: 'cybersecurity',
      leaderName: 'Int Leader',
      leaderEmail: tempEmailNewLeader,
      members: [
        { fullName: 'Int Leader', email: tempEmailNewLeader, isLeader: true },
        { fullName: 'Int Unverified', email: tempEmailUnverified, isLeader: false },
      ],
      status: 'received',
      createdAt: now,
      updatedAt: now,
    });

    superToken = await signInEmulatorUser('super@example.test', 'SuperPass!2027');
    orgToken = await signInEmulatorUser('org@example.test', 'OrgPass!2027');
    editorToken = await signInEmulatorUser(tempEditorEmail, tempPass);
    participantToken = await signInEmulatorUser('alpha.leader@example.test', 'AlphaPass!2027');
    unverifiedToken = await signInEmulatorUser(tempEmailUnverified, tempPass);
    newLeaderToken = await signInEmulatorUser(tempEmailNewLeader, tempPass);
  });

  afterAll(async () => {
    const auth = getAuth(adminApp);
    const db = getFirestore(adminApp);

    for (const uid of [tempUidUnverified, tempUidNewLeader, tempEditorUid]) {
      await auth.deleteUser(uid).catch(() => undefined);
    }
    const docsToDelete = [
      `organizers/${tempEditorUid}`,
      `registrations/${tempRegId}`,
      `teams/${tempTeamId}`,
      `team_members/${tempUidNewLeader}`,
      `participant_passes/${tempUidNewLeader}`,
      `check_ins/${tempUidNewLeader}`,
      `profile_corrections/${tempCorrId}`,
    ];
    for (const docPath of docsToDelete) {
      await db.doc(docPath).delete().catch(() => undefined);
    }
  });

  it('checkRegistrationStatus: validates inputs, prevents enumeration, and returns confirmed/received status', async () => {
    const missing = await callFunction('checkRegistrationStatus', {
      registrationRef: '',
      email: '',
    });
    expect(missing.ok).toBe(false);
    expect(missing.error?.status).toBe('INVALID_ARGUMENT');

    const wrongEmail = await callFunction<{ status: string }>('checkRegistrationStatus', {
      registrationRef: tempRegRef,
      email: 'stranger@example.test',
    });
    expect(wrongEmail.ok).toBe(true);
    expect(wrongEmail.result?.status).toBe('not_found');

    const valid = await callFunction<{ status: string; teamId: string }>('checkRegistrationStatus', {
      registrationRef: tempRegRef.toLowerCase(),
      email: tempEmailNewLeader.toUpperCase(),
    });
    expect(valid.ok).toBe(true);
    expect(valid.result?.status).toBe('received');
    expect(valid.result?.teamId).toBe(tempTeamId);
  });

  it('approveRegistration: rejects unauthenticated, participant, and editor roles; succeeds for organizer', async () => {
    const unauth = await callFunction('approveRegistration', { regId: tempRegId, status: 'confirmed' });
    expect(unauth.error?.status).toBe('UNAUTHENTICATED');

    const asPart = await callFunction(
      'approveRegistration',
      { regId: tempRegId, status: 'confirmed' },
      participantToken,
    );
    expect(asPart.error?.status).toBe('PERMISSION_DENIED');

    const asEditor = await callFunction(
      'approveRegistration',
      { regId: tempRegId, status: 'confirmed' },
      editorToken,
    );
    expect(asEditor.error?.status).toBe('PERMISSION_DENIED');

    const invalidArg = await callFunction('approveRegistration', { regId: '' }, orgToken);
    expect(invalidArg.error?.status).toBe('INVALID_ARGUMENT');

    const notFound = await callFunction('approveRegistration', { regId: 'nonexistent-reg' }, orgToken);
    expect(notFound.error?.status).toBe('NOT_FOUND');

    const okRes = await callFunction<{ updated: boolean; status: string }>(
      'approveRegistration',
      { regId: tempRegId, status: 'confirmed' },
      orgToken,
    );
    expect(okRes.ok).toBe(true);
    expect(okRes.result).toEqual({ updated: true, status: 'confirmed' });
  });

  it('activateParticipantAccount: rejects unauthenticated, unverified email, and unmatched email; activates confirmed verified user', async () => {
    const unauth = await callFunction('activateParticipantAccount', {});
    expect(unauth.error?.status).toBe('UNAUTHENTICATED');

    const unverified = await callFunction('activateParticipantAccount', {}, unverifiedToken);
    expect(unverified.error?.status).toBe('FAILED_PRECONDITION');

    const unmatched = await callFunction('activateParticipantAccount', {}, editorToken);
    expect(unmatched.error?.status).toBe('PERMISSION_DENIED');

    const activated = await callFunction<{ activated: boolean; teamId: string; isLeader: boolean }>(
      'activateParticipantAccount',
      {},
      newLeaderToken,
    );
    expect(activated.ok).toBe(true);
    expect(activated.result).toEqual({
      activated: true,
      teamId: tempTeamId,
      isLeader: true,
    });

    const db = getFirestore(adminApp);
    const passSnap = await db.doc(`participant_passes/${tempUidNewLeader}`).get();
    expect(passSnap.exists).toBe(true);
    expect(passSnap.data()?.status).toBe('active');
    expect(String(passSnap.data()?.opaqueToken ?? '')).toMatch(/^UNH27-/);
  });

  it('approveProfileCorrection: rejects non-organizers and updates team field when approved', async () => {
    const db = getFirestore(adminApp);
    await db.doc(`profile_corrections/${tempCorrId}`).set({
      id: tempCorrId,
      teamId: tempTeamId,
      requestedByUid: tempUidNewLeader,
      requestedByEmail: tempEmailNewLeader,
      field: 'teamName',
      currentValue: 'Fictional Integration Hawks',
      requestedValue: 'Fictional Integration Falcons',
      reason: 'Typo in registration',
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    const asPart = await callFunction(
      'approveProfileCorrection',
      { correctionId: tempCorrId, approved: true },
      participantToken,
    );
    expect(asPart.error?.status).toBe('PERMISSION_DENIED');

    const okRes = await callFunction<{ updated: boolean }>(
      'approveProfileCorrection',
      { correctionId: tempCorrId, approved: true },
      superToken,
    );
    expect(okRes.ok).toBe(true);
    expect(okRes.result?.updated).toBe(true);

    const teamSnap = await db.doc(`teams/${tempTeamId}`).get();
    expect(teamSnap.data()?.teamName).toBe('Fictional Integration Falcons');
  });

  it('verifyAndCheckInPass & revokeTeamMembership: checks in once, prevents duplicates, revokes pass, and blocks revoked check-in', async () => {
    const db = getFirestore(adminApp);
    const passSnap = await db.doc(`participant_passes/${tempUidNewLeader}`).get();
    const opaqueToken = String(passSnap.data()?.opaqueToken ?? '');

    const asPart = await callFunction(
      'verifyAndCheckInPass',
      { opaqueToken, method: 'qr' },
      participantToken,
    );
    expect(asPart.error?.status).toBe('PERMISSION_DENIED');

    const notFound = await callFunction(
      'verifyAndCheckInPass',
      { opaqueToken: 'UNH27-INVALID-PASS', method: 'qr' },
      orgToken,
    );
    expect(notFound.error?.status).toBe('NOT_FOUND');

    const firstScan = await callFunction<{ alreadyCheckedIn: boolean; teamId: string }>(
      'verifyAndCheckInPass',
      { opaqueToken, method: 'qr' },
      orgToken,
    );
    expect(firstScan.ok).toBe(true);
    expect(firstScan.result?.alreadyCheckedIn).toBe(false);
    expect(firstScan.result?.teamId).toBe(tempTeamId);

    const dupScan = await callFunction<{ alreadyCheckedIn: boolean; teamId: string }>(
      'verifyAndCheckInPass',
      { opaqueToken, method: 'qr' },
      orgToken,
    );
    expect(dupScan.ok).toBe(true);
    expect(dupScan.result?.alreadyCheckedIn).toBe(true);

    // Revoke membership and confirm pass is revoked & rejected on check-in
    const revokeAsPart = await callFunction(
      'revokeTeamMembership',
      { memberUid: tempUidNewLeader },
      participantToken,
    );
    expect(revokeAsPart.error?.status).toBe('PERMISSION_DENIED');

    const revokeRes = await callFunction<{ revoked: boolean }>(
      'revokeTeamMembership',
      { memberUid: tempUidNewLeader },
      superToken,
    );
    expect(revokeRes.ok).toBe(true);
    expect(revokeRes.result?.revoked).toBe(true);

    const revokedScan = await callFunction(
      'verifyAndCheckInPass',
      { opaqueToken, method: 'manual' },
      orgToken,
    );
    expect(revokedScan.error?.status).toBe('FAILED_PRECONDITION');
  }, 20000);

  it('lookupCheckInRoster: returns minimal non-PII check-in projections for volunteer and rejects participant', async () => {
    const auth = getAuth(adminApp);
    const db = getFirestore(adminApp);
    const volUid = `fn-int-vol-${Date.now()}`;
    const volEmail = `vol.${Date.now()}@example.test`;

    await auth.createUser({
      uid: volUid,
      email: volEmail,
      password: 'Password123!',
      emailVerified: true,
    });
    await db.doc(`organizers/${volUid}`).set({
      uid: volUid,
      email: volEmail,
      displayName: 'Test Volunteer',
      role: 'volunteer',
      active: true,
      updatedAt: new Date().toISOString(),
    });

    try {
      const volToken = await signInEmulatorUser(volEmail, 'Password123!');
      const asPart = await callFunction('lookupCheckInRoster', {}, participantToken);
      expect(asPart.error?.status).toBe('PERMISSION_DENIED');

      const asVol = await callFunction<{ roster: Array<Record<string, unknown>> }>(
        'lookupCheckInRoster',
        { query: tempTeamId },
        volToken,
      );
      expect(asVol.ok).toBe(true);
      expect(asVol.result?.roster.length).toBeGreaterThanOrEqual(1);
      const item = asVol.result?.roster[0] ?? {};
      expect(item.teamId).toBe(tempTeamId);
      expect('leaderEmail' in item).toBe(false);
      expect('opaqueToken' in item).toBe(false);
      expect('memberUids' in item).toBe(false);
    } finally {
      await auth.deleteUser(volUid).catch(() => undefined);
      await db.doc(`organizers/${volUid}`).delete().catch(() => undefined);
    }
  }, 20000);

  it('processScheduledPublications: publishes due items idempotently, skips future items, and rejects non-organizers', async () => {
    const db = getFirestore(adminApp);
    const suffix = Date.now();
    const annDueId = `fn-ann-due-${suffix}`;
    const schedDueId = `fn-sched-due-${suffix}`;
    const schedFutureId = `fn-sched-future-${suffix}`;
    const pastIso = '2025-01-01T00:00:00Z';
    const futureIso = '2099-01-01T00:00:00Z';
    const now = new Date().toISOString();

    await db.doc(`announcements/${annDueId}`).set({
      title: 'Scheduled Integration Notice',
      body: 'Published automatically by processor',
      priority: 'normal',
      published: false,
      createdAt: now,
      updatedAt: now,
    });
    await db.doc(`scheduled_publications/${schedDueId}`).set({
      targetCollection: 'announcements',
      targetId: annDueId,
      title: 'Scheduled Integration Notice',
      publishAt: pastIso,
      status: 'scheduled',
      createdByEmail: 'org@example.test',
      createdAt: now,
      updatedAt: now,
    });
    await db.doc(`scheduled_publications/${schedFutureId}`).set({
      targetCollection: 'announcements',
      targetId: annDueId,
      title: 'Future Scheduled Notice',
      publishAt: futureIso,
      status: 'scheduled',
      createdByEmail: 'org@example.test',
      createdAt: now,
      updatedAt: now,
    });

    try {
      const asPart = await callFunction('processScheduledPublications', {}, participantToken);
      expect(asPart.error?.status).toBe('PERMISSION_DENIED');

      const firstRun = await callFunction<{
        publishedCount: number;
        skippedFutureCount: number;
      }>('processScheduledPublications', {}, orgToken);
      expect(firstRun.ok).toBe(true);
      expect(firstRun.result?.publishedCount).toBeGreaterThanOrEqual(1);
      expect(firstRun.result?.skippedFutureCount).toBeGreaterThanOrEqual(1);

      const annSnap = await db.doc(`announcements/${annDueId}`).get();
      expect(annSnap.data()?.published).toBe(true);
      const pubSnap = await db.doc(`scheduled_publications/${schedDueId}`).get();
      expect(pubSnap.data()?.status).toBe('published');

      // Re-run should be idempotent (due item already published)
      const secondRun = await callFunction<{ publishedCount: number }>(
        'processScheduledPublications',
        {},
        orgToken,
      );
      expect(secondRun.ok).toBe(true);
      expect(secondRun.result?.publishedCount).toBe(0);
    } finally {
      await db.doc(`announcements/${annDueId}`).delete().catch(() => undefined);
      await db.doc(`scheduled_publications/${schedDueId}`).delete().catch(() => undefined);
      await db.doc(`scheduled_publications/${schedFutureId}`).delete().catch(() => undefined);
    }
  }, 20000);

  it('syncRegistrationsFromSource: enforces auth, idempotency, conflict preservation, partial-failure retry & concurrency lock', async () => {
    const db = getFirestore(adminApp);
    const suffix = Date.now();
    const refA = `SYNC-INT-A-${suffix}`;
    const refB = `SYNC-INT-B-${suffix}`;
    const refC = `SYNC-INT-C-${suffix}`;

    const initialRows = [
      {
        registrationRef: refA,
        teamName: `Sync Alpha ${suffix}`,
        teamSize: '1',
        domain: 'Cybersecurity',
        leaderName: 'Sync Lead A',
        leaderEmail: `synca.${suffix}@example.test`,
        leaderPhone: '9800090001',
        institution: 'KLH University',
        totalFeeInr: '450',
        paymentUtr: `UTRSYNC${suffix}A`,
        paymentScreenshotUrl: 'https://drive.google.com/file/d/syncA',
        declaration: 'Yes',
      },
      {
        registrationRef: refB,
        teamName: `Sync Beta ${suffix}`,
        teamSize: '2',
        domain: 'Networking',
        leaderName: 'Sync Lead B',
        leaderEmail: `syncb.${suffix}@example.test`,
        leaderPhone: '',
        institution: 'KLH University',
        member2Name: 'Sync Member B2',
        member2Email: `syncb2.${suffix}@example.test`,
        totalFeeInr: '500',
        paymentUtr: `UTRSYNC${suffix}A`,
        paymentScreenshotUrl: '',
        declaration: 'Yes',
      },
    ];

    const createdDocIds: string[] = [];
    try {
      // 1. Unauthorized attempts (unauth, participant, editor)
      const unauth = await callFunction('syncRegistrationsFromSource', { rows: initialRows });
      expect(unauth.error?.status).toBe('UNAUTHENTICATED');

      const asPart = await callFunction(
        'syncRegistrationsFromSource',
        { rows: initialRows },
        participantToken,
      );
      expect(asPart.error?.status).toBe('PERMISSION_DENIED');

      const asEditor = await callFunction(
        'syncRegistrationsFromSource',
        { rows: initialRows },
        editorToken,
      );
      expect(asEditor.error?.status).toBe('PERMISSION_DENIED');

      // 2. Partial failure + safe retry (row 0 succeeds clean, row 1 fails, retry imports row 1 cleanly)
      const partialRes = await callFunction<{
        status: string;
        summary: { newCount: number; failedCount: number };
      }>(
        'syncRegistrationsFromSource',
        { rows: initialRows, sourceLabel: 'synthetic_test', simulateFailureAtIndex: 1 },
        orgToken,
      );
      expect(partialRes.ok).toBe(true);
      expect(partialRes.result?.status).toBe('partial_failure');
      expect(partialRes.result?.summary.failedCount).toBe(1);
      expect(partialRes.result?.summary.newCount).toBe(1);

      // Retry without simulated failure imports missing row A & keeps row B unchanged
      const retryRes = await callFunction<{
        status: string;
        summary: { newCount: number; unchangedCount: number; failedCount: number };
      }>(
        'syncRegistrationsFromSource',
        { rows: initialRows, sourceLabel: 'synthetic_test' },
        orgToken,
      );
      expect(retryRes.ok).toBe(true);
      expect(retryRes.result?.status).toBe('completed');
      expect(retryRes.result?.summary.newCount).toBe(1);
      expect(retryRes.result?.summary.unchangedCount).toBe(1);
      expect(retryRes.result?.summary.failedCount).toBe(0);

      // Verify repeated sync produces 0 new and 2 unchanged
      const repeatRes = await callFunction<{
        summary: { newCount: number; unchangedCount: number };
      }>(
        'syncRegistrationsFromSource',
        { rows: initialRows, sourceLabel: 'synthetic_test' },
        orgToken,
      );
      expect(repeatRes.ok).toBe(true);
      expect(repeatRes.result?.summary.newCount).toBe(0);
      expect(repeatRes.result?.summary.unchangedCount).toBe(2);

      // Check row A & B states (no auto-approval, row B flagged repeated_utr + fee_mismatch + incomplete)
      const snapA = await db.collection('registrations').where('registrationRef', '==', refA).get();
      const snapB = await db.collection('registrations').where('registrationRef', '==', refB).get();
      expect(snapA.size).toBe(1);
      expect(snapB.size).toBe(1);
      createdDocIds.push(snapA.docs[0].id, snapB.docs[0].id);
      expect(snapA.docs[0].data().status).toBe('received');
      expect(snapA.docs[0].data().paymentVerificationStatus).toBe('pending');
      expect(snapB.docs[0].data().reviewFlags).toContain('repeated_utr');
      expect(snapB.docs[0].data().reviewFlags).toContain('fee_mismatch');
      expect(snapB.docs[0].data().isIncomplete).toBe(true);

      // 3. Organizer approves & verifies payment on Row A, then source modifies Row A -> conflict preserved!
      await db.doc(`registrations/${snapA.docs[0].id}`).update({
        status: 'confirmed',
        paymentVerificationStatus: 'verified',
      });

      const incrementalRows = [
        { ...initialRows[0], teamName: `Sync Alpha Renamed ${suffix}` },
        { ...initialRows[1], leaderPhone: '9800090002', totalFeeInr: '900', paymentScreenshotUrl: 'https://drive.google.com/file/d/syncB' },
        {
          registrationRef: refC,
          teamName: `Sync Gamma ${suffix}`,
          teamSize: '1',
          domain: 'Artificial Intelligence',
          leaderName: 'Sync Lead C',
          leaderEmail: `syncc.${suffix}@example.test`,
          leaderPhone: '9800090003',
          institution: 'KLH University',
          totalFeeInr: '450',
          paymentUtr: `UTRSYNC${suffix}C`,
          paymentScreenshotUrl: 'https://drive.google.com/file/d/syncC',
          declaration: 'Yes',
        },
      ];

      const incRes = await callFunction<{
        summary: { newCount: number; updatedCount: number; conflictCount: number };
      }>(
        'syncRegistrationsFromSource',
        { rows: incrementalRows, sourceLabel: 'synthetic_test' },
        orgToken,
      );
      expect(incRes.ok).toBe(true);
      expect(incRes.result?.summary.newCount).toBe(1);
      expect(incRes.result?.summary.updatedCount).toBe(1);
      expect(incRes.result?.summary.conflictCount).toBe(1);

      const snapA2 = await db.doc(`registrations/${snapA.docs[0].id}`).get();
      expect(snapA2.data()?.status).toBe('confirmed');
      expect(snapA2.data()?.paymentVerificationStatus).toBe('verified');
      expect(snapA2.data()?.syncConflict).toBe(true);
      expect(snapA2.data()?.reviewFlags).toContain('source_modified_after_review');

      const snapC = await db.collection('registrations').where('registrationRef', '==', refC).get();
      expect(snapC.size).toBe(1);
      createdDocIds.push(snapC.docs[0].id);

      // 4. Concurrency lock check
      await db.doc('portal_meta/sync_lock').set({
        inProgress: true,
        ownerUid: 'other-org',
        startedAtMs: Date.now(),
        startedAt: new Date().toISOString(),
      });
      const lockedRes = await callFunction(
        'syncRegistrationsFromSource',
        { rows: incrementalRows },
        orgToken,
      );
      expect(lockedRes.error?.status).toBe('FAILED_PRECONDITION');

      // 5. Expired sync lock (>60s old) is safely reclaimed
      await db.doc('portal_meta/sync_lock').set({
        inProgress: true,
        ownerUid: 'stale-org',
        startedAtMs: Date.now() - 65_000,
        startedAt: new Date(Date.now() - 65_000).toISOString(),
      });
      const expiredLockRes = await callFunction<{ status: string }>(
        'syncRegistrationsFromSource',
        { rows: incrementalRows, sourceLabel: 'synthetic_test', dryRun: true },
        orgToken,
      );
      expect(expiredLockRes.ok).toBe(true);
      expect(expiredLockRes.result?.status).toBe('completed');

      // 6. Reject oversized batch (> 1000 rows) and invalid approveRegistration status
      const oversizedRes = await callFunction(
        'syncRegistrationsFromSource',
        { rows: new Array(1001).fill({}) },
        orgToken,
      );
      expect(oversizedRes.error?.status).toBe('INVALID_ARGUMENT');

      const badStatusRes = await callFunction(
        'approveRegistration',
        { regId: 'reg-any', status: 'hacked_status' },
        orgToken,
      );
      expect(badStatusRes.error?.status).toBe('INVALID_ARGUMENT');
    } finally {
      await db.doc('portal_meta/sync_lock').delete().catch(() => undefined);
      for (const docId of createdDocIds) {
        await db.doc(`registrations/${docId}`).delete().catch(() => undefined);
      }
    }
  }, 25000);
});
