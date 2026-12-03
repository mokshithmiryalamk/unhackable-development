import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { ROUTES } from '@/config/routes';

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased">
      <header className="border-b border-slate-800 bg-slate-900/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Lock className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Organizer Portal (Reserved)</span>
          </div>
          <Link
            to={ROUTES.HOME}
            className="text-xs text-slate-400 hover:text-slate-200"
          >
            Return to Public Portal
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">{children}</main>
    </div>
  );
}
