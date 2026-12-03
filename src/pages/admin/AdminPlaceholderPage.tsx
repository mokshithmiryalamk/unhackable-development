import { ShieldAlert } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';

/**
 * Stage 1 placeholder for the private organizer portal.
 * Backend-enforced authentication (Firebase Auth) and Firestore rules
 * will be implemented in the dedicated backend/admin stage.
 */
export function AdminPlaceholderPage() {
  return (
    <AdminLayout>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-amber-400">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          <h1 className="text-xl font-semibold text-white">
            Organizer Admin Portal — Not Yet Active
          </h1>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          This route is reserved for authorized UNHACKABLE 2027 organizers.
          Authentication and dynamic content management will be enabled once
          Firebase Authentication and Firestore security rules are configured.
        </p>
      </div>
    </AdminLayout>
  );
}

export default AdminPlaceholderPage;
