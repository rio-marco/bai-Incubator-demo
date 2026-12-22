'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { DashboardLayout } from './layout/DashboardLayout';
import { useAuth } from '@/components/providers/auth-provider';
import { notifyError, notifySuccess } from '@/lib/toast';

export function AgentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/agent/dashboard';
  const router = useRouter();
  const { logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleNavigate = (to: string) => {
    if (to === pathname) return;
    router.push(to);
  };

  const handleSignOutRequest = () => {
    setLogoutError('');
    setShowLogoutConfirm(true);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError('');
    try {
      await logout();
      notifySuccess('Logged out successfully.');
      setShowLogoutConfirm(false);
      window.setTimeout(() => {
        window.location.replace('/agent/login');
      }, 350);
    } catch (error) {
      console.error('Agent logout failed:', error);
      const message = 'Unable to log out. Please try again.';
      setLogoutError(message);
      notifyError(message);
      setLoggingOut(false);
    }
  };

  return (
    <>
      <DashboardLayout pathname={pathname} onNavigate={handleNavigate} onSignOut={handleSignOutRequest}>
        {children}
      </DashboardLayout>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="agent-logout-title" className="w-full max-w-[400px] rounded-2xl border border-[#e9ebf1] bg-white p-6 shadow-2xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-500">
              <LogOut size={20} />
            </div>
            <h2 id="agent-logout-title" className="mt-4 text-lg font-semibold text-[#161821]">Are you sure you want to log out?</h2>
            <p className="mt-2 text-sm leading-6 text-[#707a8c]">You will be signed out of your BAI Incubator agent workspace.</p>
            {logoutError && <p role="alert" className="mt-3 text-sm text-red-600">{logoutError}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={loggingOut} onClick={() => setShowLogoutConfirm(false)} className="rounded-lg border border-[#e9ebf1] px-4 py-2 text-sm font-medium text-[#4b5563] hover:bg-slate-50 disabled:opacity-50">Cancel</button>
              <button type="button" disabled={loggingOut} onClick={() => void handleLogout()} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                {loggingOut && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                {loggingOut ? 'Logging out...' : 'Yes, Logout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
