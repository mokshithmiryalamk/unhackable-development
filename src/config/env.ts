export type DataSourceMode = 'local' | 'emulator' | 'firebase';

const rawMode = import.meta.env.VITE_DATA_SOURCE_MODE;
const rawPublicUrl = import.meta.env.VITE_PUBLIC_SITE_URL;

export const appEnv = {
  dataSourceMode: (rawMode === 'firebase' || rawMode === 'emulator'
    ? rawMode
    : 'local') as DataSourceMode,
  publicSiteUrl:
    typeof rawPublicUrl === 'string' && rawPublicUrl.trim().length > 0
      ? rawPublicUrl.trim().replace(/\/+$/, '')
      : null,
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? '',
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY ?? '',
  },
  emulator: {
    firestoreHost: import.meta.env.VITE_FIRESTORE_EMULATOR_HOST ?? '127.0.0.1',
    firestorePort: Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT ?? 8080),
    authUrl: import.meta.env.VITE_AUTH_EMULATOR_URL ?? 'http://127.0.0.1:9099',
    functionsHost: import.meta.env.VITE_FUNCTIONS_EMULATOR_HOST ?? '127.0.0.1',
    functionsPort: Number(import.meta.env.VITE_FUNCTIONS_EMULATOR_PORT ?? 5001),
  },
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  isReviewMode: import.meta.env.VITE_REVIEW_MODE === 'true',
} as const;

export function hasFirebaseWebConfig(): boolean {
  return Boolean(
    appEnv.firebase.apiKey &&
      appEnv.firebase.authDomain &&
      appEnv.firebase.projectId &&
      appEnv.firebase.appId,
  );
}
