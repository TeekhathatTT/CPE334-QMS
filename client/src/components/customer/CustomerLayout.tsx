import { Link, Outlet } from 'react-router-dom';
import { linkClass } from './ui';
import { useAuth } from '../../auth/AuthContext';
import { LogoutButton } from '../LogoutButton';
import { RELEASE_LABEL } from '../../release';

/** Header and page frame shared by every `/customer` screen. Single column on mobile (ui-spec §8.2). */
export function CustomerLayout() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-lg font-bold text-slate-900">Queue and Service Management</p>
            <dl className="mt-1 space-y-0.5 text-sm text-slate-700">
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-medium">Signed in as:</dt>
                <dd className="break-all">{user.email}</dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-medium">Role:</dt>
                <dd>{user.role}</dd>
              </div>
            </dl>
          </div>
          <LogoutButton />
        </div>
        <nav aria-label="Customer" className="mx-auto flex w-full max-w-4xl flex-wrap gap-x-6 px-4 pb-2">
          <Link tabIndex={0} to="/customer" className={linkClass}>
            Queues
          </Link>
          <Link tabIndex={0} to="/customer/appointments" className={linkClass}>
            My appointments
          </Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-4xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-4xl px-4 pb-6 text-center text-xs text-slate-600">
        {RELEASE_LABEL}
      </footer>
    </div>
  );
}
