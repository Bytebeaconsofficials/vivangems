import { Logo } from './Logo';
import { whatsappLink } from '@/lib/gems';

const LINKS = [['#navaratna', 'Navaratna'], ['#vault', 'Raw stones'], ['#story', 'Our way']] as const;

export function Header() {
  const wa = whatsappLink('Namaste Vivan Gems, I would like to ask about a stone.');
  return (
    <header className="head">
      <nav className="head-inner" aria-label="Primary">
        <ul className="head-links">{LINKS.map(([h, l]) => <li key={h}><a href={h}>{l}</a></li>)}</ul>
        <a href="#top" className="seal" aria-label="Vivan Gems, back to top"><Logo priority /></a>
        <div className="head-cta">
          {wa ? <a className="btn small" href={wa} target="_blank" rel="noopener">WhatsApp</a> : <a className="btn small" href="#visit">Visit us</a>}
        </div>
      </nav>
    </header>
  );
}
