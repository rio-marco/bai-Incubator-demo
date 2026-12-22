'use client';
import { useRouter } from 'next/navigation';
import { DeveloperHubPage } from '@/components/agent/pages/DeveloperHubPage';
export default function Page(){
  const router = useRouter();
  return <DeveloperHubPage onNavigate={(to: string) => router.push(to)} />;
}
