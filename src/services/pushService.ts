import { appEnv } from '@/config/env';
import { getFirebaseRuntime, isFirebaseModeEnabled } from '@/services/firebaseClient';

const PUSH_PREF_KEY = 'unhackable_2027_push_subscribed';

export interface PushStatus {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  subscribed: boolean;
  fcmConfigured: boolean;
  token?: string;
}

export const pushService = {
  async getStatus(): Promise<PushStatus> {
    const hasNotificationApi =
      typeof window !== 'undefined' &&
      'Notification' in window &&
      'serviceWorker' in navigator;

    let fcmSupported = false;
    if (hasNotificationApi && isFirebaseModeEnabled()) {
      const { isSupported } = await import('firebase/messaging');
      fcmSupported = await isSupported().catch(() => false);
    }

    const fcmConfigured = Boolean(isFirebaseModeEnabled() && appEnv.firebase.vapidKey);
    let subscribed: boolean;

    try {
      subscribed = window.localStorage.getItem(PUSH_PREF_KEY) === 'true';
    } catch {
      subscribed = false;
    }

    return {
      supported: hasNotificationApi && (fcmSupported || !isFirebaseModeEnabled()),
      permission: hasNotificationApi ? Notification.permission : 'unsupported',
      subscribed,
      fcmConfigured,
    };
  },

  async subscribe(): Promise<PushStatus> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return this.getStatus();
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return this.getStatus();
    }

    let token: string | undefined;

    if (isFirebaseModeEnabled() && appEnv.firebase.vapidKey) {
      try {
        const runtime = await getFirebaseRuntime();
        const { getMessaging, getToken, isSupported } = await import(
          'firebase/messaging'
        );
        if (runtime && (await isSupported().catch(() => false))) {
          const registration = await navigator.serviceWorker.ready;
          const messaging = getMessaging(runtime.app);
          token = await getToken(messaging, {
            vapidKey: appEnv.firebase.vapidKey,
            serviceWorkerRegistration: registration,
          });
        }
      } catch {
        // Fallback to local permission status when VAPID/SW is pending deployment.
      }
    }

    try {
      window.localStorage.setItem(PUSH_PREF_KEY, 'true');
    } catch {
      // Ignore storage errors.
    }

    const status = await this.getStatus();
    return { ...status, subscribed: true, token };
  },

  async unsubscribe(): Promise<PushStatus> {
    try {
      window.localStorage.setItem(PUSH_PREF_KEY, 'false');
    } catch {
      // Ignore storage errors.
    }
    return this.getStatus();
  },
};
