"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { notifySuccess, notifyError, notifyLoading, dismissToast } from "@/lib/toast";

type Panel = "client" | "agent";

export function ForgotPasswordForm({ panel }: { panel: Panel }) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function requestOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const toastId = notifyLoading("Sending password reset code...");

    try {
      const response = await fetch(`/api/auth/${panel}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data.error || "Unable to send reset code.";
        setError(errorMessage);
        notifyError(errorMessage);
        return;
      }

      setMessage(data.message);
      setStep("reset");
      dismissToast(toastId);
      notifySuccess(data.message || "Password reset code sent.");
    } catch {
      const errorMessage = "Network error. Please try again.";
      setError(errorMessage);
      notifyError(errorMessage);
    } finally {
      dismissToast(toastId);
      setLoading(false);
    }
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const toastId = notifyLoading("Resetting your password...");

    try {
      const response = await fetch(`/api/auth/${panel}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, password, confirmPassword }),
      });
      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data.error || "Unable to reset password.";
        setError(errorMessage);
        notifyError(errorMessage);
        return;
      }

      setMessage(data.message);
      dismissToast(toastId);
      notifySuccess(data.message || "Password reset successfully.");
      router.replace(data.redirectTo || `/${panel}/login?passwordReset=1`);
    } catch {
      const errorMessage = "Network error. Please try again.";
      setError(errorMessage);
      notifyError(errorMessage);
    } finally {
      dismissToast(toastId);
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="mt-10">
        <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
          Forgot password?
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {step === "email"
            ? "Enter your registered email address. We will send you a password reset code."
            : `Enter the 6-digit code sent to ${email} and choose a new password.`}
        </p>

        {step === "email" ? (
          <form className="mt-8 space-y-4" onSubmit={requestOtp}>
            <label
              htmlFor="email"
              className="block text-[12.5px] font-medium text-foreground"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-primary/50"
              placeholder="you@example.com"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-[13.5px] font-medium text-primary-foreground disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Sending...
                </span>
              ) : "Send reset code"}
            </button>
          </form>
        ) : (
          <form className="mt-8 space-y-4" onSubmit={resetPassword}>
            <div>
              <label
                htmlFor="otp"
                className="mb-2 block text-[12.5px] font-medium text-foreground"
              >
                6-digit verification code
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="h-11 w-full rounded-lg border border-border bg-white px-3 text-center text-lg tracking-[0.5em] text-foreground outline-none focus:border-primary/50"
                placeholder="••••••"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[12.5px] font-medium text-foreground"
              >
                New password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                maxLength={12}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-primary/50"
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-[12.5px] font-medium text-foreground"
              >
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={6}
                maxLength={12}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-primary/50"
                placeholder="Enter password again"
              />
            </div>
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-[13.5px] font-medium text-primary-foreground disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Resetting...
                </span>
              ) : "Reset password"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setPassword("");
                setConfirmPassword("");
                setError("");
                setMessage("");
              }}
              className="w-full text-center text-xs font-medium text-primary hover:underline"
            >
              Use a different email
            </button>
          </form>
        )}

        {message && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-green-600/20 bg-green-600/5 px-3 py-2 text-xs text-green-700"
          >
            {message}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-destructive/20 bg-destructive/[0.06] px-3 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        <p className="mt-7 text-center text-[12.5px] text-muted-foreground">
          Remember your password?{" "}
          <Link
            className="font-medium text-primary hover:underline"
            href={`/${panel}/login`}
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
