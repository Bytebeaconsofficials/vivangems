import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import Image from 'next/image';
import { Earth } from '@/components/Earth';
import { Navaratna } from '@/components/Navaratna';
import { Vault } from '@/components/Vault';
import { HeroStory } from '@/components/HeroStory';
import { Story } from '@/components/Story';
import { NAVARATNA, SITE, lift, whatsappLink } from '@/lib/gems';

// Only claims the site already makes elsewhere (see STEPS); no "untreated" or shipping promises without the client's word.
const POINTS = [
  { text: 'Natural stones only', icon: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4 7.5 9 12 20l4.5-11L15 4' },
  { text: 'Chosen by hand', icon: 'M12 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8.5 13 7 21l5-2.5 5 2.5-1.5-8' },
  { text: 'Lab reports for important stones', icon: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5' },
];
const Arrow = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>;

const RING = ['/raw/emerald.webp', '/raw/ruby.webp', '/raw/quartz.webp', '/raw/green-geode.webp', '/raw/tourmaline.webp', '/raw/green-crystals.webp', '/raw/emerald-2.webp', '/raw/quartz-cluster.webp'];

export default function Home() {
  const wa = whatsappLink('Namaste Vivan Gems, I would like to ask about a stone.');
  const contact = [
    SITE.phone && { label: 'Call', value: SITE.phone, href: `tel:${SITE.phone.replace(/[^\d+]/g, '')}` },
    SITE.email && { label: 'Write', value: SITE.email, href: `mailto:${SITE.email}` },
  ].filter(Boolean) as { label: string; value: string; href: string }[];

  return (
    <>
      <Header />
      <main id="top">
        {/* ---------- hero: the stone story first, the words under it ---------- */}
        <section className="hero">
          <HeroStory />
          <div className="wrap hero-foot">
            <div>
              <p className="eyebrow rise" style={{ '--i': 1 } as React.CSSProperties}>Vivan Gems{SITE.since && ` · Since ${SITE.since}`}</p>
              <h1 className="h1">
                <span className="hl" style={{ '--i': 2 } as React.CSSProperties}>Rare stones,</span>
                <span className="hl" style={{ '--i': 3 } as React.CSSProperties}><em className="hl-it">straight from</em> the earth.</span>
              </h1>
            </div>
            <div className="hero-aside rise" style={{ '--i': 4 } as React.CSSProperties}>
              <p className="lede">
                Rough crystals and cut gems: rubies, emeralds, sapphires and the nine stones of the Navaratna. Each one natural, each one chosen by hand.
              </p>
              <div className="hero-cta">
                <a className="btn" href="#navaratna">Explore the Navaratna <Arrow /></a>
                <a className="btn ghost" href={wa ?? '#visit'} {...(wa ? { target: '_blank', rel: 'noopener' } : {})}>{wa ? 'WhatsApp us' : 'Visit us'}</a>
              </div>
            </div>
          </div>
          <ul className="hero-points rise wrap" style={{ '--i': 5 } as React.CSSProperties}>
            {POINTS.map(p => (
              <li key={p.text}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true"><path d={p.icon} /></svg>
                {p.text}
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- the nine names ---------- */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map(k => (
              <span key={k}>
                {NAVARATNA.map(r => (
                  <span key={r.slug} className="mq">
                    <span className="mq-gem" style={lift(r.slug)}><Image src={r.image} alt="" fill sizes="160px" /></span>
                    <span className="mq-name">{r.name}</span>
                    <span className="mq-local">{r.local} <span className="deva">{r.deva}</span></span>
                    <svg className="mq-sep" viewBox="0 0 20 20" width="14" height="14"><path d="M10 0c.8 5.6 3.6 8.4 10 10-6.4 1.6-9.2 4.4-10 10-.8-5.6-3.6-8.4-10-10C6.4 8.4 9.2 5.6 10 0z" /></svg>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        <Earth />

        <Navaratna />

        <Vault />

        {/* ---------- a quiet line over the velvet ---------- */}
        <section className="quote" aria-label="Our belief">
          <div className="wrap quote-inner">
            <blockquote>
              <p>“A stone is chosen by <em>eye</em>,<br />never by catalogue.”</p>
              <footer>Vivan Gems</footer>
            </blockquote>
            {/* a slowly turning 3D ring of raw stones (CSS only); hovering pauses it */}
            <div className="ring-stage" aria-hidden="true">
              <div className="ring">
                {RING.map((src, i) => <span key={src} className="ring-card" style={{ '--i': i } as React.CSSProperties}><Image src={src} alt="" fill sizes="180px" /></span>)}
              </div>
            </div>
          </div>
        </section>

        <Story />

        {/* ---------- visit ---------- */}
        <section className="visit" id="visit" aria-labelledby="visit-h">
          <div className="wrap visit-inner">
            <div className="visit-frame">
              <p className="eyebrow">Come and see</p>
              <h2 className="h2" id="visit-h">Visit <em>Vivan Gems</em></h2>
              <p className="lede">{SITE.hours}. Tell us the stone you have in mind and we will have it ready to see.</p>
              {SITE.address && <p className="visit-address">{SITE.address.split('\n').map((l, i) => <span key={i}>{l}</span>)}</p>}
              {contact.length > 0 && (
                <ul className="visit-contact">{contact.map(c => <li key={c.label}><span>{c.label}</span><a href={c.href}>{c.value}</a></li>)}</ul>
              )}
              {wa && <a className="btn" href={wa} target="_blank" rel="noopener">Message us on WhatsApp</a>}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
