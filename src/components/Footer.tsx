import { Logo } from './Logo';
import { NAVARATNA } from '@/lib/gems';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-inner">
        <a href="#top" className="seal big" aria-label="Vivan Gems, back to top"><Logo /></a>
        <p className="foot-names">{NAVARATNA.map(r => r.local).join(' · ')}</p>
        <p className="foot-small">© {new Date().getFullYear()} Vivan Gems · Natural gemstones · India</p>
      </div>
    </footer>
  );
}
