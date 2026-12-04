import { RoughToCut } from './RoughToCut';

const NOTES = [
  { title: 'Colour', text: 'The first thing we judge, and the hardest to fake: how deep it goes and how evenly, seen in daylight.' },
  { title: 'Light', text: 'How a crystal takes light in and gives it back. Some stones glow long before a cutter touches them.' },
  { title: 'Character', text: 'Growth lines, inclusions, the “garden” inside an emerald. The marks of a natural stone, not flaws.' },
];

/** An emerald as the earth gives it and as it is cut, on one slider. Then the three things we look at. */
export function Earth() {
  return (
    <section className="earth" aria-labelledby="earth-h">
      <div className="wrap">
        <header className="earth-head">
          <p className="eyebrow"><span className="deva">पत्थर से रत्न</span> · From stone to gem</p>
          <h2 className="earth-title" id="earth-h" data-chars>Every gem begins as rock.</h2>
          <p className="lede">Before it is cut, a stone is a crystal in a rock. We look at it there first.</p>
        </header>

        <RoughToCut />

        <ol className="earth-notes">
          {NOTES.map((n, i) => (
            <li key={n.title}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <h3>{n.title}</h3>
              <p>{n.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
