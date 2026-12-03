// Everything the landing page shows, in one file. Edit here; there is no admin or database.

/** Business details. Anything left empty is simply not shown. */
export const SITE = {
  since: '',        // e.g. '1998' → shown as "Since 1998"
  phone: '',        // e.g. '+91 98201 47736'
  whatsapp: '',     // digits with country code, e.g. '919820147736'
  email: '',
  address: '',      // use \n for line breaks
  hours: 'Viewing by appointment',
};
export const whatsappLink = (text: string) =>
  SITE.whatsapp.replace(/\D/g, '').length >= 8 ? `https://wa.me/${SITE.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : null;

/** The nine gems, ruby at the centre, the other eight around it. Meanings are traditional, not claims. */
export type Ratna = { slug: string; name: string; local: string; deva: string; planet: string; planetDeva: string; image: string; swatch: string; note: string };
export const NAVARATNA: Ratna[] = [
  { slug: 'ruby', name: 'Ruby', local: 'Manik', deva: 'माणिक्य', planet: 'The Sun', planetDeva: 'सूर्य', image: '/gems/ruby-cushion.webp', swatch: '#c8203f',
    note: 'The stone of the Sun, always set at the centre of the Navaratna. The deepest reds come from Burma and Mozambique.' },
  { slug: 'diamond', name: 'Diamond', local: 'Heera', deva: 'हीरा', planet: 'Venus', planetDeva: 'शुक्र', image: '/gems/diamond-round.webp', swatch: '#e9eef2',
    note: 'The stone of Venus. Hardest of all gems, prized here for whiteness and fire.' },
  { slug: 'pearl', name: 'Pearl', local: 'Moti', deva: 'मोती', planet: 'The Moon', planetDeva: 'चंद्र', image: '/gems/pearl.webp', swatch: '#efe6da',
    note: 'The stone of the Moon. The only gem grown, not mined: judged by lustre, roundness and skin.' },
  { slug: 'coral', name: 'Red coral', local: 'Moonga', deva: 'मूंगा', planet: 'Mars', planetDeva: 'मंगल', image: '/gems/coral.webp', swatch: '#d4502a',
    note: 'The stone of Mars. An organic gem, polished rather than cut, valued for an even orange-red.' },
  { slug: 'hessonite', name: 'Hessonite', local: 'Gomed', deva: 'गोमेद', planet: 'Rahu', planetDeva: 'राहु', image: '/gems/hessonite.webp', swatch: '#c8742a',
    note: 'The stone of Rahu. A garnet the colour of honey and cinnamon, best when clean and bright.' },
  { slug: 'blue-sapphire', name: 'Blue sapphire', local: 'Neelam', deva: 'नीलम', planet: 'Saturn', planetDeva: 'शनि', image: '/gems/sapphire-blue-oval.webp', swatch: '#2f4fc4',
    note: 'The stone of Saturn. Ceylon gives the brightest cornflower blues; Kashmir the rarest.' },
  { slug: 'catseye', name: 'Cat’s eye', local: 'Lehsunia', deva: 'लहसुनिया', planet: 'Ketu', planetDeva: 'केतु', image: '/gems/catseye.webp', swatch: '#b59a3a',
    note: 'The stone of Ketu. A single line of light runs across the dome and moves as the stone turns.' },
  { slug: 'yellow-sapphire', name: 'Yellow sapphire', local: 'Pukhraj', deva: 'पुखराज', planet: 'Jupiter', planetDeva: 'गुरु', image: '/gems/sapphire-yellow.webp', swatch: '#f2c230',
    note: 'The stone of Jupiter. Ceylon canary yellows are the most sought after, ideally unheated.' },
  { slug: 'emerald', name: 'Emerald', local: 'Panna', deva: 'पन्ना', planet: 'Mercury', planetDeva: 'बुध', image: '/gems/emerald-oval.webp', swatch: '#1f9a5a',
    note: 'The stone of Mercury. Colour comes first; the soft inclusions, its “garden”, are part of its character.' },
];

// how much to brighten each Navaratna photo so its grey studio backdrop turns white (and vanishes under multiply)
const LIFT: Record<string, number> = { ruby: 1.08, diamond: 1.22, pearl: 1.1, coral: 1.04, hessonite: 1.26, 'blue-sapphire': 1.08, catseye: 1.22, 'yellow-sapphire': 1.18, emerald: 1.15 };
/** Inline style that sets --lift for a stone's photo (used with filter:brightness(var(--lift))). */
export const lift = (slug: string) => ({ '--lift': LIFT[slug] ?? 1.15 }) as React.CSSProperties;

/** Raw stones for the gallery: free Unsplash photos (Unsplash licence). Names are what each photo shows; the client should confirm or swap in their own. */
export const RAW = [
  { name: 'Rough emerald', deva: 'पन्ना', detail: 'A crystal as it left the ground', image: '/raw/emerald-2.webp' },
  { name: 'Ruby in zoisite', deva: 'माणिक्य', detail: 'Ruby crystals in their green host rock', image: '/raw/ruby.webp' },
  { name: 'Quartz crystals', deva: 'स्फटिक', detail: 'Clear points, grown together', image: '/raw/quartz-cluster.webp' },
  { name: 'Green druse', deva: 'हरित', detail: 'A crust of tiny green crystals', image: '/raw/green-geode.webp' },
  { name: 'Emerald, uncut', deva: 'पन्ना', detail: 'Colour first, before any facet', image: '/raw/emerald.webp' },
  { name: 'Teal crystals', deva: 'नील', detail: 'Two long prisms, side by side', image: '/raw/tourmaline.webp' },
  { name: 'Green crystal cluster', deva: 'हरित', detail: 'Sharp crystals on dark rock', image: '/raw/green-crystals.webp' },
];
