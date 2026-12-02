import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { ClearCart } from '@/components/ClearCart';
import { getOrder } from '@/lib/orders';
import { getContent } from '@/lib/catalog';
import { inr } from '@/lib/products';

export const metadata: Metadata = { title: 'Order received — Vivan Gems', robots: { index: false } };

// the reference is random (8 characters from 31), so this page is only reachable from the checkout redirect
export default async function OrderPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const [o, c] = await Promise.all([getOrder(ref.toUpperCase()), getContent()]);
  if (!o) notFound();
  return (
    <>
      <header className="page-head"><Nav /></header>
      <main className="cat order-done">
        <ClearCart />
        <p className="cap crumbs">Order {o.ref}</p>
        <h1 className="h page-title"><i>T</i>hank you, {o.name.split(' ')[0]}.</h1>
        <p className="pdp-desc">We have your order. We will call {o.phone} within one working day to confirm it, then make your pieces.</p>
        <ul className="bag-lines">
          {o.lines.map(l => (
            <li className="bag-line" key={`${l.slug}|${l.stone}`}>
              <div className="bag-info"><span className="bag-name">{l.name}.</span><span className="small">{l.stone} · {l.qty} × {inr(l.unit_cents)}</span></div>
              <div className="bag-end"><span className="price">{inr(l.unit_cents * l.qty)}</span></div>
            </li>
          ))}
          <li className="bag-total"><span className="cap">Total, paid on delivery</span><span className="price">{inr(o.total_cents)}</span></li>
        </ul>
        <p className="small">Delivering to {o.address}, {o.city}.</p>
        <Link className="link cap" href="/collections">Keep looking</Link>
      </main>
      <Footer c={c} />
    </>
  );
}
