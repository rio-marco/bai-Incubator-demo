"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { notifySuccess, notifyError, notifyLoading, dismissToast } from "@/lib/toast";

type Role = "client" | "agent";

const roleConfig: Record<
  Role,
  { label: string; emailLabel: string; submit: string }
> = {
  client: {
    label: "Client",
    emailLabel: "Work email",
    submit: "Continue",
  },
  agent: {
    label: "AI Agent",
    emailLabel: "Business email",
    submit: "Continue",
  },
};

export function LoginForm({ defaultRole = "client" }: { defaultRole?: Role }) {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [role, setRole] = useState<Role>(defaultRole);
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const cfg = roleConfig[role];

  function switchRole(next: Role) {
    setRole(next);
    setEmail("");
    setPassword("");
    setError(null);
    setSuccess(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    const toastId = notifyLoading("Signing in...");
    try {
      const endpoint = `/api/auth/${role}/login`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data.error || "Login failed";
        setError(message);
        notifyError(message);
      } else {
        const sessionUser = await refreshSession();

        if (!sessionUser || sessionUser.role !== role) {
          const message = "Login succeeded, but your session could not be verified. Please try again.";
          setError(message);
          notifyError(message);
          return;
        }

        notifySuccess("Login successful.");
        router.replace(data.redirectTo || `/${role}/dashboard`);
        router.refresh();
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
    <div className="mt-10">
      <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
        Sign in to BAI Incubator
      </h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
        Sign in to your client or AI agent workspace.
      </p>

      <div className="mt-8">
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="flex gap-1 rounded-lg bg-secondary p-1">
            {(Object.keys(roleConfig) as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => switchRole(r)}
                className={`flex-1 rounded-md py-1.5 text-[12.5px] font-medium transition-all ${
                  role === r
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {roleConfig[r].label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-[12.5px] font-medium text-foreground"
            >
              {cfg.emailLabel}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-border bg-white px-3 text-[13.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
              placeholder="you@company.com"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="password"
                className="text-[12.5px] font-medium text-foreground"
              >
                Password
              </label>
              <Link
                className="text-[11.5px] font-medium text-primary hover:underline"
                href={`/${role}/forgot-password`}
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-border bg-white px-3 pr-10 text-[13.5px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
                placeholder="••••••••"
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
                Signing in...
              </span>
            ) : (
              <>
                {cfg.submit}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="mt-7 space-y-2 text-[12.5px] text-muted-foreground">
        <div>
          New client?{" "}
          <Link
            className="font-medium text-primary hover:underline"
            href="/client/register"
          >
            Create an account
          </Link>
        </div>
        <div>
          AI provider?{" "}
          <Link
            className="font-medium text-primary hover:underline"
            href="/agent/register"
          >
            Register your agent
          </Link>
        </div>
      </div>
    </div>
  );
}
