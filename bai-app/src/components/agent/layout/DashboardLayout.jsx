'use client';

import { useEffect, useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useWorkspace } from "../context/WorkspaceContext";
function DashboardLayout({
  pathname,
  onNavigate,
  onSignOut,
  children
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toasts, dismissToast } = useWorkspace();
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);
  return <div className="min-h-dvh overflow-x-clip bg-background text-foreground">
      <Sidebar
    pathname={pathname}
    onNavigate={onNavigate}
    mobileOpen={mobileOpen}
    onCloseMobile={() => setMobileOpen(false)}
    onSignOut={onSignOut}
  />

      <div className="flex min-h-dvh min-w-0 flex-col lg:pl-[248px]">
        <Header
    onOpenMobile={() => setMobileOpen(true)}
    onNavigate={onNavigate}
    onSignOut={onSignOut}
  />
        <main className="mx-auto w-full max-w-[1380px] min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>

      {
    /* Subtle toast stack */
  }
      {toasts.length > 0 ? <div
    aria-live="polite"
    className="fixed bottom-4 right-4 z-[60] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-2"
  >
          {toasts.map((toast) => <div
    key={toast.id}
    className="flex items-start gap-2.5 rounded-xl border border-border bg-white px-3.5 py-2.5 text-[12.5px] font-medium text-foreground shadow-lg"
  >
              {toast.tone === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
    type="button"
    onClick={() => dismissToast(toast.id)}
    aria-label="Dismiss notification"
    className="text-muted-foreground hover:text-foreground"
  >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>)}
        </div> : null}
    </div>;
}
export {
  DashboardLayout
};
