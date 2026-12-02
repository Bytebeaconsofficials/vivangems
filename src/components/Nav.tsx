'use client';
import Link from 'next/link';
import { Logo } from './Logo';
import { useCart } from './Providers';

export function Nav() {
  const { count } = useCart();
  return (
    <nav className="nav" aria-label="Primary">
      <ul>
        <li><Link className="cap" href="/collections">Collections</Link></li>
        <li><a className="cap" href="/#manifesto">Blog</a></li>
        <li><a className="cap" href="#contact">About</a></li>
      </ul>
      <Link href="/" aria-label="Vivan Gems, home"><Logo priority /></Link>
      <ul>
        <li><a className="cap" href="#contact">Log in</a></li>
        <li><Link className="cap" href="/cart">Cart (<span className="cart-n" key={count}>{count}</span>)</Link></li>
      </ul>
    </nav>
  );
}
