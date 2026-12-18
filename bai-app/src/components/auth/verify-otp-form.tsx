"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";

export function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/client/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to verify the code.");
        return;
      }
      router.replace("/login?verified=1");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="mt-10">
        <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
          Verify your email
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          Enter the 6-digit code sent to{" "}
          <strong>{email || "your email address"}</strong>. The code expires in
          5 minutes.
        </p>
        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <label
            htmlFor="otp"
            className="block text-[12.5px] font-medium text-foreground"
          >
            Verification code
          </label>
          <input
            id="otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            required
            className="h-12 w-full rounded-lg border border-border bg-white px-3 text-center text-xl tracking-[0.5em] text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
            placeholder="••••••"
          />
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/[0.06] px-3 py-2 text-[12px] text-destructive"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading || !email || otp.length !== 6}
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-[13.5px] font-medium text-primary-foreground disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify email"}
          </button>
        </form>
        <p className="mt-7 text-[12.5px] text-muted-foreground">
          Wrong email?{" "}
          <Link
            className="font-medium text-primary hover:underline"
            href="/client/register"
          >
            Register again
          </Link>
          .
        </p>
      </div>
    </AuthShell>
  );
}
