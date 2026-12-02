import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder, STATUSES } from '@/lib/orders';
import { updateOrderStatus } from '@/app/actions/admin';
import { inr } from '@/lib/products';

const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeStyle: 'short' });

export default async function OrderPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ ref }, { saved }] = await Promise.all([params, searchParams]);
  const o = await getOrder(ref.toUpperCase());
  if (!o) notFound();

  return (
    <>
      <header className="adm-head">
        <Link className="adm-back cap" href="/admin">← All orders</Link>
        <h1 className="h">{o.ref}</h1>
        <p className="adm-sub">{when.format(new Date(o.created_at))}</p>
      </header>
      <div className="adm-grid">
        <section className="adm-card">
          <h2 className="cap">Pieces</h2>
          <table className="adm-table">
            <thead><tr><th>Piece</th><th>Stone</th><th className="num">Qty</th><th className="num">Each</th><th className="num">Line</th></tr></thead>
            <tbody>
              {o.lines.map(l => (
                <tr key={`${l.slug}|${l.stone}`}><td>{l.name}</td><td>{l.stone}</td><td className="num">{l.qty}</td><td className="num">{inr(l.unit_cents)}</td><td className="num">{inr(l.unit_cents * l.qty)}</td></tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={4}>Total (pay on delivery)</td><td className="num">{inr(o.total_cents)}</td></tr></tfoot>
          </table>
        </section>
        <section className="adm-card">
          <h2 className="cap">Customer</h2>
          <dl className="adm-dl">
            <dt>Name</dt><dd>{o.name}</dd>
            <dt>Phone</dt><dd><a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a></dd>
            <dt>Email</dt><dd><a href={`mailto:${o.email}`}>{o.email}</a></dd>
            <dt>Deliver to</dt><dd>{o.address}<br />{o.city}</dd>
            {o.notes && <><dt>Notes</dt><dd className="adm-notes">{o.notes}</dd></>}
          </dl>
          <form className="adm-status-form" action={updateOrderStatus.bind(null, o.ref)}>
            <label htmlFor="status" className="cap">Status</label>
            <select id="status" name="status" defaultValue={o.status}>{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select>
            <button className="adm-btn">Update</button>
          </form>
          {saved && <p className="adm-msg ok" role="status">Status saved.</p>}
        </section>
      </div>
    </>
  );
}
