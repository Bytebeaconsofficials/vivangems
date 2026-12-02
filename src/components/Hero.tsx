'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import * as THREE from 'three';
import { createStage, gold, brilliantGeometry, gemMaterial } from '@/lib/gl';
import { smooth, damp, progress, inView, prefersReducedMotion } from '@/lib/motion';
import { Nav } from './Nav';
import { Lines, Breaks } from './Rich';
import type { Content } from '@/lib/content';

const TILES = ['hands', 'hoops', 'opal', 'pearl', 'rings', 'signet', 'earrings', 'bracelets'];
const v = (i: number) => ({ '--i': i }) as CSSProperties;

function buildPendant() {
  const pendant = new THREE.Group();
  const stone = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), gemMaterial('emerald'));
  stone.scale.set(0.6, 0.8, 0.32);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 16, 120), gold()); bezel.scale.set(0.64, 0.84, 1);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 16, 120), gold()); rope.scale.set(0.9, 1.1, 1);
  const halo = new THREE.InstancedMesh(brilliantGeometry(), gemMaterial('diamond'), 24), o = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    o.position.set(Math.cos(a) * 0.77, Math.sin(a) * 0.97, 0.03); o.rotation.set(Math.PI / 2, 0, 0); o.scale.setScalar(0.16);
    o.updateMatrix(); halo.setMatrixAt(i, o.matrix);
  }
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 16, 48), gold()); bail.position.y = 1.27; bail.rotation.y = Math.PI / 2;
  // chain: two runs of alternating links leaving the bail as a V
  const links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.06, 0.016, 8, 20), gold(0xe6c27c), 320);
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  let k = 0;
  for (const side of [-1, 1]) {
    // wide V, like a chain over the shoulders, so it clears the logo at the top of the frame
    const from = new THREE.Vector3(side * 0.05, 1.38, 0), dir = new THREE.Vector3(side * 3.6, 7.5, -0.4).sub(from).normalize();
    for (let i = 0; i < 160; i++) { // long enough to leave the frame even on portrait screens
      o.position.copy(from).addScaledVector(dir, i * 0.09);
      qa.setFromAxisAngle(Z, Math.atan2(dir.y, dir.x) - Math.PI / 2); qb.setFromAxisAngle(Y, i % 2 ? Math.PI / 2 : 0);
      o.quaternion.multiplyQuaternions(qa, qb); o.scale.set(1, 1.55, 1); o.updateMatrix(); links.setMatrixAt(k++, o.matrix);
    }
  }
  pendant.add(stone, bezel, rope, halo, bail, links);
  return pendant;
}

