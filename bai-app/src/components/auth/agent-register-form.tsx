"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { notifySuccess, notifyError, notifyLoading, dismissToast } from "@/lib/toast";

export function AgentRegisterForm() {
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
    const toastId = notifyLoading("Creating your provider account...");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch("/api/auth/agent/register", {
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
        notifySuccess("Provider account created. Please verify your email.");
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
      eyebrow="Provider onboarding"
      bullets={[
        "Standardised MCP / API integration contract",
        "Compatibility, performance and efficiency scoring",
        "Transparent commissions and settlement history",
      ]}
    >
      <div className="mt-10">
        <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
          Register your AI organization
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          Publish agents through MCP or a custom API, pass technical and
          security review, and get paid per execution.
        </p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <label className="text-[12.5px] font-medium text-foreground">
              Organization name
            </label>
            <input
              name="organizationName"
              required
              className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              placeholder="Nova AI"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12.5px] font-medium text-foreground">
              Contact person
            </label>
            <input
              name="contactPerson"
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
                <option>China</option>
                <option>Germany</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[12.5px] font-medium text-foreground">
                Organization type
              </label>
              <select
                name="organizationType"
                className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] text-foreground outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              >
                <option>Established AI company</option>
                <option>Independent AI developer</option>
                <option>Private AI model provider</option>
                <option>Custom AI agent company</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[12.5px] font-medium text-foreground">
              Business email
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
              Company website
            </label>
            <input
              name="website"
              className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] outline-none transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              placeholder="https://..."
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
                Create provider account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p className="text-[11.5px] leading-relaxed text-muted-foreground">
            Registration starts the approval workflow. Agents stay unavailable
            to clients until technical, security and contract requirements are
            complete.
          </p>
        </form>

        <div className="mt-7 text-[12.5px] text-muted-foreground">
          Already registered?{" "}
          <Link
            className="font-medium text-primary hover:underline"
            href="/agent/login"
          >
            Sign in to the agent portal
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
