import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cases, getCase } from "@/content/cases";
import { ogImage } from "@/content/site";
import type { ComponentType } from "react";
import { zomato } from "@/content/cases/01-zomato";
import { zara as zaraScript } from "@/content/cases/02-zara";
import { scriptFromSource, type SourceDeck } from "@/lib/cases/fromSource";
import type { CaseScript } from "@/lib/cases/types";
import { withFigures, type FigureMap } from "@/lib/cases/figures";
import figures from "@/content/cases/figures.json";
import { CaseEngine, type CaseEngineProps } from "@/components/cases/CaseEngine";
import ZaraCase from "@/components/cases/skins/zara";
import SapphireCase from "@/components/cases/skins/sapphire";
import RelianceCase from "@/components/cases/skins/reliance";
import AsianPaintsCase from "@/components/cases/skins/asian-paints";
import DMartCase from "@/components/cases/skins/dmart";
import IndigoCase from "@/components/cases/skins/indigo";
import MarutiCase from "@/components/cases/skins/maruti";
import SwiggyCase from "@/components/cases/skins/swiggy";
import TitanCase from "@/components/cases/skins/titan";
import { sapphire } from "@/content/cases/03-sapphire-foods";
import { reliance } from "@/content/cases/04-reliance-retail";
import { asianPaints } from "@/content/cases/05-asian-paints";
import { dmart } from "@/content/cases/06-dmart";
import { indigo } from "@/content/cases/07-indigo";
import { maruti } from "@/content/cases/08-maruti-suzuki";
import { swiggy } from "@/content/cases/09-swiggy";
import { titan } from "@/content/cases/10-titan";

/** Fully rebuilt cases. Add a slug here once its web-native script exists. */
const scripts: Record<string, CaseScript> = Object.fromEntries(
  [zomato, zaraScript, sapphire, reliance, asianPaints, dmart, indigo, maruti, swiggy, titan].map((s) => [s.slug, s]),
);
/** Cases with their own visual identity (a skin on top of the shared engine). */
const skinned: Record<string, ComponentType<CaseEngineProps>> = {
  "02-zara": ZaraCase,
  "03-sapphire-foods": SapphireCase,
  "04-reliance-retail": RelianceCase,
  "05-asian-paints": AsianPaintsCase,
  "06-dmart": DMartCase,
  "07-indigo": IndigoCase,
  "08-maruti-suzuki": MarutiCase,
  "09-swiggy": SwiggyCase,
  "10-titan": TitanCase,
};
/** Verbatim deck outlines (src/content/cases/source) remain the fallback for any case without a script. */
const decks: Record<string, unknown> = {};

export const dynamicParams = false;
export function generateStaticParams() {
  return cases.map((c) => ({ id: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = getCase(id);
  if (!c) return { title: "Case study" };
  const title = `${c.company} · Case Study ${String(c.n).padStart(2, "0")}`;
  const url = `/case-studies/${c.slug}`;
  return {
    title,
    description: c.question,
    alternates: { canonical: url },
    openGraph: { type: "article", locale: "en_IN", siteName: "Armaan Bhargava", title: `${title} · Armaan Bhargava`, description: c.question, url, images: [ogImage] },
    twitter: { card: "summary_large_image", title: `${title} · Armaan Bhargava`, description: c.question, images: [ogImage] },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const meta = getCase(id);
  if (!meta) notFound();
  const base = scripts[id] ?? scriptFromSource(meta, decks[id] as SourceDeck);
  const script = withFigures(base, (figures as Record<string, FigureMap>)[id]);
  const nextCase = cases[meta.n % cases.length];
  const Skinned = skinned[id];
  return Skinned ? <Skinned meta={meta} script={script} nextCase={nextCase} /> : <CaseEngine meta={meta} script={script} nextCase={nextCase} />;
}
