import { notFound, redirect } from "next/navigation";
import { ClientRegisterForm } from "@/components/auth/client-register-form";
import { AgentRegisterForm } from "@/components/auth/agent-register-form";
import { getCurrentSession } from "@/lib/session";

const PANELS = ["client", "agent"] as const;
type Panel = (typeof PANELS)[number];

export function generateStaticParams() {
  return PANELS.map((panel) => ({ panel }));
}

export default async function PanelRegisterPage({
  params,
}: {
  params: { panel: string };
}) {
  if (!PANELS.includes(params.panel as Panel)) {
    notFound();
  }

  const panel = params.panel as Panel;
  const session = await getCurrentSession();

  if (session?.panel === "client") {
    redirect("/client/dashboard");
  }

  if (session?.panel === "agent") {
    redirect("/agent/dashboard");
  }

  return panel === "agent" ? <AgentRegisterForm /> : <ClientRegisterForm />;
}
