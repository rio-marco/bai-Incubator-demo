"use client";

import { useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { AgentOnboardingPage } from "@/components/agent/pages/AgentOnboardingPage";

export default function Page() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id ?? "");
  const onNavigate = useCallback((to: string) => router.push(to), [router]);

  return (
    <AgentOnboardingPage
      agentId={id}
      onNavigate={onNavigate}
      variant="edit"
    />
  );
}
