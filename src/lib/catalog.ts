import { q } from './db.ts';
import { RING_SPECS, type Item, type Category, type Metal } from './products.ts';
import { DEFAULTS, type Content } from './content.ts';

type ProductRow = {
  slug: string; name: string; category: string; price_cents: number; metal: string; stone: string;
  description: string; image: string; alt: string; sort: number; active: boolean;
};

const toItem = (r: ProductRow): Item => ({
  slug: r.slug, name: r.name, category: r.category as Category, priceCents: Number(r.price_cents),
  metal: r.metal as Metal, stone: r.stone, description: r.description, image: r.image, alt: r.alt,
  sort: Number(r.sort), active: Boolean(r.active),
  ...(RING_SPECS[r.slug] && { ring: RING_SPECS[r.slug] }),
});

/** Live catalogue. Hidden products are left out unless the admin asks for them. */
export async function getItems({ includeHidden = false } = {}): Promise<Item[]> {
  const rows = await q<ProductRow>(`select * from products ${includeHidden ? '' : 'where active'} order by sort, name`);
  return rows.map(toItem);
}

export async function getItem(slug: string, { includeHidden = false } = {}): Promise<Item | undefined> {
  const [r] = await q<ProductRow>(`select * from products where slug = $1 ${includeHidden ? '' : 'and active'}`, [slug]);
  return r && toItem(r);
}

/** Landing-page text: defaults overlaid with whatever the admin has changed. */
export async function getContent(): Promise<Content> {
  const rows = await q<{ key: string; value: string }>('select key, value from content');
  return { ...DEFAULTS, ...Object.fromEntries(rows.map(r => [r.key, r.value])) };
}
