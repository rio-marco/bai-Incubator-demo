import { Suspense } from "react";
import { redirect } from "next/navigation";
import { VerifyOtpForm } from "@/components/auth/verify-otp-form";
import { getCurrentSession } from "@/lib/session";

export default async function VerifyOtpPage() {
  const session = await getCurrentSession();

  if (session?.panel === "client") {
    redirect("/client/dashboard");
  }

  if (session?.panel === "agent") {
    redirect("/agent/dashboard");
  }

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
