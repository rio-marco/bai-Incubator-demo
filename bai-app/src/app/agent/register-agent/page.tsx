'use client';
import { useRouter } from 'next/navigation';
import { AgentOnboardingPage } from '@/components/agent/pages/AgentOnboardingPage';
export default function Page(){
  const router = useRouter();
  return <AgentOnboardingPage onNavigate={(to: string) => router.push(to)} variant="register" />;
}
