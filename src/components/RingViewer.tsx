'use client';
import { useEffect, useRef, useState } from 'react';
import { createRingScene, buildRing, updateRig, refeed, type Rig } from '@/lib/rings';
import { damp, smooth, inView, prefersReducedMotion } from '@/lib/motion';
import { GEMS, type GemKey, type Product } from '@/lib/products';
import { useCart } from './Providers';

/** One ring on the dark stage: its stones are set when it comes into view, it turns, it can be dragged, its stone swapped. */
export function RingViewer({ product }: { product: Product }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), rig = useRef<Rig | null>(null);
  const [gem, setGem] = useState<GemKey>(product.ring.gem);
  const { pickStone } = useCart();

  useEffect(() => {
    const reduce = prefersReducedMotion();
    const { renderer, scene, cam, fit, dispose } = createRingScene(canvas.current!);
    const r = buildRing(product.ring); rig.current = r; scene.add(r.group);
    const ro = new ResizeObserver(() => fit(box.current!, 6.5)); ro.observe(box.current!);

    // drag to turn; the auto-spin carries on from wherever it is let go
    let dragX = 0, turn = 0, spin = 0, down: number | null = null;
    const el = canvas.current!;
    const onDown = (e: PointerEvent) => { down = e.clientX; el.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => { if (down !== null) { dragX += (e.clientX - down) * 0.012; down = e.clientX; } };
    const onUp = () => { down = null; };
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);

    let raf = 0, last = performance.now(), seen = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!inView(box.current!)) return;
      if (seen < 0) seen = now; // the stones are set the first time the viewer is on screen
      const t = (now - seen) / 1000;
      if (!reduce && down === null) spin += dt * 0.45;
      turn = damp(turn, dragX, 10, dt);
      r.group.position.y = 0.15;
      r.group.rotation.set(0.32, spin + turn, 0);
      updateRig(r, dt, delay => (reduce ? 1 : smooth(0.3 + delay * 4, 1.5 + delay * 4, t)));
      renderer.render(scene, cam);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); dispose();
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp);
    };
  }, [product]);

  const pick = (k: GemKey) => {
    if (k === gem) return;
    setGem(k);
    pickStone(product.slug, k);
    if (rig.current) refeed(rig.current, k);
  };

  return (
    <div className="stage viewer" ref={box}>
      <canvas className="gl" ref={canvas} role="img" aria-label={`${product.name} in ${product.metal.toLowerCase()} with ${/^[aeiou]/i.test(GEMS[gem].label) ? 'an' : 'a'} ${GEMS[gem].label.toLowerCase()} centre stone`} />
      <span className="label cap">Drag to turn</span>
      <div className="picker" role="group" aria-label={`Centre stone for ${product.name}`}>
        {(Object.keys(GEMS) as GemKey[]).map(k => (
          <button key={k} className="pill cap" type="button" aria-pressed={gem === k} onClick={() => pick(k)}>
            <i style={{ background: GEMS[k].swatch }} />{GEMS[k].label}
          </button>
        ))}
      </div>
    </div>
  );
}
