'use client';
import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const CHAPTERS = [
  { title: 'Colour', image: '/gems/ruby-round.webp', alt: 'A round ruby',
    text: 'The first thing we judge, and the hardest to fake: how deep it goes and how evenly, seen in daylight.' },
  { title: 'Light', image: '/gems/diamond-emerald.webp', alt: 'An emerald-cut diamond',
    text: 'How a crystal takes light in and gives it back. Some stones glow long before a cutter touches them.' },
  { title: 'Character', image: '/gems/emerald-pear.webp', alt: 'A pear-shaped emerald',
    text: 'Growth lines, inclusions, the “garden” inside an emerald. The marks of a natural stone, not flaws.' },
];
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Pinned scroll story (desktop). A cut stone floats on the page over its chapter word; scrolling through
 * Colour, Light and Character swaps the stone, the word and the text, and fills each tab's line.
 * Without motion (or on a phone) the first stone shows and the chapters are listed.
 */
export function Earth() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    // desktop only: on a phone the section is taller than the screen, so it is not pinned
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-width: 901px)', () => {
      const sec = ref.current!, n = CHAPTERS.length, tabs = sec.querySelectorAll('.earth-tab');
      sec.classList.add('is-live');
      gsap.from('.earth-w', { yPercent: 110, stagger: 0.09, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: sec, start: 'top 75%' } });

      const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: `+=${n * 90}%`, scrub: 1, pin: true,
        onUpdate: st => { const k = Math.min(n - 1, Math.floor(st.progress * n + 0.25)); tabs.forEach((t, j) => t.classList.toggle('on', j === k)); } } });
      CHAPTERS.forEach((_, i) => {
        tl.fromTo(`.earth-tab:nth-child(${i + 1}) .earth-seg i`, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 }, i);
        if (!i) return;
        const at = i - 0.25;
        tl.to(`.earth-img:nth-child(${i})`, { opacity: 0, scale: 0.8, yPercent: -10, duration: 0.35 }, at)
          .fromTo(`.earth-img:nth-child(${i + 1})`, { opacity: 0, scale: 1.2, yPercent: 10 }, { opacity: 1, scale: 1, yPercent: 0, duration: 0.45 }, at + 0.15)
          .to(`.chapter:nth-child(${i})`, { y: -30, opacity: 0, duration: 0.25 }, at)
          .fromTo(`.chapter:nth-child(${i + 1})`, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, at + 0.2)
          .to(`.earth-word span:nth-child(${i})`, { yPercent: -30, opacity: 0, duration: 0.3 }, at)
          .fromTo(`.earth-word span:nth-child(${i + 1})`, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35 }, at + 0.15);
      });
      return () => sec.classList.remove('is-live');
    });
  }, { scope: ref });

  return (
    <section className="earth" ref={ref} aria-labelledby="earth-h">
      <div className="wrap earth-inner">
        <div className="earth-copy">
          <p className="eyebrow"><span className="deva">पत्थर से रत्न</span> · From stone to gem</p>
          <h2 className="h1" id="earth-h">
            <span className="earth-mask"><span className="earth-w">Every</span></span>
            <span className="earth-mask"><span className="earth-w">gem</span></span>
            <span className="h-it"><span className="earth-mask"><span className="earth-w">begins as rock.</span></span></span>
          </h2>
          <p className="lede">Before it is cut, a stone is a crystal in a rock. We look at it there first.</p>

          <div className="earth-tabs" aria-hidden="true">
            {CHAPTERS.map((c, i) => (
              <span className={i ? 'earth-tab' : 'earth-tab on'} key={c.title}>
                <b>{pad(i + 1)}</b> {c.title}
                <span className="earth-seg"><i /></span>
              </span>
            ))}
          </div>
          <ol className="chapters">
            {CHAPTERS.map(c => (
              <li className="chapter" key={c.title}>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="earth-stage">
          <p className="earth-word" aria-hidden="true">
            {CHAPTERS.map(c => <span key={c.title} style={{ '--len': c.title.length } as React.CSSProperties}>{c.title}</span>)}
          </p>
          <div className="earth-media">
            {CHAPTERS.map((c, i) => (
              <div className="earth-img" key={c.image}>
                <span className="stone-float" style={{ animationDelay: `${i * -3}s` }}><Image src={c.image} alt={c.alt} fill sizes="(max-width:900px) 80vw, 500px" /></span>
              </div>
            ))}
          </div>
          {/* textLength spreads the words evenly round the circle, so the ends never overlap */}
          <svg className="earth-badge" viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="earth-ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs>
            <circle cx="60" cy="60" r="59" />
            <text><textPath href="#earth-ring" textLength="285" lengthAdjust="spacing">FROM STONE TO GEM · पत्थर से रत्न ·</textPath></text>
            <path d="M50 52h20l5 7-15 17-15-17zM45 59h30" />
          </svg>
        </div>
      </div>
    </section>
  );
}
