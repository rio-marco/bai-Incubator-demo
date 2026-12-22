'use client';
import { useRouter } from 'next/navigation';
import { SettingsPage } from '@/components/agent/pages/SettingsPage';
export default function Page(){
  const router = useRouter();
  return <SettingsPage onNavigate={(to: string) => router.push(to)} />;
}
