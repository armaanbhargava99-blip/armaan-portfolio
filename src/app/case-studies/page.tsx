import type { Metadata } from "next";
import { CaseStudyExplorer } from "@/components/case-studies/CaseStudyExplorer";
import { ogImage } from "@/content/site";

const title = "Case Studies";
const description = "Ten interactive business cases on one spiral, each with its own visual identity.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/case-studies" },
  openGraph: { type: "website", locale: "en_IN", siteName: "Armaan Bhargava", title: `${title} · Armaan Bhargava`, description, url: "/case-studies", images: [ogImage] },
  twitter: { card: "summary_large_image", title: `${title} · Armaan Bhargava`, description, images: [ogImage] },
};

export default function CaseStudiesPage() {
  return <CaseStudyExplorer />;
}
