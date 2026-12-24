'use client';
import { useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { AgentApprovalPage } from '@/components/agent/pages/AgentApprovalPage';
export default function Page(){
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id ?? "");
  const onNavigate = useCallback((to: string) => router.push(to), [router]);
  return <AgentApprovalPage agentId={id} onNavigate={onNavigate} />;
}
