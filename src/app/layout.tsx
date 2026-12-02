import type { Metadata } from 'next';
import { Instrument_Serif, Manrope } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';
import { Providers } from '@/components/Providers';

// every page reads products and text from the database per request, so admin edits show up at once
export const dynamic = 'force-dynamic';

const serif = Instrument_Serif({ weight: '400', style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-serif' });
const sans = Manrope({ weight: ['500', '600'], subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Vivan Gems — Jewellery for everyday rituals',
  description: 'Vivan Gems is a small jewellery atelier. Fine pieces in gold, emerald and diamond, made by hand in small batches.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
