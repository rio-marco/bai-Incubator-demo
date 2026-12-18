import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

const PANELS = ["client", "agent"] as const;
type Panel = (typeof PANELS)[number];

export function generateStaticParams() {
  return PANELS.map((panel) => ({ panel }));
}

export default function PanelLoginPage({ params }: { params: { panel: string } }) {
  if (!PANELS.includes(params.panel as Panel)) notFound();
  const panel = params.panel as Panel;

  return (
    <AuthShell
      bullets={
        panel === "agent"
          ? [
              "Standardised MCP / API integration contract",
              "Compatibility, performance and efficiency scoring",
              "Transparent commissions and settlement history",
            ]
          : undefined
      }
    >
      <LoginForm defaultRole={panel} />
    </AuthShell>
  );
}
