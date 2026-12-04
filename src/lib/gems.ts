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
export const LIFT: Record<string, number> = { ruby: 1.08, diamond: 1.22, pearl: 1.1, coral: 1.04, hessonite: 1.26, 'blue-sapphire': 1.08, catseye: 1.22, 'yellow-sapphire': 1.18, emerald: 1.15 };
/** Inline style that sets --lift for a stone's photo (used with filter:brightness(var(--lift))). */
export const lift = (slug: string) => ({ '--lift': LIFT[slug] ?? 1.15 }) as React.CSSProperties;

/** Cut stones for the "Cut stones" gallery: only photos used nowhere else on the page. The photos are illustrative; the client should swap in photos of their own stones.
 * lift = how much to brighten the photo so its grey studio backdrop turns white (see LIFT above). */
export const CUT = [
  { name: 'Ruby', local: 'Manik', deva: 'माणिक्य', cut: 'Oval', image: '/gems/ruby-oval.webp', lift: 1.19,
    look: 'A red that stays red in daylight, not only under a lamp.' },
  { name: 'Blue sapphire', local: 'Neelam', deva: 'नीलम', cut: 'Cushion', image: '/gems/sapphire-blue-cushion.webp', lift: 1.32,
    look: 'Even blue from edge to edge, never inky, never pale at the centre.' },
  { name: 'Diamond', local: 'Heera', deva: 'हीरा', cut: 'Emerald cut', image: '/gems/diamond-emerald.webp', lift: 1.2,
    look: 'Long, open steps hide nothing, so clarity matters most.' },
  { name: 'Emerald', local: 'Panna', deva: 'पन्ना', cut: 'Pear', image: '/gems/emerald-pear.webp', lift: 1.25,
    look: 'Its garden of soft inclusions is part of the stone, not a flaw.' },
  { name: 'Ruby', local: 'Manik', deva: 'माणिक्य', cut: 'Round', image: '/gems/ruby-round.webp', lift: 1.28,
    look: 'Round and brilliant: fire first, then the depth of the red.' },
  { name: 'Diamond', local: 'Heera', deva: 'हीरा', cut: 'Pear', image: '/gems/diamond-pear.webp', lift: 1.17,
    look: 'Fire gathers in the point; the shoulders should sit even.' },
];

/** Questions people ask. Answers only repeat what the site already stands behind (natural, chosen by hand, lab reports, seen first). */
export const FAQ = [
  { q: 'Are your gemstones natural?',
    a: 'Yes. We deal only in natural stones that came out of the earth: no lab-grown stones and no imitations.' },
  { q: 'Do your stones come with a certificate?',
    a: 'Important stones travel with a report from an independent gem laboratory. Ask when you enquire and we will tell you which laboratory, and what the report says.' },
  { q: 'Can I see a stone before I buy it?',
    a: 'Always. Every stone is seen in daylight, in person or on a video call, before it is yours.' },
  { q: 'Which Navaratna stone is right for me?',
    a: 'Each of the nine belongs to a planet, and many people follow the advice of their astrologer. Tell us what was recommended, and the size and budget you have in mind, and we will show you stones that fit.' },
  { q: 'How do you judge a stone?',
    a: 'Colour first, then life (how the stone takes light and gives it back), then clarity. Some marks are welcome: the soft garden inside an emerald is part of its character.' },
  { q: 'Do you have rough stones as well?',
    a: 'Yes. Alongside cut gems we keep rough crystals, shown as the earth made them, for collectors and for anyone who wants to see a stone before it is cut.' },
  { q: 'How are prices decided?',
    a: 'Every stone is priced on its own: colour, size and clarity decide it. Tell us the gem and your budget and we will show you what fits.' },
];

/** Raw stones for the gallery (raw/emerald is left out: it is the rough side of the RoughToCut slider): free Unsplash photos (Unsplash licence). Names are what each photo shows; the client should confirm or swap in their own. */
export const RAW = [ // cut-outs of the studio photos (public/raw/cut), in the order of the mockup
  { name: 'Teal crystals', deva: 'नीला', detail: 'Two long prisms, side by side.', image: '/raw/cut/tourmaline.webp' },
  { name: 'Green crystal cluster', deva: 'हरित', detail: 'Sharp crystals on dark rock.', image: '/raw/cut/green-crystals.webp' },
  { name: 'Rough emerald', deva: 'पन्ना', detail: 'A crystal as it left the ground.', image: '/raw/cut/emerald-2.webp' },
  { name: 'Ruby in zoisite', deva: 'माणिक्य', detail: 'Ruby crystals in their green host rock.', image: '/raw/cut/ruby.webp' },
  { name: 'Quartz crystals', deva: 'स्फटिक', detail: 'Clear points, grown together', image: '/raw/cut/quartz-cluster.webp' },
];
