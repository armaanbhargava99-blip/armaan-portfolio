import type { Experience } from "@/types";

/**
 * Source: portfolio_content.md → Professional experience.
 * The CV describes improvements but does not quantify them: do not add metrics here
 * unless a source document states them.
 */
export const experience: Experience[] = [
  {
    slug: "studeals",
    organisation: "StuDeals",
    role: "Founder's Office Intern",
    period: "12 Sep – 15 Nov 2025",
    start: "2025-09",
    summary: "Research, outreach systems and growth execution inside an early-stage startup's founder's office.",
    overview:
      "A founder's office role in an early-stage startup: supporting strategy with market and competitor research, then turning that research into working outreach, lead-generation and growth routines, along with the content and design that went with them.",
    workstreams: [
      { title: "Market and competitor research", detail: "Supported early-stage strategy with structured research on the market and competing offers." },
      { title: "Outreach workflows", detail: "Built and refined outreach workflows, including message automation." },
      { title: "Lead generation", detail: "Structured lead generation so prospects could be found, tracked and followed up consistently." },
      { title: "Growth execution", detail: "Contributed to growth experiments and tracked their execution." },
      { title: "Tools and process research", detail: "Researched tools and processes the team could adopt." },
      { title: "Content and design", detail: "Worked on social content and graphic design." },
    ],
    evidence: "Internship completion letter issued by the StuDeals founder on 16 November 2025.",
    skills: ["Market research", "Competitor analysis", "Outreach automation", "Lead generation", "Growth execution", "Content and graphic design"],
  },
  {
    slug: "cry-india",
    organisation: "CRY India",
    role: "Summer Intern",
    period: "Jun – Jul 2025",
    start: "2025-06",
    summary: "Digital awareness, offline engagement and community outreach for a child-rights organisation.",
    overview:
      "A summer internship with CRY India (Child Rights and You), supporting awareness and fundraising work both online and in person.",
    workstreams: [
      { title: "Digital awareness", detail: "Supported digital campaigns." },
      { title: "Offline engagement", detail: "Took part in offline engagement activities." },
      { title: "Community outreach", detail: "Contributed to community outreach." },
    ],
    figures: [{ value: "₹5,000", label: "raised", source: "As stated in Armaan's CV" }],
    skills: ["Campaign support", "Community outreach", "Fundraising"],
  },
];

export const getExperience = (slug: string) => experience.find((e) => e.slug === slug);
