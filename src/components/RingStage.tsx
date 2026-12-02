'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { createRingScene, buildRing, updateRig, refeed, type Rig } from '@/lib/rings';
import { clamp, smooth, damp, progress, inView, prefersReducedMotion } from '@/lib/motion';
import { GEMS, inr, type GemKey, type Product } from '@/lib/products';
import { useCart } from './Providers';

export function RingStage({ products: PRODUCTS, label }: { products: Product[]; label: string }) {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]), rigs = useRef<Rig[]>([]);
  const [active, setActive] = useState(0), [dir, setDir] = useState(1);
  const [gems, setGems] = useState<GemKey[]>(PRODUCTS.map(p => p.ring.gem));
  const { add } = useCart();

  useEffect(() => {
    const reduce = prefersReducedMotion();
    const { renderer, scene, cam, fit, dispose } = createRingScene(canvas.current!);
    rigs.current = PRODUCTS.map(p => buildRing(p.ring));
    rigs.current.forEach(r => scene.add(r.group));
    const ro = new ResizeObserver(() => fit(stage.current!));
    ro.observe(stage.current!);

    const n = PRODUCTS.length, t0 = performance.now();
    let last = t0, raf = 0, sp = 0, shown = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000), t = (now - t0) / 1000; last = now;
      if (!inView(root.current!)) return;
      const idle = reduce ? 0 : t;
      // each ring gets one slice of the scroll: first its stones are set, then the carousel moves on
      const u = progress(root.current!) * n;
      let target = 0;
      for (let i = 0; i < n - 1; i++) target += smooth(i + 0.6, i + 0.95, u);
      sp = damp(sp, target, 6, dt);
      const cur = Math.round(sp);
      if (cur !== shown) { setDir(Math.sign(cur - shown)); setActive(cur); shown = cur; }

      rigs.current.forEach((rig, i) => {
        const d = i - sp, ad = Math.min(1.6, Math.abs(d));
        rig.group.position.set(d * 2.7, 0.15, -ad * 3);
        rig.group.rotation.set(0.32, idle * 0.35 + i * 1.3 + sp * Math.PI, Math.sin(idle * 0.6 + i) * 0.05);

        updateRig(rig, dt, delay => smooth(i + 0.05 + delay, i + 0.45 + delay, u));

        // over-under crossfade: photo i covers photo i-1, so the card never dips mid-scroll
        const img = imgs.current[i];
        if (img) {
          const o = i === 0 ? 1 : clamp((sp - i + 1) * 1.4 - 0.2);
          img.style.opacity = String(o); img.style.transform = `scale(${1.06 - 0.06 * o})`;
        }
      });
      renderer.render(scene, cam);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); dispose(); };
  }, []);

  const pick = (key: GemKey) => {
    if (gems[active] === key) return;
    setGems(g => g.map((x, i) => (i === active ? key : x)));
    const rig = rigs.current[active];
    if (rig) refeed(rig, key);
  };

  const p = PRODUCTS[active], spec = `${p.metal} · ${GEMS[gems[active]].label} · Handmade`;
  return (
    <section className="products" id="shop" aria-label="Featured rings" ref={root}>
      <div className="pin">
        <div className="card">
          {PRODUCTS.map((x, i) => (
            <Image key={x.slug} ref={el => { imgs.current[i] = el; }} src={x.image} alt={x.alt} fill sizes="(max-width:767px) 100vw, 50vw" />
          ))}
          <div className="p-name"><span className="swap" key={p.slug} data-dir={dir}><i>{p.name[0]}</i>{p.name.slice(1)}.</span></div>
          <div className="p-buy">
            <div className="row">
              <button className="pill cap" type="button" onClick={() => add(p.slug, gems[active] !== p.ring.gem ? gems[active] : undefined)}>
                <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 0v10M0 5h10" /></svg>
                Add to cart
              </button>
              <span className="pill cap">{inr(p.priceCents)}</span>
            </div>
            <div className="p-spec"><span className="swap" key={spec} data-dir={dir}>{spec}</span></div>
          </div>
        </div>

        <div className="stage" ref={stage}>
          <canvas className="gl" ref={canvas} role="img" aria-label={`${p.name}: a ${spec.toLowerCase()} ring turning on a black stage`} />
          <span className="label cap">{label}</span>
          <span className="idx cap">0{active + 1} / 0{PRODUCTS.length}</span>
          <div className="picker" role="group" aria-label={`Centre stone for ${p.name}`}>
            {(Object.keys(GEMS) as GemKey[]).map(k => (
              <button key={k} className="pill cap" type="button" aria-pressed={gems[active] === k} onClick={() => pick(k)}>
                <i style={{ background: GEMS[k].swatch }} />{GEMS[k].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
