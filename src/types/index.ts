/**
 * Strongly-typed content schemas.
 * Every content file in /src/content is checked against these types,
 * so a typo in a field name is a compile error, not a broken page.
 */

export interface LinkRef {
  label: string;
  href: string;
}

export type SectionId = "home" | "lab" | "work" | "experience" | "leadership" | "credentials" | "about" | "contact" | "case-studies";

export interface NavItem {
  id: SectionId;
  label: string;
  /** Where the menu sends you. Anchors on home use "/#id". */
  href: string;
  blurb: string;
}

export interface Profile {
  name: string;
  wordmark: string;
  /** One positioning statement. Not a job title. */
  positioning: string;
  /** Short factual descriptor shown under the name. */
  descriptor: string;
  institution: string;
  intro: string[];
  interests: string[];
  linkedin: string;
  /** Real headshot only (never a stock or generated portrait). Hidden until set. */
  portrait?: { src: string; alt: string; w: number; h: number };
}

/* ---------- Experience ---------- */
export interface Experience {
  slug: string;
  organisation: string;
  role: string;
  /** Human-readable period, e.g. "12 Sep – 15 Nov 2025". */
  period: string;
  /** ISO start (YYYY-MM) for ordering. */
  start: string;
  summary: string;
  overview: string;
  /** Structured operations narrative: what the work was, stream by stream. */
  workstreams: { title: string; detail: string }[];
  /** A figure that the source documents actually state. */
  figures?: { value: string; label: string; source: string }[];
  /** Plain-language description of supporting evidence (not the document itself). */
  evidence?: string;
  skills: string[];
}

/* ---------- Leadership & events ---------- */
export interface LeadershipItem {
  id: string;
  role: string;
  organisation: string;
  period?: string;
  kind: "Leadership" | "Event" | "Sport";
  detail: string;
  /** Internal note on what still needs confirming. Not rendered as a claim. */
  pending?: string;
}

/* ---------- Credentials ---------- */
export interface Credential {
  /** Bullet points shown when the row is expanded. */
  points?: string[];
  id: string;
  title: string;
  issuer: string;
  date: string;
  kind: "Program" | "Certification" | "Competition";
  detail: string;
  /** Precise scope so nothing is overstated. */
  scopeNote?: string;
}

export interface Testimonial {
  short: string;
  full: string;
  name: string;
  organisation: string;
  context: string;
  date: string;
}

/* ---------- Website projects ---------- */
export interface WebProject {
  id: string;
  name: string;
  url: string;
  client: string;
  kind: string;
  summary: string;
  emphasis: string;
  contribution: string[];
  /** Screenshots captured from the live URL. Paths under /public. */
  shots?: { desktop?: string; mobile?: string; capturedOn: string };
}

/* ---------- Contact ---------- */
export interface ContactChannel {
  id: string;
  label: string;
  value: string;
  href: string;
}
