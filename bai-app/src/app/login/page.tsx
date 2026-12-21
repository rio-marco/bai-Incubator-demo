import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentSession } from "@/lib/session";

export default async function LoginPage() {
  const session = await getCurrentSession();

  if (session?.panel === "client") {
    redirect("/client/dashboard");
  }

  if (session?.panel === "agent") {
    redirect("/agent/dashboard");
  }

  return (
    <AuthShell>
      <LoginForm defaultRole="client" />
    </AuthShell>
  );
}
