import { notFound } from "next/navigation";
import { ClientRegisterForm } from "@/components/auth/client-register-form";
import { AgentRegisterForm } from "@/components/auth/agent-register-form";

const PANELS = ["client", "agent"] as const;
type Panel = (typeof PANELS)[number];

export function generateStaticParams() {
  return PANELS.map((panel) => ({ panel }));
}

export default function PanelRegisterPage({
  params,
}: {
  params: { panel: string };
}) {
  if (!PANELS.includes(params.panel as Panel)) notFound();
  const panel = params.panel as Panel;

  return panel === "agent" ? <AgentRegisterForm /> : <ClientRegisterForm />;
}
