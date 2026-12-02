import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { LoginForm } from '../ui';
import '../admin.css';

export const metadata: Metadata = { title: 'Sign in — Vivan Gems admin', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await isAdmin()) redirect('/admin');
  const { next } = await searchParams;
  return (
    <main className="adm-login">
      <LoginForm next={next ?? '/admin'} />
    </main>
  );
}
