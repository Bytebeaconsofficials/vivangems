import Image from 'next/image';
import { RAW, whatsappLink } from '@/lib/gems';

// Only what the site can stand behind: these are rough stones, shown as they are, seen before anyone buys.
const POINTS = [
  { text: ['Natural', 'formation'], icon: 'M3 19 9.5 8l4 6.5 2.5-4L21 19zM7.5 11.5l2 1.5 2-1.5' },
  { text: ['Uncut &', 'untouched'], icon: 'M6 4h12l3 5-9 11L3 9zM3 9h18' },
  { text: ['Seen before', 'you buy'], icon: 'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' },
];
const Arrow = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>;

/** Raw stones on an endless, linear belt (CSS) in a dark vault: each photo fades into the dark, sizes alternate by list index.
 * The list is rendered twice and slid by half its width; hover or focus pauses it and dims the others. */
export function Vault() {
  const ask = (name: string) => whatsappLink(`Namaste Vivan Gems, I would like to ask about the ${name}.`);
  const card = (v: (typeof RAW)[number], i: number, copy: boolean) => {
    const wa = ask(v.name);
    return (
      <article className="raw-card" data-alt={i % 2 || undefined} key={`${copy}-${v.image}`} aria-hidden={copy || undefined}>
        <span className="raw-n">{String(i + 1).padStart(2, '0')}</span>
        <span className="raw-img"><Image src={v.image} alt={copy ? '' : v.name} fill sizes="(max-width:900px) 72vw, 300px" /></span>
        <div className="raw-body">
          <h3>{v.name}</h3>
          <p className="deva">{v.deva}</p>
          <p className="raw-detail">{v.detail}</p>
          <a className="raw-go" href={wa ?? '#visit'} {...(wa ? { target: '_blank', rel: 'noopener' } : {})} aria-label={`Ask about the ${v.name}`} tabIndex={copy ? -1 : undefined}><Arrow /></a>
        </div>
      </article>
    );
  };

  return (
    <section className="vault" id="vault" aria-labelledby="vault-h">
      <header className="wrap vault-head">
        <div>
          <p className="eyebrow">Straight from the earth</p>
          <h2 className="h2" id="vault-h">Raw, as the earth <span className="h-it">made them</span></h2>
          <span className="vault-rule" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M6 4h12l3 5-9 11L3 9zM3 9h18" /></svg></span>
        </div>
        <div className="vault-aside">
          <p className="lede">Rough crystals, before a cutter has touched them. This is where every stone we sell begins.</p>
          <ul className="vault-points">
            {POINTS.map(p => (
              <li key={p.text[0]}>
                <span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true"><path d={p.icon} /></svg></span>
                {p.text[0]}<br />{p.text[1]}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className="vault-clip">
        <div className="vault-track">
          {RAW.map((v, i) => card(v, i, false))}
          {RAW.map((v, i) => card(v, i, true))}
        </div>
      </div>
    </section>
  );
}
