import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import Image from 'next/image';
import { Earth } from '@/components/Earth';
import { Film } from '@/components/Film';
import { Navaratna } from '@/components/Navaratna';
import { Vault } from '@/components/Vault';
import { HeroStory } from '@/components/HeroStory';
import { Story } from '@/components/Story';
import { Collection } from '@/components/Collection';
import { Faq } from '@/components/Faq';
import { ScrollFx } from '@/components/ScrollFx';
import { NAVARATNA, SITE, lift, whatsappLink } from '@/lib/gems';

const Arrow = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>;

// raw photos shown nowhere else on the page (no repeats with the Vault belt)
const STRIPS = [
  { name: 'Amethyst', deva: 'जमुनिया', line: 'Violet points, still in the rock that grew them', image: '/raw/amethyst.webp' },
  { name: 'Rock crystal', deva: 'स्फटिक', line: 'Clear prisms, bursting out in every direction', image: '/raw/quartz.webp' },
  { name: 'Azurite geode', deva: '', line: 'Deep blue inside, rimmed with green malachite', image: '/raw/geode.webp' },
  { name: 'Rough azurite', deva: '', line: 'A raw lump, as it came out of the ground', image: '/raw/azurite.webp' },
];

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
        {/* ---------- hero: the stone story, then the names band ---------- */}
        <section className="hero">
          <HeroStory />
          {/* ---------- the nine names on a maroon band, each with its stone set in a small ivory bezel; scroll speeds it up and turns it round (ScrollFx) ---------- */}
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[0, 1].map(k => (
                <span key={k}>
                  {NAVARATNA.map(r => (
                    <span key={r.slug} className="mq">
                      <span className="mq-stone" style={lift(r.slug)}><Image src={r.image} alt="" fill sizes="64px" /></span>
                      <span className="mq-name">{r.name}</span>
                      <span className="mq-local">{r.local} <span className="deva">{r.deva}</span></span>
                      <svg className="mq-sep" viewBox="0 0 20 20" width="14" height="14"><path d="M10 0c.8 5.6 3.6 8.4 10 10-6.4 1.6-9.2 4.4-10 10-.8-5.6-3.6-8.4-10-10C6.4 8.4 9.2 5.6 10 0z" /></svg>
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </section>

        <Film />

        <Earth />

        <Navaratna />

        <Vault />

        <Collection />

        {/* ---------- a quiet line over the velvet ---------- */}
        <section className="quote" aria-label="Our belief">
          <div className="wrap quote-inner">
            <blockquote>
              <p data-words>“A stone is chosen by <em>eye</em>,<br />never by catalogue.”</p>
              <footer>Vivan Gems</footer>
            </blockquote>
            {/* arched windows, one open at a time: hover or focus opens a stone, the rest fold to slivers (CSS only) */}
            <ul className="strips" data-stagger>
              {STRIPS.map((s, i) => {
                const ask = whatsappLink(`Namaste Vivan Gems, I would like to ask about ${s.name.toLowerCase()}.`);
                return (
                  <li key={s.image} className="strip">
                    <Image src={s.image} alt={s.name} fill sizes="(max-width:900px) 70vw, 460px" />
                    <span className="strip-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="strip-tag" aria-hidden="true">{s.name}</span>
                    <div className="strip-cap">
                      <h3>{s.name} {s.deva && <span className="deva">{s.deva}</span>}</h3>
                      <p>{s.line}</p>
                      <a href={ask ?? '#visit'} {...(ask ? { target: '_blank', rel: 'noopener' } : {})}>Ask about it <Arrow /></a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <Story />

        <Faq />

        {/* ---------- visit ---------- */}
        <section className="visit" id="visit" aria-labelledby="visit-h">
          <div className="wrap visit-inner">
            <div className="visit-frame">
              <p className="eyebrow">Come and see</p>
              <h2 className="h2" id="visit-h" data-chars>Visit <em>Vivan Gems</em></h2>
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
      <ScrollFx />
    </>
  );
}
