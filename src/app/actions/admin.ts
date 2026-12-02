'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { SESSION_COOKIE, SESSION_TTL_MS, adminConfigured, checkPassword, signSession } from '@/lib/session';
import { setStatus, isStatus } from '@/lib/orders';
import { q } from '@/lib/db';
import { DEFAULTS, FIELDS } from '@/lib/content';
import { METALS, type Metal } from '@/lib/products';
import { MEDIA_TYPES, MAX_UPLOAD, saveUpload } from '@/lib/media';

export type FormState = { error?: string; ok?: string } | null;

// ---------- session ----------
export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!adminConfigured()) return { error: 'Admin is not set up: ADMIN_PASSWORD and ADMIN_SECRET are missing from .env.local.' };
  if (!checkPassword(String(form.get('password') ?? ''))) {
    await new Promise(r => setTimeout(r, 700)); // ponytail: slows guessing; add a real rate limit before going public
    return { error: 'That password is not right.' };
  }
  (await cookies()).set(SESSION_COOKIE, signSession(), {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_TTL_MS / 1000,
  });
  const next = String(form.get('next') ?? '');
  redirect(next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin'); // only ever back into the admin
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/admin/login');
}

// ---------- orders ----------
export async function updateOrderStatus(ref: string, form: FormData) {
  await requireAdmin();
  const status = form.get('status');
  if (isStatus(status)) await setStatus(ref, status);
  redirect(`/admin/orders/${ref.toLowerCase()}?saved=1`);
}

// ---------- landing-page text ----------
export async function saveContent(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  for (const f of FIELDS) {
    const raw = form.get(f.key);
    if (typeof raw !== 'string') continue;
    const value = raw.replace(/\r\n?/g, '\n').trim();
    if (value.length > 2000) return { error: `“${f.label}” is longer than 2000 characters.` };
    // an empty field or the default text means "use the default": no row
    if (!value || value === DEFAULTS[f.key]) await q('delete from content where key = $1', [f.key]);
    else await q('insert into content (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value', [f.key, value]);
  }
  return { ok: 'Saved. The site shows the new text now.' };
}

// ---------- products ----------
export async function saveProduct(slug: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const s = (k: string) => String(form.get(k) ?? '').trim();
  const name = s('name'), stone = s('stone'), description = s('description'), alt = s('alt'), metal = s('metal');
  const rupees = Number(s('price').replace(/[,\s₹]/g, '')); // accepts 2,21,500 or 221500
  const sort = Number.parseInt(s('sort') || '0', 10);

  if (name.length < 1 || name.length > 80) return { error: 'Name must be 1–80 characters.' };
  if (!Number.isFinite(rupees) || rupees < 0 || rupees > 10_000_000) return { error: 'Price must be a number of rupees up to ₹1,00,00,000, e.g. 221500.' };
  if (!METALS.includes(metal as Metal)) return { error: 'Pick a metal.' };
  if (stone.length < 1 || stone.length > 80) return { error: 'Stone must be 1–80 characters.' };
  if (description.length < 1 || description.length > 1000) return { error: 'Description must be 1–1000 characters.' };
  if (alt.length < 1 || alt.length > 200) return { error: 'Describe the photo (1–200 characters) for people using screen readers.' };
  if (!Number.isInteger(sort)) return { error: 'Order must be a whole number.' };

  let image = s('image');
  const file = form.get('upload');
  if (file instanceof File && file.size > 0) {
    if (!MEDIA_TYPES[file.type]) return { error: 'Upload a JPEG, PNG or WebP photo.' };
    if (file.size > MAX_UPLOAD) return { error: 'That photo is over 4 MB. Please export a smaller one.' };
    image = await saveUpload(file);
  }
  if (!/^\/(assets\/[\w.-]+\.(webp|jpe?g|png)|media\/[a-f0-9]{24})$/i.test(image)) return { error: 'Pick a photo.' };

  const rows = await q('update products set name=$2, price_cents=$3, metal=$4, stone=$5, description=$6, image=$7, alt=$8, sort=$9, active=$10 where slug=$1 returning slug',
    [slug, name, Math.round(rupees * 100), metal, stone, description, image, alt, sort, form.get('active') === 'on']);
  if (!rows.length) return { error: 'That piece no longer exists.' };
  return { ok: 'Saved. The shop shows the change now.' };
}
