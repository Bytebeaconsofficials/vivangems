'use client';
// Client pieces of the admin: forms that show their result inline, and the nav that marks the current page.
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { login, saveContent, saveProduct, type FormState } from '@/app/actions/admin';
import type { Field } from '@/lib/content';
import { METALS, inr, type Item } from '@/lib/products';

function Result({ s }: { s: FormState }) {
  if (!s) return null;
  return <p className={`adm-msg ${s.error ? 'err' : 'ok'}`} role={s.error ? 'alert' : 'status'}>{s.error ?? s.ok}</p>;
}

export function AdminNav() {
  const path = usePathname();
  const links = [['/admin', 'Orders'], ['/admin/products', 'Products'], ['/admin/content', 'Site text']] as const;
  return (
    <nav aria-label="Admin">
      {links.map(([href, label]) => {
        const on = href === '/admin' ? path === '/admin' || path.startsWith('/admin/orders') : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? 'page' : undefined}>{label}</Link>;
      })}
      <a href="/" target="_blank" rel="noopener">View site ↗</a>
    </nav>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [s, action, pending] = useActionState(login, null);
  return (
    <form className="adm-card adm-form" action={action}>
      <h1 className="h"><i>A</i>dmin.</h1>
      <input type="hidden" name="next" value={next} />
      <div className="fld">
        <label htmlFor="pw" className="cap">Password</label>
        <input id="pw" name="password" type="password" autoComplete="current-password" required autoFocus />
      </div>
      <Result s={s} />
      <button className="adm-btn" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

export function ContentForm({ fields, values }: { fields: Field[]; values: Record<string, string> }) {
  const [s, action, pending] = useActionState(saveContent, null);
  const groups = [...new Set(fields.map(f => f.group))];
  return (
    <form className="adm-form" action={action}>
      <p className="adm-help">One line per row of a headline. Put a letter or word between asterisks to set it in gold italic: <code>*J*ewellery</code>. Clear a field to go back to the original text.</p>
      {groups.map(g => (
        <fieldset key={g} className="adm-card">
          <legend className="cap">{g}</legend>
          {fields.filter(f => f.group === g).map(f => (
            <div className="fld" key={f.key}>
              <label htmlFor={f.key} className="cap">{f.label}</label>
              {f.long
                ? <textarea id={f.key} name={f.key} defaultValue={values[f.key]} rows={Math.max(2, values[f.key].split('\n').length + 1)} />
                : <input id={f.key} name={f.key} defaultValue={values[f.key]} />}
            </div>
          ))}
        </fieldset>
      ))}
      <div className="adm-bar"><Result s={s} /><button className="adm-btn" disabled={pending}>{pending ? 'Saving…' : 'Save site text'}</button></div>
    </form>
  );
}

export function ProductForm({ item, images }: { item: Item; images: string[] }) {
  const [s, action, pending] = useActionState(saveProduct.bind(null, item.slug), null);
  const [image, setImage] = useState(item.image);
  return (
    <form className="adm-form adm-product" action={action}>
      <div className="adm-card">
        <div className="fld"><label htmlFor="name" className="cap">Name</label><input id="name" name="name" defaultValue={item.name} required maxLength={80} /></div>
        <div className="adm-row">
          <div className="fld"><label htmlFor="price" className="cap">Price (₹)</label>
            <input id="price" name="price" inputMode="decimal" defaultValue={String(item.priceCents / 100)} required />
            <p className="msg">Now {inr(item.priceCents)}</p></div>
          <div className="fld"><label htmlFor="metal" className="cap">Metal</label>
            <select id="metal" name="metal" defaultValue={item.metal}>{METALS.map(m => <option key={m}>{m}</option>)}</select></div>
          <div className="fld"><label htmlFor="sort" className="cap">Order</label>
            <input id="sort" name="sort" type="number" defaultValue={item.sort} /><p className="msg">Lower shows first</p></div>
        </div>
        <div className="fld"><label htmlFor="stone" className="cap">Stone / finish</label><input id="stone" name="stone" defaultValue={item.stone} required maxLength={80} /></div>
        <div className="fld"><label htmlFor="description" className="cap">Description</label><textarea id="description" name="description" defaultValue={item.description} rows={4} required maxLength={1000} /></div>
        <label className="adm-check"><input type="checkbox" name="active" defaultChecked={item.active} /> Live in the shop</label>
      </div>
      <div className="adm-card">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of any photo, including uploads */}
        <img className="adm-preview" src={image} alt="" />
        <div className="fld"><label htmlFor="image" className="cap">Photo</label>
          <select id="image" name="image" value={image} onChange={e => setImage(e.target.value)}>
            {images.map(src => <option key={src} value={src}>{src.replace(/^\/(assets|media)\//, '')}</option>)}
          </select></div>
        <div className="fld"><label htmlFor="upload" className="cap">Or upload a new photo</label>
          <input id="upload" name="upload" type="file" accept="image/jpeg,image/png,image/webp" />
          <p className="msg">JPEG, PNG or WebP, up to 4 MB. Portrait (4:5) looks best.</p></div>
        <div className="fld"><label htmlFor="alt" className="cap">Photo description</label><input id="alt" name="alt" defaultValue={item.alt} required maxLength={200} />
          <p className="msg">Read aloud to people using screen readers.</p></div>
      </div>
      <div className="adm-bar"><Result s={s} /><button className="adm-btn" disabled={pending}>{pending ? 'Saving…' : 'Save piece'}</button></div>
    </form>
  );
}
