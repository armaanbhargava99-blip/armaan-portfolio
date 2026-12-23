import type { Credential, Testimonial } from "@/types";

/**
 * Source: portfolio_content.md → Achievement and certifications.
 * Typed metadata only. Certificate images, identifiers and signatures stay in private_sources/.
 */
export const credentials: Credential[] = [
  {
    id: "mckinsey-forward",
    title: "Forward Program",
    issuer: "McKinsey.org",
    date: "Completed 14 Jan 2026",
    kind: "Program",
    detail:
      "An online, cohort-based programme from McKinsey.org, completed alongside learners from around the globe. It builds the core professional and soft skills that make early-career work effective.",
    points: [
      "Structured problem solving: breaking ambiguous problems into parts, hypothesis-driven thinking and synthesising findings into a clear recommendation.",
      "Communication: top-down, audience-first writing and speaking for professional settings.",
      "Soft skills: adaptability, resilience, collaboration and a growth mindset.",
      "Digital fluency: working efficiently with online tools and in virtual, cross-cultural teams.",
      "Global peer interaction: online collaboration and discussion with participants from different countries and backgrounds.",
    ],
    scopeNote: "A learning programme. Not employment with McKinsey, consultant status or an accredited qualification.",
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    issuer: "Internshala Trainings",
    date: "Issued 2 Nov 2025",
    kind: "Certification",
    detail: "Completed with Grade A. A practical training in planning, running and measuring digital marketing.",
    points: [
      "Search engine optimisation (SEO): keyword research, on-page optimisation and technical basics.",
      "Website creation: building and managing a website for marketing.",
      "Social media marketing: content planning, audience growth and paid social campaigns.",
      "Search engine marketing: paid search campaigns and ad copy.",
      "Email marketing: list building, campaign design and automation.",
      "Web analytics: tracking traffic and conversions, and reading campaign performance.",
    ],
    scopeNote: "Training certificate from Internshala Trainings (Scholiverse Educare Private Limited).",
  },
  {
    id: "prep-arena",
    title: "Prep Arena",
    issuer: "Mock interview competition",
    date: "Runner-up (2nd)",
    kind: "Competition",
    detail:
      "Mock interviews judged by experienced professionals, matched to each participant's chosen field. Round one was a group discussion in groups of five, after which some students were eliminated; round two was a personal interview, which decided first, second and third place.",
  },
];

/** Source: portfolio_content.md → StuDeals testimonial (exact text). */
export const testimonial: Testimonial = {
  short: "His consistency, curiosity to improve, and strong work ethic translate directly into high-quality output and dependable results.",
  full: "I'm glad to have had the opportunity to work with Armaan. He brings a focused and disciplined approach to his work that positively impacts the entire team. His consistency, curiosity to improve, and strong work ethic translate directly into high-quality output and dependable results. I particularly value his ability to stay productive while maintaining clarity and intent in execution. I would be happy to work with him again in the future.",
  name: "Nipun Talwar",
  organisation: "StuDeals",
  context: "LinkedIn recommendation",
  date: "30 December 2025",
};
