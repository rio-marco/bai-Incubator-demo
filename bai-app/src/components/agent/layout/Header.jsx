'use client';

import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { useAuth } from "@/components/providers/auth-provider";
function Header({
  onOpenMobile,
  onNavigate,
  onSignOut
}) {
  const {
    state,
    globalSearch,
    setGlobalSearch,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoData,
    pushToast
  } = useWorkspace();
  const { user } = useAuth();
  const displayName = user?.name || user?.organizationName || state.sessionUser.name;
  const initials = (displayName || "A").trim().split(/\s+/).filter(Boolean).slice(0,2).map((p)=>p[0]?.toUpperCase() ?? "").join("") || state.sessionUser.initials;
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const unreadCount = state.notifications.filter((n) => !n.read).length;
  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  const q = globalSearch.trim().toLowerCase();
  const quickMatches = q ? [
    ...state.agents.filter(
      (a) => a.name.toLowerCase().includes(q) || a.model.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    ).slice(0, 3).map((a) => ({ label: a.name, meta: `Agent \xB7 ${a.status}`, href: "/agent/my-agents" })),
    ...state.tasks.filter(
      (t) => t.id.toLowerCase().includes(q) || t.client.toLowerCase().includes(q) || t.agentName.toLowerCase().includes(q)
    ).slice(0, 3).map((t) => ({ label: `${t.id} \u2014 ${t.client}`, meta: `Task \xB7 ${t.status}`, href: "/agent/tasks" })),
    ...state.tickets.filter((t) => t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)).slice(0, 2).map((t) => ({ label: `${t.id}: ${t.title}`, meta: `Ticket \xB7 ${t.column}`, href: "/agent/support-tickets" }))
  ] : [];
  return <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {
    /* Left: mobile menu + search field */
  }
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
    type="button"
    onClick={onOpenMobile}
    aria-label="Open navigation"
    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
  >
          <Menu className="h-[18px] w-[18px]" />
        </button>

        <div ref={searchRef} className="relative w-full max-w-[360px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/80" />
          <input
    type="search"
    value={globalSearch}
    onFocus={() => setSearchFocused(true)}
    onChange={(e) => {
      setGlobalSearch(e.target.value);
      setSearchFocused(true);
    }}
    placeholder="Search tasks, agents, clients..."
    aria-label="Search tasks, agents, clients"
    className="h-9 w-full rounded-lg border border-border bg-[#f5f6fa] pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-colors focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/10"
  />
          {searchFocused && q ? <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-xl border border-border bg-white shadow-lg">
              {quickMatches.length ? <ul className="divide-y divide-border py-1">
                  {quickMatches.map((match) => <li key={match.label + match.meta}>
                      <button
    type="button"
    onClick={() => {
      onNavigate(match.href);
      setSearchFocused(false);
    }}
    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-secondary/60"
  >
                        <span className="truncate text-[13px] font-medium text-foreground">
                          {match.label}
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {match.meta}
                        </span>
                      </button>
                    </li>)}
                </ul> : <p className="px-4 py-3 text-[12.5px] text-muted-foreground">
                  No matches found for &ldquo;{globalSearch}&rdquo;
                </p>}
            </div> : null}
        </div>
      </div>

      {
    /* Right: Demo data badge + Notifications + Profile dropdown */
  }
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
    type="button"
    onClick={() => pushToast("All changes are persisted locally in your browser.")}
    className="hidden items-center gap-1.5 rounded-full border border-border bg-[#f8f9fc] px-2.5 py-1 text-[11.5px] font-medium text-[#3b4252] transition-colors hover:bg-secondary sm:inline-flex"
  >
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Demo data
        </button>

        {
    /* Notifications dropdown */
  }
        <div ref={notifRef} className="relative">
          <button
    type="button"
    onClick={() => {
      setNotifOpen((v) => !v);
      setProfileOpen(false);
    }}
    aria-label="Notifications"
    className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
  >
            <Bell className="h-[17px] w-[17px] stroke-[1.75]" />
            {unreadCount > 0 ? <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive ring-2 ring-white" /> : null}
          </button>

          {notifOpen ? <div
    role="menu"
    className="absolute right-0 top-[calc(100%+8px)] z-40 w-[330px] max-w-[90vw] overflow-hidden rounded-xl border border-border bg-white shadow-lg"
  >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="text-[13.5px] font-semibold text-foreground">Notifications</span>
                <button
    type="button"
    onClick={() => {
      markAllNotificationsRead();
      pushToast("All notifications marked read");
    }}
    className="text-[12px] font-medium text-primary hover:underline"
  >
                  Mark all read
                </button>
              </div>
              <ul className="divide-y divide-border max-h-[320px] overflow-y-auto">
                {state.notifications.map((n) => <li key={n.id}>
                    <button
    type="button"
    onClick={() => {
      markNotificationRead(n.id);
      setNotifOpen(false);
      onNavigate(n.href);
    }}
    className={`block w-full px-4 py-3 text-left transition-colors hover:bg-secondary/60 ${!n.read ? "bg-accent/35" : ""}`}
  >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-semibold text-foreground">{n.title}</p>
                        {!n.read ? <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /> : null}
                      </div>
                      <p className="mt-0.5 text-[12px] text-muted-foreground leading-snug">{n.body}</p>
                      <p className="mt-1.5 text-[10.5px] font-medium tracking-[0.04em] text-muted-foreground/80">
                        {n.timestamp}
                      </p>
                    </button>
                  </li>)}
              </ul>
            </div> : null}
        </div>

        {
    /* Profile dropdown */
  }
        <div ref={profileRef} className="relative">
          <button
    type="button"
    onClick={() => {
      setProfileOpen((v) => !v);
      setNotifOpen(false);
    }}
    aria-label="KW"
    className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1 transition-colors hover:bg-secondary"
  >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-primary">
              {initials}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          {profileOpen ? <div
    role="menu"
    className="absolute right-0 top-[calc(100%+8px)] z-40 w-[230px] overflow-hidden rounded-xl border border-border bg-white shadow-lg"
  >
              <div className="border-b border-border px-4 py-3">
                <p className="text-[13px] font-semibold text-foreground">{displayName}</p>
                <p className="text-[11.5px] text-muted-foreground">Agent Portal</p>
              </div>
              <div className="p-1.5">
                <button
    type="button"
    onClick={() => {
      setProfileOpen(false);
      onNavigate("/agent/dashboard");
    }}
    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-foreground hover:bg-secondary"
  >
                  <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                  AI Agent Portal
                </button>
                <button
    type="button"
    onClick={() => {
      setProfileOpen(false);
      resetDemoData();
    }}
    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-foreground hover:bg-secondary"
  >
                  <RotateCcw className="h-4 w-4 text-muted-foreground" />
                  Reset demo data
                </button>
                <div className="my-1 border-t border-border" />
                <button
    type="button"
    onClick={() => {
      setProfileOpen(false);
      onSignOut();
    }}
    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-destructive hover:bg-destructive/5"
  >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div> : null}
        </div>
      </div>
    </header>;
}
export {
  Header
};
