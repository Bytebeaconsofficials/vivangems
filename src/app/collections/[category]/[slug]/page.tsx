import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Split, Line } from '@/components/Split';
import { AddToCart } from '@/components/AddToCart';
import { ItemCard } from '@/components/ItemCard';
import { RingViewer } from '@/components/RingViewer';
import { isUpload } from '@/components/ItemCard';
import { CATEGORIES, inr, type Product } from '@/lib/products';
import { getItem, getItems, getContent } from '@/lib/catalog';

type Props = { params: Promise<{ category: string; slug: string }> };

// a piece has exactly one address: the right slug under the wrong category is a 404
const find = async (category: string, slug: string) => {
  const it = await getItem(slug);
  return it?.category === category ? it : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const it = await find(category, slug);
  return it ? { title: `${it.name} — Vivan Gems`, description: it.description, openGraph: { images: [it.image] } } : {};
}

export default async function ProductPage({ params }: Props) {
  const { category, slug } = await params;
  const it = await find(category, slug);
  if (!it) notFound();
  const [all, c] = await Promise.all([getItems(), getContent()]);
  const cat = CATEGORIES.find(x => x.slug === it.category)!;
  const more = all.filter(x => x.category === it.category && x.slug !== it.slug).slice(0, 3);

  return (
    <>
      <header className="page-head"><Nav /></header>
      <main className="pdp">
        <nav className="crumbs cap" aria-label="Breadcrumb">
          <Link href="/collections">Collections</Link><span aria-hidden="true">/</span>
          <Link href={`/collections/${cat.slug}`}>{cat.name}</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{it.name}</span>
        </nav>
        <div className="pdp-grid">
          <div className="pdp-media">
            <div className="pdp-photo"><Image src={it.image} alt={it.alt} fill sizes="(max-width:767px) 100vw, 56vw" priority unoptimized={isUpload(it.image)} /></div>
            {it.ring && <RingViewer product={it as Product} />}
          </div>
          <div className="pdp-info">
            <Split as="h1" className="h"><Line><i>{it.name[0]}</i>{it.name.slice(1)}.</Line></Split>
            <p className="pdp-price">{inr(it.priceCents)}</p>
            <p className="small">{it.metal} · {it.stone} · Handmade</p>
            <p className="pdp-desc">{it.description}</p>
            <AddToCart slug={it.slug} name={it.name} big defaultGem={it.ring?.gem} />
            {it.ring && <p className="small">Try another centre stone in the 3D view.</p>}
            <dl className="pdp-details">
              <dt className="cap">Metal</dt><dd>18k {it.metal.toLowerCase()}</dd>
              <dt className="cap">Stone</dt><dd>{it.stone}</dd>
              <dt className="cap">Made</dt><dd>By hand, in small batches</dd>
              <dt className="cap">Delivery</dt><dd>Made to order, ships in 3–4 weeks</dd>
            </dl>
          </div>
        </div>

        {more.length > 0 && (
          <section className="pdp-more" aria-labelledby="more-h">
            <div className="sec-head">
              <Split className="h" id="more-h"><Line>More <i>{cat.name[0].toLowerCase()}</i>{cat.name.slice(1).toLowerCase()}.</Line></Split>
              <Link className="link cap" href={`/collections/${cat.slug}`}>All {cat.name.toLowerCase()}</Link>
            </div>
            <ul className="items">{more.map(x => <ItemCard key={x.slug} it={x} heading="h3" />)}</ul>
          </section>
        )}
      </main>
      <Footer c={c} />
    </>
  );
}
