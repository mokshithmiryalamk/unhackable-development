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
async function enforceRateLimit(key, maxAttempts, windowMs) {
    const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
    const ref = db.doc(`rate_limits/${safeKey}`);
    const now = Date.now();
    await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const data = snap.data();
        const windowStart = typeof data?.windowStart === 'number' ? data.windowStart : 0;
        const count = typeof data?.count === 'number' ? data.count : 0;
        if (now - windowStart < windowMs) {
            if (count >= maxAttempts) {
                throw new HttpsError('resource-exhausted', 'Too many requests. Please wait a moment and try again.');
            }
            tx.set(ref, { windowStart, count: count + 1, updatedAtMs: now }, { merge: true });
        }
        else {
            tx.set(ref, { windowStart: now, count: 1, updatedAtMs: now });
        }
    });
}
export const checkRegistrationStatus = onCall(async (request) => {
    const ref = String(request.data?.registrationRef ?? '').trim().toUpperCase();
    const email = String(request.data?.email ?? '').trim().toLowerCase();
    if (!ref || !email) {
        throw new HttpsError('invalid-argument', 'Registration reference and email are required.');
    }
    await enforceRateLimit(`reg_status_${ref}`, 20, 60_000);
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
    await enforceRateLimit(`activate_${uid}`, 10, 60_000);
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
const ALLOWED_REG_STATUSES = new Set([
    'received',
    'under_verification',
    'confirmed',
    'action_required',
    'waitlisted',
    'rejected',
    'cancelled',
]);
export const approveRegistration = onCall(async (request) => {
    if (!request.auth?.uid)
        throw new HttpsError('unauthenticated', 'Organizer sign in required.');
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer']);
    const regId = String(request.data?.regId ?? '').trim();
    const status = String(request.data?.status ?? 'confirmed').trim();
    if (!regId)
        throw new HttpsError('invalid-argument', 'regId is required.');
    if (!ALLOWED_REG_STATUSES.has(status)) {
        throw new HttpsError('invalid-argument', `Unsupported registration status: ${status}`);
    }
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
    await enforceRateLimit(`checkin_${request.auth.uid}`, 120, 60_000);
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
    await enforceRateLimit(`checkin_${request.auth.uid}`, 120, 60_000);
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
const SYNC_FEE_PER_PARTICIPANT_INR = 450;
const GOOGLE_REGISTRATION_SHEET_ID = '14hYlBl2FZiyfQLETmt5fBDz9V9Sr_9HGlGdRrOGeee8';
function mapMatrixValuesToRows(values) {
    if (values.length <= 1)
        return [];
    const headers = values[0].map((h) => String(h ?? '').trim());
    return values
        .slice(1)
        .filter((row) => row.some((cell) => String(cell ?? '').trim() !== ''))
        .map((row) => {
        const out = {};
        headers.forEach((key, idx) => {
            if (!key)
                return;
            const val = String(row[idx] ?? '').trim();
            if (out[key] === undefined || (out[key] === '' && val !== '')) {
                out[key] = val;
            }
        });
        return out;
    });
}
function normalizeHeaderKeyFn(header) {
    return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}
function resolveRowField(row, aliases) {
    const map = new Map();
    for (const [k, v] of Object.entries(row)) {
        map.set(normalizeHeaderKeyFn(k), String(v ?? '').trim());
    }
    for (const alias of aliases) {
        const val = map.get(alias);
        if (val !== undefined && val !== '')
            return val;
    }
    return '';
}
function normalizeSyncTrack(raw) {
    const cleaned = raw.trim().toLowerCase().replace(/[_\s]+/g, '-');
    if (cleaned === 'cybersecurity' || cleaned === 'cyber-security' || cleaned === 'cyber') {
        return 'cybersecurity';
    }
    if (cleaned === 'networking' || cleaned === 'network') {
        return 'networking';
    }
    if (cleaned === 'artificial-intelligence' ||
        cleaned === 'ai' ||
        cleaned === 'ai-ml' ||
        cleaned === 'aiml') {
        return 'artificial-intelligence';
    }
    return null;
}
function isValidSyncEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim().toLowerCase());
}
function fnv1aHexFn(input) {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
}
export const syncRegistrationsFromSource = onCall(async (request) => {
    if (!request.auth?.uid) {
        throw new HttpsError('unauthenticated', 'Organizer sign in required.');
    }
    await assertActiveOrganizer(request.auth.uid, ['super_admin', 'organizer']);
    const sourceLabel = String(request.data?.sourceLabel ?? 'synthetic_google_sheet').trim().slice(0, 80);
    const dryRun = Boolean(request.data?.dryRun);
    const isEmulatorRuntime = process.env.FUNCTIONS_EMULATOR === 'true';
    let rows = Array.isArray(request.data?.rows)
        ? request.data.rows
        : null;
    if (sourceLabel === 'live_google_sheet') {
        const apiKey = process.env.GOOGLE_SHEETS_API_KEY;
        if (!apiKey) {
            throw new HttpsError('failed-precondition', 'GOOGLE_SHEETS_API_KEY secret is not configured for live Google Sheets sync.');
        }
        const sheetId = String(request.data?.sheetId ?? GOOGLE_REGISTRATION_SHEET_ID).trim();
        const range = encodeURIComponent('Form Responses 1!A1:Z');
        const resp = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${range}?key=${encodeURIComponent(apiKey)}`);
        if (!resp.ok) {
            throw new HttpsError('unavailable', `Google Sheets API returned status ${resp.status}.`);
        }
        const json = (await resp.json());
        rows = mapMatrixValuesToRows(json.values ?? []);
    }
    if (!rows) {
        throw new HttpsError('invalid-argument', 'rows array is required.');
    }
    if (rows.length > 1000) {
        throw new HttpsError('invalid-argument', 'Maximum 1000 rows allowed per sync batch.');
    }
    await enforceRateLimit(`sync_${request.auth.uid}`, 10, 60_000);
    if (!isEmulatorRuntime) {
        const hasSyntheticMarkers = sourceLabel.toLowerCase().startsWith('synthetic') ||
            rows.some((r) => JSON.stringify(r).toLowerCase().includes('@example.test'));
        if (hasSyntheticMarkers) {
            throw new HttpsError('failed-precondition', 'Synthetic registration fixtures cannot be synchronized in production.');
        }
    }
    const simulateFailureAtIndex = typeof request.data?.simulateFailureAtIndex === 'number'
        ? request.data.simulateFailureAtIndex
        : -1;
    const actorEmail = request.auth.token.email ?? 'organizer';
    const startedAt = new Date().toISOString();
    const startedAtMs = Date.now();
    const lockRef = db.doc('portal_meta/sync_lock');
    // Prevent concurrent sync runs using a transactional lock
    await db.runTransaction(async (tx) => {
        const lockSnap = await tx.get(lockRef);
        const lockData = lockSnap.data();
        if (lockSnap.exists &&
            lockData?.inProgress === true &&
            typeof lockData.startedAtMs === 'number' &&
            startedAtMs - lockData.startedAtMs < 60_000) {
            throw new HttpsError('failed-precondition', 'A registration synchronization run is already in progress.');
        }
        tx.set(lockRef, {
            inProgress: true,
            ownerUid: request.auth.uid,
            startedAtMs,
            startedAt,
        });
    });
    const summary = {
        totalSourceRows: rows.length,
        newCount: 0,
        unchangedCount: 0,
        updatedCount: 0,
        conflictCount: 0,
        incompleteCount: 0,
        rejectedCount: 0,
        failedCount: 0,
    };
    const errors = [];
    try {
        const existingSnap = await db.collection('registrations').get();
        const existingDocs = existingSnap.docs.map((d) => ({
            id: d.id,
            data: d.data(),
        }));
        const seenEmails = new Map();
        const seenUtrs = new Map();
        for (const docItem of existingDocs) {
            const teamId = String(docItem.data.teamId ?? docItem.id);
            const members = Array.isArray(docItem.data.members) ? docItem.data.members : [];
            for (const m of members) {
                const em = String(m.email ?? '').trim().toLowerCase();
                if (em && !seenEmails.has(em))
                    seenEmails.set(em, teamId);
            }
            const utr = String(docItem.data.paymentUtr ?? '').trim().toUpperCase().replace(/\s+/g, '');
            if (utr && !seenUtrs.has(utr))
                seenUtrs.set(utr, teamId);
        }
        for (let i = 0; i < rows.length; i += 1) {
            const row = rows[i];
            try {
                if (simulateFailureAtIndex === i) {
                    throw new Error(`Simulated transient write error at row ${i + 1}`);
                }
                const teamName = resolveRowField(row, ['teamname', 'team']);
                const institution = resolveRowField(row, ['institution', 'college', 'university', 'collegeuniversity']) ||
                    'Unconfirmed Institution';
                const trackRaw = resolveRowField(row, ['track', 'domain', 'stream', 'category']);
                const trackSlug = normalizeSyncTrack(trackRaw);
                const leaderEmail = resolveRowField(row, ['leaderemail', 'teamleaderemail', 'email', 'emailaddress']).toLowerCase();
                const leaderName = resolveRowField(row, ['leadername', 'teamleadername', 'leadname']) || 'Team Leader';
                const leaderPhone = resolveRowField(row, [
                    'leaderphone',
                    'teamleaderphonenumber',
                    'phone',
                    'phonenumber',
                    'mobile',
                    'contactnumber',
                ]);
                const emergencyContact = resolveRowField(row, ['emergencycontact', 'emergencyphone', 'emergencynumber', 'guardianphone']);
                const branch = resolveRowField(row, ['branch', 'department', 'branchyear']);
                const yearOfStudy = resolveRowField(row, ['yearofstudy', 'year', 'semester']);
                const teamSizeStr = resolveRowField(row, ['teamsize', 'memberscount', 'size']);
                const declaredTeamSize = teamSizeStr ? Number(teamSizeStr.match(/\d+/)?.[0]) : undefined;
                const feeStr = resolveRowField(row, ['totalfeeinr', 'totalregistrationfee', 'totalfee', 'fee', 'amountpaid']);
                const totalFeeInr = feeStr && /[0-9]/.test(feeStr) ? Number(feeStr.replace(/[^0-9.]/g, '')) : undefined;
                const paymentUtr = resolveRowField(row, [
                    'paymentutr',
                    'utr',
                    'upitransactionid',
                    'upitransactionidutr',
                    'transactionid',
                    'utrnumber',
                ])
                    .toUpperCase()
                    .replace(/\s+/g, '');
                const paymentScreenshotUrl = resolveRowField(row, [
                    'paymentscreenshoturl',
                    'paymentscreenshot',
                    'screenshotlink',
                    'drivelink',
                ]);
                const declRaw = resolveRowField(row, ['declarationaccepted', 'declaration']).toLowerCase();
                const declarationAccepted = declRaw
                    ? ['yes', 'true', '1', 'accepted', 'i agree', 'agree'].includes(declRaw)
                    : undefined;
                let registrationRef = resolveRowField(row, ['registrationref', 'ref', 'registrationid', 'responseid']);
                let teamId = resolveRowField(row, ['teamid', 'teamcode']);
                if (!teamName || !trackSlug || !isValidSyncEmail(leaderEmail)) {
                    summary.rejectedCount += 1;
                    continue;
                }
                const hashBase = fnv1aHexFn(`${leaderEmail}:${teamName.toLowerCase()}`).toUpperCase().slice(0, 6);
                if (!teamId)
                    teamId = `TEAM-${hashBase}`;
                if (!registrationRef)
                    registrationRef = `REG-2027-${teamId.replace(/^TEAM-/, '')}`;
                const extraMembers = [];
                const extraEmailsRaw = resolveRowField(row, ['memberemails', 'additionalmemberemails', 'teammates']);
                if (extraEmailsRaw) {
                    for (const em of extraEmailsRaw.split(/[;,]/)) {
                        const norm = em.trim().toLowerCase();
                        if (norm && norm !== leaderEmail) {
                            extraMembers.push({ email: norm, fullName: `Member ${extraMembers.length + 2}` });
                        }
                    }
                }
                for (const slot of [2, 3, 4]) {
                    const mEmail = resolveRowField(row, [`member${slot}email`, `teammate${slot}email`]).toLowerCase();
                    const mName = resolveRowField(row, [`member${slot}name`, `teammate${slot}name`]);
                    if (mEmail && mEmail !== leaderEmail && !extraMembers.some((m) => m.email === mEmail)) {
                        extraMembers.push({ email: mEmail, fullName: mName || `Member ${slot}` });
                    }
                }
                if (extraMembers.some((m) => !isValidSyncEmail(m.email)) || 1 + extraMembers.length > 4) {
                    summary.rejectedCount += 1;
                    continue;
                }
                const members = [
                    {
                        email: leaderEmail,
                        fullName: leaderName,
                        isLeader: true,
                        requiresVerification: true,
                        ...(leaderPhone ? { phone: leaderPhone } : {}),
                        college: institution,
                        ...(branch ? { branch } : {}),
                        ...(yearOfStudy ? { yearOfStudy } : {}),
                    },
                    ...extraMembers.map((m) => ({
                        email: m.email,
                        fullName: m.fullName,
                        isLeader: false,
                        requiresVerification: true,
                        college: institution,
                    })),
                ];
                const expectedFeeInr = members.length * SYNC_FEE_PER_PARTICIPANT_INR;
                const reviewFlags = [];
                let duplicateOfTeamId;
                for (const m of members) {
                    const priorTeam = seenEmails.get(m.email);
                    if (priorTeam && priorTeam !== teamId) {
                        if (!reviewFlags.includes('duplicate_email'))
                            reviewFlags.push('duplicate_email');
                        if (!duplicateOfTeamId)
                            duplicateOfTeamId = priorTeam;
                    }
                    else {
                        seenEmails.set(m.email, teamId);
                    }
                }
                if (paymentUtr) {
                    const priorUtrTeam = seenUtrs.get(paymentUtr);
                    if (priorUtrTeam && priorUtrTeam !== teamId) {
                        reviewFlags.push('repeated_utr');
                        if (!duplicateOfTeamId)
                            duplicateOfTeamId = priorUtrTeam;
                    }
                    else {
                        seenUtrs.set(paymentUtr, teamId);
                    }
                }
                else {
                    reviewFlags.push('missing_utr');
                }
                if (!paymentScreenshotUrl)
                    reviewFlags.push('missing_screenshot');
                if (!leaderPhone)
                    reviewFlags.push('missing_phone');
                if (declarationAccepted === false)
                    reviewFlags.push('declaration_missing');
                if (declaredTeamSize !== undefined && declaredTeamSize !== members.length) {
                    reviewFlags.push('size_mismatch');
                }
                if (totalFeeInr !== undefined && totalFeeInr !== expectedFeeInr) {
                    reviewFlags.push('fee_mismatch');
                }
                const isIncomplete = reviewFlags.some((f) => ['missing_utr', 'missing_screenshot', 'missing_phone', 'declaration_missing', 'size_mismatch'].includes(f));
                if (isIncomplete)
                    summary.incompleteCount += 1;
                const sourceId = `ref:${registrationRef.toUpperCase()}`;
                const sourceFingerprint = fnv1aHexFn(JSON.stringify({
                    teamName: teamName.trim(),
                    institution: institution.trim(),
                    trackSlug,
                    leaderName: leaderName.trim(),
                    leaderEmail,
                    leaderPhone: leaderPhone.trim(),
                    branch: branch.trim(),
                    yearOfStudy: yearOfStudy.trim(),
                    declaredTeamSize: declaredTeamSize ?? members.length,
                    totalFeeInr: totalFeeInr ?? null,
                    paymentUtr,
                    paymentScreenshotUrl: paymentScreenshotUrl.trim(),
                    declarationAccepted: declarationAccepted ?? null,
                    members: members
                        .map((m) => `${m.email}:${m.fullName.trim()}:${m.isLeader ? '1' : '0'}`)
                        .sort(),
                }));
                const existing = existingDocs.find((d) => {
                    const dt = d.data;
                    return (dt.sourceId === sourceId ||
                        String(dt.registrationRef ?? '').toUpperCase() === registrationRef.toUpperCase() ||
                        String(dt.teamId ?? '').toUpperCase() === teamId.toUpperCase());
                });
                const nowIso = new Date().toISOString();
                const computedPayStatus = reviewFlags.includes('repeated_utr') || reviewFlags.includes('fee_mismatch')
                    ? 'flagged'
                    : paymentUtr && paymentScreenshotUrl
                        ? 'pending'
                        : 'unverified';
                if (!existing) {
                    summary.newCount += 1;
                    if (!dryRun) {
                        const newPayload = {
                            registrationRef,
                            teamId,
                            teamName,
                            institution,
                            trackSlug,
                            leaderEmail,
                            leaderName,
                            ...(leaderPhone ? { leaderPhone } : {}),
                            ...(emergencyContact ? { emergencyContact } : {}),
                            college: institution,
                            ...(branch ? { branch } : {}),
                            ...(yearOfStudy ? { yearOfStudy } : {}),
                            declaredTeamSize: declaredTeamSize ?? members.length,
                            members,
                            status: 'received',
                            paymentVerificationStatus: computedPayStatus,
                            expectedFeeInr,
                            ...(totalFeeInr !== undefined ? { totalFeeInr } : {}),
                            ...(paymentUtr ? { paymentUtr } : {}),
                            ...(paymentScreenshotUrl ? { paymentScreenshotUrl } : {}),
                            ...(declarationAccepted !== undefined ? { declarationAccepted } : {}),
                            registrationSource: sourceLabel,
                            importedAt: nowIso,
                            reviewFlags,
                            isIncomplete,
                            ...(duplicateOfTeamId ? { duplicateOfTeamId } : {}),
                            sourceId,
                            sourceFingerprint,
                            lastSyncedAt: nowIso,
                            syncConflict: false,
                            createdAt: nowIso,
                            updatedAt: nowIso,
                        };
                        const createdRef = await db.collection('registrations').add(newPayload);
                        existingDocs.push({ id: createdRef.id, data: newPayload });
                    }
                }
                else if (existing.data.sourceFingerprint === sourceFingerprint) {
                    summary.unchangedCount += 1;
                }
                else {
                    const organizerReviewed = existing.data.status === 'confirmed' ||
                        existing.data.paymentVerificationStatus === 'verified';
                    if (organizerReviewed) {
                        summary.conflictCount += 1;
                        if (!dryRun) {
                            const mergedFlags = Array.from(new Set([
                                ...(Array.isArray(existing.data.reviewFlags) ? existing.data.reviewFlags : []),
                                'source_modified_after_review',
                            ]));
                            await db.doc(`registrations/${existing.id}`).update({
                                syncConflict: true,
                                syncConflictNote: `Source response changed at ${nowIso}; organizer approval/payment status preserved.`,
                                reviewFlags: mergedFlags,
                                lastSyncedAt: nowIso,
                                updatedAt: nowIso,
                            });
                        }
                    }
                    else {
                        summary.updatedCount += 1;
                        if (!dryRun) {
                            await db.doc(`registrations/${existing.id}`).update({
                                teamName,
                                institution,
                                trackSlug,
                                leaderName,
                                ...(leaderPhone ? { leaderPhone } : {}),
                                ...(emergencyContact ? { emergencyContact } : {}),
                                college: institution,
                                ...(branch ? { branch } : {}),
                                ...(yearOfStudy ? { yearOfStudy } : {}),
                                declaredTeamSize: declaredTeamSize ?? members.length,
                                members,
                                expectedFeeInr,
                                ...(totalFeeInr !== undefined ? { totalFeeInr } : {}),
                                ...(paymentUtr ? { paymentUtr } : {}),
                                ...(paymentScreenshotUrl ? { paymentScreenshotUrl } : {}),
                                ...(declarationAccepted !== undefined ? { declarationAccepted } : {}),
                                reviewFlags,
                                isIncomplete,
                                ...(duplicateOfTeamId ? { duplicateOfTeamId } : {}),
                                sourceId,
                                sourceFingerprint,
                                lastSyncedAt: nowIso,
                                updatedAt: nowIso,
                            });
                        }
                    }
                }
            }
            catch (rowErr) {
                summary.failedCount += 1;
                errors.push(rowErr instanceof Error ? rowErr.message : `Row ${i + 1} failed`);
            }
        }
        const completedAt = new Date().toISOString();
        const runStatus = summary.failedCount > 0 ? 'partial_failure' : 'completed';
        const runRef = await db.collection('sync_runs').add({
            sourceLabel,
            mode: dryRun ? 'preview' : 'sync',
            status: runStatus,
            triggeredByUid: request.auth.uid,
            triggeredByEmail: actorEmail,
            startedAt,
            completedAt,
            summary,
            ...(errors.length > 0 ? { errorSummary: errors.slice(0, 5).join('; ') } : {}),
        });
        await db.collection('audit_logs').add({
            actorUid: request.auth.uid,
            actorEmail,
            action: dryRun ? 'preview_registration_sync' : 'sync_registrations',
            targetCollection: 'sync_runs',
            targetId: runRef.id,
            summary: `${dryRun ? 'Previewed' : 'Synced'} ${sourceLabel}: ${summary.newCount} new, ${summary.unchangedCount} unchanged, ${summary.updatedCount} updated, ${summary.conflictCount} conflict, ${summary.failedCount} failed`,
            createdAt: completedAt,
        });
        return {
            runId: runRef.id,
            status: runStatus,
            summary,
            errors: errors.slice(0, 5),
        };
    }
    finally {
        await lockRef.set({
            inProgress: false,
            ownerUid: request.auth.uid,
            releasedAt: new Date().toISOString(),
        });
    }
});
