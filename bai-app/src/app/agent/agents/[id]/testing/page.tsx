'use client';
import { useParams, useRouter } from 'next/navigation';
import { AgentTestingPage } from '@/components/agent/pages/AgentTestingPage';
export default function Page(){
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id ?? '');
  return <AgentTestingPage agentId={id} onNavigate={(to: string) => router.push(to)} />;
}
