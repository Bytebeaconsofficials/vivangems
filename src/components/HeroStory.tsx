'use client';
import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { NAVARATNA, lift } from '@/lib/gems';

const TITLES = ['Cut to be seen.', 'One of nine.', 'Chosen by eye.'];
const HERO = NAVARATNA.find(r => r.slug === 'emerald')!;
const RING = NAVARATNA.filter(r => r.slug !== 'emerald');

/**
 * The hero is one emerald that stays on screen while the page scrolls (pinned, scrubbed by the scroll):
 * it shrinks as the other eight Navaratna stones glide out around it, the ring turns and lets them go,
 * and the emerald comes back. Without motion it is simply the emerald under the first line.
 */
export function HeroStory() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const el = ref.current!;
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
        .to(gems, { x: (k: number) => pos(k, 'x')(), y: (k: number) => pos(k, 'y')(), scale: 1, opacity: 1, duration: 1, stagger: 0.03 }, 0.05)
        .to(titles[0], { yPercent: -100, opacity: 0, duration: 0.4 }, 0.15)
        .to(titles[1], { yPercent: 0, opacity: 1, duration: 0.45 }, 0.55)
        // 2. the ring turns, lets the eight go, and the emerald comes forward again
        .to('.hs-ring', { rotation: 100, duration: 1.2 }, 1.5)
        .to(gems, { x: (k: number) => pos(k, 'x', 1.9)(), y: (k: number) => pos(k, 'y', 1.9)(), scale: 1.3, opacity: 0, duration: 0.9, stagger: 0.02 }, 1.85)
        .to('.hs-hero', { scale: 1, duration: 1 }, 2)
        .to(titles[1], { yPercent: -100, opacity: 0, duration: 0.4 }, 1.9)
        .to(titles[2], { yPercent: 0, opacity: 1, duration: 0.45 }, 2.3)
        .to({}, { duration: 0.3 });

      return () => el.classList.remove('is-live');
    });
  }, { scope: ref });

  return (
    <div className="hs" ref={ref}>
      <p className="hs-crumb">Vivan Gems <i>/</i> The Navaratna <i>/</i> {HERO.name}</p>
      <h2 className="hs-titles">
        <span className="sr-only">{TITLES.join(' ')}</span>
        {TITLES.map(t => <span className="hs-title" key={t} aria-hidden="true">{t}</span>)}
      </h2>

      {/* one blending layer for every stone: multiply only works against what sits behind this group */}
      <div className="hs-field" aria-hidden="true">
        <div className="hs-ring">
          {RING.map(r => (
            <div className="hs-gem" key={r.slug} style={lift(r.slug)}><Image src={r.image} alt="" fill sizes="160px" /></div>
          ))}
        </div>
        <div className="hs-gem hs-hero" style={lift(HERO.slug)}>
          <span className="stone-float"><Image src={HERO.image} alt="" fill priority sizes="(max-width:900px) 70vw, 560px" /></span>
        </div>
      </div>

      <div className="hs-foot">
        <p className="hs-name">{HERO.name} <i>· {HERO.local}</i></p>
        <p className="hs-scroll" aria-hidden="true">Scroll <span /></p>
      </div>
    </div>
  );
}
