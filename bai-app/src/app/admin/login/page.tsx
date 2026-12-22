"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { notifySuccess, notifyError, notifyLoading, dismissToast } from "@/lib/toast";

export default function AdminLoginPage() {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    const toastId = notifyLoading("Signing in to admin portal...");
    try {
      const res = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data.error || "Login failed";
        setError(message);
        notifyError(message);
      } else {
        const message = `Signed in as ${data.account?.email} (${data.account?.role})`;
        setSuccess(message);
        dismissToast(toastId);
        notifySuccess(message);
      }
    } catch {
      const message = "Network error. Please try again.";
      setError(message);
      notifyError(message);
    } finally {
      dismissToast(toastId);
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Restricted · platform operations"
      bullets={[
        "Least-privilege roles with audited permissions",
        "Token inventory, connector and agent governance",
        "Private server provisioning and security incidents",
      ]}
    >
      <div className="mt-10">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
          BAI Admin Portal
        </p>
        <h1 className="mt-3 text-[26px] font-semibold tracking-tight text-foreground">
          Sign in to the admin portal
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          Restricted to platform operations staff. All administrative actions are
          recorded in the audit log.
        </p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/[0.07] px-3 py-2 text-[12px] text-foreground/80">
          <span className="h-1.5 w-1.5 rounded-full bg-warning" />
          Elevated access — activity is logged and reviewed.
        </div>

        <form className="mt-7 space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-[12.5px] font-medium text-foreground">
              Administrator email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-[12.5px] font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-border bg-white px-3 pr-10 text-[13.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && <p className="rounded-lg border border-destructive/20 bg-destructive/[0.06] px-3 py-2 text-[12px] text-destructive">{error}</p>}
          {success && <p className="rounded-lg border border-success/20 bg-success/[0.07] px-3 py-2 text-[12px] text-success">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 py-2 text-[13.5px] font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Signing in...
              </span>
            ) : (
              <>
                Continue to 2FA
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

        </form>

        <div className="mt-7 text-[12.5px]">
          <Link className="font-medium text-primary hover:underline" href="/login">
            ← Back to standard sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
