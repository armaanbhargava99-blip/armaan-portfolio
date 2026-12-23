/**
 * THE CASE STUDY LAB: exactly ten studies, in manifest order
 * (Armaan_Portfolio_Kit/case_studies/manifest.json).
 *
 * - `question` is the strategic question from each deck's cover slide.
 * - `context` is taken from each deck's "problem" slide.
 * - `status`: "interactive" = fully rebuilt as web-native stages (src/content/cases/<slug>.ts).
 *             "in-progress" = navigable branching outline generated verbatim from the deck
 *             (src/content/cases/source/<slug>.json); layout still being rebuilt.
 * - `theme` keeps brand-specific colour inside the case pages only.
 */
export interface CaseTheme {
  bg: string;
  surface: string;
  ink: string;
  soft: string;
  accent: string;
  /** Route colours for options A, B, C. */
  a: string;
  b: string;
  c: string;
  line: string;
}

export interface CaseMeta {
  n: number;
  /** Manifest id, e.g. "01_Zomato". */
  id: string;
  /** URL segment: /case-studies/<slug>. */
  slug: string;
  company: string;
  motif: string;
  sector: string;
  period: string;
  question: string;
  context: string;
  slides: number;
  status: "interactive" | "in-progress";
  theme: CaseTheme;
}

const t = (bg: string, surface: string, ink: string, soft: string, accent: string, a: string, b: string, c: string, line: string): CaseTheme => ({
  bg,
  surface,
  ink,
  soft,
  accent,
  a,
  b,
  c,
  line,
});

