import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { Functions } from 'firebase/functions';
import { appEnv, hasFirebaseWebConfig } from '@/config/env';

export interface FirebaseRuntime {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  isEmulator: boolean;
}

let cachedRuntime: FirebaseRuntime | null = null;
let cachedFunctions: Functions | null = null;
let emulatorConnected = false;
let functionsEmulatorConnected = false;

export function isFirebaseModeEnabled(): boolean {
  if (appEnv.dataSourceMode === 'local') return false;
  if (appEnv.dataSourceMode === 'emulator') return true;
  return hasFirebaseWebConfig();
}

/**
 * Dynamically imports Firebase SDK modules only when emulator or remote mode is active,
 * keeping the initial public bundle lightweight in local mode and before auth/db calls.
 */
export async function getFirebaseRuntime(): Promise<FirebaseRuntime | null> {
  if (cachedRuntime) {
    return cachedRuntime;
  }

  if (!isFirebaseModeEnabled()) {
    return null;
  }

  const isEmulator = appEnv.dataSourceMode === 'emulator';

  const [{ initializeApp, getApps }, { getAuth, connectAuthEmulator }, { getFirestore, connectFirestoreEmulator }] =
    await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);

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

export async function getFirebaseFunctions(): Promise<Functions | null> {
  if (cachedFunctions) {
    return cachedFunctions;
  }

  const runtime = await getFirebaseRuntime();
  if (!runtime) {
    return null;
  }

  const { connectFunctionsEmulator, getFunctions } = await import('firebase/functions');
  const functions = getFunctions(runtime.app);

  if (runtime.isEmulator && !functionsEmulatorConnected) {
    connectFunctionsEmulator(
      functions,
      appEnv.emulator.functionsHost,
      appEnv.emulator.functionsPort,
    );
    functionsEmulatorConnected = true;
  }

  cachedFunctions = functions;
  return cachedFunctions;
}
