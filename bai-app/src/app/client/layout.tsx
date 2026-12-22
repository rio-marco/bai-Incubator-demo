import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  if (!session || session.panel !== "client") {
    if (session?.panel === "agent") redirect("/agent/dashboard");
    redirect("/client/login");
  }

  return <>{children}</>;
}
