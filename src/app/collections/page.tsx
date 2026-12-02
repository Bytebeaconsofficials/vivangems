import type { Metadata } from 'next';
import { Nav } from '@/components/Nav';
import { Collections } from '@/components/Collections';
import { Footer } from '@/components/Footer';
import { getItems, getContent } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Collections — Vivan Gems',
  description: 'Rings, necklaces, earrings and bracelets from Vivan Gems, made by hand in small batches.',
};

export default async function CollectionsPage() {
  const [items, c] = await Promise.all([getItems(), getContent()]);
  return (
    <>
      <header className="page-head"><Nav /></header>
      <main><Collections items={items} c={c} page /></main>
      <Footer c={c} />
    </>
  );
}
