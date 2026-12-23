import type { WebProject } from "@/types";

/**
 * Source: portfolio_content.md → Digital projects; website_projects/website_references.md.
 * Do not credit the businesses' own results (age, revenue, clients, engagement) to Armaan.
 * No technology stack or launch date has been confirmed, so none is shown.
 * Screenshots: captured from the live URLs (desktop 1440×820, mobile 390×760 @2x). The bottom strip
 * is clipped on purpose: the live footer credit shows a personal email address.
 */
export const projects: WebProject[] = [
  {
    id: "wiro",
    name: "WIRO.IN",
    url: "https://wiro.in/",
    client: "Bhai Papers Private Limited",
    kind: "Corporate B2B website",
    summary: "A corporate site that presents binding, paper, stationery and packaging solutions for business buyers.",
    emphasis: "Industrial precision and structured product discovery.",
    contribution: [
      "Designed and developed the entire website, end to end.",
      "UX, UI and design direction.",
      "The owners supplied the initial business content; Armaan revised and supplemented it extensively and wrote a substantial part of it.",
      "SEO management: on-page optimisation, page titles and meta descriptions, and an indexable structure.",
      "Complete Lighthouse check across performance, accessibility, best practices and SEO.",
    ],
    shots: { desktop: "/projects/wiro-desktop.jpg", mobile: "/projects/wiro-mobile.jpg", capturedOn: "23 December 2026" },
  },
  {
    id: "msfits",
    name: "MS.FITS MEDIA",
    url: "https://msfitmedia.in/",
    client: "MS.FITS MEDIA",
    kind: "Creative agency website",
    summary: "A website for a creative marketing agency: branding, content, campaigns and social-first marketing.",
    emphasis: "Editorial, expressive brand storytelling.",
    contribution: [
      "Designed and developed the entire website, end to end.",
      "UX, UI and design direction.",
      "The owners supplied the initial business content; Armaan revised and supplemented it extensively and wrote a substantial part of it.",
      "SEO management: on-page optimisation, page titles and meta descriptions, and an indexable structure.",
      "Complete Lighthouse check across performance, accessibility, best practices and SEO.",
    ],
    shots: { desktop: "/projects/msfits-desktop.jpg", mobile: "/projects/msfits-mobile.jpg", capturedOn: "23 December 2026" },
  },
];
