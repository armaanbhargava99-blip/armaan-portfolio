import type { CaseScript, Source } from "@/lib/cases/types";

/**
 * 02: Zara India. Rebuilt from Armaan_Portfolio_Kit/case_studies/02_Zara/source.pptx (15 slides, frozen).
 * Text is the deck's own wording; slide numbers (`n`) match the deck.
 * Branch structure (as in the deck): 9 = decision → 10 / 11 / 12 (routes A / B / C)
 * → 13 = comparison → 14 = summary → 15 = close. Route A is the deck's "best fit for this case".
 *
 * Fact-check (23 Dec 2026), against the PTI report of 12 June 2025 (read via The Week's copy;
 * Business Standard blocks automated access): revenue from operations ₹2,782.06 cr (FY24 ₹2,768.90 cr),
 * profit ₹299.47 cr (FY24 ₹243.84 cr), 22 stores in 13 cities "currently" vs 23 stores in 12 cities
 * "a year before". All match the deck. The report says "profit"; the deck says net profit. The site uses "Profit" and "Profit margin" to match the source.
 */
const own: Source = { label: "Armaan Bhargava, Zara India case study, FY25. Original problem, analysis and recommendations." };
const scenario: Source = { label: "Armaan Bhargava, Zara India case study, FY25. Original scenario and alternatives." };
const pti: Source[] = [
  {
    label: "PTI, Business Standard, 12 June 2025, reporting Inditex Trent Retail India results from Trent’s annual report",
    url: "https://www.business-standard.com/companies/news/zara-s-india-fy25-sales-flat-at-2-782-06-cr-profit-up-23-to-299-47-cr-125061200024_1.html",
  },
  { label: "The same PTI report as published by The Week, 12 June 2025", url: "https://www.theweek.in/wire-updates/business/2025/06/12/dcm18-biz-zara-growth.html" },
];
const photo = {
  knit: { label: "Photograph © Zara. High Neck Knit Jumper, red, 9598/197/600.", url: "https://www.zara.com/in/en/high-neck-knit-jumper-p09598197.html" },
  trench: { label: "Photograph © Zara. Manteco water-repellent trench coat, light beige, 4044/150/092.", url: "https://www.zara.com/in/en/manteco--water-repellent-trench-coat-p04044150.html" },
  dress: { label: "Photograph © Zara. Pleated Short Dress, burgundy, 7851/196/681.", url: "https://www.zara.com/in/en/pleated-short-dress-p07851196.html" },
} satisfies Record<string, Source>;

