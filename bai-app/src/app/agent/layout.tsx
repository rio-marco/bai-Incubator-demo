import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";
import { WorkspaceProvider } from "@/components/agent/context/WorkspaceContext";
import { AgentShell } from "@/components/agent/AgentShell";

export default async function AgentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  if (!session || session.panel !== "agent") {
    if (session?.panel === "client") redirect("/client/dashboard");
    redirect("/agent/login");
  }

  return (
    <WorkspaceProvider>
      <AgentShell>{children}</AgentShell>
    </WorkspaceProvider>
  );
}
