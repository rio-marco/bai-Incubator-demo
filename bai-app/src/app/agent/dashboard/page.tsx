'use client';
import { useRouter } from 'next/navigation';
import { DashboardPage } from '@/components/agent/pages/DashboardPage';
export default function Page(){
  const router = useRouter();
  return <DashboardPage onNavigate={(to: string) => router.push(to)} />;
}
