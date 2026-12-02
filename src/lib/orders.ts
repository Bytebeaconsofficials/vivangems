import { randomInt } from 'node:crypto';
import { q } from './db.ts';
import { GEMS, RING_SPECS, isGem, type GemKey } from './products.ts';

export const STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
export type Status = (typeof STATUSES)[number];
export const isStatus = (s: unknown): s is Status => STATUSES.includes(s as Status);

export type CartLine = { slug: string; qty: number; stone?: GemKey };
const FIELDS = ['name', 'email', 'phone', 'address', 'city', 'notes'] as const;
export type Customer = Record<(typeof FIELDS)[number], string>;
export type OrderErrors = Partial<Record<(typeof FIELDS)[number] | 'lines', string>>;
export type OrderInput = Partial<Customer> & { lines?: unknown };

const RULES: Record<(typeof FIELDS)[number], [min: number, max: number, test: RegExp | null, msg: string]> = {
  name: [2, 100, null, 'Please enter your full name.'],
  email: [5, 200, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'That email doesn’t look complete.'],
  phone: [6, 30, /^\+?[\d\s()-]{6,30}$/, 'Please enter a phone number we can call.'],
  address: [5, 300, null, 'Please enter the street address.'],
  city: [2, 100, null, 'Please enter the city.'],
  notes: [0, 1000, null, 'Notes are limited to 1000 characters.'],
};

/** Pure validation of what the customer sent. Prices are never read from here. */
export function validateOrder(input: OrderInput): { ok: true; customer: Customer; lines: CartLine[] } | { ok: false; errors: OrderErrors } {
  const errors: OrderErrors = {};
  const customer = {} as Customer;
  for (const f of FIELDS) {
    const v = String(input[f] ?? '').trim();
    const [min, max, test, msg] = RULES[f];
    if (v.length < min || v.length > max || (test && !test.test(v))) errors[f] = msg;
    customer[f] = v;
  }

  let raw: unknown = input.lines;
  if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch { raw = null; } }
  const lines: CartLine[] = [];
  if (!Array.isArray(raw) || raw.length === 0) errors.lines = 'Your bag is empty.';
  else if (raw.length > 30) errors.lines = 'Too many lines in one order.';
  else for (const l of raw as Record<string, unknown>[]) {
    const ok = l && typeof l.slug === 'string' && /^[a-z0-9-]{1,60}$/.test(l.slug)
      && Number.isInteger(l.qty) && (l.qty as number) >= 1 && (l.qty as number) <= 20
      && (l.stone === undefined || l.stone === null || isGem(l.stone));
    if (!ok) { errors.lines = 'Something in your bag isn’t valid. Please remove it and add it again.'; break; }
    lines.push({ slug: l.slug as string, qty: l.qty as number, ...(isGem(l.stone) && { stone: l.stone }) });
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, customer, lines };
}

const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L
const newRef = () => 'VG-' + Array.from({ length: 8 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join('');

/** Validate, price from the database, and store the order with its items in one statement. */
export async function createOrder(input: OrderInput): Promise<{ ok: true; ref: string; totalCents: number } | { ok: false; errors: OrderErrors }> {
  const v = validateOrder(input);
  if (!v.ok) return v;

  const slugs = [...new Set(v.lines.map(l => l.slug))];
  const products = await q<{ slug: string; name: string; stone: string; price_cents: number }>(
    'select slug, name, stone, price_cents from products where active and slug = any($1::text[])', [slugs]);
  const bySlug = new Map(products.map(p => [p.slug, p]));

  // same piece with the same stone is one line
  const merged = new Map<string, CartLine>();
  for (const l of v.lines) {
    const p = bySlug.get(l.slug);
    if (!p) return { ok: false, errors: { lines: 'A piece in your bag is no longer available. Please remove it.' } };
    if (l.stone && !RING_SPECS[l.slug]) return { ok: false, errors: { lines: 'Only our 3D rings can take another stone.' } };
    const key = `${l.slug}|${l.stone ?? ''}`;
    const prev = merged.get(key);
    merged.set(key, { ...l, qty: Math.min(20, (prev?.qty ?? 0) + l.qty) });
  }
  const items = [...merged.values()].map(l => {
    const p = bySlug.get(l.slug)!;
    return { slug: l.slug, name: p.name, stone: l.stone ? GEMS[l.stone].label : p.stone, unit_cents: Number(p.price_cents), qty: l.qty };
  });
  const totalCents = items.reduce((s, i) => s + i.unit_cents * i.qty, 0);
  // ponytail: money columns are 32-bit integers (max ≈ ₹2.1 crore in paise); switch them to bigint if orders this size become real
  if (totalCents > 2_000_000_000) return { ok: false, errors: { lines: 'For orders over ₹2 crore, please call us and we will arrange it directly.' } };

  const c = v.customer;
  for (let attempt = 0; ; attempt++) {
    const ref = newRef();
    try {
      await q(
        `with o as (
           insert into orders (ref, name, email, phone, address, city, notes, total_cents)
           values ($1, $2, $3, $4, $5, $6, $7, $8) returning id)
         insert into order_items (order_id, slug, name, stone, unit_cents, qty)
         select o.id, x.slug, x.name, x.stone, x.unit_cents, x.qty
         from o, jsonb_to_recordset($9::jsonb) as x(slug text, name text, stone text, unit_cents int, qty int)`,
        [ref, c.name, c.email.toLowerCase(), c.phone, c.address, c.city, c.notes, totalCents, JSON.stringify(items)]);
      return { ok: true, ref, totalCents };
    } catch (e) {
      if (attempt < 2 && String(e).includes('orders_ref_key')) continue; // reference collision: draw a new one
      throw e;
    }
  }
}

export type OrderRow = {
  ref: string; created_at: Date; status: Status; name: string; email: string; phone: string;
  address: string; city: string; notes: string; total_cents: number; items: number;
};
export type OrderItemRow = { slug: string; name: string; stone: string; unit_cents: number; qty: number };

export async function listOrders(status?: Status): Promise<OrderRow[]> {
  return q<OrderRow>(
    `select o.ref, o.created_at, o.status, o.name, o.email, o.phone, o.address, o.city, o.notes, o.total_cents,
            coalesce(sum(i.qty), 0)::int as items
     from orders o left join order_items i on i.order_id = o.id
     where ($1::text is null or o.status = $1)
     group by o.id order by o.created_at desc limit 500`, [status ?? null]);
}

export async function getOrder(ref: string): Promise<(OrderRow & { lines: OrderItemRow[] }) | undefined> {
  const [o] = await q<OrderRow & { id: number }>('select o.*, 0 as items from orders o where o.ref = $1', [ref]);
  if (!o) return undefined;
  const lines = await q<OrderItemRow>('select slug, name, stone, unit_cents, qty from order_items where order_id = $1 order by id', [o.id]);
  return { ...o, items: lines.reduce((s, l) => s + l.qty, 0), lines };
}

export async function countByStatus(): Promise<Record<string, number>> {
  const rows = await q<{ status: string; n: number }>('select status, count(*)::int as n from orders group by status');
  return Object.fromEntries(rows.map(r => [r.status, Number(r.n)]));
}

export async function setStatus(ref: string, status: Status) {
  if (!isStatus(status)) throw new Error('Unknown status');
  await q('update orders set status = $1 where ref = $2', [status, ref]);
}
