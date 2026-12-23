import { Archivo, Barlow_Condensed, Cormorant_Garamond, Fraunces, Fredoka, Oswald, Playfair_Display, Saira_Condensed, Work_Sans } from "next/font/google";
import type { LabFont } from "@/content/cases/lab";

/*
 * Display faces for the Case Study Lab panel, one weight each, matching every case's skin.
 * Not preloaded: only the face of the card in view is needed, and the system stack covers the gap.
 */
const zara = Playfair_Display({ subsets: ["latin"], weight: "400", variable: "--lab-zara", display: "swap", preload: false });
const sapphire = Oswald({ subsets: ["latin"], weight: "600", variable: "--lab-sapphire", display: "swap", preload: false });
const reliance = Archivo({ subsets: ["latin"], weight: "800", variable: "--lab-reliance", display: "swap", preload: false });
const asian = Fraunces({ subsets: ["latin"], weight: "600", variable: "--lab-asian", display: "swap", preload: false });
const dmart = Work_Sans({ subsets: ["latin"], weight: "800", variable: "--lab-dmart", display: "swap", preload: false });
const indigo = Barlow_Condensed({ subsets: ["latin"], weight: "700", variable: "--lab-indigo", display: "swap", preload: false });
const maruti = Saira_Condensed({ subsets: ["latin"], weight: "700", variable: "--lab-maruti", display: "swap", preload: false });
const swiggy = Fredoka({ subsets: ["latin"], weight: "600", variable: "--lab-swiggy", display: "swap", preload: false });
const titan = Cormorant_Garamond({ subsets: ["latin"], weight: "500", variable: "--lab-titan", display: "swap", preload: false });

/** Font shorthands for document.fonts.load: fetched once the page is idle, so no panel swaps faces mid-wipe. */
export const labWarm = (
  [
    [zara, 400],
    [sapphire, 600],
    [reliance, 800],
    [asian, 600],
    [dmart, 800],
    [indigo, 700],
    [maruti, 700],
    [swiggy, 600],
    [titan, 500],
  ] as const
).map(([f, w]) => `${w} 1em ${f.style.fontFamily}`);

/** Class names that define every --lab-* family; put on the Lab's root element. */
export const labFontVars = [zara, sapphire, reliance, asian, dmart, indigo, maruti, swiggy, titan].map((f) => f.variable).join(" ");

const serif = '"Times New Roman", serif';
const sans = '"Helvetica Neue", Arial, sans-serif';

/** CSS font-family for each look. */
export const labFamily: Record<LabFont, string> = {
  site: "var(--font-sans)",
  zara: `var(--lab-zara), ${serif}`,
  sapphire: `var(--lab-sapphire), ${sans}`,
  reliance: `var(--lab-reliance), ${sans}`,
  asian: `var(--lab-asian), ${serif}`,
  dmart: `var(--lab-dmart), ${sans}`,
  indigo: `var(--lab-indigo), ${sans}`,
  maruti: `var(--lab-maruti), ${sans}`,
  swiggy: `var(--lab-swiggy), ${sans}`,
  titan: `var(--lab-titan), ${serif}`,
};
