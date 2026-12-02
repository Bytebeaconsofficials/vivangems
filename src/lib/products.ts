// Catalogue types and fixed data. Products themselves live in the database (seeded from SEED_ITEMS);
// the admin edits them there. Imported with explicit .ts paths so `node --test` can load it directly.
export type GemKey = 'diamond' | 'emerald' | 'sapphire' | 'ruby';
export type Cut = 'round' | 'pear' | 'cabochon';
export type Category = 'rings' | 'necklaces' | 'earrings' | 'bracelets';
export type Metal = 'Rose gold' | 'Yellow gold';
export const METALS: Metal[] = ['Yellow gold', 'Rose gold'];

export const GEMS: Record<GemKey, { label: string; swatch: string }> = {
  diamond: { label: 'Diamond', swatch: '#e9eef2' },
  emerald: { label: 'Emerald', swatch: '#1f7a4d' },
  sapphire: { label: 'Sapphire', swatch: '#2f4fc4' },
  ruby: { label: 'Ruby', swatch: '#b3182f' },
};
export const isGem = (k: unknown): k is GemKey => typeof k === 'string' && k in GEMS;

export const CATEGORIES: { slug: Category; name: string; blurb: string; image: string; alt: string }[] = [
  { slug: 'rings', name: 'Rings', image: '/assets/rings.webp', alt: 'A hand wearing stacked gold rings',
    blurb: 'Solitaires, three-stone settings and signets, set by hand and sized to order.' },
  { slug: 'necklaces', name: 'Necklaces', image: '/assets/necklaces.webp', alt: 'A fine gold chain with an oval pendant at the collarbone',
    blurb: 'Fine chains and single stones, made to sit close and be forgotten about.' },
  { slug: 'earrings', name: 'Earrings', image: '/assets/earrings.webp', alt: 'A sculptural hammered gold earring',
    blurb: 'Hoops, drops and sculptural shapes, light enough to wear from morning to night.' },
  { slug: 'bracelets', name: 'Bracelets', image: '/assets/bracelets.webp', alt: 'A flat gold snake-chain bracelet on the wrist',
    blurb: 'Chains, cuffs and lines of stones that take the knocks of an ordinary day.' },
];
export const isCategory = (c: unknown): c is Category => CATEGORIES.some(x => x.slug === c);

/** How a ring is built on the 3D stage. Code, not content: only these rings have a 3D model. */
export type RingSpec = { metalColor: number; cut: Cut; gem: GemKey; sideStones?: boolean };
export const RING_SPECS: Record<string, RingSpec> = {
  trinity: { metalColor: 0xe3a888, cut: 'round', gem: 'diamond', sideStones: true },
  solace: { metalColor: 0xe2bd74, cut: 'pear', gem: 'diamond' },
  verdant: { metalColor: 0xe2bd74, cut: 'cabochon', gem: 'emerald' },
};

export type Item = {
  slug: string;
  name: string; // first letter is set in italic
  category: Category;
  priceCents: number; // integer paise (1/100 rupee): money is never a float
  metal: Metal;
  stone: string;
  description: string;
  image: string;
  alt: string;
  sort: number;
  active: boolean;
  ring?: RingSpec;
};
export type Product = Item & { ring: RingSpec };

// prices are Indian rupees, stored as whole paise (1/100 ₹) so money is never a float; shown with Indian grouping: ₹2,21,500
const inrFmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const inr = (paise: number) => inrFmt.format(paise / 100);

type Seed = Omit<Item, 'sort' | 'active' | 'ring'>;
const s = (category: Category, slug: string, name: string, rupees: number, metal: Metal, stone: string, image: string, alt: string, description: string): Seed =>
  ({ slug, name, category, priceCents: rupees * 100, metal, stone, image: `/assets/${image}.webp`, alt, description });

