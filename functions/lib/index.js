import crypto from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
initializeApp();
const db = getFirestore();
async function assertActiveOrganizer(uid, allowedRoles = ['super_admin', 'organizer', 'editor']) {
    const snap = await db.doc(`organizers/${uid}`).get();
    if (!snap.exists) {
        throw new HttpsError('permission-denied', 'Organizer record not found.');
    }
    const data = snap.data();
    if (!data?.active || !allowedRoles.includes(data.role)) {
        throw new HttpsError('permission-denied', 'Insufficient organizer role.');
    }
    return data;
}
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
    const matches = String(reg.leaderEmail ?? '').toLowerCase() === email ||
        members.some((m) => String(m.email ?? '').toLowerCase() === email);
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
        return (String(data.leaderEmail ?? '').toLowerCase() === email ||
            members.some((m) => String(m.email ?? '').toLowerCase() === email));
    });
    if (!matchingDoc) {
        throw new HttpsError('permission-denied', 'No confirmed registration matches this verified email.');
    }
    const reg = matchingDoc.data();
    const members = Array.isArray(reg.members) ? reg.members : [];
    const memberEntry = members.find((m) => String(m.email ?? '').toLowerCase() === email);
    const isLeader = String(reg.leaderEmail ?? '').toLowerCase() === email || Boolean(memberEntry?.isLeader);
    const now = new Date().toISOString();
    await db.runTransaction(async (tx) => {
        const teamRef = db.doc(`teams/${reg.teamId}`);
        const teamSnap = await tx.get(teamRef);
        const existingUids = teamSnap.exists ? (teamSnap.data()?.memberUids ?? []) : [];
        tx.set(db.doc(`team_members/${uid}`), {
            uid,
            email,
            fullName: memberEntry?.fullName ?? email.split('@')[0],
            teamId: reg.teamId,
            isLeader,
            activationStatus: 'active',
            emailVerified: true,
            requiresOrganizerVerification: false,
            updatedAt: now,
        }, { merge: true });
        tx.set(teamRef, {
            teamId: reg.teamId,
            teamName: reg.teamName,
            institution: reg.institution,
            trackSlug: reg.trackSlug,
            leaderEmail: reg.leaderEmail,
            ...(isLeader ? { leaderUid: uid } : {}),
            memberUids: Array.from(new Set([...existingUids, uid])),
            registrationStatus: reg.status,
            updatedAt: now,
        }, { merge: true });
        const opaqueToken = `UNH27-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
        tx.set(db.doc(`participant_passes/${uid}`), {
            id: uid,
            opaqueToken,
            teamId: reg.teamId,
            teamName: reg.teamName,
            participantUid: uid,
            participantName: memberEntry?.fullName ?? email.split('@')[0],
            status: 'active',
            checkedIn: false,
            issuedAt: now,
        }, { merge: true });
    });
    return { activated: true, teamId: reg.teamId, isLeader };
});
export const approveRegistration = onCall(async (request) => {
    if (!request.auth?.uid)
        throw new HttpsError('unauthenticated', 'Organizer sign in required.');
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer']);
    const regId = String(request.data?.regId ?? '').trim();
    const status = String(request.data?.status ?? 'confirmed').trim();
    if (!regId)
        throw new HttpsError('invalid-argument', 'regId is required.');
    const now = new Date().toISOString();
    await db.runTransaction(async (tx) => {
        const regRef = db.doc(`registrations/${regId}`);
        const regSnap = await tx.get(regRef);
        if (!regSnap.exists)
            throw new HttpsError('not-found', 'Registration not found.');
        tx.update(regRef, { status, updatedAt: now });
        const teamId = regSnap.data()?.teamId;
        if (teamId) {
            tx.set(db.doc(`teams/${teamId}`), { registrationStatus: status, updatedAt: now }, { merge: true });
        }
        tx.set(db.collection('audit_logs').doc(), {
            actorUid: request.auth.uid,
            actorEmail: request.auth.token.email ?? 'organizer',
            action: 'approve_registration',
            targetCollection: 'registrations',
            targetId: regId,
            summary: `Set registration ${regId} status to ${status}`,
            createdAt: now,
        });
    });
    return { updated: true, status };
});
export const approveProfileCorrection = onCall(async (request) => {
    if (!request.auth?.uid)
        throw new HttpsError('unauthenticated', 'Organizer sign in required.');
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer']);
    const correctionId = String(request.data?.correctionId ?? '').trim();
    const approved = Boolean(request.data?.approved);
    if (!correctionId)
        throw new HttpsError('invalid-argument', 'correctionId is required.');
    const now = new Date().toISOString();
    await db.runTransaction(async (tx) => {
        const corrRef = db.doc(`profile_corrections/${correctionId}`);
        const corrSnap = await tx.get(corrRef);
        if (!corrSnap.exists)
            throw new HttpsError('not-found', 'Correction request not found.');
        const corr = corrSnap.data();
        tx.update(corrRef, {
            status: approved ? 'approved' : 'rejected',
            reviewedByEmail: request.auth.token.email ?? 'organizer',
            updatedAt: now,
        });
        if (approved && (corr.field === 'teamName' || corr.field === 'trackSlug')) {
            tx.update(db.doc(`teams/${corr.teamId}`), {
                [corr.field]: corr.requestedValue,
                updatedAt: now,
            });
        }
        tx.set(db.collection('audit_logs').doc(), {
            actorUid: request.auth.uid,
            actorEmail: request.auth.token.email ?? 'organizer',
            action: approved ? 'approve_correction' : 'reject_correction',
            targetCollection: 'profile_corrections',
            targetId: correctionId,
            summary: `${approved ? 'Approved' : 'Rejected'} ${corr.field} for ${corr.teamId}`,
            createdAt: now,
        });
    });
    return { updated: true };
});
export const revokeTeamMembership = onCall(async (request) => {
    if (!request.auth?.uid)
        throw new HttpsError('unauthenticated', 'Organizer sign in required.');
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer']);
    const memberUid = String(request.data?.memberUid ?? '').trim();
    if (!memberUid)
        throw new HttpsError('invalid-argument', 'memberUid is required.');
    const now = new Date().toISOString();
    await db.runTransaction(async (tx) => {
        const memRef = db.doc(`team_members/${memberUid}`);
        const memSnap = await tx.get(memRef);
        if (!memSnap.exists)
            throw new HttpsError('not-found', 'Member not found.');
        tx.update(memRef, { activationStatus: 'revoked', updatedAt: now });
        tx.set(db.doc(`participant_passes/${memberUid}`), { status: 'revoked' }, { merge: true });
        tx.set(db.collection('audit_logs').doc(), {
            actorUid: request.auth.uid,
            actorEmail: request.auth.token.email ?? 'organizer',
            action: 'revoke_membership',
            targetCollection: 'team_members',
            targetId: memberUid,
            summary: `Revoked membership & pass for ${memberUid}`,
            createdAt: now,
        });
    });
    return { revoked: true };
});
export const verifyAndCheckInPass = onCall(async (request) => {
    if (!request.auth?.uid) {
        throw new HttpsError('unauthenticated', 'Organizer sign in required.');
    }
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer', 'volunteer']);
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
    }
    else if (passId) {
        passDoc = await db.doc(`participant_passes/${passId}`).get();
    }
    if (!passDoc || !passDoc.exists) {
        throw new HttpsError('not-found', 'Participant pass not found.');
    }
    const pass = passDoc.data();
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
            checkedInByEmail: request.auth.token.email ?? 'organizer',
            updatedAt: now,
        });
        tx.set(db.collection('check_ins').doc(passDoc.id), {
            id: passDoc.id,
            passId: passDoc.id,
            teamId: pass.teamId,
            participantUid: pass.participantUid,
            participantName: pass.participantName,
            method,
            verifiedByUid: request.auth.uid,
            verifiedByEmail: request.auth.token.email ?? 'organizer',
            createdAt: now,
        });
        tx.set(db.collection('audit_logs').doc(), {
            actorUid: request.auth.uid,
            actorEmail: request.auth.token.email ?? 'organizer',
            action: 'venue_check_in',
            targetCollection: 'check_ins',
            targetId: passDoc.id,
            summary: `Checked in ${pass.teamId} via ${method}`,
            createdAt: now,
        });
    });
    return { alreadyCheckedIn: false, teamId: pass.teamId, checkedInAt: now };
});
/**
 * Minimal, non-PII check-in projection for Check-In Desk volunteers and organizers.
 * Excludes emails, phone numbers, member lists, and raw opaque pass tokens.
 */
export const lookupCheckInRoster = onCall(async (request) => {
    if (!request.auth?.uid) {
        throw new HttpsError('unauthenticated', 'Organizer or volunteer sign in required.');
    }
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer', 'volunteer']);
    const q = String(request.data?.query ?? '').trim().toLowerCase();
    const teamsSnap = await db.collection('teams').get();
    const roster = teamsSnap.docs
        .map((d) => {
        const data = d.data();
        return {
            teamId: String(data.teamId ?? d.id),
            teamName: String(data.teamName ?? ''),
            trackSlug: String(data.trackSlug ?? ''),
            venueRoom: data.venueRoom ? String(data.venueRoom) : null,
            reportingDesk: data.reportingDesk ? String(data.reportingDesk) : null,
            checkedIn: Boolean(data.checkedIn),
            checkedInAt: data.checkedInAt ? String(data.checkedInAt) : null,
        };
    })
        .filter((item) => {
        if (!q)
            return true;
        return (item.teamId.toLowerCase().includes(q) ||
            item.teamName.toLowerCase().includes(q) ||
            item.trackSlug.toLowerCase().includes(q));
    });
    return { roster };
});
export const processScheduledPublications = onCall(async (request) => {
    if (!request.auth?.uid) {
        throw new HttpsError('unauthenticated', 'Organizer sign in required.');
    }
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer']);
    const nowIso = new Date().toISOString();
    const actorEmail = request.auth.token.email ?? 'organizer';
    const dueSnap = await db
        .collection('scheduled_publications')
        .where('status', '==', 'scheduled')
        .get();
    let publishedCount = 0;
    let failedCount = 0;
    let skippedFutureCount = 0;
    for (const pubDoc of dueSnap.docs) {
        const pub = pubDoc.data();
        const publishAt = String(pub.publishAt ?? '');
        if (!publishAt || publishAt > nowIso) {
            skippedFutureCount += 1;
            continue;
        }
        const allowedCollections = ['announcements', 'schedule', 'problem_statements', 'results'];
        const targetCollection = String(pub.targetCollection ?? '');
        const targetId = String(pub.targetId ?? '');
        if (!allowedCollections.includes(targetCollection) || !targetId) {
            await pubDoc.ref.update({
                status: 'failed',
                errorMessage: 'Invalid targetCollection or targetId.',
                updatedAt: nowIso,
            });
            failedCount += 1;
            continue;
        }
        await db.runTransaction(async (tx) => {
            const freshPub = await tx.get(pubDoc.ref);
            if (!freshPub.exists || freshPub.data()?.status !== 'scheduled') {
                return;
            }
            const targetRef = db.doc(`${targetCollection}/${targetId}`);
            const targetSnap = await tx.get(targetRef);
            if (!targetSnap.exists) {
                tx.update(pubDoc.ref, {
                    status: 'failed',
                    errorMessage: `Target document ${targetCollection}/${targetId} not found.`,
                    updatedAt: nowIso,
                });
                failedCount += 1;
                return;
            }
            tx.update(targetRef, {
                published: true,
                updatedAt: nowIso,
            });
            tx.update(pubDoc.ref, {
                status: 'published',
                executedAt: nowIso,
                updatedAt: nowIso,
            });
            tx.set(db.collection('audit_logs').doc(), {
                actorUid: request.auth.uid,
                actorEmail,
                action: 'execute_scheduled_publication',
                targetCollection,
                targetId,
                summary: `Published scheduled ${targetCollection}/${targetId} (${String(pub.title ?? '')})`,
                createdAt: nowIso,
            });
            publishedCount += 1;
        });
    }
    return {
        processedAt: nowIso,
        publishedCount,
        failedCount,
        skippedFutureCount,
    };
});
