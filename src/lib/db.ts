import { SEED_ITEMS } from './products.ts';

type Row = Record<string, unknown>;
export type Query = <T = Row>(text: string, params?: unknown[]) => Promise<T[]>;

// money columns (*_cents) hold integer hundredths of the currency: paise, since prices are in INR
const SCHEMA = [
  `create table if not exists products (
    slug text primary key, name text not null, category text not null,
    price_cents integer not null check (price_cents >= 0), metal text not null, stone text not null,
    description text not null, image text not null, alt text not null,
    sort integer not null default 0, active boolean not null default true)`,
  `create table if not exists content (key text primary key, value text not null)`,
  `create table if not exists orders (
    id serial primary key, ref text unique not null, created_at timestamptz not null default now(),
    status text not null default 'new', name text not null, email text not null, phone text not null,
    address text not null, city text not null, notes text not null default '', total_cents integer not null)`,
  `create table if not exists order_items (
    id serial primary key, order_id integer not null references orders(id) on delete cascade,
    slug text not null, name text not null, stone text not null,
    unit_cents integer not null, qty integer not null check (qty > 0))`,
  // uploaded product photos live in the database so they survive serverless deploys (no writable disk there)
  `create table if not exists media (id text primary key, type text not null, data text not null, created_at timestamptz not null default now())`,
];

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(url);
    return ((text: string, params: unknown[] = []) => sql.query(text, params)) as Query;
  }
  // ponytail: no DATABASE_URL → embedded Postgres (PGlite) in ./data/pg. One process only, for local use;
  // run `npx neon@latest claim create` and the same code switches to Neon.
  const { PGlite } = await import('@electric-sql/pglite');
  const dir = process.env.PGLITE_DIR ?? './data/pg';
  if (!dir.includes('://')) (await import('node:fs')).mkdirSync(dir, { recursive: true }); // PGlite won't create parent folders
  const db = new PGlite(dir);
  return (async (text: string, params: unknown[] = []) => (await db.query(text, params)).rows) as Query;
}

async function migrate(q: Query) {
  for (const stmt of SCHEMA) await q(stmt); // one statement per call: Neon's HTTP driver runs a single statement
  // first run only: products already present (including admin edits) are left alone
  await q(
    `insert into products (slug, name, category, price_cents, metal, stone, description, image, alt, sort)
     select x.slug, x.name, x.category, x.price_cents, x.metal, x.stone, x.description, x.image, x.alt, x.sort
     from jsonb_to_recordset($1::jsonb) as x(slug text, name text, category text, price_cents int, metal text,
       stone text, description text, image text, alt text, sort int)
     on conflict (slug) do nothing`,
    [JSON.stringify(SEED_ITEMS.map((i, n) => ({ ...i, price_cents: i.priceCents, sort: n })))],
  );
}

// one connection per server process, shared across Next's module instances
const g = globalThis as unknown as { __vgDb?: Promise<Query> };
export function db(): Promise<Query> {
  return (g.__vgDb ??= connect().then(async q => { await migrate(q); return q; }).catch(e => { g.__vgDb = undefined; throw e; }));
}
export const q: Query = async (text, params) => (await db())(text, params);
