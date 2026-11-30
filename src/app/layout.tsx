import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "../components/providers";
import "./globals.css";

// app/layout.tsx

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', axes: ['opsz'], display: 'swap' });
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'RootRise Africa Technologies - Verified funding for African farmers', template: '%s · RootRise Africa Technologies' },
  description:
    'RootRise Africa Technologies connects verified smallholder farmers across Africa with investors. Every approval and payment is recorded in a public, tamper-evident log.',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='%231B4A33'/><path d='M32 48V26m0 0c0-7 5-12 12-12 0 7-5 12-12 12Zm0 6c0-6-4-10-10-10 0 6 4 10 10 10Z' stroke='%23E9B25A' stroke-width='4' fill='none' stroke-linecap='round'/></svg>",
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
