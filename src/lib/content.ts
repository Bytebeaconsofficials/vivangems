// Every piece of landing-page text the admin can edit, with its default.
// Markup: one line per line break; *x* sets x in italic (the gold italic capitals).
export type Field = { key: string; label: string; group: string; value: string; long?: boolean };

export const FIELDS: Field[] = [
  { group: 'Hero', key: 'hero.title', label: 'Headline (one line per row)', value: '*J*ewellery\nfor every*day*\n*r*ituals.', long: true },
  { group: 'Hero', key: 'hero.kicker', label: 'Small label, right', value: 'N°07 — The Verdant pendant' },
  { group: 'Hero', key: 'hero.aside', label: 'Text under the label', value: '18k gold, a Zambian emerald and twenty-four brilliant-cut diamonds.', long: true },
  { group: 'Hero', key: 'hero.foot', label: 'Text, bottom left', value: 'Fine jewellery designed for\nquiet, everyday rituals.', long: true },
  { group: 'Hero', key: 'reveal.title', label: 'Full-screen photo headline', value: '*M*ade by hand,\nworn for *y*ears.', long: true },
  { group: 'Hero', key: 'reveal.text', label: 'Full-screen photo text', value: 'Every piece is cast, set and polished at one bench in our Lisbon studio, in runs of thirty or fewer.', long: true },

  { group: 'Collections', key: 'collections.title', label: 'Headline', value: '*O*ur *C*ollections.\n*E*ndless *S*tories.', long: true },
  { group: 'Collections', key: 'collections.text', label: 'Text, right', value: 'Each piece is thoughtfully designed and meticulously crafted in small batches, so it can be worn every day and kept for good.', long: true },

  { group: '3D rings', key: 'stage.label', label: 'Label above the rings', value: 'Scroll to set the stones' },

  { group: 'Manifesto', key: 'm.1a', label: 'Row 1, left', value: '*J*ewellery *D*oesn’t' },
  { group: 'Manifesto', key: 'm.1n', label: 'Row 1, small text', value: 'Some pieces blend in. Ours don’t always try to.' },
  { group: 'Manifesto', key: 'm.1b', label: 'Row 1, right', value: '*N*eed *T*o *B*e *Q*uiet.' },
  { group: 'Manifesto', key: 'm.2', label: 'Row 2, centre', value: '*W*e *L*ike *U*nusual *S*hapes' },
  { group: 'Manifesto', key: 'm.3l', label: 'Beside the photo, left', value: 'Rough edges, unexpected\ndetails, a little weight.', long: true },
  { group: 'Manifesto', key: 'm.3r', label: 'Beside the photo, right', value: 'And things that\nget better with time.', long: true },
  { group: 'Manifesto', key: 'm.4a', label: 'Row 4, left', value: '*T*he *L*onger *Y*ou' },
  { group: 'Manifesto', key: 'm.4n', label: 'Row 4, small text', value: 'The kind of details that become more interesting the longer you wear them.' },
  { group: 'Manifesto', key: 'm.4b', label: 'Row 4, right', value: '*L*ook *A*t *T*hem.' },

  { group: 'Footer', key: 'footer.address', label: 'Address and hours', value: 'Rua da Rosa 214\n1200-389 Lisboa\nTue – Sat, 11:00 – 19:00', long: true },
  { group: 'Footer', key: 'footer.tagline', label: 'Tagline, bottom right', value: 'Made slowly, in Lisbon.' },
  { group: 'Footer', key: 'news.label', label: 'Newsletter title', value: 'The atelier letter' },
  { group: 'Footer', key: 'news.text', label: 'Newsletter text', value: 'One letter a month. New pieces first, nothing else.' },
];

export type Content = Record<string, string>;
export const DEFAULTS: Content = Object.fromEntries(FIELDS.map(f => [f.key, f.value]));
