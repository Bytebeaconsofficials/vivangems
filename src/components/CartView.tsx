'use client';
import { useActionState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from './Providers';
import { isUpload, itemHref } from './ItemCard';
import { placeOrder, type CheckoutState } from '@/app/actions/order';
import { GEMS, inr, type Item } from '@/lib/products';

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', auto: 'name' },
  { name: 'email', label: 'Email', type: 'email', auto: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', auto: 'tel', help: 'We call to confirm every order before we make it.' },
  { name: 'address', label: 'Street address', type: 'text', auto: 'street-address' },
  { name: 'city', label: 'City', type: 'text', auto: 'address-level2' },
] as const;

export function CartView({ items }: { items: Item[] }) {
  const { lines, ready, setQty, remove } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, null);
  const bySlug = new Map(items.map(i => [i.slug, i]));
  const rows = lines.map((l, i) => ({ l, i, it: bySlug.get(l.slug) }));
  const live = rows.filter(r => r.it);
  const total = live.reduce((s, r) => s + r.it!.priceCents * r.l.qty, 0);
  const err = state?.errors ?? {};

  if (!ready) return <div className="bag-empty small" aria-busy="true">Opening your cart…</div>;
  if (lines.length === 0) {
    return (
      <div className="bag-empty">
        <p className="small">Your cart is empty.</p>
        <Link className="link cap" href="/collections">Explore the collections</Link>
      </div>
    );
  }

  return (
    <div className="bag">
      <ul className="bag-lines" aria-label="Pieces in your cart">
        {rows.map(({ l, i, it }) => (
          <li className="bag-line" key={`${l.slug}|${l.stone ?? ''}`}>
            {it ? (
              <>
                <Link className="bag-img" href={itemHref(it)}><Image src={it.image} alt={it.alt} fill sizes="96px" unoptimized={isUpload(it.image)} /></Link>
                <div className="bag-info">
                  <Link className="bag-name" href={itemHref(it)}><i>{it.name[0]}</i>{it.name.slice(1)}.</Link>
                  <span className="small">{it.metal} · {l.stone ? GEMS[l.stone].label : it.stone}</span>
                  <div className="qty" role="group" aria-label={`Quantity of ${it.name}`}>
                    <button type="button" onClick={() => setQty(i, l.qty - 1)} disabled={l.qty <= 1} aria-label="One fewer">−</button>
                    <span aria-live="polite">{l.qty}</span>
                    <button type="button" onClick={() => setQty(i, l.qty + 1)} disabled={l.qty >= 20} aria-label="One more">+</button>
                  </div>
                </div>
                <div className="bag-end">
                  <span className="price">{inr(it.priceCents * l.qty)}</span>
                  <button type="button" className="remove cap" onClick={() => remove(i)}>Remove</button>
                </div>
              </>
            ) : (
              <div className="bag-gone">
                <span className="small">A piece in your cart is no longer available.</span>
                <button type="button" className="remove cap" onClick={() => remove(i)}>Remove</button>
              </div>
            )}
          </li>
        ))}
        <li className="bag-total"><span className="cap">Total</span><span className="price">{inr(total)}</span></li>
      </ul>

      <form className="checkout" action={action} noValidate>
        <h2 className="h"><i>D</i>elivery.</h2>
        <p className="small">No payment now: we call you to confirm the order, then you pay on delivery.</p>
        <input type="hidden" name="lines" value={JSON.stringify(lines)} />
        {FIELDS.map(f => (
          <div className="fld" key={f.name}>
            <label htmlFor={`co-${f.name}`} className="cap">{f.label}</label>
            <input id={`co-${f.name}`} name={f.name} type={f.type} autoComplete={f.auto} required defaultValue={state?.values[f.name]}
              aria-invalid={!!err[f.name]} aria-describedby={`co-${f.name}-msg`} />
            <p id={`co-${f.name}-msg`} className={`msg${err[f.name] ? ' err' : ''}`}>{err[f.name] ?? ('help' in f ? f.help : '')}</p>
          </div>
        ))}
        <div className="fld">
          <label htmlFor="co-notes" className="cap">Notes <span className="opt">(optional)</span></label>
          <textarea id="co-notes" name="notes" rows={3} defaultValue={state?.values.notes} aria-invalid={!!err.notes} aria-describedby="co-notes-msg" />
          <p id="co-notes-msg" className={`msg${err.notes ? ' err' : ''}`}>{err.notes ?? 'Ring size, engraving, a time to call.'}</p>
        </div>
        {err.lines && <p className="msg err" role="alert">{err.lines}</p>}
        <button className="add cap big" type="submit" disabled={pending || live.length === 0}>{pending ? 'Placing order…' : `Place order · ${inr(total)}`}</button>
      </form>
    </div>
  );
}