export const cases: CaseMeta[] = [
  {
    n: 1,
    id: "01_Zomato",
    slug: "01-zomato",
    company: "Zomato",
    motif: "Food delivery journey",
    sector: "Food delivery · Quick commerce",
    period: "FY24",
    question: "Can Zomato keep growing without losing its profit?",
    context: "Food delivery margins improved as Zomato cut discounts. How quickly can it expand Blinkit while protecting those gains?",
    slides: 15,
    status: "interactive",
    theme: t("#fbf5f3", "#fffdfb", "#2e1a1e", "#6b4b50", "#a3182f", "#a3182f", "#0f6b5f", "#5b3f8c", "#ecd9d6"),
  },
  {
    n: 2,
    id: "02_Zara",
    slug: "02-zara",
    company: "Zara India",
    motif: "Fashion lookbook",
    sector: "Fashion retail",
    period: "FY25",
    question: "Profit rose 23% while sales barely grew. What would bring shoppers back?",
    context: "Operating revenue rose 0.5% in FY25 while profit rose 22.8%. Higher margins can lift profit even when sales stall.",
    slides: 15,
    status: "interactive",
    theme: t("#f4efe7", "#fbf8f3", "#231e1c", "#5f5650", "#6f1a2a", "#6f1a2a", "#5b4638", "#231e1c", "#ddd3c5"),
  },
  {
    n: 3,
    id: "03_Sapphire_Foods",
    slug: "03-sapphire-foods",
    company: "Sapphire Foods",
    motif: "Restaurant order board",
    sector: "Quick-service restaurants",
    period: "Q2 FY26",
    question: "Why did losses more than double while sales grew?",
    context: "New outlets lifted sales as existing sites struggled: same-store sales fell 3% at KFC India and 8% at Pizza Hut India.",
    slides: 15,
    status: "interactive",
    theme: t("#f6f1e7", "#fdfaf3", "#2a2420", "#5e544b", "#a3262b", "#a3262b", "#2f5d50", "#7a5a1e", "#e3d9c8"),
  },
  {
    n: 4,
    id: "04_Reliance_Retail",
    slug: "04-reliance-retail",
    company: "Reliance Retail",
    motif: "Stockroom to doorstep",
    sector: "Omnichannel retail",
    period: "FY26",
    question: "Where should the next rupee go?",
    context: "One pack of rice, three ways to invest: open a closer store, move stock between stores, or discount the next online order.",
    slides: 15,
    status: "interactive",
    theme: t("#f3f2ec", "#fbfaf6", "#1b2433", "#4f596a", "#1d3c6e", "#1d3c6e", "#2f6650", "#8a6614", "#dcdcd2"),
  },
  {
    n: 5,
    id: "05_Asian_Paints",
    slug: "05-asian-paints",
    company: "Asian Paints",
    motif: "Paint swatches",
    sector: "Decorative paints",
    period: "Q2 FY27",
    question: "Sales up 17%, profit up 7.5%. Can margins recover?",
    context: "Net sales grew 16.9% but net profit only 7.5% in Q2 FY27, as costs outran prices and well-funded rivals pushed in.",
    slides: 12,
    status: "interactive",
    theme: t("#f7f2ee", "#fdfaf7", "#2b2230", "#5f5563", "#a8322b", "#a8322b", "#2f6a62", "#6a4c8c", "#e6dcd6"),
  },
  {
    n: 6,
    id: "06_DMart",
    slug: "06-dmart",
    company: "DMart",
    motif: "Shopping trolley",
    sector: "Value grocery retail",
    period: "Q2 FY27",
    question: "Chase quick delivery, or keep building low-cost stores?",
    context: "Older stores grew faster, but margins slipped. In big cities, some smaller orders are moving to quick-commerce apps.",
    slides: 15,
    status: "interactive",
    theme: t("#f3f5ee", "#fbfcf7", "#1e2a1f", "#4f5d50", "#1f6b37", "#1f6b37", "#8a6a00", "#3e5a7a", "#d9dfd0"),
  },
  {
    n: 7,
    id: "07_IndiGo",
    slug: "07-indigo",
    company: "IndiGo",
    motif: "Aviation safety card",
    sector: "Aviation",
    period: "Q2 FY27",
    question: "The wide-body leases are ending. How should IndiGo serve long routes until its A350s arrive?",
    context: "IndiGo ended its leased wide-body flying from November 2026; its own A350s are due from 2028. What should it do until then?",
    slides: 15,
    status: "interactive",
    theme: t("#f2f3f8", "#fbfbfe", "#12163a", "#4a4f6e", "#1b2a8c", "#1b2a8c", "#2a6a5c", "#8a4a1c", "#d9dbe8"),
  },
  {
    n: 8,
    id: "08_Maruti_Suzuki",
    slug: "08-maruti-suzuki",
    company: "Maruti Suzuki",
    motif: "Automotive assembly line",
    sector: "Automotive",
    period: "Q2 FY27",
    question: "Demand is outpacing supply. Which cars should Maruti build first?",
    context: "About 2.7 lakh orders were pending in October. What gets first call on the new factory capacity over the next 18 months?",
    slides: 15,
    status: "interactive",
    theme: t("#f1f3f6", "#fafbfd", "#161b33", "#4b5168", "#23358f", "#23358f", "#2b6b55", "#a3262b", "#d8dce6"),
  },
  {
    n: 9,
    id: "09_Swiggy",
    slug: "09-swiggy",
    company: "Swiggy",
    motif: "Fridge and quick commerce",
    sector: "Food delivery · Quick commerce",
    period: "Q2 FY27",
    question: "How hard should Swiggy push Instamart?",
    context: "Food delivery is profitable on adjusted EBITDA; Instamart's Q2 FY27 adjusted EBITDA loss was ₹895 cr.",
    slides: 15,
    status: "interactive",
    theme: t("#fbf4ee", "#fffbf7", "#2a1e16", "#644f40", "#a24c06", "#a24c06", "#2f6650", "#5b4a8a", "#eddccd"),
  },
  {
    n: 10,
    id: "10_Titan",
    slug: "10-titan",
    company: "Titan",
    motif: "Jeweller's loupe",
    sector: "Jewellery",
    period: "Q2 FY27",
    question: "How hard should Titan push lab-grown diamonds without hurting Tanishq?",
    context: "Titan added beYon for lab-grown diamonds in December 2025. Tanishq's natural diamonds are what could be affected.",
    slides: 15,
    status: "interactive",
    theme: t("#f7f2ea", "#fdfaf4", "#2b1f1a", "#5f5047", "#7a2e3a", "#7a2e3a", "#2f5f52", "#7a5a1e", "#e6dccd"),
  },
];

export const getCase = (slug: string) => cases.find((c) => c.slug === slug);
export const caseIndex = (slug: string) => cases.findIndex((c) => c.slug === slug);
