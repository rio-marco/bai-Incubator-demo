"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Store, Sparkles, FolderKanban, History,
  Repeat, Bell, Plug, Workflow, Gauge, Settings, CreditCard,
  Receipt, Coins, Wallet, FileText, ShieldCheck, Headset,
  Building2, LogOut
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

const groups = [
  {
    title: "WORKSPACE",
    items: [
      ["Dashboard", "/client/dashboard", LayoutDashboard],
      ["Marketplace", "/client/marketplace", Store],
      ["New AI Task", "/client/new-task", Sparkles],
      ["Projects", "/client/projects", FolderKanban],
      ["Task History", "/client/task-history", History],
      ["Recurring Tasks", "/client/recurring-tasks", Repeat],
      ["Notifications", "/client/notifications", Bell],
    ],
  },
  {
    title: "DATA & ACCESS",
    items: [
      ["Connections", "/client/connections", Plug],
      ["Integrations", "/client/integrations", Workflow],
      ["Usage & Tokens", "/client/usage", Gauge],
      ["Integration Settings", "/client/integration-settings", Settings],
      ["Usage Thresholds", "/client/usage-thresholds", Gauge],
    ],
  },
  {
    title: "BILLING",
    items: [
      ["Billing & Subscription", "/client/billing", CreditCard],
      ["Billing History", "/client/billing-history", Receipt],
      ["Token Management", "/client/token-management", Coins],
      ["Credits & Balance", "/client/credits", Wallet],
      ["Payment Methods", "/client/payment-methods", CreditCard],
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      ["Agreements", "/client/agreements", FileText],
      ["Security", "/client/security", ShieldCheck],
      ["Support Center", "/client/support", Headset],
      ["Profile", "/client/profile", Building2],
    ],
  },
];

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export default function ClientSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      await logout();
      window.location.replace("/client/login");
    } catch (error) {
      console.error("Client logout failed:", error);
      setLogoutError("Unable to log out. Please try again.");
      setLoggingOut(false);
    }
  }
  const displayName = user?.name?.trim() ?? "";
  const userInitials = initialsFor(displayName);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-[252px] flex-col border-r border-[#e9ebf1] bg-white">
      <div className="flex h-[56px] shrink-0 items-center gap-2 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-[#6059f9] text-[13px] font-bold text-white">BAI</div>
        <span className="text-[15px] font-bold text-[#161821]">BAI Incubator</span>
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        <div className="mx-4 mt-3 rounded-xl border border-[#e9ebf1] bg-[#f7f8fb] px-3.5 py-[10px]">
          <p className="text-[13px] font-semibold leading-[18px] text-[#161821]">{user?.organizationName || "Morgan Technologies"}</p>
          <p className="mt-1 text-[11px] leading-[15px] text-[#707a8c]">Private Server — Professional</p>
        </div>

        <nav className="mt-7 space-y-5 px-[18px]">
          {groups.map((group) => (
            <section key={group.title}>
              <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wide text-[#8a93a3]">{group.title}</p>
              <div className="space-y-0.5">
                {group.items.map(([label, href, Icon]) => {
                  const active = pathname === href;
                  const ItemIcon = Icon as typeof LayoutDashboard;
                  return (
                    <Link key={href as string} href={href as string}
                      className={`flex h-[34px] items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition ${active ? "bg-[#efeeff] font-semibold text-[#6059f9]" : "font-medium text-[#4b5563] hover:bg-slate-50 hover:text-[#161821]"}`}>
                      <ItemIcon size={16} />
                      {label as string}
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>
      </div>

      <div className="flex min-h-[74px] shrink-0 items-center justify-between border-t border-[#e9ebf1] px-4 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#efeeff] text-[11px] font-bold text-[#6059f9]">{userInitials}</div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[#161821]">{displayName}</p>
            <p className="text-[11px] text-[#707a8c]">Client · Demo Session</p>
          </div>
        </div>
        <button onClick={() => { setLogoutError(""); setShowLogoutConfirm(true); }} title="Logout" className="text-slate-400 hover:text-red-500"><LogOut size={17}/></button>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="logout-title" className="w-full max-w-[400px] rounded-2xl border border-[#e9ebf1] bg-white p-6 shadow-2xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-500">
              <LogOut size={20} />
            </div>
            <h2 id="logout-title" className="mt-4 text-lg font-semibold text-[#161821]">Are you sure you want to log out?</h2>
            <p className="mt-2 text-sm leading-6 text-[#707a8c]">You will be signed out of your BAI Incubator client workspace.</p>
            {logoutError && <p role="alert" className="mt-3 text-sm text-red-600">{logoutError}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={loggingOut} onClick={() => setShowLogoutConfirm(false)} className="rounded-lg border border-[#e9ebf1] px-4 py-2 text-sm font-medium text-[#4b5563] hover:bg-slate-50 disabled:opacity-50">Cancel</button>
              <button type="button" disabled={loggingOut} onClick={() => void handleLogout()} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">{loggingOut ? "Logging out..." : "Yes, Logout"}</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
