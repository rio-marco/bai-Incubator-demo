'use client';
import { useRouter } from 'next/navigation';
import { MyAgentsPage } from '@/components/agent/pages/MyAgentsPage';
export default function Page(){
  const router = useRouter();
  return <MyAgentsPage onNavigate={(to: string) => router.push(to)} />;
}
