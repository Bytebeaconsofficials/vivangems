'use client';
import { useEffect, useState } from 'react';
import { useCart } from './Providers';
import type { GemKey } from '@/lib/products';

/** `defaultGem` is set for 3D rings: a stone picked in the viewer is added with the piece, the default one isn't stored. */
export function AddToCart({ slug, name, big = false, defaultGem }: { slug: string; name: string; big?: boolean; defaultGem?: GemKey }) {
  const { add, stones } = useCart();
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);
  const picked = stones[slug];
  return (
    <button className={`add cap${big ? ' big' : ''}`} type="button" aria-label={`Add ${name} to cart`}
      onClick={() => { add(slug, defaultGem && picked && picked !== defaultGem ? picked : undefined); setAdded(true); }}>
      <span aria-live="polite">{added ? 'Added' : 'Add to cart'}</span>
    </button>
  );
}
