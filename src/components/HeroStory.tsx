'use client';
import { useRef } from 'react';
import Image, { getImageProps } from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CUT, LIFT, NAVARATNA, lift } from '@/lib/gems';

const TITLES = ['Cut to be seen.', 'One of nine.', 'Chosen by eye.'];
// only what the client already says elsewhere on the page (no "ethically sourced" or other claims we cannot back)
const POINTS = [
  { text: 'Natural gemstones', icon: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4 7.5 9 12 20l4.5-11L15 4' },
  { text: 'Lab reports', icon: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5' },
  { text: 'Chosen by hand', icon: 'M12 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8.5 13 7 21l5-2.5 5 2.5-1.5-8' },
  { text: 'Expertly cut', icon: 'M12 2.5 14 9l6.5 3-6.5 3-2 6.5-2-6.5L3.5 12 10 9z' },
];
/** The background plate (public/hero.png, 2:1) is drawn to cover the hero; this is where it lands, in hero pixels, so stones can sit on its floor. */
const plateBox = (W: number, H: number) => { const w = Math.max(W, H * 2), h = w / 2; return { x: (W - w) / 2, y: (H - h) / 2, w, h }; };
const plate = (src: string) => getImageProps({ src, alt: '', fill: true, sizes: '100vw', className: 'hs-plate', loading: 'eager', fetchPriority: 'high' }).props;
const PLATE_PHONE = plate('/hero-mb.png').srcSet;
const PLATE = plate('/hero.png');
const HERO = NAVARATNA.find(r => r.slug === 'emerald')!;
const RING = NAVARATNA.filter(r => r.slug !== 'emerald');
// the letters: real cut stones, mixed: the nine of the Navaratna and the six cut stones (each photo with its own lift)
const LETTER_GEMS = [
  ...NAVARATNA.map(r => ({ src: r.image, lift: LIFT[r.slug] ?? 1.15, name: r.name, local: r.local })),
  ...CUT.map(c => ({ src: c.image, lift: c.lift, name: c.name, local: c.local })),
];
// the hero stone: an emerald cut standing upright, cut out of its studio photo (emerald-octagon.webp) so it sits on the pedestal with its own shadow
const HERO_STONE = '/gems/emerald-upright.webp';
const rand = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }; // seeded: same layout every time
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const landing = (q: number) => 1 + 2.4 * (q - 1) ** 3 + 1.4 * (q - 1) ** 2; // ease-out-back: a stone overshoots a touch and settles

/**
 * "VIVAN GEMS" set in real gems on a canvas, behind the emerald. The text is drawn once off screen and sampled on a grid;
 * every inked point gets a stone, one of fifteen. w.t = 0..1 rains the stones down into place, w.p = 0..1 throws them off to
 * the sides, w.time drives the odd sparkle, w.hot is the stone under the pointer (drawn larger); call w.draw() after changing any of them.
 */
function gemWord(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let W = 0, H = 0, dpr = 1, size = 0, floor = 0, edge: HTMLCanvasElement | null = null;
  let stones: { x: number; y: number; k: number; dir: number; dx: number; dy: number; rot: number; delay: number; fall: number; drift: number; flash: number }[] = [];
  // each photo once, small: brightened so its grey studio backdrop goes white, multiplied by the page's ivory so that white
  // melts into the page, and faded out round the stone
  const sprites: (HTMLCanvasElement | null)[] = LETTER_GEMS.map(() => null);
  LETTER_GEMS.forEach((gem, k) => {
    const img = new window.Image();
    img.onload = () => {
      const S = 192, c = document.createElement('canvas'); c.width = c.height = S;
      const g = c.getContext('2d')!;
      g.filter = `brightness(${gem.lift}) contrast(1.08)`; g.drawImage(img, 0, 0, S, S); g.filter = 'none';
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fbf5ea'; g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = 'destination-in';
      const m = g.createRadialGradient(S / 2, S * 0.48, 0, S / 2, S * 0.48, S * 0.42);
      m.addColorStop(0.62, '#000'); m.addColorStop(1, 'transparent'); g.fillStyle = m; g.fillRect(0, 0, S, S);
      sprites[k] = c; w.draw();
    };
    img.src = `/_next/image?url=${encodeURIComponent(gem.src)}&w=256&q=75`;
  });
  // a soft four-point star, for the sparkle
  const star = document.createElement('canvas'); star.width = star.height = 64;
  {
    const g = star.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,250,235,.7)'); r.addColorStop(1, 'rgba(255,250,235,0)');
    g.fillStyle = r; g.beginPath(); g.moveTo(32, 0);
    g.quadraticCurveTo(35, 29, 64, 32); g.quadraticCurveTo(35, 35, 32, 64); g.quadraticCurveTo(29, 35, 0, 32); g.quadraticCurveTo(29, 29, 32, 0); g.fill();
  }

  const w = {
    t: 1, p: 0, time: 0, hot: -1,
    layout() {
      W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      const stacked = W < 900, gut = Math.min(56, Math.max(18, W * 0.04)), plate = plateBox(W, H);
      const m = document.createElement('canvas'); m.width = W; m.height = H;
      const g = m.getContext('2d', { willReadFrequently: true })!;
      let fs = 100, gap = 0;
      const setSize = (px: number) => { fs = px; gap = fs * 0.12; g.font = `600 ${fs}px ${getComputedStyle(canvas).fontFamily}`; g.lineWidth = fs * 0.12; };
      const width = (word: string) => g.measureText(word).width + (word.length - 1) * gap; // open spacing: the thick strokes would otherwise touch
      // fit: on a phone the words span the screen; on wide screens each word fills its side of the plate, as in the design
      // (VIVAN from 5.6% to 38.3% of the plate's width, GEMS ending at 93.3%), standing on the floor line at 64.5% of its height
      // ...but never off screen (the plate is cropped at the sides on narrower screens) and never under the emerald (half its width is 0.135 of the plate's height)
      const from = Math.max(gut, plate.x + plate.w * 0.056), to = W / 2 - plate.h * 0.135 - gut * 1.6;
      const room = stacked ? W - gut * 2 : to - from;
      setSize(100); setSize(Math.min(stacked ? W * 0.2 : plate.h * 0.18, (100 * room) / width('VIVAN')));
      g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#000';
      // the stroke thickens Cinzel's hairlines so each letter holds enough stones; `grow` widens the shape further (for the outline)
      const put = (c: CanvasRenderingContext2D, word: string, x: number, y: number, grow = 0) => [...word].forEach((ch, i) => {
        const lx = x + g.measureText(word.slice(0, i)).width + i * gap;
        c.lineWidth = fs * 0.12 + grow * 2; c.fillText(ch, lx, y); c.strokeText(ch, lx, y);
      });
      const left = (word: string) => (stacked ? W / 2 - width(word) / 2 : word === 'GEMS' ? Math.min(W - gut, plate.x + plate.w * 0.933) - width(word) : from);
      floor = stacked ? 0 : plate.y + plate.h * 0.645; // no floor under the stacked phone layout: no reflections there
      // on a phone the two words stack between the head's gold rule and the emerald (offsetTop: the head's entrance transform does not count)
      const rule = canvas.parentElement!.querySelector<HTMLElement>('.hs-rule')!, below = rule.offsetTop + (rule.offsetParent as HTMLElement).offsetTop + 22 + fs * 0.75;
      const both = (c: CanvasRenderingContext2D, grow = 0) => {
        put(c, 'VIVAN', left('VIVAN'), stacked ? below : floor, grow);
        put(c, 'GEMS', left('GEMS'), stacked ? below + fs * 1.1 : floor, grow);
      };
      both(g);
      const d = g.getImageData(0, 0, W, H).data, step = fs / 6.6; // big stones: two or three across a stroke, still enough to read the letters
      size = step * 1.6; // the visible stone is about half its sprite: this leaves a small gap between neighbours
      // a light gold line round each letter, just outside its stones, over a faint ivory fill: the letters read as letters
      edge = document.createElement('canvas'); edge.width = W * dpr; edge.height = H * dpr;
      const e = edge.getContext('2d')!, pad = size * 0.06; // hugging the letter: any wider and neighbouring letters run together
      e.scale(dpr, dpr); e.font = g.font; e.textBaseline = 'alphabetic'; e.lineJoin = 'round';
      e.fillStyle = e.strokeStyle = 'rgba(176,128,52,.7)'; both(e, pad + 1.4);
      e.globalCompositeOperation = 'destination-out'; e.fillStyle = e.strokeStyle = '#000'; both(e, pad);
      e.globalCompositeOperation = 'source-over'; e.fillStyle = e.strokeStyle = 'rgba(255,252,246,.55)'; both(e, pad);
      w.hot = -1;
      stones = [];
      for (let row = 0, y = step / 2; y < H; row++, y += step * 0.88) // offset rows: stones pack like a pavé setting
        for (let x = step / 2 + (row % 2) * step / 2; x < W; x += step) {
          if (d[(Math.round(y) * W + Math.round(x)) * 4 + 3] < 128) continue;
          const n = stones.length;
          stones.push({ x, y, k: Math.floor(rand(n + 0.4) * LETTER_GEMS.length), dir: x < W / 2 ? -1 : 1, dx: W * (0.4 + rand(n + 0.3) * 0.5),
            dy: (rand(n + 0.7) - 0.5) * H * 0.6, rot: (rand(n + 0.9) - 0.5) * 6,
            delay: rand(n + 0.5) * 0.55 + (x / W) * 0.45, // the rain sweeps left to right
            fall: H * (0.55 + rand(n + 0.6) * 0.5), drift: (rand(n + 0.8) - 0.5) * 140,
            flash: rand(n + 0.1) < 0.12 ? rand(n + 0.15) * 40 : -1 }); // about one stone in eight catches the light now and then
        }
      w.draw();
    },
    draw() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (w.p === 1) return;
      const hot = w.p === 0 && w.t === 1 ? stones[w.hot] : undefined;
      const lit = clamp01((w.t - 0.55) / 0.45) * (1 - w.p); // the outline fades in as the last stones land, and leaves with them
      if (edge && lit > 0) { ctx.globalAlpha = lit; ctx.drawImage(edge, 0, 0); }
      for (const s of stones) {
        const img = sprites[s.k], q = clamp01(w.t * 1.7 - s.delay * 0.7);
        if (!img || q === 0 || s === hot) continue;
        const up = 1 - landing(q); // 1 while falling, 0 once landed
        const x = s.x + s.drift * up + s.dir * s.dx * w.p, y = s.y - s.fall * up + s.dy * w.p, a = s.rot * (up + w.p);
        const alpha = clamp01(q * 4) * (1 - w.p);
        ctx.globalAlpha = alpha;
        ctx.setTransform(dpr * Math.cos(a), dpr * Math.sin(a), -dpr * Math.sin(a), dpr * Math.cos(a), x * dpr, y * dpr);
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        if (floor && up < 0.3) { // its reflection in the polished floor: mirrored, faint, fading with depth
          const ry = 2 * floor - y, fade = 1 - (ry - floor) / (size * 4);
          if (fade > 0) {
            ctx.globalAlpha = alpha * 0.28 * fade * (1 - up / 0.3);
            ctx.setTransform(dpr, 0, 0, -dpr, x * dpr, ry * dpr);
            ctx.drawImage(img, -size / 2, -size / 2, size, size);
          }
        }
      }
      if (hot && sprites[hot.k]) { // the stone under the pointer, lifted out of the letter
        ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, hot.x * dpr, hot.y * dpr);
        ctx.drawImage(sprites[hot.k]!, -size * 1.1, -size * 1.1, size * 2.2, size * 2.2);
      }
      if (w.t === 1) for (const s of stones) {
        if (s.flash < 0) continue;
        const f = Math.max(0, Math.sin(w.time * 0.8 + s.flash)) ** 60;
        if (f < 0.03) continue;
        const z = size * 1.1 * f;
        ctx.globalAlpha = f * (1 - w.p);
        ctx.setTransform(dpr, 0, 0, dpr, (s.x + size * 0.12) * dpr, (s.y - size * 0.12) * dpr);
        ctx.drawImage(star, -z / 2, -z / 2, z, z);
      }
      ctx.globalAlpha = 1;
    },
    /** the stone at (x, y) in canvas pixels, or -1 */
    pick(x: number, y: number) {
      if (w.p > 0 || w.t < 1) return -1;
      let best = -1, bd = (size * 0.4) ** 2;
      stones.forEach((s, i) => { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
      return best;
    },
    stone: (i: number) => ({ ...stones[i], gem: LETTER_GEMS[stones[i].k], size }),
  };
  return w;
}

