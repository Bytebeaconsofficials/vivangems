import Link from 'next/link';
import { Newsletter } from './Newsletter';
import { Logo } from './Logo';
import { Breaks } from './Rich';
import { CATEGORIES } from '@/lib/products';
import type { Content } from '@/lib/content';

/** The logo worn as a pendant: a gold chain drapes in from both sides and meets the bail at the top of the mark. */
function Necklace() {
  // one curve, drawn twice: a wide dashed stroke for the links, a thin offset one for the link edges
  const d = 'M140 0 C 330 150 470 262 600 282 C 730 262 870 150 1060 0';
  return (
    <div className="necklace">
      <svg className="chain" viewBox="0 0 1200 300" aria-hidden="true">
        <defs>
          <linearGradient id="chain-gold" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#a97b2c" /><stop offset=".3" stopColor="#f1d68c" /><stop offset=".5" stopColor="#c99a3d" />
            <stop offset=".7" stopColor="#f4dd98" /><stop offset="1" stopColor="#a97b2c" />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="url(#chain-gold)" strokeWidth="7" strokeLinecap="round" strokeDasharray="11 5" />
        <path d={d} fill="none" stroke="#7a5418" strokeWidth="2" strokeLinecap="round" strokeDasharray="11 5" strokeDashoffset="8" opacity=".8" />
      </svg>
      <div className="pendant">
        <span className="bail" aria-hidden="true" />
        <span className="pendant-logo"><Logo /></span>
      </div>
    </div>
  );
}

export function Footer({ c }: { c: Content }) {
  return (
    <footer id="contact">
      <div className="f-top">
        <Newsletter label={c['news.label']} text={c['news.text']} />
        <div><h3 className="cap">Visit</h3><p className="f-lines"><Breaks text={c['footer.address']} /></p></div>
        <div><h3 className="cap">Shop</h3><ul>{CATEGORIES.map(x => <li key={x.slug}><Link href={`/collections/${x.slug}`}>{x.name}</Link></li>)}</ul></div>
        <div><h3 className="cap">Follow</h3><ul>{['Instagram', 'Pinterest', 'Journal'].map(x => <li key={x}><a href="#contact">{x}</a></li>)}</ul></div>
      </div>
      <Necklace />
      <div className="f-bot small"><span>© 2026 Vivan Gems</span><span>{c['footer.tagline']}</span></div>
    </footer>
  );
}
