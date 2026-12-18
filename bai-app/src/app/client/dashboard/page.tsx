import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";

export default async function ClientDashboardPage() {
  const session = await getCurrentSession();
  if (!session || session.panel !== "client") redirect("/login");
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <p className="text-sm font-medium text-primary">BAI Incubator · Client Portal</p>
      <h1 className="mt-3 text-3xl font-semibold">Client dashboard</h1>
      <p className="mt-3 text-muted-foreground">You are signed in. Your client workspace will appear here.</p>
    </main>
  );
}