export function Hero({ c }: { c: Content }) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null), aside = useRef<HTMLDivElement>(null), foot = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null), revealImg = useRef<HTMLImageElement>(null), revealCopy = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setShown(true);
    const reduce = prefersReducedMotion();
    const { renderer, scene, dispose } = createStage(canvas.current!, '#f7f0e6');
    const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
    const pendant = buildPendant(), ring = new THREE.Group();
    scene.add(pendant, ring, new THREE.DirectionalLight(0xfff4e6, 1.2).translateX(3).translateY(4).translateZ(5));

    // rounded-corner mask shared by every photo tile
    const mc = document.createElement('canvas'); mc.width = mc.height = 256;
    const g = mc.getContext('2d')!; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, 256, 256, 62); g.fill();
    const mask = new THREE.CanvasTexture(mc), loader = new THREE.TextureLoader();
    const tiles = TILES.map(n => {
      const tex = loader.load(`/assets/${n}.webp`, t => { // cover-crop to square
        const img = t.image as HTMLImageElement, a = img.width / img.height;
        if (a > 1) { t.repeat.set(1 / a, 1); t.offset.set((1 - 1 / a) / 2, 0); } else { t.repeat.set(1, a); t.offset.set(0, (1 - a) / 2); }
      });
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, alphaMap: mask, transparent: true, toneMapped: false, opacity: 0 }));
      ring.add(m); return m;
    });

    const size = () => {
      renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight;
      // fit the ring (radius ~2.75 incl. tile) into ~56% of height, or ~92% of width on portrait screens
      const need = Math.max(2.75 / 0.56, 2.75 / 0.46 / cam.aspect);
      cam.position.z = need / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.updateProjectionMatrix();
    };
    size(); addEventListener('resize', size);
    const mouse = { x: 0, y: 0 }, st = { mx: 0, my: 0 };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; };
    addEventListener('pointermove', onMove);

    const t0 = performance.now(); let last = t0, raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000), t = (now - t0) / 1000; last = now;
      if (!inView(root.current!)) return;
      const idle = reduce ? 0 : t, p = progress(root.current!), intro = reduce ? 1 : smooth(0, 1.6, t);
      st.mx = damp(st.mx, mouse.x, 3, dt); st.my = damp(st.my, mouse.y, 3, dt);

      const fadeOut = String(1 - smooth(0.2, 0.44, p));
      h1.current!.style.opacity = aside.current!.style.opacity = foot.current!.style.opacity = fadeOut;
      h1.current!.style.translate = `0 ${-p * 60}px`;

      pendant.rotation.set(st.my * 0.2, Math.sin(idle * 0.5) * 0.32 + st.mx * 0.5 + p * 2.4, 0);
      pendant.position.y = (1 - intro) * -0.35 + Math.sin(idle * 0.9) * 0.04;
      pendant.scale.setScalar(0.85 + 0.15 * intro);
      ring.rotation.set(-0.32 + st.my * 0.12, 0.22 + st.mx * 0.18, 0);
      tiles.forEach((m, i) => {
        const a = (i / tiles.length) * Math.PI * 2 + idle * 0.06 + p * 2.6 + Math.PI / 2;
        const k = reduce ? 1 : smooth(0.25 + i * 0.09, 1.35 + i * 0.09, t); // staggered arrival
        m.position.set(Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0);
        m.scale.setScalar(0.94 * (0.7 + 0.3 * k)); (m.material as THREE.MeshBasicMaterial).opacity = k;
        m.quaternion.copy(ring.quaternion).invert(); // keep each photograph facing the viewer
      });

      // one photograph opens into a full-bleed spread
      const rv = smooth(0.4, 0.86, p), w = innerWidth, h = innerHeight, bw = 180 + (w - 180) * rv, bh = 150 + (h - 150) * rv;
      const el = reveal.current!;
      el.style.clipPath = `inset(${(h - bh) / 2}px ${(w - bw) / 2}px round ${18 * (1 - rv)}px)`;
      el.style.visibility = p > 0.38 ? 'visible' : 'hidden';
      revealImg.current!.style.transform = `scale(${1.3 - 0.3 * rv})`;
      const cp = smooth(0.8, 0.94, p);
      revealCopy.current!.style.opacity = String(cp); revealCopy.current!.style.transform = `translateY(${(1 - cp) * 24}px)`;
      el.classList.toggle('in', cp > 0.5);

      if (rv < 1) renderer.render(scene, cam);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', onMove);
      tiles.forEach(m => (m.material as THREE.MeshBasicMaterial).map?.dispose()); mask.dispose(); dispose();
    };
  }, []);

  return (
    <section className="hero" id="top" aria-label="Vivan Gems" ref={root}>
      <div className={`pin${shown ? ' in' : ''}`}>
        <Nav />
        <canvas className="gl" ref={canvas} role="img" aria-label="An emerald pendant inside a turning ring of jewellery photographs" />

        <h1 className="h" ref={h1}>
          <Lines text={c['hero.title']} />
        </h1>

        <div className="aside" ref={aside}>
          <span className="cap fade" style={v(3)}>{c['hero.kicker']}</span>
          <p className="small fade" style={v(4)}><Breaks text={c['hero.aside']} /></p>
        </div>

        <div className="foot" ref={foot}>
          <p className="small fade" style={v(4)}><Breaks text={c['hero.foot']} /></p>
          <div className="scroll-cue cap fade" style={v(5)}><span>Scroll</span><i /></div>
          <Link className="link cap fade" style={v(6)} href="/collections">Explore collection
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M1 6h10M7 2l4 4-4 4" /></svg>
          </Link>
        </div>

        <div className="reveal" ref={reveal} aria-hidden="true">
          <Image ref={revealImg} src="/assets/hands.webp" alt="" fill sizes="100vw" loading="eager" />
          <div className="copy" ref={revealCopy}>
            <h2 className="h" style={{ fontSize: 'clamp(40px,5.4vw,96px)' }}>
              <Lines text={c['reveal.title']} />
            </h2>
            <p className="small"><Breaks text={c['reveal.text']} /></p>
          </div>
        </div>
      </div>
    </section>
  );
}
