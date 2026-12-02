import type { Metadata } from 'next';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { CartView } from '@/components/CartView';
import { getItems, getContent } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Your cart — Vivan Gems', robots: { index: false } };

export default async function CartPage() {
  const [items, c] = await Promise.all([getItems(), getContent()]);
  return (
    <>
      <header className="page-head"><Nav /></header>
      <main className="cat">
        <h1 className="h page-title"><i>Y</i>our cart.</h1>
        <CartView items={items} />
      </main>
      <Footer c={c} />
    </>
  );
}
