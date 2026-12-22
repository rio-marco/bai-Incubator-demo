"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { notifySuccess, notifyError, notifyLoading, dismissToast } from "@/lib/toast";

export function ClientRegisterForm() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    const toastId = notifyLoading("Creating your account...");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch("/api/auth/client/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data.error || "Registration failed";
        setError(message);
        notifyError(message);
      } else {
        dismissToast(toastId);
        notifySuccess("Account created. Please verify your email.");
        router.push(
          `/verify-otp?email=${encodeURIComponent(data.account.email)}`,
        );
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
      bullets={[
        "Match only with approved, compatible agents",
        "One-time or continuous system access",
        "Every task, token and payment fully itemised",
      ]}
    >
      <div className="mt-10">
        <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
          Create your client workspace
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          Connect your systems, match with reviewed AI agents and run
          intelligent workflows. No setup fee.
        </p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <label className="text-[12.5px] font-medium text-foreground">
              Company name
            </label>
            <input
              name="companyName"
              required
              className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              placeholder="Acme Inc."
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12.5px] font-medium text-foreground">
              Primary contact
            </label>
            <input
              name="name"
              required
              className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              placeholder="Full name"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[12.5px] font-medium text-foreground">
                Country
              </label>
              <select
                name="country"
                className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] text-foreground outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              >
                <option>United States</option>
                <option>United Kingdom</option>
                <option>India</option>
                <option>Japan</option>
                <option>Singapore</option>
                <option>Australia</option>
                <option>Germany</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[12.5px] font-medium text-foreground">
                Company size
              </label>
              <select
                name="companySize"
                className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] text-foreground outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              >
                <option>1–10 employees</option>
                <option>11–50 employees</option>
                <option>51–200 employees</option>
                <option>201–1000 employees</option>
                <option>1000+ employees</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[12.5px] font-medium text-foreground">
              Work email
            </label>
            <input
              name="email"
              type="email"
              required
              className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              placeholder="you@company.com"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12.5px] font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <input
                name="password"
                type={show ? "text" : "password"}
                required
                minLength={8}
                className="h-10 w-full rounded-lg border border-border bg-white px-3 pr-10 text-[13.5px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                placeholder="Create a password"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-destructive/20 bg-destructive/[0.06] px-3 py-2 text-[12px] text-destructive">
              {error}
            </p>
          )}
          {success && (
            <p className="rounded-lg border border-success/20 bg-success/[0.07] px-3 py-2 text-[12px] text-success">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 py-2 text-[13.5px] font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Creating account...
              </span>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p className="text-[11.5px] leading-relaxed text-muted-foreground">
            By continuing you accept the BAI Client Service Agreement and Data
            Processing Disclosure.
          </p>
        </form>

        <div className="mt-7 text-[12.5px] text-muted-foreground">
          Already have an account?{" "}
          <Link
            className="font-medium text-primary hover:underline"
            href="/client/login"
          >
            Sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
