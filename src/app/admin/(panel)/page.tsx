import Link from 'next/link';
import { listOrders, countByStatus, STATUSES, isStatus } from '@/lib/orders';
import { inr } from '@/lib/products';

const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = isStatus(status) ? status : undefined;
  const [orders, counts] = await Promise.all([listOrders(filter), countByStatus()]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <header className="adm-head"><h1 className="h"><i>O</i>rders.</h1></header>
      <nav className="adm-tabs" aria-label="Filter orders">
        <Link href="/admin" aria-current={!filter ? 'page' : undefined}>All <span>{total}</span></Link>
        {STATUSES.map(s => <Link key={s} href={`/admin?status=${s}`} aria-current={filter === s ? 'page' : undefined}>{s} <span>{counts[s] ?? 0}</span></Link>)}
      </nav>
      {orders.length === 0 ? (
        <div className="adm-card adm-empty">
          <p>{filter ? `No ${filter} orders.` : 'No orders yet.'}</p>
          <p className="adm-help">Orders placed from the cart page arrive here straight away, newest first.</p>
        </div>
      ) : (
        <div className="adm-card adm-scroll">
          <table className="adm-table">
            <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>City</th><th className="num">Pieces</th><th className="num">Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.ref}>
                  <td><Link href={`/admin/orders/${o.ref.toLowerCase()}`}>{o.ref}</Link></td>
                  <td>{when.format(new Date(o.created_at))}</td>
                  <td>{o.name}<br /><span className="adm-sub">{o.email}</span></td>
                  <td>{o.city}</td>
                  <td className="num">{o.items}</td>
                  <td className="num">{inr(o.total_cents)}</td>
                  <td><span className={`adm-status s-${o.status}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
