'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const GEMS = [
  { name: 'Blue sapphire', local: 'Neelam', image: '/gems/sapphire-blue-cushion.webp' },
  { name: 'Emerald', local: 'Panna', image: '/gems/emerald-octagon.webp' },
  { name: 'Ruby', local: 'Manik', image: '/gems/ruby-oval.webp' },
  { name: 'Yellow sapphire', local: 'Pukhraj', image: '/gems/sapphire-yellow.webp' },
  { name: 'Diamond', local: 'Heera', image: '/gems/diamond-pear.webp' },
];
// five places in the row, left to right; x is in gem widths from the centre
const SLOTS = [{ x: -1.62, s: 0.5, y: -6 }, { x: -0.94, s: 0.7, y: -3 }, { x: 0, s: 1, y: 0 }, { x: 0.94, s: 0.7, y: -3 }, { x: 1.62, s: 0.5, y: -6 }];
const spring = { type: 'spring', stiffness: 100, damping: 20 } as const;

/** The row slides one place every few seconds; the stone in the centre is the largest and is named below. */
export function HeroGems() {
  const [start, setStart] = useState(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setStart(s => (s + 1) % GEMS.length), 3600);
    return () => clearInterval(id);
  }, [still]);
  const centre = GEMS[(start + 2) % GEMS.length];

  return (
    <div className="hero-gems">
      <ul className="hero-row">
        {GEMS.map((g, i) => {
          const slot = (i - start + GEMS.length * 2) % GEMS.length; // where this stone sits now
          const p = SLOTS[slot], wrapped = slot === 4; // slot 4 is the one that just left the far left
          return (
            <motion.li
              key={g.image}
              className="hero-gem"
              data-slot={slot}
              initial={false}
              animate={{ x: `${p.x * 100}%`, scale: p.s, y: `${p.y}%`, opacity: wrapped ? [0, 1] : 1 }}
              transition={{ ...spring, x: wrapped ? { duration: 0 } : spring, opacity: { duration: 0.8 } }}
              style={{ zIndex: 3 - Math.abs(slot - 2) }}
            >
              <span className="hero-gem-img"><span className="stone-float" style={{ animationDelay: `${i * -1.7}s` }}><Image src={g.image} alt={g.name} fill priority sizes="300px" /></span></span>
            </motion.li>
          );
        })}
      </ul>
      <p className="hero-gem-name" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={centre.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}>
            {centre.name} <i>· {centre.local}</i>
          </motion.span>
        </AnimatePresence>
      </p>
    </div>
  );
}