export const zara: CaseScript = {
  slug: "02-zara",
  path: [1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15],
  hub: 9,
  stages: [
    {
      n: 1,
      kind: "cover",
      kicker: "Retail strategy / FY25",
      title: "Zara India",
      question: "Profit rose 23% while sales barely grew. What would bring shoppers back?",
      cta: "Open the case",
      prompt: "Ask whether a rise in profit tells us that more people wanted the collection.",
      sources: [own, ...pti, { label: "FY25 profit growth was 22.81%, rounded to 23%. The imagery illustrates the case and does not document the FY25 range." }, photo.knit],
    },
    {
      n: 2,
      kind: "contents",
      title: "Contents",
      chapter: "Contents",
      prompt: "The decision starts at stage 8. Each of the three choices has its own page of feedback.",
      chapters: [
        { label: "The problem", to: 3 },
        { label: "Data snapshot", to: 4 },
        { label: "Possible causes", to: 5 },
        { label: "Levers and KPIs", to: 6 },
        { label: "Recommended strategy", to: 7 },
        { label: "Your decision", to: 8 },
        { label: "Weighing the options", to: 13 },
        { label: "Summary", to: 14 },
      ],
      sources: [own, photo.trench],
    },
    {
      n: 3,
      kind: "reveal",
      chapter: "The problem",
      title: "The problem",
      tag: "Reported",
      items: [
        { label: "Business", text: "Zara India’s operating revenue rose just 0.5% in FY25, while profit rose 22.8%." },
        { label: "Pressure", text: "Higher margins can lift profit even when sales stall. The accounts alone cannot tell us why shoppers leave without buying." },
        { label: "Decision", text: "Could better timing and faster restocking persuade more shoppers to pay full price?" },
      ],
      prompt: "Separate the financial result from the merchandising hypothesis. Footfall, conversion and size availability would help distinguish the causes.",
      sources: [own, ...pti],
    },
    {
      n: 4,
      kind: "reveal",
      chapter: "Data snapshot",
      title: "Data snapshot",
      tag: "Reported",
      items: [
        { label: "Operating revenue", value: "₹2,782 cr", text: "Up 0.5% from ₹2,769 cr in FY24" },
        { label: "Profit", value: "₹299 cr", text: "Up 22.8% from ₹244 cr in FY24" },
        { label: "Profit margin", value: "10.8%", text: "Up from 8.8% in FY24" },
      ],
      chart: {
        type: "share",
        title: "Profit kept from every ₹100 of operating revenue",
        caption: "of every ₹100 of operating revenue was kept as profit.",
        periods: [
          { label: "FY24", whole: 2768.9, part: 243.84 },
          { label: "FY25", whole: 2782.06, part: 299.47 },
        ],
        note: "Computed from the reported figures: profit ÷ revenue from operations (₹243.84 cr ÷ ₹2,768.90 cr in FY24; ₹299.47 cr ÷ ₹2,782.06 cr in FY25). Figures in crore rupees.",
      },
      note: "Source: Trent Ltd’s latest annual report, as reported by PTI on 12 June 2025.",
      prompt: "Profit grew much faster than sales because Zara India retained more profit per rupee of operating revenue.",
      sources: [
        own,
        ...pti,
        { label: "FY24 and FY25 revenue from operations was ₹2,768.90 crore and ₹2,782.06 crore. Profit was ₹243.84 crore and ₹299.47 crore." },
        { label: "Profit margin uses profit divided by operating revenue before rounding. Growth compares FY25 with FY24." },
      ],
    },
    {
      n: 5,
      kind: "reveal",
      chapter: "Possible causes",
      title: "What could explain flat sales?",
      tag: "Analysis",
      items: [
        { label: "Store access", text: "Zara went from 23 stores in 12 cities to 22 stores in 13 cities. Did some shoppers lose a convenient location?" },
        { label: "Price sensitivity", text: "Do shoppers compare similar pieces at H&M or Uniqlo and decide Zara costs too much?" },
        { label: "Timing", text: "Do popular sizes sell out just before a festival and return after demand has passed?" },
      ],
      chart: {
        type: "count",
        title: "Zara stores and cities in India, as reported",
        periods: [
          {
            label: "A year earlier",
            values: [
              { label: "Stores", n: 23 },
              { label: "Cities", n: 12 },
            ],
          },
          {
            label: "Latest report",
            values: [
              { label: "Stores", n: 22 },
              { label: "Cities", n: 13 },
            ],
          },
        ],
        note: "PTI, 12 June 2025: Zara “currently operates 22 stores across 13 cities”; “a year before” it operated 23 stores across 12 cities. Store count is a snapshot and cannot establish how sales changed at comparable stores.",
      },
      chartAt: 1,
      prompt: "Treat these as competing explanations. A store count is a point-in-time snapshot and cannot establish how sales changed at comparable stores.",
      sources: [own, ...pti, photo.dress],
    },
    {
      n: 6,
      kind: "table",
      chapter: "Levers & KPIs",
      title: "Levers and KPIs",
      tag: "Analysis",
      head: ["Action", "How to test it", "What to track"],
      rows: [
        ["Local range", "Compare a locally chosen range with the usual collection in similar stores.", "Share of units sold at full price"],
        ["Restocking", "Record when a popular size sells out and when it returns to the floor.", "Days to restock and days out of stock"],
        ["Pricing", "Test a lower entry price on comparable items and track the effect on profit.", "Gross margin and share of units sold at a discount"],
      ],
      prompt: "Measure full-price sell-through as units sold at full price divided by units available for sale over the same period. Use a consistent stock definition in both groups.",
      sources: [own],
    },
    {
      n: 7,
      kind: "steps",
      chapter: "Strategy",
      title: "Recommended strategy",
      tag: "Analysis",
      steps: [
        "Ask Inditex to approve a small range for the local festive season.",
        "Test it against the usual collection in stores with similar demand.",
        "Restock the fastest-selling sizes before the season ends.",
        "Offer pickup at a nearby store when a size sells out.",
        "Expand only if full-price sell-through improves and gross margin holds.",
      ],
      prompt: "The Indian business sources through Inditex, which controls product selection and specifications. Local teams can propose a test and request stock allocations.",
      sources: [own, ...pti, photo.knit],
    },
    {
      n: 8,
      kind: "brief",
      chapter: "Your part",
      title: "Your part",
      text: "You lead Zara India’s strategy team. Which change would you back for the next festive season?",
      cta: "See the three options",
      prompt: "Which missing piece of evidence would change your mind before you see the hypothetical situation?",
      sources: [scenario, photo.trench],
    },
    {
      n: 9,
      kind: "choice",
      chapter: "Decision",
      title: "How would you revive sales in India?",
      tag: "Hypothetical",
      situation: "Shoppers keep finding the same styles. Popular sizes sell out early and return only after the festive season. You can fund one plan.",
      notes: ["Choose a look to explore the decision."],
      layout: "cards",
      options: [
        { letter: "A", title: "Refresh the range", detail: "Test a local range and restock popular sizes sooner.", to: 10 },
        { letter: "B", title: "Enter 6 to 10 cities", detail: "Open more stores to reach new shoppers.", to: 11 },
        { letter: "C", title: "Discount more often", detail: "Clear older styles and bring shoppers back with offers.", to: 12 },
      ],
      compareTo: 13,
      prompt: "Choose one option and defend it. Each look leads to its own assessment.",
      sources: [scenario, photo.knit, photo.trench, photo.dress],
    },
    {
      n: 10,
      kind: "branch",
      letter: "A",
      title: "Refresh the range",
      tag: "Hypothetical",
      verdict: "Best fit for this case",
      best: true,
      points: [
        { label: "Why it fits", text: "A better-timed range gives shoppers a reason to return while they still want the clothes." },
        { label: "Risk", text: "Test similar stores during the same festival. Extra stock could turn into markdowns if demand fades." },
        { label: "What to track", text: "Full-price sell-through and gross margin." },
      ],
      prompt: "Would a stronger full-price result cover faster shipping costs?",
      compareTo: 13,
      retryTo: 9,
      sources: [scenario, photo.knit],
    },
    {
      n: 11,
      kind: "branch",
      letter: "B",
      title: "Enter 6 to 10 cities",
      tag: "Hypothetical",
      verdict: "Fits if access is the problem",
      points: [
        { label: "Potential gain", text: "New cities could bring in shoppers who currently live too far from a store." },
        { label: "Risk", text: "New leases add fixed costs. The same late deliveries could leave more stores with unsold stock." },
        { label: "What to track", text: "Sales per new store and profit after rent." },
      ],
      prompt: "How much additional sales volume would cover the lease?",
      compareTo: 13,
      retryTo: 9,
      sources: [scenario, photo.trench],
    },
    {
      n: 12,
      kind: "branch",
      letter: "C",
      title: "Discount more often",
      tag: "Hypothetical",
      verdict: "Fits if excess stock is the problem",
      points: [
        { label: "Potential gain", text: "Lower prices could free shelf space and draw shoppers back quickly." },
        { label: "Risk", text: "Frequent offers can teach regular customers to wait for the next sale. Discounts cannot replace missing sizes." },
        { label: "What to track", text: "Gross margin and repeat purchases at full price." },
      ],
      prompt: "Does the sale attract new customers who return at full price?",
      compareTo: 13,
      retryTo: 9,
      sources: [scenario, photo.dress],
    },
    {
      n: 13,
      kind: "compare",
      chapter: "Compare",
      title: "Weighing the options",
      tag: "Analysis",
      options: [
        { letter: "A", title: "Refresh the range", text: "Faster restocking addresses the missing sizes while shoppers still want them.", kpi: "Track full-price sell-through.", best: true, to: 10 },
        { letter: "B", title: "Enter 6 to 10 cities", text: "If access is the problem: new locations help when distance keeps customers away. They cannot fix late stock arrivals.", kpi: "Track profit per new store.", to: 11 },
        { letter: "C", title: "Discount more often", text: "If excess stock is the problem: discounts can clear slow sellers, but shoppers looking for a missing size still leave empty-handed.", kpi: "Track margin and repeat visits.", to: 12 },
      ],
      retryTo: 9,
      prompt: "Option A fits the stated timing problem. What evidence would make expansion or discounts a better answer?",
      sources: [scenario],
    },
    {
      n: 14,
      kind: "summary",
      chapter: "Summary",
      title: "What the case tells us",
      points: [
        { title: "The result", text: "Zara India earned more on roughly the same sales. The accounts show a higher margin, but they cannot explain what shoppers wanted." },
        { title: "The diagnosis", text: "In this scenario, customers want sizes the store cannot supply in time. A discount on a different item does little for them." },
        { title: "The test", text: "Try earlier deliveries in comparable stores. Expand only if more stock sells at full price without reducing gross margin." },
      ],
      prompt: "Might an improvement reflect higher traffic at the pilot stores rather than the assortment itself?",
      sources: [scenario, ...pti],
    },
    {
      n: 15,
      kind: "end",
      title: "Closing question",
      question: "What would convince you to open a new store before changing the collection?",
      revisitTo: 9,
      prompt: "Name a specific result that would justify signing another lease.",
      sources: [scenario, photo.dress],
    },
  ],
};
