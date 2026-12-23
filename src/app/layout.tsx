import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { ogImage, siteMeta, siteUrl } from "@/content/site";
import { SiteChrome } from "@/components/layout/SiteChrome";
import "./globals.css";

// Three families only: Geist (sans/display), Newsreader (serif contrast, built for reading), Geist Mono (labels).
const sans = Geist({ subsets: ["latin"], variable: "--ff-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--ff-mono", display: "swap" });
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--ff-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteMeta.title, template: "%s · Armaan Bhargava" },
  description: siteMeta.description,
  applicationName: siteMeta.title,
  authors: [{ name: "Armaan Bhargava" }],
  creator: "Armaan Bhargava",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteMeta.title,
    title: siteMeta.title,
    description: siteMeta.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteMeta.title,
    description: siteMeta.description,
    images: [ogImage],
  },
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: false, follow: false }, // not published yet: flip to true at launch
};
// --c-paper from tokens.css
export const viewport: Viewport = { themeColor: "#f4f1ea", colorScheme: "light", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
