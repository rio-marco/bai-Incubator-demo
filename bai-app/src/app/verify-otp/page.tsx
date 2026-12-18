import { Suspense } from "react";
import { VerifyOtpForm } from "@/components/auth/verify-otp-form";

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <main className="p-8 text-center">Loading verification...</main>
      }
    >
      <VerifyOtpForm />
    </Suspense>
  );
}
