import Image from 'next/image';
import { FAQ } from '@/lib/gems';

const RING_TEXT = 'Natural · Chosen by hand · Seen before you buy · ';

/**
 * Questions on the right, a still life of stones on the left. Native <details> sharing a name: one open at a time, no JS.
 * Motion comes from ScrollFx (data-reveal on the photo, data-stagger on the list) and CSS (the turning badge, the open-row fill).
 */
export function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-h">
      <div className="wrap faq-grid">
        <div className="faq-side">
          <p className="eyebrow"><span className="deva">प्रश्न</span> · Before you choose</p>
          <h2 className="h2" id="faq-h" data-chars>Asked <em>often</em></h2>
          <p className="lede">What people want to know before they choose a stone. Anything else, just ask.</p>
          <div className="faq-media">
            <figure className="faq-photo" data-reveal>
              <Image src="/gems/hero-royal.webp" alt="Rubies, emeralds and a yellow sapphire on a brass plate, by a lamp" fill sizes="(max-width:900px) 100vw, 40vw" />
            </figure>
            {/* text running round a circle, turning slowly */}
            <svg className="faq-badge" viewBox="0 0 200 200" aria-hidden="true">
              <defs><path id="faq-circle" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" /></defs>
              <circle cx="100" cy="100" r="99" />
              <text><textPath href="#faq-circle" textLength="488">{RING_TEXT}</textPath></text>
              <path className="faq-badge-gem" d="M88 92h24l7 10-19 22-19-22zM81 102h38" />
            </svg>
          </div>
        </div>
        <div className="faq-list" data-stagger>
          {FAQ.map((f, i) => (
            <details key={f.q} name="faq" open={i === 0}>
              <summary><span className="faq-n">{String(i + 1).padStart(2, '0')}</span><span className="faq-q">{f.q}</span><i aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
