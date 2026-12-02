import Image from 'next/image';
import type { CSSProperties } from 'react';
import { Hero } from '@/components/Hero';
import { RingStage } from '@/components/RingStage';
import { Split } from '@/components/Split';
import { Lines, Breaks } from '@/components/Rich';
import { Collections } from '@/components/Collections';
import { Footer } from '@/components/Footer';
import { isUpload } from '@/components/ItemCard';
import { getItems, getContent } from '@/lib/catalog';
import type { Product } from '@/lib/products';

const ORBIT_FIRST = ['trinity', 'verdant-pendant', 'crescent-hoops', 'riviere', 'solace', 'baroque-drops', 'forge-cuff', 'verdant'];
const v = (i: number) => ({ '--i': i }) as CSSProperties;

export default async function Home() {
  const [items, c] = await Promise.all([getItems(), getContent()]);
  const rings = items.filter((i): i is Product => !!i.ring);
  // eight pieces circle the manifesto photo: the chosen ones first, then whatever else is live (the admin may hide some)
  const orbit = [...ORBIT_FIRST.map(s => items.find(i => i.slug === s)).filter(i => !!i), ...items.filter(i => !ORBIT_FIRST.includes(i.slug))].slice(0, 8);

  return (
    <main>
      <Hero c={c} />

      <Collections items={items} c={c} />

      {rings.length > 0 && <RingStage products={rings} label={c['stage.label']} />}

      <section className="manifesto" id="manifesto" aria-label="What we believe">
        <Split as="div" className="m-grid">
          <p className="h l"><Lines text={c['m.1a']} from={0} /></p>
          <p className="small c fade" style={v(1)}>{c['m.1n']}</p>
          <p className="h r"><Lines text={c['m.1b']} from={1} /></p>

          <p className="h wide"><Lines text={c['m.2']} from={2} /></p>

          {/* own grid, so the wide orbit doesn't set the column width for the headline rows */}
          <div className="m-row">
            <p className="small l fade" style={v(3)}><Breaks text={c['m.3l']} /></p>
            <div className="m-orbit">
              {/* product photos circling the centre photo: pure CSS, paused on hover, still under reduced motion */}
              <div className="orbit" aria-hidden="true">
                {orbit.map((it, i) => (
                  <span className="orb" key={it.slug} style={{ '--a': `${(i * 360) / orbit.length}deg`, '--i': i } as CSSProperties}>
                    <span className="orb-in"><Image src={it.image} alt="" fill sizes="84px" unoptimized={isUpload(it.image)} /></span>
                  </span>
                ))}
              </div>
              <div className="m-img">
                <Image src="/assets/manifesto.webp" alt="Two hands holding a sculptural gold ring" fill sizes="260px" />
                <a className="pill cap" href="#shop">Explore</a>
              </div>
            </div>
            <p className="small r fade" style={v(3)}><Breaks text={c['m.3r']} /></p>
          </div>

          <p className="h l"><Lines text={c['m.4a']} from={4} /></p>
          <p className="small c fade" style={v(5)}>{c['m.4n']}</p>
          <p className="h r"><Lines text={c['m.4b']} from={5} /></p>
        </Split>
      </section>

      <Footer c={c} />
    </main>
  );
}
