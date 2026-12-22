'use client';
import { useRouter } from 'next/navigation';
import { DeveloperPayoutsPage } from '@/components/agent/pages/DeveloperPayoutsPage';
export default function Page(){
  const router = useRouter();
  return <DeveloperPayoutsPage onNavigate={(to: string) => router.push(to)} />;
}
