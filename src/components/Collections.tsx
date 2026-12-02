import Image from 'next/image';
import Link from 'next/link';
import { Split } from './Split';
import { Lines } from './Rich';
import { CATEGORIES, type Item } from '@/lib/products';
import type { Content } from '@/lib/content';

const ROWS = [CATEGORIES.slice(0, 2), CATEGORIES.slice(2)];

/** The collections grid. On the home page it's a section (h2); on /collections it's the page itself (h1). */
export function Collections({ items, c, page = false }: { items: Item[]; c: Content; page?: boolean }) {
  return (
    <section className={`collections${page ? ' is-page' : ''}`} id="collections" aria-labelledby="col-h">
      <div className="sec-head">
        <Split as={page ? 'h1' : 'h2'} className="h" id="col-h"><Lines text={c['collections.title']} /></Split>
        <p className="small">{c['collections.text']}</p>
      </div>
      {ROWS.map((row, r) => (
        <div className={`grid${r ? ' row2' : ''}`} key={r}>
          {row.map(cat => {
            const n = items.filter(i => i.category === cat.slug).length;
            return (
              <Link className="tile" href={`/collections/${cat.slug}`} key={cat.slug}>
                <Image src={cat.image} alt={cat.alt} fill sizes="(max-width:767px) 100vw, 57vw" priority={page && r === 0} />
                <span className="t-name">{cat.name}.</span>
                <span className="t-count cap">{n} {n === 1 ? 'piece' : 'pieces'}</span>
                <span className="t-cta"><span className="pill cap">Explore collection</span></span>
              </Link>
            );
          })}
        </div>
      ))}
    </section>
  );
}
