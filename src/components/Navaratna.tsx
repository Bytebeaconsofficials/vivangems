'use client';
import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { NAVARATNA } from '@/lib/gems';

const spring = { type: 'spring', stiffness: 100, damping: 20 } as const;

/** The nine gems on ivory: point at a name and its stone takes the stage. */
export function Navaratna() {
  const [sel, setSel] = useState(0);
  const still = useReducedMotion();
  const g = NAVARATNA[sel];

  return (
    <section className="nava" id="navaratna" aria-labelledby="nava-h">
      <div className="wrap nava-grid">
        <div>
          <p className="eyebrow"><span className="deva">नवरत्न</span> · The nine gems</p>
          <h2 className="h2" id="nava-h">The <em>Navaratna</em></h2>
          <p className="lede">Nine stones for the nine celestial bodies, with the ruby of the Sun at the heart. Point at a name.</p>
          <ul className="nava-list" role="group" aria-label="The nine gems">
            {NAVARATNA.map((r, i) => (
              <li key={r.slug}>
                <button type="button" aria-pressed={sel === i} onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)} onClick={() => setSel(i)}>
                  {sel === i && <motion.span className="nava-bar" layoutId="nava-bar" transition={spring} />}
                  <span className="nl-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="nl-deva deva">{r.deva}</span>
                  <span className="nl-name">{r.name}</span>
                  <span className="nl-planet">{r.planet}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="nava-stage" aria-live="polite">
          <div className="nava-disc">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={g.slug}
                className="nava-stone"
                initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.7, rotate: -10, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
                exit={still ? { opacity: 0 } : { opacity: 0, scale: 1.15, rotate: 8, filter: 'blur(10px)' }}
                transition={spring}
              >
                <div className="stone-float"><Image src={g.image} alt={g.name} fill sizes="(max-width:900px) 80vw, 40vw" /></div>
              </motion.div>
            </AnimatePresence>
          </div>
          <motion.div className="ratna-card" key={g.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
            <p className="ratna-name">{g.name} <span>· {g.local}</span></p>
            <p className="ratna-planet"><span className="deva">{g.planetDeva}</span> · stone of {g.planet}</p>
            <p className="ratna-note">{g.note}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
