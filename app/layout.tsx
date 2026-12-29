import type { Metadata } from 'next';
import {
  Instrument_Serif,
  Instrument_Sans,
  Source_Code_Pro,
} from 'next/font/google';
import './globals.css';
import ErrorBoundary from '@/components/ErrorBoundary';
import { FirebaseProvider } from '@/components/FirebaseProvider';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Deskframe — Laptop Wallpapers & AI Studio',
  description:
    'Curated 4K and 5K laptop wallpapers with interactive laptop frame preview, resolution downloads, and an AI Scene Studio.',
  openGraph: {
    title: 'Deskframe — Laptop Wallpapers & AI Studio',
    description:
      'Curated 4K and 5K laptop wallpapers with interactive laptop frame preview, resolution downloads, and an AI Scene Studio.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Deskframe — Laptop Wallpapers & AI Studio',
    description:
      'Curated 4K and 5K laptop wallpapers with interactive laptop frame preview, resolution downloads, and an AI Scene Studio.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${sourceCodePro.variable}`}
    >
      <body
        className="min-h-screen bg-light-surface text-light-on-surface font-body antialiased"
        suppressHydrationWarning
      >
        <ErrorBoundary>
          <FirebaseProvider>{children}</FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
