import crypto from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

initializeApp();
const db = getFirestore();

async function assertActiveOrganizer(uid: string) {
  const snap = await db.doc(`organizers/${uid}`).get();
  if (!snap.exists) {
    throw new HttpsError('permission-denied', 'Organizer record not found.');
  }
  const data = snap.data();
  if (!data?.active || !['super_admin', 'organizer', 'editor'].includes(data.role)) {
    throw new HttpsError('permission-denied', 'Active organizer role required.');
  }
  return data;
}

/**
 * Non-enumerating registration status check: requires both registrationRef and email.
 */
export const checkRegistrationStatus = onCall(async (request) => {
  const ref = String(request.data?.registrationRef ?? '').trim().toUpperCase();
  const email = String(request.data?.email ?? '').trim().toLowerCase();

  if (!ref || !email) {
    throw new HttpsError('invalid-argument', 'Registration reference and email are required.');
  }

  const snap = await db
    .collection('registrations')
    .where('registrationRef', '==', ref)
    .limit(1)
    .get();

  if (snap.empty) {
    return { status: 'not_found' };
  }

  const reg = snap.docs[0].data();
  const members = Array.isArray(reg.members) ? reg.members : [];
  const matches =
    String(reg.leaderEmail ?? '').toLowerCase() === email ||
    members.some((m: { email?: string }) => String(m.email ?? '').toLowerCase() === email);

  if (!matches) {
    return { status: 'not_found' };
  }

  return {
    status: reg.status ?? 'received',
    teamId: reg.teamId,
    teamName: reg.teamName,
    trackSlug: reg.trackSlug,
    statusNote: reg.statusNote ?? null,
    updatedAt: reg.updatedAt,
  };
});

/**
 * Activates an individual participant account once email is verified and
 * matched against an approved registration record.
 */
export const activateParticipantAccount = onCall(async (request) => {
  if (!request.auth?.uid || !request.auth.token.email) {
    throw new HttpsError('unauthenticated', 'Sign in required.');
  }
  if (!request.auth.token.email_verified) {
    throw new HttpsError('failed-precondition', 'Email verification required before activation.');
  }

  const uid = request.auth.uid;
  const email = request.auth.token.email.toLowerCase();

  const regSnap = await db
    .collection('registrations')
    .where('status', '==', 'confirmed')
    .get();

  const matchingDoc = regSnap.docs.find((d) => {
    const data = d.data();
    const members = Array.isArray(data.members) ? data.members : [];
    return (
      String(data.leaderEmail ?? '').toLowerCase() === email ||
      members.some((m: { email?: string }) => String(m.email ?? '').toLowerCase() === email)
    );
  });

  if (!matchingDoc) {
    throw new HttpsError('permission-denied', 'No confirmed registration matches this verified email.');
  }

  const reg = matchingDoc.data();
  const members = Array.isArray(reg.members) ? reg.members : [];
  const memberEntry = members.find(
    (m: { email?: string }) => String(m.email ?? '').toLowerCase() === email,
  );
  const isLeader = String(reg.leaderEmail ?? '').toLowerCase() === email || Boolean(memberEntry?.isLeader);
  const now = new Date().toISOString();

  await db.runTransaction(async (tx) => {
    const teamRef = db.doc(`teams/${reg.teamId}`);
    const teamSnap = await tx.get(teamRef);
    const existingUids: string[] = teamSnap.exists ? (teamSnap.data()?.memberUids ?? []) : [];

    tx.set(
      db.doc(`team_members/${uid}`),
      {
        uid,
        email,
        fullName: memberEntry?.fullName ?? email.split('@')[0],
        teamId: reg.teamId,
        isLeader,
        activationStatus: 'active',
        emailVerified: true,
        requiresOrganizerVerification: false,
        updatedAt: now,
      },
      { merge: true },
    );

    tx.set(
      teamRef,
      {
        teamId: reg.teamId,
        teamName: reg.teamName,
        institution: reg.institution,
        trackSlug: reg.trackSlug,
        leaderEmail: reg.leaderEmail,
        ...(isLeader ? { leaderUid: uid } : {}),
        memberUids: Array.from(new Set([...existingUids, uid])),
        registrationStatus: reg.status,
        updatedAt: now,
      },
      { merge: true },
    );

    const opaqueToken = `UNH27-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
    tx.set(
      db.doc(`participant_passes/${uid}`),
      {
        id: uid,
        opaqueToken,
        teamId: reg.teamId,
        teamName: reg.teamName,
        participantUid: uid,
        participantName: memberEntry?.fullName ?? email.split('@')[0],
        status: 'active',
        checkedIn: false,
        issuedAt: now,
      },
      { merge: true },
    );
  });

  return { activated: true, teamId: reg.teamId, isLeader };
});

/**
 * Idempotent QR or manual venue check-in executed by an active organizer.
 */
export const verifyAndCheckInPass = onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new HttpsError('unauthenticated', 'Organizer sign in required.');
  }
  await assertActiveOrganizer(request.auth.uid);

  const passId = String(request.data?.passId ?? '').trim();
  const opaqueToken = String(request.data?.opaqueToken ?? '').trim();
  const method = request.data?.method === 'manual' ? 'manual' : 'qr';

  let passDoc;
  if (opaqueToken) {
    const q = await db
      .collection('participant_passes')
      .where('opaqueToken', '==', opaqueToken)
      .limit(1)
      .get();
    passDoc = q.docs[0];
  } else if (passId) {
    passDoc = await db.doc(`participant_passes/${passId}`).get();
  }

  if (!passDoc || !passDoc.exists) {
    throw new HttpsError('not-found', 'Participant pass not found.');
  }

  const pass = passDoc.data()!;
  if (pass.status !== 'active') {
    throw new HttpsError('failed-precondition', `Pass is ${pass.status}.`);
  }
  if (pass.checkedIn) {
    return { alreadyCheckedIn: true, teamId: pass.teamId, checkedInAt: pass.checkedInAt };
  }

  const now = new Date().toISOString();
  await db.runTransaction(async (tx) => {
    tx.update(passDoc.ref, { checkedIn: true, checkedInAt: now });
    tx.update(db.doc(`teams/${pass.teamId}`), {
      checkedIn: true,
      checkedInAt: now,
      checkedInByEmail: request.auth!.token.email ?? 'organizer',
      updatedAt: now,
    });
    tx.set(db.collection('check_ins').doc(passDoc.id), {
      id: passDoc.id,
      passId: passDoc.id,
      teamId: pass.teamId,
      participantUid: pass.participantUid,
      participantName: pass.participantName,
      method,
      verifiedByUid: request.auth!.uid,
      verifiedByEmail: request.auth!.token.email ?? 'organizer',
      createdAt: now,
    });
  });

  return { alreadyCheckedIn: false, teamId: pass.teamId, checkedInAt: now };
});
