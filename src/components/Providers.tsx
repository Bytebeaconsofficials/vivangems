'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ReactLenis, type LenisRef } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Smooth scrolling on GSAP's clock (so pinned sections stay in step), off for people who ask for less motion. */
export function Providers({ children }: { children: ReactNode }) {
  const [smooth, setSmooth] = useState(false);
  const lenis = useRef<LenisRef>(null);
  useEffect(() => setSmooth(!matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  useEffect(() => {
    if (!smooth) return;
    const tick = (t: number) => lenis.current?.lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, [smooth]);
  return (
    <>
      {smooth && <ReactLenis root ref={lenis} options={{ autoRaf: false, lerp: 0.1, anchors: { duration: 1.4 } }} />}
      {children}
    </>
  );
}
