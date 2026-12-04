'use client';
import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CUT, whatsappLink } from '@/lib/gems';

const Arrow = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>;
const Spark = ({ i }: { i: number }) => (
  <svg className="cs-spark" style={{ '--i': i } as React.CSSProperties} viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.8 5.6 3.6 8.4 10 10-6.4 1.6-9.2 4.4-10 10-.8-5.6-3.6-8.4-10-10C6.4 8.4 9.2 5.6 10 0z" /></svg>
);
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Cut stones as tall "reel" cards. On wide screens the section pins and vertical scroll slides the row sideways
 * (scrubbed) while a giant outlined word drifts the other way behind it. Cards lean with scroll speed, each stone
 * spins and grows as it reaches the centre, and cards tilt under the pointer. On phones and for reduced motion
 * it is a native, snapping horizontal scroller. Sparkles twinkle on each stone in CSS.
 */
export function Collection() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      const track = el.querySelector<HTMLElement>('.cs-track')!;
      const bar = el.querySelector<HTMLElement>('.cs-bar i')!;
      const count = el.querySelector<HTMLElement>('.cs-count b')!;
      const cards = gsap.utils.toArray<HTMLElement>('.cs-card');
      const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      el.classList.add('is-live');

      // lean with scroll speed, settling back upright when the scroll stops
      const lean = { skew: 0 };
      const setSkew = gsap.quickSetter(cards, 'skewX', 'deg');
      const slide = gsap.to(track, {
        x: () => -dist(), ease: 'none', // linear: scroll position and row position must line up
        scrollTrigger: { trigger: el.querySelector('.cs-pin'), start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: self => {
            gsap.set(bar, { scaleX: self.progress });
            count.textContent = pad(Math.min(CUT.length, Math.round(self.progress * (cards.length - 1)) + 1)); // the seal at the end is not a stone
            const s = gsap.utils.clamp(-9, 9, self.getVelocity() / -260);
            if (Math.abs(s) > Math.abs(lean.skew)) {
              lean.skew = s;
              gsap.to(lean, { skew: 0, duration: 0.9, ease: 'power3', overwrite: true, onUpdate: () => setSkew(lean.skew) });
            }
          } },
      });
      gsap.to('.cs-ghost', { xPercent: 22, ease: 'none', scrollTrigger: { trigger: el.querySelector('.cs-pin'), start: 'top top', end: () => `+=${dist()}`, scrub: 1, invalidateOnRefresh: true } });
      cards.forEach(card => {
        const stone = card.querySelector('.cs-stone');
        if (stone) gsap.fromTo(stone, { scale: 0.6, rotate: -28, opacity: 0.3 }, { scale: 1.06, rotate: 0, opacity: 1, ease: 'none',
          scrollTrigger: { containerAnimation: slide, trigger: card, start: 'left right', end: 'center center', scrub: true } });
      });
      return () => el.classList.remove('is-live');
    });
    // 3D tilt under the pointer
    mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
      const offs = gsap.utils.toArray<HTMLElement>('.cs-card').map(card => {
        gsap.set(card, { transformPerspective: 900 });
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
        const move = (e: PointerEvent) => { const b = card.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - 0.5) * 16); rx(-((e.clientY - b.top) / b.height - 0.5) * 12); };
        const leave = () => { rx(0); ry(0); };
        card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
        return () => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); };
      });
      return () => offs.forEach(o => o());
    });
  }, { scope: ref });

  const ask = (text: string) => whatsappLink(`Namaste Vivan Gems, I would like to ask about ${text}.`);
  const link = (href: string | null) => ({ href: href ?? '#visit', ...(href ? { target: '_blank', rel: 'noopener' } : {}) });

  return (
    <section className="cs" id="collection" aria-labelledby="cs-h" ref={ref}>
      <div className="cs-pin">
        <p className="cs-ghost" aria-hidden="true">तराशे रत्न · Cut · Polished · तराशे रत्न</p>
        <header className="wrap cs-head">
          <div>
            <p className="eyebrow"><span className="deva">तराशे रत्न</span> · Cut &amp; polished</p>
            <h2 className="h2" id="cs-h" data-chars>Cut, and <em>ready to see</em></h2>
          </div>
          <div className="cs-aside">
            <p className="lede">Rubies, sapphires, emeralds and diamonds, cut to show their colour. Ask for any of them and we will show you real stones in daylight.</p>
            <div className="cs-meter" aria-hidden="true">
              <span className="cs-count"><b>01</b> / {pad(CUT.length)}</span>
              <span className="cs-bar"><i /></span>
            </div>
          </div>
        </header>

        <div className="cs-rail">
          <ol className="cs-track">
            {CUT.map((c, i) => (
              <li className="cs-card" key={c.image}>
                <p className="cs-top"><span>{pad(i + 1)}</span>{c.cut}</p>
                <div className="cs-stage" aria-hidden="true">
                  <span className="cs-stone"><span className="stone-float" style={{ '--lift': c.lift, animationDelay: `${i * -1.3}s` } as React.CSSProperties}>
                    <Image src={c.image} alt="" fill sizes="(max-width:900px) 70vw, 340px" />
                  </span></span>
                  <Spark i={i} /><Spark i={i + 3} />
                </div>
                <div className="cs-body">
                  <h3>{c.name} <span className="cs-local">· {c.local} <span className="deva">{c.deva}</span></span></h3>
                  <p>{c.look}</p>
                  <a className="cs-ask" {...link(ask(`a ${c.name.toLowerCase()} (${c.cut.toLowerCase()})`))}>Ask about this stone <Arrow /></a>
                </div>
              </li>
            ))}
            <li className="cs-card cs-end">
              <p className="cs-top"><span>{pad(CUT.length + 1)}</span>Yours</p>
              <h3>Looking for <em>another stone?</em></h3>
              <p>Tell us the gem, the shape and the size you have in mind. We will show you what we have.</p>
              <a className="btn" {...link(ask('a stone'))}>Ask for a stone <Arrow /></a>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
