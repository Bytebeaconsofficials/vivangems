'use client';
import { useEffect } from 'react';
import { useCart } from './Providers';

/** Empties the cart once the order confirmation page is shown. */
export function ClearCart() {
  const { ready, clear } = useCart();
  useEffect(() => { if (ready) clear(); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
