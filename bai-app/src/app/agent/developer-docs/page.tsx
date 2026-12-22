'use client';
import { useRouter } from 'next/navigation';
import { DeveloperDocsPage } from '@/components/agent/pages/DeveloperDocsPage';
export default function Page(){
  const router = useRouter();
  return <DeveloperDocsPage onNavigate={(to: string) => router.push(to)} />;
}
