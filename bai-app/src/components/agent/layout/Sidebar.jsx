'use client';

import {
  LayoutGrid,
  Bot,
  Sparkles,
  FileText,
  TrendingUp,
  Star,
  BarChart3,
  Activity,
  Gauge,
  Wallet,
  Receipt,
  CreditCard,
  KeyRound,
  LifeBuoy,
  Settings,
  ShieldCheck,
  LogOut,
  X
} from "lucide-react";
import { AppLink } from "../lib/router";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useWorkspace } from "../context/WorkspaceContext";
import { useAuth } from "@/components/providers/auth-provider";
const SIDEBAR_SECTIONS = [
  {
    title: "WORKSPACE",
    items: [
      { label: "Dashboard", href: "/agent/dashboard", icon: LayoutGrid },
      // { label: "Developer Hub", href: "/agent/developer-hub", icon: Rocket },
      { label: "My Agents", href: "/agent/my-agents", icon: Bot },
      // { label: "Submit Agent", href: "/agent/submit-agent", icon: Upload },
      { label: "Register Agent", href: "/agent/register-agent", icon: Sparkles },
      { label: "Documentation", href: "/agent/developer-docs", icon: FileText }
    ]
  },
  {
    title: "PERFORMANCE",
    items: [
      { label: "Developer Analytics", href: "/agent/developer-analytics", icon: TrendingUp },
      { label: "Ratings & Reviews", href: "/agent/ratings", icon: Star },
      { label: "Performance", href: "/agent/performance", icon: BarChart3 },
      { label: "Task Logs", href: "/agent/tasks", icon: Activity },
      { label: "Token Usage", href: "/agent/token-usage", icon: Gauge }
    ]
  },
  {
    title: "BUSINESS",
    items: [
      // { label: "Developer Payouts", href: "/agent/developer-payouts", icon: Banknote },
      { label: "Finance", href: "/agent/finance", icon: Wallet },
      { label: "Invoices", href: "/agent/invoices", icon: Receipt },
      { label: "Payment Methods", href: "/agent/payment-methods", icon: CreditCard }
    ]
  },
  {
    title: "ORGANIZATION",
    items: [
      // { label: "Team", href: "/agent/team", icon: Users },
      { label: "API Keys", href: "/agent/api-keys", icon: KeyRound },
      { label: "Support Board", href: "/agent/support-tickets", icon: LifeBuoy },
      { label: "Settings", href: "/agent/settings", icon: Settings },
      { label: "Security", href: "/agent/security", icon: ShieldCheck }
    ]
  }
];
function SidebarContent({
  pathname,
  onNavigate,
  onCloseMobile,
  onSignOut
}) {
  const { state } = useWorkspace();
  const { user } = useAuth();
  const approvedCount = state.agents.filter((a) => a.status === "Approved").length;
  const displayName = user?.name || user?.organizationName || state.sessionUser.name;
  const displayRole = user?.role === "agent" ? "Agent · Demo Session" : state.sessionUser.roleLabel;
  const initials = (displayName || "A").trim().split(/\s+/).filter(Boolean).slice(0,2).map((p)=>p[0]?.toUpperCase() ?? "").join("") || state.sessionUser.initials;
  return <div className="flex h-full min-h-0 flex-col bg-white">
      {
    /* Brand row matching 56px header height */
  }
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <AppLink
    href="/agent/dashboard"
    onNavigate={(to) => {
      onNavigate(to);
      onCloseMobile?.();
    }}
    className="flex items-center gap-2.5 whitespace-nowrap"
  >
          <BrandLogo priority className="h-[48px] w-auto" />
        </AppLink>
        {onCloseMobile ? <button
    type="button"
    onClick={onCloseMobile}
    aria-label="Close navigation"
    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
  >
            <X className="h-4 w-4" />
          </button> : null}
      </div>

      {
    /* Organization badge card */
  }
      <div className="px-3 pt-1 pb-2">
        <div className="rounded-xl border border-border bg-[#f8f9fc] px-2.5 py-2.5">
          <p className="text-[12.5px] font-semibold text-foreground leading-tight truncate">
            {state.settings.organizationName}
          </p>
          <p className="mt-1 text-[10.5px] text-muted-foreground leading-tight whitespace-nowrap truncate">
            Verified provider · {approvedCount} approved agent{approvedCount === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {
    /* Scrollable navigation groups */
  }
      <nav
    aria-label="Workspace navigation"
    className="thin-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2 space-y-5"
  >
        {SIDEBAR_SECTIONS.map((section) => <div key={section.title}>
            <p className="mb-1.5 px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80">
              {section.title}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
    const Icon = item.icon;
    const active = pathname === item.href || item.href === "/agent/register-agent" && pathname === "/agent/agents/new" || item.href === "/agent/my-agents" && (pathname.startsWith("/agent/my-agents/") || pathname.startsWith("/agent/agents/")) && pathname !== "/agent/agents/new";
    return <li key={item.href}>
                    <AppLink
      href={item.href}
      onNavigate={(to) => {
        onNavigate(to);
        onCloseMobile?.();
      }}
      className={`group flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium transition-colors whitespace-nowrap ${active ? "bg-accent text-primary" : "text-[#555e70] hover:bg-secondary/75 hover:text-foreground"}`}
    >
                      <Icon
      className={`h-[16px] w-[16px] shrink-0 stroke-[1.75] ${active ? "text-primary" : "text-[#8891a4] group-hover:text-foreground"}`}
    />
                      <span className="truncate">{item.label}</span>
                    </AppLink>
                  </li>;
  })}
            </ul>
          </div>)}
      </nav>

      {
    /* Pinned session footer */
  }
      <div className="shrink-0 border-t border-border px-3 py-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11.5px] font-semibold text-primary">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-foreground leading-tight">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-muted-foreground leading-tight mt-0.5">
                {displayRole}
              </p>
            </div>
          </div>
          <button
    type="button"
    onClick={onSignOut}
    aria-label="Sign out"
    title="Sign out"
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
  >
            <LogOut className="h-4 w-4 stroke-[1.75]" />
          </button>
        </div>
      </div>
    </div>;
}
function Sidebar({
  pathname,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  onSignOut
}) {
  return <>
      {
    /* Desktop fixed sidebar (248px matching reference) */
  }
      <aside className="fixed inset-y-0 left-0 z-30 hidden h-dvh w-[248px] border-r border-border bg-white lg:block">
        <SidebarContent
    pathname={pathname}
    onNavigate={onNavigate}
    onSignOut={onSignOut}
  />
      </aside>

      {
    /* Mobile slide-over drawer */
  }
      {mobileOpen ? <div className="fixed inset-0 z-50 lg:hidden">
          <div
    className="absolute inset-0 bg-foreground/30 backdrop-blur-[1px]"
    onClick={onCloseMobile}
  />
          <aside className="relative flex h-dvh w-[264px] max-w-[85vw] flex-col overflow-hidden border-r border-border bg-white shadow-xl">
            <SidebarContent
    pathname={pathname}
    onNavigate={onNavigate}
    onCloseMobile={onCloseMobile}
    onSignOut={onSignOut}
  />
          </aside>
        </div> : null}
    </>;
}
export {
  SIDEBAR_SECTIONS,
  Sidebar
};
