'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

const STEPS = [
  { n: '१', title: 'Found', text: 'Every stone begins in the earth: Colombia, Burma, Sri Lanka, Zambia, the old mines and the new.' },
  { n: '२', title: 'Chosen', text: 'Colour first, then life, then clarity. We look at many stones to keep a few.' },
  { n: '३', title: 'Certified', text: 'Important stones travel with a report from an independent gem laboratory.' },
  { n: '४', title: 'Yours', text: 'Seen in daylight, in person or on video, before it is yours.' },
];

/** Four steps down a gold line. Scrolling fills the line in maroon and lights each step as the fill reaches it; without motion all are lit. */
export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const tl = ref.current!;
      tl.classList.add('is-live');
      gsap.fromTo('.tl-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.6 } });
      const lit = Array.from(tl.querySelectorAll('.tl-step'), el =>
        ScrollTrigger.create({ trigger: el, start: 'top 60%', toggleClass: { targets: el, className: 'is-on' } }));
      return () => { tl.classList.remove('is-live'); lit.forEach(t => t.kill()); };
    });
  }, { scope: ref });

  return (
    <section className="story" id="story" aria-labelledby="story-h">
      <div className="wrap">
        <p className="eyebrow">Our way</p>
        <h2 className="h2" id="story-h" data-chars>From the earth <em>to your hand</em></h2>
        <div className="tl" ref={ref}>
          <span className="tl-line" aria-hidden="true"><i className="tl-fill" /></span>
          <ol className="tl-list">
          {STEPS.map((s, i) => (
            <li key={s.n} className="tl-step">
              <span className="tl-node deva" aria-hidden="true">{s.n}</span>
              <div className="tl-card">
                <span className="tl-k">Step {String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <span className="tl-ghost" aria-hidden="true">{s.title}</span>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
