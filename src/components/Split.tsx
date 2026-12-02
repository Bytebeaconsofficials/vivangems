'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/** One named line of a heading. Headings never wrap on their own; each line is set by hand. */
export function Line({ i = 0, children }: { i?: number; children: ReactNode }) {
  return <span className="ln"><span style={{ '--i': i } as CSSProperties}>{children}</span></span>;
}

/** Adds `.in` the first time the element is a quarter visible; CSS does the entrance. */
export function Split({ as: Tag = 'h2', className = '', children, ...rest }:
  { as?: 'h1' | 'h2' | 'p' | 'div'; className?: string; children: ReactNode; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref as never} className={`${className}${shown ? ' in' : ''}`} {...rest}>{children}</Tag>;
}
