import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Split, Line } from '@/components/Split';
import { ItemCard } from '@/components/ItemCard';
import { CATEGORIES } from '@/lib/products';
import { getItems, getContent } from '@/lib/catalog';

type Props = { params: Promise<{ category: string }> };


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES.find(x => x.slug === category);
  return c ? { title: `${c.name} — Vivan Gems`, description: c.blurb } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const c = CATEGORIES.find(x => x.slug === category);
  if (!c) notFound(); // only the four known categories exist
  const [all, content] = await Promise.all([getItems(), getContent()]);
  const items = all.filter(i => i.category === c.slug);

  return (
    <>
      <header className="page-head"><Nav /></header>
      <main className="cat">
        <nav className="crumbs cap" aria-label="Breadcrumb">
          <Link href="/collections">Collections</Link><span aria-hidden="true">/</span><span aria-current="page">{c.name}</span>
        </nav>
        <div className="sec-head">
          <Split as="h1" className="h"><Line><i>{c.name[0]}</i>{c.name.slice(1)}.</Line></Split>
          <p className="small">{c.blurb}</p>
        </div>
        <nav className="cat-tabs" aria-label="Collections">
          {CATEGORIES.map(x => (
            <Link key={x.slug} className="tab cap" href={`/collections/${x.slug}`} aria-current={x.slug === c.slug ? 'page' : undefined}>
              {x.name} <span>{all.filter(i => i.category === x.slug).length}</span>
            </Link>
          ))}
        </nav>
        <ul className="items">{items.map((it, i) => <ItemCard key={it.slug} it={it} priority={i < 3} />)}</ul>
      </main>
      <Footer c={content} />
    </>
  );
}
