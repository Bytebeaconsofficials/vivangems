import Image from 'next/image';
import Link from 'next/link';
import { AddToCart } from './AddToCart';
import { inr, type Item } from '@/lib/products';

export const itemHref = (it: Item) => `/collections/${it.category}/${it.slug}`;
/** Uploaded photos are served from the database by /media; Next's optimiser is for files in /public. */
export const isUpload = (src: string) => src.startsWith('/media/');

/** One piece in a listing: photo and name open its product page. */
export function ItemCard({ it, priority = false, heading: H = 'h2' }: { it: Item; priority?: boolean; heading?: 'h2' | 'h3' }) {
  const href = itemHref(it);
  return (
    <li className="item">
      <Link className="item-img" href={href} tabIndex={-1} aria-hidden="true">
        <Image src={it.image} alt="" fill sizes="(max-width:767px) 100vw, (max-width:1200px) 50vw, 33vw" priority={priority} unoptimized={isUpload(it.image)} />
        {it.ring && <span className="pill cap">View in 3D</span>}
      </Link>
      <div className="item-meta">
        <H className="item-name"><Link href={href}><i>{it.name[0]}</i>{it.name.slice(1)}.</Link></H>
        <span className="price">{inr(it.priceCents)}</span>
      </div>
      <p className="small">{it.metal} · {it.stone}</p>
      <AddToCart slug={it.slug} name={it.name} defaultGem={it.ring?.gem} />
    </li>
  );
}
