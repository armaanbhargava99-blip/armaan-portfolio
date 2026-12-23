import type { NavItem } from "@/types";

/**
 * Navigation. Labels are kept short; numbering follows array order.
 * Anchors on the homepage use "/#id".
 */
export const nav: NavItem[] = [
  { id: "home", label: "Home", href: "/", blurb: "Armaan Bhargava: business, people, technology and execution." },
  { id: "work", label: "Work", href: "/#work", blurb: "Two websites, designed and built end to end." },
  { id: "case-studies", label: "Case Studies", href: "/case-studies", blurb: "Ten interactive business cases on one spiral." },
  { id: "experience", label: "Experience", href: "/#experience", blurb: "StuDeals and CRY India." },
  { id: "about", label: "About", href: "/#about", blurb: "Leadership, credentials and interests." },
  { id: "contact", label: "Contact", href: "/#contact", blurb: "LinkedIn." },
];

export const siteMeta = {
  title: "Armaan Bhargava",
  description:
    "Armaan Bhargava, a BBA student exploring the intersection of business, people, technology and execution. Interactive case studies, websites and experience.",
};

/**
 * Public address used for absolute share links (Open Graph, Twitter cards).
 * Set NEXT_PUBLIC_SITE_URL to the real domain before the site is published.
 */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Link-preview image (public/og.png, 1200 x 630), rendered from the design tokens. */
export const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Armaan Bhargava: business, people, technology and execution.",
};
