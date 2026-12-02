import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { requireAdmin } from '@/lib/auth';
import { logout } from '@/app/actions/admin';
import { Logo } from '@/components/Logo';
import { AdminNav } from '../ui';
import '../admin.css';

export const metadata: Metadata = { title: 'Admin — Vivan Gems', robots: { index: false } };

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin(); // second check behind the proxy
  return (
    <div className="adm">
      <aside className="adm-side">
        <Logo />
        <AdminNav />
        <form action={logout}><button className="adm-link">Sign out</button></form>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
