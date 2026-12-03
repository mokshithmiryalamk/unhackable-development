import type { User } from 'firebase/auth';
import { getFirebaseRuntime, isFirebaseModeEnabled } from '@/services/firebaseClient';
import type {
  AuditLogEntry,
  OrganizerRecord,
  PortalSnapshot,
  SupportInternalNote,
} from '@/types/portal';

export interface AdminSessionState {
  user: User | null;
  organizer: OrganizerRecord | null;
  isAuthorized: boolean;
}

export const adminService = {
  isBackendConfigured(): boolean {
    return isFirebaseModeEnabled();
  },

  subscribeAuth(callback: (state: AdminSessionState) => void): () => void {
    if (!isFirebaseModeEnabled()) {
      callback({ user: null, organizer: null, isAuthorized: false });
      return () => {};
    }

    let cancelled = false;
    let unsubAuth: (() => void) | null = null;

    void (async () => {
      const runtime = await getFirebaseRuntime();
      if (!runtime || cancelled) return;

      const [{ onAuthStateChanged }, { doc, getDoc }] = await Promise.all([
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);

      unsubAuth = onAuthStateChanged(runtime.auth, async (user) => {
        if (!user) {
          callback({ user: null, organizer: null, isAuthorized: false });
          return;
        }

        try {
          const orgSnap = await getDoc(doc(runtime.db, 'organizers', user.uid));
          if (orgSnap.exists()) {
            const data = orgSnap.data() as Omit<OrganizerRecord, 'uid'>;
            const organizer: OrganizerRecord = { uid: orgSnap.id, ...data };
            const isAuthorized =
              organizer.active === true &&
              ['super_admin', 'organizer', 'editor', 'volunteer'].includes(organizer.role);
            callback({ user, organizer, isAuthorized });
            return;
          }
        } catch {
          // Unauthorized or Firestore unavailable.
        }

        callback({ user, organizer: null, isAuthorized: false });
      });
    })();

    return () => {
      cancelled = true;
      unsubAuth?.();
    };
  },

  async login(email: string, password: string): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) {
      throw new Error(
        'Firebase Authentication is not configured. Set VITE_DATA_SOURCE_MODE=emulator or firebase in .env.local.',
      );
    }
    const { signInWithEmailAndPassword } = await import('firebase/auth');
    await signInWithEmailAndPassword(runtime.auth, email, password);
  },

  async logout(): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return;
    const { signOut } = await import('firebase/auth');
    await signOut(runtime.auth);
  },

  async recordAudit(entry: Omit<AuditLogEntry, 'id' | 'createdAt'>): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return;
    const { addDoc, collection } = await import('firebase/firestore');
    await addDoc(collection(runtime.db, 'audit_logs'), {
      ...entry,
      createdAt: new Date().toISOString(),
    });
  },

  async updatePortalMeta(
    patch: Partial<
      Pick<
        PortalSnapshot,
        | 'event'
        | 'registration'
        | 'certificates'
        | 'timer'
        | 'display'
        | 'sectionVisibility'
        | 'venue'
        | 'contact'
        | 'tracks'
        | 'prizes'
        | 'highlights'
        | 'faqs'
      >
    >,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
    const { doc, setDoc } = await import('firebase/firestore');

    await setDoc(
      doc(runtime.db, 'portal_meta', 'public'),
      {
        ...patch,
        lastUpdatedAt: new Date().toISOString(),
      },
      { merge: true },
    );

    await this.recordAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'update_portal_meta',
      targetCollection: 'portal_meta',
      targetId: 'public',
      summary,
    });
  },

  async listCollection<T>(collectionName: string): Promise<T[]> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return [];
    const { collection, getDocs } = await import('firebase/firestore');
    const snap = await getDocs(collection(runtime.db, collectionName));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
  },

  async createItem(
    collectionName: string,
    data: Record<string, unknown>,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<string> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
    const { addDoc, collection } = await import('firebase/firestore');
    const ref = await addDoc(collection(runtime.db, collectionName), data);
    await this.recordAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'create',
      targetCollection: collectionName,
      targetId: ref.id,
      summary,
    });
    return ref.id;
  },

  async setNamedItem(
    collectionName: string,
    id: string,
    data: Record<string, unknown>,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(runtime.db, collectionName, id), data, { merge: true });
    await this.recordAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'upsert',
      targetCollection: collectionName,
      targetId: id,
      summary,
    });
  },

  async updateItem(
    collectionName: string,
    id: string,
    data: Record<string, unknown>,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
    const { doc, updateDoc } = await import('firebase/firestore');
    await updateDoc(doc(runtime.db, collectionName, id), data);
    await this.recordAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'update',
      targetCollection: collectionName,
      targetId: id,
      summary,
    });
  },

  async deleteItem(
    collectionName: string,
    id: string,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
    const { deleteDoc, doc } = await import('firebase/firestore');
    await deleteDoc(doc(runtime.db, collectionName, id));
    await this.recordAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'delete',
      targetCollection: collectionName,
      targetId: id,
      summary,
    });
  },

  async listAuditLogs(maxEntries = 30): Promise<AuditLogEntry[]> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return [];
    const { collection, getDocs, limit, orderBy, query } = await import(
      'firebase/firestore'
    );
    const q = query(
      collection(runtime.db, 'audit_logs'),
      orderBy('createdAt', 'desc'),
      limit(maxEntries),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AuditLogEntry);
  },

  async listTicketInternalNotes(ticketId: string): Promise<SupportInternalNote[]> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) return [];
    const { collection, getDocs, orderBy, query } = await import('firebase/firestore');
    const q = query(
      collection(runtime.db, 'support_tickets', ticketId, 'internal_notes'),
      orderBy('createdAt', 'asc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as SupportInternalNote);
  },

  async addTicketInternalNote(
    ticketId: string,
    body: string,
    actor: { uid: string; email: string },
  ): Promise<void> {
    const runtime = await getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
    const { addDoc, collection } = await import('firebase/firestore');
    await addDoc(collection(runtime.db, 'support_tickets', ticketId, 'internal_notes'), {
      authorUid: actor.uid,
      authorEmail: actor.email,
      body,
      createdAt: new Date().toISOString(),
    });
    await this.recordAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'add_internal_note',
      targetCollection: 'support_tickets',
      targetId: ticketId,
      summary: `Added internal organizer note on ticket ${ticketId}`,
    });
  },
};
