"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

const navItems = [
  { label: "Platform", href: "#platform" },
  { label: "AI Marketplace", href: "#marketplace" },
  { label: "Security", href: "#security" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();

  const dashboardHref =
    user?.role === "agent" ? "/agent/dashboard" : "/client/dashboard";

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await logout();
      setOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  }

  function AccountLinks({ mobile = false }: { mobile?: boolean }) {
    const linkClass = mobile
      ? "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input px-3 text-[13.5px] font-medium text-foreground hover:bg-accent"
      : "inline-flex h-8 items-center justify-center gap-2 rounded-md px-3 text-[13.5px] font-medium hover:bg-accent";

    const buttonClass = mobile
      ? "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-[13.5px] font-medium text-primary-foreground hover:bg-primary/90"
      : "inline-flex h-8 items-center justify-center gap-2 rounded-md bg-primary px-3 text-[13.5px] font-medium text-primary-foreground hover:bg-primary/90";

    if (isLoading) {
      return <span className="h-8 w-24 animate-pulse rounded-md bg-muted" />;
    }

    if (isAuthenticated && user) {
      return (
        <>
          <span className="max-w-40 truncate px-2 text-[13px] font-medium text-foreground">
            {user.name || user.organizationName || user.email}
          </span>
          <Link
            href={dashboardHref}
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className={buttonClass}
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </>
      );
    }

    return (
      <>
        <Link
          href="/login"
          className={linkClass}
          onClick={() => setOpen(false)}
        >
          Sign In
        </Link>
        <Link
          href="/client/register"
          className={buttonClass}
          onClick={() => setOpen(false)}
        >
          Get Started
        </Link>
      </>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-[10px] bg-primary text-[13px] font-extrabold tracking-tight text-primary-foreground shadow-sm">
            BAI
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white/25" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            BAI Incubator
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <AccountLinks />
        </div>

        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-white px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-4">
              <AccountLinks mobile />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
