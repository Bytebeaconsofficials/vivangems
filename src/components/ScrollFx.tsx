'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

/** Wrap every word (data-words) or letter (data-chars) of el in a span, keeping inline tags like <em> and <br>. Returns an undo. */
function split(el: HTMLElement, by: 'w' | 'c') {
  const html = el.innerHTML;
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType !== Node.TEXT_NODE) { walk(child); continue; }
      const frag = document.createDocumentFragment();
      for (const word of (child.textContent ?? '').split(/(\s+)/)) {
        if (!word) continue;
        if (/^\s+$/.test(word)) { frag.append(word); continue; }
        const w = document.createElement('span');
        w.className = 'fx-w';
        if (by === 'w') w.textContent = word;
        else for (const ch of word) { const c = document.createElement('span'); c.className = 'fx-c'; c.textContent = ch; w.append(c); }
        frag.append(w);
      }
      child.replaceWith(frag);
    }
  };
  el.setAttribute('aria-label', el.textContent?.replace(/\s+/g, ' ').trim() ?? '');
  walk(el);
  return () => { el.innerHTML = html; el.removeAttribute('aria-label'); };
}

/**
 * Page-wide scroll effects, opt-in by attribute so server-rendered sections stay server components:
 * - data-chars: letters rise out of a mask, one after another, as the heading enters.
 * - data-words: words fill from faint to full as you scroll through the text (scrubbed).
 * - data-zoom: the element grows from a smaller, rounder card to full size while it scrolls in (scrubbed).
 * - data-reveal: a photo opens out of a rounded crop, its image settling from a zoom (scrubbed).
 * - data-stagger: the element's children rise in one after another.
 * Only on elements outside client components that re-render, so React never sees the split text.
 */
export function ScrollFx() {
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const undo: (() => void)[] = [];

      gsap.utils.toArray<HTMLElement>('[data-chars]').forEach(el => {
        undo.push(split(el, 'c'));
        gsap.from(el.querySelectorAll('.fx-c'), { yPercent: 110, rotate: 8, opacity: 0, duration: 0.9, ease: 'power4.out', stagger: 0.022,
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' } });
      });

      gsap.utils.toArray<HTMLElement>('[data-words]').forEach(el => {
        undo.push(split(el, 'w'));
        gsap.fromTo(el.querySelectorAll('.fx-w'), { opacity: 0.14, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0px)', ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 } });
      });

      gsap.utils.toArray<HTMLElement>('[data-zoom]').forEach(el => {
        gsap.fromTo(el, { scale: 0.84, borderRadius: 64 }, { scale: 1, borderRadius: 30, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: 0.6 } });
      });

      // a photo opens out of a smaller rounded crop while the image inside settles from a zoom
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', end: 'center 45%', scrub: 0.8 } });
        tl.fromTo(el, { clipPath: 'inset(16% 14% 16% 14% round 120px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none' }, 0)
          .fromTo(el.querySelector('img'), { scale: 1.35 }, { scale: 1, ease: 'none' }, 0);
      });

      // children rise in one after another
      gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach(el => {
        gsap.from(el.children, { y: 46, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08,
          scrollTrigger: { trigger: el, start: 'top 82%', toggleActions: 'play none none reverse' } });
      });

      // the names band: always drifting, faster while the page scrolls, and backwards when it scrolls up
      gsap.utils.toArray<HTMLElement>('.marquee').forEach(el => {
        el.classList.add('is-live');
        const drift = gsap.to(el.querySelector('.marquee-track'), { xPercent: -50, duration: 60, ease: 'none', repeat: -1 }).totalTime(6000); // start 100 loops in, so scrolling up has room to run it backwards
        const st = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: self => {
          gsap.to(drift, { timeScale: self.direction * Math.min(14, 1 + Math.abs(self.getVelocity()) / 120), duration: 0.2, overwrite: true });
          gsap.to(drift, { timeScale: self.direction, duration: 1.2, delay: 0.2, ease: 'power2.out' }); // settle back to cruising speed
        } });
        undo.push(() => { st.kill(); drift.kill(); el.classList.remove('is-live'); gsap.set(el.querySelector('.marquee-track'), { clearProps: 'transform' }); });
      });

      ScrollTrigger.refresh();
      return () => undo.forEach(u => u());
    });
  });
  return null;
}
