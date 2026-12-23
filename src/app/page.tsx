import type { Metadata } from "next";
import { ogImage, siteMeta } from "@/content/site";
import { Hero } from "@/components/hero/Hero";
import { LabTeaser } from "@/components/home/LabTeaser";
import { Work } from "@/components/home/Work";
import { Experience } from "@/components/home/Experience";
import { About } from "@/components/home/About";
import { Contact } from "@/components/home/Contact";

// openGraph replaces the layout object, so it is spelled out in full.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_IN", siteName: siteMeta.title, title: siteMeta.title, description: siteMeta.description, url: "/", images: [ogImage] },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <LabTeaser />
      <Work />
      <Experience />
      <About />
      <Contact />
    </>
  );
}
