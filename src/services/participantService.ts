import type { User } from 'firebase/auth';
import { cacheService } from '@/services/cacheService';
import { getFirebaseFunctions, getFirebaseRuntime, isFirebaseModeEnabled } from '@/services/firebaseClient';
import type {
  AnnouncementAcknowledgement,
  AnnouncementItem,
  ParticipantPass,
  ProfileCorrectionRequest,
  SupportMessage,
  SupportTicket,
  SupportTicketCategory,
  TeamMemberRecord,
  TeamRecord,
} from '@/types/portal';

export interface ParticipantSessionState {
  user: User | null;
  member: TeamMemberRecord | null;
  team: TeamRecord | null;
  pass: ParticipantPass | null;
  isActivated: boolean;
}

export const participantService = {
  isBackendConfigured(): boolean {
    return isFirebaseModeEnabled();
  },

  subscribeSession(
    callback: (state: ParticipantSessionState) => void,
  ): () => void {
    if (!isFirebaseModeEnabled()) {
      callback({
        user: null,
        member: null,
        team: null,
        pass: null,
        isActivated: false,
      });
      return () => {};
    }

    let cancelled = false;
    let unsubAuth: (() => void) | null = null;
    let unsubTeam: (() => void) | null = null;
    let unsubPass: (() => void) | null = null;

    const cleanupDocListeners = () => {
      unsubTeam?.();
      unsubPass?.();
      unsubTeam = null;
      unsubPass = null;
    };

    void (async () => {
      const runtime = await getFirebaseRuntime();
      if (!runtime || cancelled) return;
      const [{ onAuthStateChanged }, { doc, getDoc, onSnapshot }] = await Promise.all([
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);

      unsubAuth = onAuthStateChanged(runtime.auth, async (user) => {
        cleanupDocListeners();

        if (!user) {
          callback({
            user: null,
            member: null,
            team: null,
            pass: null,
            isActivated: false,
          });
          return;
        }

        try {
          const memberSnap = await getDoc(doc(runtime.db, 'team_members', user.uid));
          if (!memberSnap.exists()) {
            callback({
              user,
              member: null,
              team: null,
              pass: null,
              isActivated: false,
            });
            return;
          }

          const member = memberSnap.data() as TeamMemberRecord;
          if (member.activationStatus !== 'active') {
            callback({
              user,
              member,
              team: null,
              pass: null,
              isActivated: false,
            });
            return;
          }

          let latestTeam: TeamRecord | null = null;
          let latestPass: ParticipantPass | null = null;

          const emit = () => {
            callback({
              user,
              member,
              team: latestTeam,
              pass: latestPass,
              isActivated: true,
            });
          };

          unsubTeam = onSnapshot(doc(runtime.db, 'teams', member.teamId), (snap) => {
            latestTeam = snap.exists() ? (snap.data() as TeamRecord) : null;
            emit();
          });

          unsubPass = onSnapshot(doc(runtime.db, 'participant_passes', user.uid), (snap) => {
            latestPass = snap.exists() ? (snap.data() as ParticipantPass) : null;
            emit();
          });
        } catch {
          callback({
            user,
            member: null,
            team: null,
            pass: null,
            isActivated: false,
          });
        }
      });
    })();

    return () => {
      cancelled = true;
      cleanupDocListeners();
      unsubAuth?.();
    };
  },

  async registerAndSendVerification(email: string, password: string): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) {
      throw new Error('Firebase Authentication is not configured.');
    }
    const { createUserWithEmailAndPassword, sendEmailVerification } = await import(
      'firebase/auth'
    );
    const cred = await createUserWithEmailAndPassword(runtime.auth, email.trim(), password);
    await sendEmailVerification(cred.user);
  },

  async resendVerification(): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime?.auth.currentUser) throw new Error('Sign in required.');
    const { sendEmailVerification } = await import('firebase/auth');
    await sendEmailVerification(runtime.auth.currentUser);
  },

  async activateAfterVerification(): Promise<{ teamId: string; isLeader: boolean }> {
    const runtime = await getFirebaseRuntime();
    if (!runtime?.auth.currentUser) throw new Error('Sign in required.');
    await runtime.auth.currentUser.reload();
    if (!runtime.auth.currentUser.emailVerified) {
      throw new Error('Please verify your email address before activating.');
    }
    // Force-refresh ID token so Cloud Functions see the updated email_verified claim immediately.
    await runtime.auth.currentUser.getIdToken(true);
    const functions = await getFirebaseFunctions();
    if (!functions) throw new Error('Firebase Functions is not configured.');
    const { httpsCallable } = await import('firebase/functions');
    const fn = httpsCallable<undefined, { activated: boolean; teamId: string; isLeader: boolean }>(
      functions,
      'activateParticipantAccount',
    );
    const res = await fn();
    return { teamId: res.data.teamId, isLeader: res.data.isLeader };
  },

  async login(email: string, password: string): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) {
      throw new Error('Firebase Authentication is not configured.');
    }
    const { signInWithEmailAndPassword } = await import('firebase/auth');
    await signInWithEmailAndPassword(runtime.auth, email.trim(), password);
  },

  async sendPasswordReset(email: string): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) {
      throw new Error('Firebase Authentication is not configured.');
    }
    const { sendPasswordResetEmail } = await import('firebase/auth');
    await sendPasswordResetEmail(runtime.auth, email.trim());
  },

  async logout(): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (runtime) {
      const { signOut } = await import('firebase/auth');
      await signOut(runtime.auth);
    }
    cacheService.clear();
  },

  async updateTeamProfileLeaderOnly(
    teamId: string,
    patch: { projectTitle?: string; githubOrRepoNote?: string; profileCompleted?: boolean },
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase is not configured.');
    const { doc, updateDoc } = await import('firebase/firestore');
    await updateDoc(doc(runtime.db, 'teams', teamId), {
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  },

  async submitCorrectionRequest(
    req: Omit<ProfileCorrectionRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase is not configured.');
    const { addDoc, collection } = await import('firebase/firestore');
    const now = new Date().toISOString();
    await addDoc(collection(runtime.db, 'profile_corrections'), {
      ...req,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });
  },

  async listMyTickets(uid: string): Promise<SupportTicket[]> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return [];
    const { collection, getDocs, query, where } = await import('firebase/firestore');
    const q = query(
      collection(runtime.db, 'support_tickets'),
      where('createdByUid', '==', uid),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as SupportTicket);
  },

  async createSupportTicket(params: {
    uid: string;
    email: string;
    teamId?: string;
    isTeamShared: boolean;
    category: SupportTicketCategory;
    subject: string;
    description: string;
  }): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase is not configured.');
    const { addDoc, collection } = await import('firebase/firestore');
    const now = new Date().toISOString();
    const ticketCode = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
    await addDoc(collection(runtime.db, 'support_tickets'), {
      ticketCode,
      createdByUid: params.uid,
      createdByEmail: params.email,
      teamId: params.teamId ?? null,
      isTeamShared: params.isTeamShared,
      category: params.category,
      priority: 'normal',
      subject: params.subject.trim(),
      description: params.description.trim(),
      status: 'open',
      messages: [],
      createdAt: now,
      updatedAt: now,
    });
  },

  async replyToSupportTicket(
    ticketId: string,
    senderUid: string,
    senderEmail: string,
    existingMessages: SupportMessage[],
    body: string,
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase is not configured.');
    const { doc, updateDoc } = await import('firebase/firestore');
    const now = new Date().toISOString();
    const nextMessages: SupportMessage[] = [
      ...existingMessages,
      {
        id: `msg-${Date.now()}`,
        senderUid,
        senderEmail,
        senderRole: 'participant',
        body: body.trim(),
        createdAt: now,
      },
    ];
    await updateDoc(doc(runtime.db, 'support_tickets', ticketId), {
      messages: nextMessages,
      updatedAt: now,
    });
  },

  async listTargetedAnnouncements(teamId: string): Promise<AnnouncementItem[]> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return [];
    const { collection, getDocs, query, where } = await import('firebase/firestore');
    const [partSnap, teamSnap] = await Promise.all([
      getDocs(
        query(
          collection(runtime.db, 'announcements'),
          where('published', '==', true),
          where('audience', 'in', ['participants', 'track']),
        ),
      ),
      getDocs(
        query(
          collection(runtime.db, 'announcements'),
          where('published', '==', true),
          where('audience', '==', 'team'),
          where('targetTeamId', '==', teamId),
        ),
      ),
    ]);
    const map = new Map<string, AnnouncementItem>();
    for (const d of [...partSnap.docs, ...teamSnap.docs]) {
      map.set(d.id, { id: d.id, ...d.data() } as AnnouncementItem);
    }
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async listMyAcknowledgements(uid: string): Promise<AnnouncementAcknowledgement[]> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return [];
    const { collection, getDocs, query, where } = await import('firebase/firestore');
    const snap = await getDocs(
      query(collection(runtime.db, 'announcement_acknowledgements'), where('uid', '==', uid)),
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AnnouncementAcknowledgement);
  },

  async acknowledgeAnnouncement(params: {
    announcementId: string;
    revisionUpdatedAt: string;
    uid: string;
    email: string;
    teamId: string;
  }): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase is not configured.');
    const { doc, setDoc } = await import('firebase/firestore');
    const docId = `${params.announcementId}_${params.uid}`;
    await setDoc(
      doc(runtime.db, 'announcement_acknowledgements', docId),
      {
        announcementId: params.announcementId,
        uid: params.uid,
        email: params.email,
        teamId: params.teamId,
        revisionUpdatedAt: params.revisionUpdatedAt,
        acknowledgedAt: new Date().toISOString(),
      },
      { merge: true },
    );
  },
};
