'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ReactLenis } from 'lenis/react';
import { prefersReducedMotion } from '@/lib/motion';
import { isGem, type GemKey } from '@/lib/products';

export type CartLine = { slug: string; qty: number; stone?: GemKey };
type Cart = {
  lines: CartLine[]; count: number; ready: boolean;
  add: (slug: string, stone?: GemKey) => void;
  setQty: (i: number, qty: number) => void;
  remove: (i: number) => void;
  clear: () => void;
  /** stone currently chosen in a 3D viewer, by product slug */
  stones: Partial<Record<string, GemKey>>;
  pickStone: (slug: string, gem: GemKey) => void;
};

const KEY = 'vg.cart.v1';
const Ctx = createContext<Cart | null>(null);
export const useCart = () => useContext(Ctx)!;

// the bag lives in this browser only (localStorage); the server sees it when the order is placed
function load(): CartLine[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter(l => typeof l?.slug === 'string' && Number.isInteger(l.qty) && l.qty > 0)
      .map(l => ({ slug: l.slug, qty: Math.min(20, l.qty), ...(isGem(l.stone) && { stone: l.stone }) })) : [];
  } catch { return []; }
}

export function Providers({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [stones, setStones] = useState<Cart['stones']>({});
  const [smooth, setSmooth] = useState(false);

  useEffect(() => { setLines(load()); setReady(true); setSmooth(!prefersReducedMotion()); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* private mode: bag stays in memory */ } }, [lines, ready]);

  const cart: Cart = {
    lines, ready, stones,
    count: lines.reduce((s, l) => s + l.qty, 0),
    add: (slug, stone) => setLines(ls => {
      const i = ls.findIndex(l => l.slug === slug && l.stone === stone);
      if (i < 0) return [...ls, { slug, qty: 1, ...(stone && { stone }) }];
      return ls.map((l, k) => (k === i ? { ...l, qty: Math.min(20, l.qty + 1) } : l));
    }),
    setQty: (i, qty) => setLines(ls => ls.map((l, k) => (k === i ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l))),
    remove: i => setLines(ls => ls.filter((_, k) => k !== i)),
    clear: () => setLines([]),
    pickStone: (slug, gem) => setStones(s => ({ ...s, [slug]: gem })),
  };

  return (
    <Ctx.Provider value={cart}>
      {smooth && <ReactLenis root options={{ lerp: 0.09, anchors: { duration: 1.6 } }} />}
      {children}
    </Ctx.Provider>
  );
}
