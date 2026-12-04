'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image, { getImageProps } from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { RAW, whatsappLink } from '@/lib/gems';

const CHIPS = [
  { text: ['Natural', 'Formation'], icon: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 16M15 4l-3 16' },
  { text: ['Uncut &', 'Unrefined'], icon: 'M7 5h10l4 5-9 10L3 10zM3 10h18M10 5l-2 5 4 10 4-10-2-5' },
  { text: ['Rare &', 'Authentic'], icon: 'M12 2l2.4 2.1 3.1-.5.9 3 2.9 1.4-1 3 1 3-2.9 1.4-.9 3-3.1-.5L12 22l-2.4-2.1-3.1.5-.9-3-2.9-1.4 1-3-1-3 2.9-1.4.9-3 3.1.5zM12 8l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z' },
  { text: ['Earth', 'Sourced'], icon: 'M5 19C5 10 10 5 20 4c0 9-5 15-14 15zM5 19l8-8' },
];
const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" style={back ? { rotate: '180deg' } : undefined}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
const N = RAW.length;
const SCENE = getImageProps({ src: '/mobile-emerland.png', alt: '', width: 887, height: 1774, sizes: '620px' }).props;
// slot of card i when card `at` is in the middle: -2 … 2, wrapping round
const slot = (i: number, at: number) => ((i - at + N + 2) % N) - 2;

/**
 * Raw stones as a ring of ivory glass cards over the mountain plate. The middle card is the active one (gold);
 * the arrows, the dots, a click on a card or a swipe turn the ring. Cards rise in when the section scrolls in.
 */
export function Vault() {
  const ref = useRef<HTMLElement>(null);
  const [at, setAt] = useState(2);
  const go = (d: number) => setAt(a => (a + d + N) % N);

  // a card that wraps from one end to the other jumps there instead of sliding behind the rest
  const slots = RAW.map((_, i) => slot(i, at));
  const last = useRef(slots);
  useEffect(() => { last.current = slots; });

  const down = useRef(0);
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.vt-chip', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.vt-chips', start: 'top 88%', once: true } });
      gsap.from('.vt-card', { y: 90, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.vt-row', start: 'top 85%', once: true } });
    });
  }, { scope: ref });

  const ask = (name: string) => whatsappLink(`Namaste Vivan Gems, I would like to ask about the ${name.toLowerCase()}.`);

  return (
    <section className="vault" id="vault" aria-labelledby="vault-h" ref={ref}>
      <Image className="vault-bg" src="/Emerald Crystal Mountain Glow.png" alt="" fill sizes="100vw" />

      <header className="vault-head">
        <p className="vt-eyebrow">Straight from the earth</p>
        <h2 id="vault-h" data-chars>Raw, As The Earth <em>Made Them</em></h2>
        <p className="vt-lede">Rough crystals, before a cutter has touched them.<br /> This is where every stone we sell begins.</p>
        <ul className="vt-chips">
          {CHIPS.map(c => (
            <li className="vt-chip" key={c.text[0]}>
              <span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true"><path d={c.icon} /></svg></span>
              {c.text[0]}<br />{c.text[1]}
            </li>
          ))}
        </ul>
      </header>

      {/* phones only: the tall plate (public/mobile-emerland.png), set so its emerald stands in this gap between the text and the cards */}
      <div className="vt-scene" aria-hidden="true">
        <picture>{/* wide screens get an empty pixel here, so they never download the phone plate */}
          <source media="(min-width: 901px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
          <img {...SCENE} />
        </picture>
      </div>

      <div className="vault-stage">
        <ol className="vt-row" aria-live="polite"
          onPointerDown={e => { down.current = e.clientX; }}
          onPointerUp={e => { const dx = e.clientX - down.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
          {RAW.map((v, i) => {
            const o = slots[i], on = o === 0, wa = ask(v.name);
            const jump = Math.abs(o - last.current[i]) > 2;
            return (
              <li key={v.image} className="vt-card" data-on={on || undefined} onClick={() => setAt(i)}
                style={{ '--o': o, zIndex: 5 - Math.abs(o), ...(jump ? { transition: 'none' } : {}) } as CSSProperties}>
                <span className="vt-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="vt-stone"><Image src={v.image} alt={v.name} fill sizes="(max-width:900px) 60vw, 280px" draggable={false} /></span>
                <h3>{v.name}</h3>
                <p className="deva">{v.deva}</p>
                <p className="vt-detail"><span>{v.detail}</span></p>
                <a className="vt-go" href={wa ?? '#visit'} {...(wa ? { target: '_blank', rel: 'noopener' } : {})} aria-label={`Ask about the ${v.name.toLowerCase()}`}><Arrow /></a>
              </li>
            );
          })}
        </ol>
        <div className="vt-ctrl">
          <button className="vt-arrow vt-prev" type="button" onClick={() => go(-1)} aria-label="Previous stone"><Arrow back /></button>
          <div className="vt-dots">
            {RAW.map((v, i) => <button key={v.image} type="button" aria-label={`Show ${v.name.toLowerCase()}`} aria-current={i === at || undefined} onClick={() => setAt(i)} />)}
          </div>
          <button className="vt-arrow vt-next" type="button" onClick={() => go(1)} aria-label="Next stone"><Arrow /></button>
        </div>
      </div>
    </section>
  );
}