/**
 * The hero is one emerald that stays on screen while the page scrolls (pinned, scrubbed by the scroll):
 * it shrinks as the other eight Navaratna stones glide out around it, the ring turns and lets them go,
 * and the emerald comes back. Without motion it is simply the emerald under the first line.
 */
export function HeroStory() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const word = gemWord(ref.current!.querySelector('canvas')!);
    document.fonts.ready.then(() => word.layout());
    const relayout = () => word.layout();
    window.addEventListener('resize', relayout);
    // point at (or tap) a stone in the name: it grows and says what it is
    const el = ref.current!, tip = el.querySelector<HTMLElement>('.hs-tip')!;
    const point = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(), i = word.pick(e.clientX - b.left, e.clientY - b.top);
      if (i === word.hot) return;
      word.hot = i; word.draw();
      el.classList.toggle('is-pointing', i >= 0);
      tip.classList.toggle('on', i >= 0);
      if (i < 0) return;
      const s = word.stone(i);
      tip.firstChild!.textContent = s.gem.name; tip.lastChild!.textContent = `· ${s.gem.local}`;
      const half = tip.offsetWidth / 2 + 8; // keep the tag on screen near the edges
      tip.style.translate = `${Math.min(b.width - half, Math.max(half, s.x))}px ${s.y - s.size * 1.15}px`;
    };
    const leave = () => { word.hot = -1; word.draw(); tip.classList.remove('on'); el.classList.remove('is-pointing'); };
    el.addEventListener('pointermove', point); el.addEventListener('pointerdown', point); el.addEventListener('pointerleave', leave);

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(word, { t: 0 }, { t: 1, duration: 2.6, delay: 0.3, ease: 'none', onUpdate: word.draw });
      // the sparkle: redraw every frame, only while the hero is on screen
      let onScreen = true;
      const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
      io.observe(el);
      const tick = (time: number) => { if (onScreen && word.t === 1 && word.p < 1) { word.time = time; word.draw(); } };
      gsap.ticker.add(tick);
      const gems = gsap.utils.toArray<HTMLElement>('.hs-ring .hs-gem');
      const titles = gsap.utils.toArray<HTMLElement>('.hs-title');
      // ring radius from the screen size, recomputed on resize (invalidateOnRefresh)
      const R = () => Math.min(el.clientWidth * 0.36, el.clientHeight * 0.33);
      const pos = (k: number, axis: 'x' | 'y', out = 1) => () => {
        const a = (k / gems.length) * Math.PI * 2 - Math.PI / 2;
        return (axis === 'x' ? Math.cos(a) : Math.sin(a) * 0.78) * R() * out;
      };

      el.classList.add('is-live');
      gsap.set(gems, { x: 0, y: 0, scale: 0.3, opacity: 0 });
      gsap.set(titles.slice(1), { yPercent: 100, opacity: 0 });

      gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: el, start: 'top top', end: '+=240%', scrub: 1, pin: true, invalidateOnRefresh: true } })
        // 1. the emerald steps back and the eight come out around it
        .to('.hs-hero', { scale: 0.32, duration: 1 }, 0)
        .to(word, { p: 1, duration: 0.8, ease: 'power2.in', onUpdate: () => { if (word.hot >= 0) leave(); word.draw(); } }, 0) // the name breaks up, its stones thrown to the sides
        .to(gems, { x: (k: number) => pos(k, 'x')(), y: (k: number) => pos(k, 'y')(), scale: 1, opacity: 1, duration: 1, stagger: 0.03 }, 0.05)
        .to(titles[0], { yPercent: -100, opacity: 0, duration: 0.4 }, 0.15)
        .to('.hs-fade', { y: -24, opacity: 0, duration: 0.4, stagger: 0.04 }, 0.1)
        .to(titles[1], { yPercent: 0, opacity: 1, duration: 0.45 }, 0.55)
        // 2. the ring turns, lets the eight go, and the emerald comes forward again
        .to('.hs-ring', { rotation: 100, duration: 1.2 }, 1.5)
        .to(gems, { x: (k: number) => pos(k, 'x', 1.9)(), y: (k: number) => pos(k, 'y', 1.9)(), scale: 1.3, opacity: 0, duration: 0.9, stagger: 0.02 }, 1.85)
        .to('.hs-hero', { scale: 1, duration: 1 }, 2)
        .to(titles[1], { yPercent: -100, opacity: 0, duration: 0.4 }, 1.9)
        .to(titles[2], { yPercent: 0, opacity: 1, duration: 0.45 }, 2.3)
        .to({}, { duration: 0.3 });

      return () => { el.classList.remove('is-live'); gsap.ticker.remove(tick); io.disconnect(); };
    });
    return () => {
      window.removeEventListener('resize', relayout);
      el.removeEventListener('pointermove', point); el.removeEventListener('pointerdown', point); el.removeEventListener('pointerleave', leave);
    };
  }, { scope: ref });

  return (
    <div className="hs" ref={ref}>
      {/* the marble and silk room, an empty pedestal in the middle; the emerald and the letters are set on it below */}
      <picture>{/* phones get their own tall plate (public/hero-mb.png); the browser downloads only the one it shows */}
        <source media="(max-width: 900px)" srcSet={PLATE_PHONE} />
        <img {...PLATE} />
      </picture>
      <p className="hs-crumb"><span>Vivan Gems</span><i>/</i><span>The Navaratna</span><i>/</i><b>{HERO.name}</b></p>
      <div className="hs-head">
        <p className="hs-eyebrow hs-fade">The Navaratna collection</p>
        <h1 className="hs-titles">
          <span className="sr-only">{TITLES.join(' ')}</span>
          {TITLES.map(t => <span className="hs-title" key={t} aria-hidden="true">{t}</span>)}
        </h1>
        <p className="hs-sub hs-fade">Rare emeralds, expertly cut, naturally extraordinary.</p>
        <span className="hs-rule hs-fade" aria-hidden="true" />
      </div>

      {/* the name, set in stones (gemWord) */}
      <canvas className="hs-word" aria-hidden="true" />
      <p className="hs-tip" aria-hidden="true"><b /><i /></p>

      {/* one blending layer for every stone: multiply only works against what sits behind this group */}
      <div className="hs-field" aria-hidden="true">
        <div className="hs-ring">
          {RING.map(r => (
            <div className="hs-gem" key={r.slug} style={lift(r.slug)}><Image src={r.image} alt="" fill sizes="160px" /></div>
          ))}
        </div>
        <div className="hs-gem hs-hero">
          <span className="stone-float"><Image src={HERO_STONE} alt="" fill priority sizes="(max-width:900px) 60vw, 440px" /></span>
        </div>
      </div>

      <ul className="hs-points hs-fade">
        {POINTS.map(p => (
          <li key={p.text}>
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true"><path d={p.icon} /></svg>
            {p.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
