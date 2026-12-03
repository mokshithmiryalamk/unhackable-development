import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  limit,
} from 'firebase/firestore';
import { getFirebaseRuntime } from '@/services/firebaseClient';
import type {
  AuditLogEntry,
  OrganizerRecord,
  PortalSnapshot,
} from '@/types/portal';

export interface AdminSessionState {
  user: User | null;
  organizer: OrganizerRecord | null;
  isAuthorized: boolean;
}

export const adminService = {
  isBackendConfigured(): boolean {
    return getFirebaseRuntime() !== null;
  },

  subscribeAuth(callback: (state: AdminSessionState) => void): () => void {
    const runtime = getFirebaseRuntime();
    if (!runtime) {
      callback({ user: null, organizer: null, isAuthorized: false });
      return () => {};
    }

    return onAuthStateChanged(runtime.auth, async (user) => {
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
            ['super_admin', 'organizer', 'editor'].includes(organizer.role);
          callback({ user, organizer, isAuthorized });
          return;
        }
      } catch {
        // Unauthorized or Firestore unavailable.
      }

      callback({ user, organizer: null, isAuthorized: false });
    });
  },

  async login(email: string, password: string): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime) {
      throw new Error(
        'Firebase Authentication is not configured. Set VITE_DATA_SOURCE_MODE=emulator or firebase in .env.local.',
      );
    }
    await signInWithEmailAndPassword(runtime.auth, email, password);
  },

  async logout(): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime) return;
    await signOut(runtime.auth);
  },

  async recordAudit(entry: Omit<AuditLogEntry, 'id' | 'createdAt'>): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime) return;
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
        | 'timer'
        | 'display'
        | 'sectionVisibility'
        | 'venue'
        | 'contact'
        | 'tracks'
        | 'prizes'
      >
    >,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');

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
    const runtime = getFirebaseRuntime();
    if (!runtime) return [];
    const snap = await getDocs(collection(runtime.db, collectionName));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
  },

  async createItem(
    collectionName: string,
    data: Record<string, unknown>,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<string> {
    const runtime = getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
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

  async updateItem(
    collectionName: string,
    id: string,
    data: Record<string, unknown>,
    actor: { uid: string; email: string },
    summary: string,
  ): Promise<void> {
    const runtime = getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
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
    const runtime = getFirebaseRuntime();
    if (!runtime) throw new Error('Firebase backend is not configured.');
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
    const runtime = getFirebaseRuntime();
    if (!runtime) return [];
    const q = query(
      collection(runtime.db, 'audit_logs'),
      orderBy('createdAt', 'desc'),
      limit(maxEntries),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AuditLogEntry);
  },
};