/** First-run catalogue. After seeding, the database is the source of truth. */
export const SEED_ITEMS: Seed[] = [
  s('rings', 'trinity', 'Trinity', 221500, 'Rose gold', 'Diamond', 'trinity', 'Trinity: a rose-gold three-stone diamond ring on driftwood',
    'Three round brilliants in a row, the centre stone a little larger, held in slim rose-gold claws. Made to be worn every day, not saved for occasions.'),
  s('rings', 'solace', 'Solace', 286500, 'Yellow gold', 'Pear diamond', 'solace', 'Solace: a yellow-gold pear diamond solitaire on sand',
    'A single pear-shaped diamond, set low so it catches on nothing. The band is shaped by hand and tapers slightly towards the palm.'),
  s('rings', 'verdant', 'Verdant', 172500, 'Yellow gold', 'Emerald', 'verdant', 'Verdant: a slim gold ring with an emerald cabochon on dune sand',
    'A smooth emerald cabochon in a closed gold bezel. Emeralds carry their inclusions openly; ours are chosen for the ones that look like moss.'),
  s('rings', 'opaline', 'Opaline', 120500, 'Yellow gold', 'Opal', 'opal', 'Opaline: a large oval opal cocktail ring worn with a thin gold band',
    'A large oval opal in an ornate setting, with a thin gold band to wear beside it. Every opal shows a different fire, so no two are alike.'),
  s('rings', 'heirloom-signet', 'Heirloom signet', 79000, 'Yellow gold', 'Polished gold', 'signet', 'Heirloom signet: a polished gold signet ring on a hand holding linen',
    'A classic signet with a polished face, ready to be engraved with initials or a crest at our bench.'),
  s('necklaces', 'verdant-pendant', 'Verdant pendant', 201500, 'Yellow gold', 'Emerald · Diamond halo', 'necklace-emerald', 'Verdant pendant: an emerald cabochon in a diamond halo on a fine gold chain',
    'An emerald cabochon framed by twenty-four brilliant-cut diamonds, on a fine trace chain. The pendant from the top of our home page.'),
  s('necklaces', 'orbit', 'Orbit', 62000, 'Yellow gold', 'Polished gold', 'necklaces', 'Orbit: a small oval gold pendant on a fine chain, worn at the collarbone',
    'A small oval of polished gold on a fine chain that sits right at the collarbone. The piece people forget they are wearing.'),
  s('necklaces', 'tide', 'Tide', 48500, 'Yellow gold', 'Baroque pearl', 'necklace-pearl', 'Tide: a single baroque pearl on a fine gold chain over travertine',
    'One baroque pearl on a fine gold chain. Every pearl grows its own shape, so yours will be unlike anyone else’s.'),
  s('earrings', 'ripple', 'Ripple', 55000, 'Yellow gold', 'Hammered gold', 'earrings', 'Ripple: a sculptural hammered gold earring',
    'A sculptural earring hammered by hand into soft folds, so it moves light as you move. Light enough for a full day.'),
  s('earrings', 'crescent-hoops', 'Crescent hoops', 42000, 'Yellow gold', 'Polished gold', 'hoops', 'Crescent hoops: a pair of chunky polished gold hoops on stone',
    'Chunky polished hoops, hollow inside so they stay light, with a hinged clasp that closes with a quiet click.'),
  s('earrings', 'baroque-drops', 'Baroque drops', 35000, 'Yellow gold', 'Baroque pearl', 'pearl', 'Baroque drops: baroque pearl drop earrings on gold hooks',
    'Baroque pearls on simple gold hooks. Because each pearl grows its own shape, your pair will be close, never identical.'),
  s('bracelets', 'serpent', 'Serpent', 66000, 'Yellow gold', 'Snake chain', 'bracelets', 'Serpent: a flat gold snake-chain bracelet on the wrist',
    'A flat snake chain that lies smooth on the wrist and catches the light along its whole length.'),
  s('bracelets', 'riviere', 'Rivière', 356500, 'Yellow gold', 'Diamond line', 'bracelet-tennis', 'Rivière: a gold tennis bracelet set with a continuous line of diamonds',
    'A continuous line of brilliant-cut diamonds, each in its own setting, so the bracelet moves like fabric.'),
  s('bracelets', 'forge-cuff', 'Forge cuff', 101000, 'Yellow gold', 'Hammered gold', 'bracelet-cuff', 'Forge cuff: a wide hand-hammered gold cuff on linen',
    'A wide cuff hammered by hand into an irregular surface. Open at the back, it slips on and settles to the wrist.'),
];
