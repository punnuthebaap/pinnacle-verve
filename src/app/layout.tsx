import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Pinnacle Verve — Luxury Mirrors & Table Lamps", template: "%s — Pinnacle Verve" },
  description:
    "Thoughtfully sculpted architectural mirrors and artisanal table lamps for discerning modern Indian homes. Free white-glove delivery across India.",
  openGraph: { type: "website", siteName: "Pinnacle Verve", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${playfair.variable} ${jakarta.variable}`}>
      {/* Storefront chrome lives in (shop)/layout; the admin panel has its own layout. */}
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
