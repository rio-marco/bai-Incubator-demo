import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

const PANELS = ["client", "agent"] as const;
type Panel = (typeof PANELS)[number];

export default async function ForgotPasswordPage({
  params,
}: {
  params: { panel: string };
}) {
  if (!PANELS.includes(params.panel as Panel)) notFound();

  const panel = params.panel as Panel;
  const session = await getCurrentSession();

  if (session?.panel === "client") redirect("/client/dashboard");
  if (session?.panel === "agent") redirect("/agent/dashboard");

  return <ForgotPasswordForm panel={panel} />;
}
