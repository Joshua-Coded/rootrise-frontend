import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "../components/providers";
import "./globals.css";

// app/layout.tsx

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', axes: ['opsz'], display: 'swap' });
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

const DESCRIPTION =
  'Imbuto connects smallholder farmers with capital providers. Extension officers verify every farmer project before investors can see it.';

export const metadata: Metadata = {
  title: { default: 'Imbuto | Verified funding for smallholder farmers', template: '%s · Imbuto' },
  description: DESCRIPTION,
  applicationName: 'Imbuto',
  openGraph: {
    title: 'Imbuto',
    description: DESCRIPTION,
    siteName: 'Imbuto',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Imbuto',
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
