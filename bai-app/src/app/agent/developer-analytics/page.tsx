'use client';
import { useRouter } from 'next/navigation';
import { DeveloperAnalyticsPage } from '@/components/agent/pages/DeveloperAnalyticsPage';
export default function Page(){
  const router = useRouter();
  return <DeveloperAnalyticsPage onNavigate={(to: string) => router.push(to)} />;
}
