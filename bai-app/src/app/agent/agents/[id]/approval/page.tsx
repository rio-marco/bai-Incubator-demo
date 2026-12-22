'use client';
import { useParams } from 'next/navigation';
import { AgentApprovalPage } from '@/components/agent/pages/AgentApprovalPage';
export default function Page(){
  const params = useParams();
  const id = String(params?.id ?? '');
  return <AgentApprovalPage agentId={id} />;
}
