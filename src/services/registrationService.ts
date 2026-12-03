import { appEnv } from '@/config/env';
import { FICTIONAL_DEV_REGISTRATIONS } from '@/data/fictionalDevFixtures';
import { getFirebaseRuntime, isFirebaseModeEnabled } from '@/services/firebaseClient';
import type { RegistrationStatusType, TrackSlug } from '@/types/portal';

export interface RegistrationCheckResult {
  status: RegistrationStatusType;
  teamId?: string;
  teamName?: string;
  trackSlug?: TrackSlug;
  statusNote?: string;
  updatedAt?: string;
  isFictionalFixture?: boolean;
}

export const registrationService = {
  /**
   * Verifies registration status using both registrationRef and email to prevent
   * enumeration. Uses trusted Cloud Function in emulator/firebase mode, and
   * fictional dev fixtures only in local mode.
   */
  async checkStatus(
    registrationRef: string,
    email: string,
  ): Promise<RegistrationCheckResult> {
    const refNorm = registrationRef.trim().toUpperCase();
    const emailNorm = email.trim().toLowerCase();

    if (!refNorm || !emailNorm) {
      return { status: 'not_found' };
    }

    if (isFirebaseModeEnabled()) {
      const runtime = await getFirebaseRuntime();
      if (runtime) {
        const { getFunctions, httpsCallable } = await import('firebase/functions');
        const functions = getFunctions(runtime.app);
        const fn = httpsCallable<
          { registrationRef: string; email: string },
          RegistrationCheckResult
        >(functions, 'checkRegistrationStatus');
        const res = await fn({ registrationRef: refNorm, email: emailNorm });
        return res.data;
      }
    }

    if (appEnv.dataSourceMode === 'local') {
      const match = FICTIONAL_DEV_REGISTRATIONS.find(
        (r) =>
          r.registrationRef === refNorm &&
          (r.leaderEmail.toLowerCase() === emailNorm ||
            r.members.some((m) => m.email.toLowerCase() === emailNorm)),
      );

      if (!match) {
        return { status: 'not_found', isFictionalFixture: true };
      }

      return {
        status: match.status,
        teamId: match.teamId,
        teamName: match.teamName,
        trackSlug: match.trackSlug,
        statusNote: match.statusNote,
        updatedAt: match.updatedAt,
        isFictionalFixture: true,
      };
    }

    return { status: 'not_found' };
  },
};
