"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useRouter } from "next/navigation";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

export default function NotFound() {
  const router = useRouter();
  const { role, isAuthenticated } = useAuth();

  const dashboardHref =
    isAuthenticated && role === "agent"
      ? "/agent/dashboard"
      : isAuthenticated && role === "client"
        ? "/client/dashboard"
        : "/";

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-[120px] h-[360px] w-[360px] rounded-full bg-[#c9c3ff]/30 blur-3xl"
      />

      <header className="relative z-10 border-b border-border/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="BAI Incubator" className="inline-flex items-center">
            <BrandLogo priority className="h-[52px] w-auto" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-8 items-center justify-center rounded-md px-3 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Home
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-xl rounded-2xl border border-border bg-card/90 px-6 py-10 text-center shadow-float backdrop-blur-sm sm:px-12 sm:py-14">
          <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-accent sm:h-28 sm:w-28">
            <span className="bg-gradient-to-br from-primary via-[#7c74ff] to-[#a49dff] bg-clip-text text-[56px] font-extrabold leading-none tracking-[-0.05em] text-transparent sm:text-[66px]">
              404
            </span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            Error · Not Found
          </p>
          <h1 className="mt-3 text-[26px] font-semibold tracking-tight text-foreground sm:text-[32px]">
            Page Not Found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-muted-foreground">
            The page you are looking for doesn&apos;t exist or may have been moved.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href={dashboardHref}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[13.5px] font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <LayoutDashboard className="h-4 w-4" />
              Go to Dashboard
            </Link>
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-input bg-white px-5 text-[13.5px] font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-border/70 py-5 text-center text-[12px] text-muted-foreground">
        BAI Incubator · AI Agent Marketplace &amp; Orchestration
      </footer>
    </div>
  );
}
