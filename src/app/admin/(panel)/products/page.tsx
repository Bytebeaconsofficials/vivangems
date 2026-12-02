import Link from 'next/link';
import { getItems } from '@/lib/catalog';
import { CATEGORIES, inr } from '@/lib/products';

export default async function ProductsPage() {
  const items = await getItems({ includeHidden: true });
  return (
    <>
      <header className="adm-head"><h1 className="h"><i>P</i>roducts.</h1></header>
      {CATEGORIES.map(c => (
        <section key={c.slug} className="adm-card adm-scroll">
          <h2 className="cap">{c.name}</h2>
          <table className="adm-table">
            <thead><tr><th></th><th>Piece</th><th>Stone / finish</th><th className="num">Price</th><th>In shop</th></tr></thead>
            <tbody>
              {items.filter(i => i.category === c.slug).map(i => (
                <tr key={i.slug}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny admin thumbnail */}
                  <td className="adm-thumb"><img src={i.image} alt="" /></td>
                  <td><Link href={`/admin/products/${i.slug}`}>{i.name}</Link>{i.ring && <span className="adm-sub"> · 3D</span>}</td>
                  <td>{i.stone}</td>
                  <td className="num">{inr(i.priceCents)}</td>
                  <td><span className={`adm-status ${i.active ? 's-delivered' : 's-cancelled'}`}>{i.active ? 'live' : 'hidden'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}
