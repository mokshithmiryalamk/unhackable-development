import { getMessaging, getToken, isSupported } from 'firebase/messaging';
import { appEnv } from '@/config/env';
import { getFirebaseRuntime } from '@/services/firebaseClient';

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

    const fcmSupported = hasNotificationApi ? await isSupported().catch(() => false) : false;
    const fcmConfigured = Boolean(getFirebaseRuntime() && appEnv.firebase.vapidKey);
    let subscribed: boolean;

    try {
      subscribed = window.localStorage.getItem(PUSH_PREF_KEY) === 'true';
    } catch {
      subscribed = false;
    }

    return {
      supported: hasNotificationApi && fcmSupported,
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

    const runtime = getFirebaseRuntime();
    let token: string | undefined;

    if (runtime && appEnv.firebase.vapidKey && (await isSupported().catch(() => false))) {
      try {
        const registration = await navigator.serviceWorker.ready;
        const messaging = getMessaging(runtime.app);
        token = await getToken(messaging, {
          vapidKey: appEnv.firebase.vapidKey,
          serviceWorkerRegistration: registration,
        });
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
