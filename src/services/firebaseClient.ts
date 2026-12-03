import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  type Auth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import { appEnv, hasFirebaseWebConfig } from '@/config/env';

interface FirebaseRuntime {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  isEmulator: boolean;
}

let cachedRuntime: FirebaseRuntime | null = null;
let emulatorConnected = false;

/**
 * Initializes Firebase Auth & Firestore only when mode is "emulator" or "firebase"
 * and valid configuration (or emulator mode) is active.
 */
export function getFirebaseRuntime(): FirebaseRuntime | null {
  if (cachedRuntime) {
    return cachedRuntime;
  }

  if (appEnv.dataSourceMode === 'local') {
    return null;
  }

  const isEmulator = appEnv.dataSourceMode === 'emulator';
  if (!isEmulator && !hasFirebaseWebConfig()) {
    return null;
  }

  const config = isEmulator
    ? {
        apiKey: appEnv.firebase.apiKey || 'demo-unhackable-emulator-key',
        authDomain: appEnv.firebase.authDomain || 'demo-unhackable.firebaseapp.com',
        projectId: appEnv.firebase.projectId || 'demo-unhackable-2027',
        appId: appEnv.firebase.appId || '1:000000000000:web:unhackable2027',
      }
    : {
        apiKey: appEnv.firebase.apiKey,
        authDomain: appEnv.firebase.authDomain,
        projectId: appEnv.firebase.projectId,
        storageBucket: appEnv.firebase.storageBucket || undefined,
        messagingSenderId: appEnv.firebase.messagingSenderId || undefined,
        appId: appEnv.firebase.appId,
        measurementId: appEnv.firebase.measurementId || undefined,
      };

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);

  if (isEmulator && !emulatorConnected) {
    connectAuthEmulator(auth, appEnv.emulator.authUrl, { disableWarnings: true });
    connectFirestoreEmulator(
      db,
      appEnv.emulator.firestoreHost,
      appEnv.emulator.firestorePort,
    );
    emulatorConnected = true;
  }

  cachedRuntime = { app, auth, db, isEmulator };
  return cachedRuntime;
}
