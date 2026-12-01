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
  // Placeholder icon (the letter I) until the Imbuto logo exists
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='%231B4A33'/><text x='32' y='44' font-family='Georgia,serif' font-size='36' font-weight='700' fill='%23E9B25A' text-anchor='middle'>I</text></svg>",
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
