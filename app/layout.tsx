import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import SiteChrome from "./components/SiteChrome/SiteChrome";
import MetaPixel from "./components/MetaPixel/MetaPixel";
import StructuredData from "./components/StructuredData/StructuredData";
import { Analytics } from "@vercel/analytics/next";
import { getSiteSettings } from "./lib/siteSettings";
import "./globals.css";

/** Headlines only (h1 to h4, see globals.css). */
const headlineFont = Plus_Jakarta_Sans({
  variable: "--font-headline",
  subsets: ["latin"],
});

/** Everything else. Open Sauce Sans, SIL Open Font License. */
const bodyFont = localFont({
  src: "./fonts/OpenSauceSans.woff2",
  weight: "300 900",
  variable: "--font-body",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4F7F6",
};

export const metadata: Metadata = {
  metadataBase: new URL('https://halalexpoindonesia.com'),
  title: "HEI 2027 | D-8 Halal Expo Indonesia",
  description: "Join D-8 Halal Expo Indonesia 2027 in Jakarta for international halal trade, business matching, investment, and industry collaboration.",
  keywords: [
    "Halal Expo Indonesia",
    "HEI 2027",
    "D-8 Halal Economy",
    "Halal Exhibition Jakarta",
    "Halal Products Indonesia",
    "Halal Business Summit",
    "Halal Export Indonesia",
    "Islamic Economy",
    "Halal Certification",
    "Halal Trade Fair"
  ],
  authors: [{ name: "Halal Export Indonesia" }],
  creator: "Halal Export Indonesia",
  publisher: "Halal Export Indonesia",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "HEI 2027 | D-8 Halal Expo Indonesia",
    description: "Join D-8 Halal Expo Indonesia 2027 in Jakarta for international halal trade, business matching, investment, and industry collaboration.",
    siteName: "Halal Expo Indonesia",
    url: "https://halalexpoindonesia.com",
    images: [
      {
        url: "/icon/icon-d8hei.png",
        width: 1200,
        height: 630,
        alt: "D-8 Halal Expo Indonesia 2027",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HEI 2027 | D-8 Halal Expo Indonesia",
    description: "Join D-8 Halal Expo Indonesia 2027 in Jakarta for international halal trade, business matching, investment, and industry collaboration.",
    images: ["/icon/icon-d8hei.png"],
    creator: "@HalalExpoID",
  },
  alternates: {
    canonical: "https://halalexpoindonesia.com",
  },
  icons: {
    icon: [
      { url: '/icon/icon-d8hei.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon/D8-icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icon/icon-d8hei.png',
    shortcut: '/icon/icon-d8hei.png',
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const siteSettings = await getSiteSettings();

  return (
    <html lang="en">
      <body
        className={`${headlineFont.variable} ${bodyFont.variable} antialiased`}
      >
        <StructuredData />
        <MetaPixel nonce={nonce} />
        <div id="modal-root" />
        <SiteChrome settings={siteSettings}>{children}</SiteChrome>
        <Analytics />
      </body>
    </html>
  );
}
