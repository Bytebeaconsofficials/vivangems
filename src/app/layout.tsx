import type { Metadata } from 'next';
import { Cinzel, Cormorant_Garamond, Tiro_Devanagari_Hindi } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';
import { Providers } from '@/components/Providers';

const cinzel = Cinzel({ weight: ['500', '600'], subsets: ['latin'], variable: '--f-cinzel' });
const cormorant = Cormorant_Garamond({ weight: ['500', '600'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--f-cormorant' });
const deva = Tiro_Devanagari_Hindi({ weight: '400', subsets: ['devanagari', 'latin'], variable: '--f-deva' });

export const metadata: Metadata = {
  title: 'Vivan Gems — Natural gemstones and the Navaratna',
  description: 'Natural rubies, emeralds, sapphires, diamonds and the nine gems of the Navaratna, each one chosen by eye.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${cormorant.variable} ${deva.variable}`}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
