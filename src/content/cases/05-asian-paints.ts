import type { CaseScript, Source } from "@/lib/cases/types";

/**
 * 05: Asian Paints. Rebuilt from Armaan_Portfolio_Kit/case_studies/05_Asian_Paints/source.pptx (12 slides, frozen).
 * Text is the deck's own wording; slide numbers (`n`) match the deck. Canva production tips in the notes are not published.
 *
 * Branching: in the deck all three options on slide 9 lead to one comparison (slide 10). Each option now has its own
 * outcome page (stages 101, 102, 103: "slide 10, card 1–3"), built only from that option's card on slide 10 and the
 * hypothetical scenario on slide 9. The outcomes are qualitative: no financial figures are added.
 * The deck's notes flag one uncertainty (net profit ₹1,068 cr in most reports, ₹1,085 cr in one aggregator); it is
 * disclosed on stage 4.
 */
const own: Source = { label: "Armaan Bhargava, Asian Paints case study. Original analysis; the recommendations are not company statements." };
const scenario: Source = { label: "Armaan Bhargava, Asian Paints case study. All numbers in the scenario are invented for the exercise." };
const release: Source = { label: "Asian Paints, Q2 FY27 results release, 29 October 2026 (July to September 2026, consolidated)." };
const mix: Source = { label: "Decorative India volume and value growth: Multibagg / IRIS summary of company disclosures." };
const segments: Source = { label: "Industrial coatings and international growth: Indian Television; Indian Chemical News." };
const rivals: Source = { label: "Competition: Business Standard; Outlook Business; Aditya Birla Group (Birla Opus)." };

const outcome = (letter: "A" | "B" | "C") => ({ compareTo: 10, retryTo: 9, letter });

export const asianPaints: CaseScript = {
  slug: "05-asian-paints",
  path: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  hub: 9,
  stages: [
    {
      n: 1,
      kind: "cover",
      kicker: "A case study / 2026",
      title: "Asian Paints",
      question: "Sales up 17%, profit up 7.5%. Can margins recover?",
      cta: "Open the case",
      prompt: "Net sales grew 16.9% but net profit only 7.5% in Q2 FY27 (July to September 2026). Where did the difference go?",
      sources: [own, release],
    },
    {
      n: 2,
      kind: "contents",
      title: "Shade card",
      chapter: "Contents",
      chapters: [
        { label: "The problem", to: 3 },
        { label: "Data snapshot", to: 4 },
        { label: "Root causes", to: 5 },
        { label: "Levers and KPIs", to: 6 },
        { label: "Recommended strategic actions", to: 7 },
        { label: "Your part", to: 8 },
        { label: "Weighing the options", to: 10 },
        { label: "Summary", to: 11 },
      ],
      sources: [own],
    },
    {
      n: 3,
      kind: "reveal",
      chapter: "The problem",
      title: "Asian Paints is growing sales much faster than it is growing profit",
      tag: "Reported",
      items: [
        { label: "Pricing supports growth", text: "Decorative value grew 14.5% but volume only 6.4%." },
        { label: "Margins are shrinking", text: "PBDIT margin fell 202 bps to 15.6% as costs outran prices." },
        { label: "The share battle is on", text: "New, well-funded rivals are challenging the market leader." },
      ],
      chart: {
        type: "bars",
        title: "Q2 FY27, year on year",
        unit: "%",
        rows: [
          { label: "Net sales growth", values: [16.9] },
          { label: "Net profit growth", values: [7.5] },
        ],
      },
      chartAt: 1,
      note: "Can Asian Paints protect margins as competition intensifies?",
      prompt: "Three tensions: price-led growth, a shrinking margin and contested share. Which one would you tackle first?",
      sources: [own, release, mix, rivals],
    },
    {
      n: 4,
      kind: "reveal",
      chapter: "Data snapshot",
      title: "Data snapshot",
      tag: "Reported",
      items: [
        { label: "Net sales", value: "₹9,954 cr", text: "Up 16.9% year on year." },
        { label: "PAT after minority interests", value: "₹1,068 cr", text: "Up 7.5%." },
        { label: "PBDIT margin", value: "15.6%", text: "Down 202 bps." },
      ],
      chart: {
        type: "bars",
        title: "Decorative India growth, volume against value (%)",
        unit: "%",
        series: ["Volume", "Value"],
        rows: [
          { label: "Q2 FY26", values: [10.9, 6.0] },
          { label: "Q2 FY27", values: [6.4, 14.5] },
        ],
        note: "Value growth of 14.5% is more than double volume growth of 6.4%: prices and mix are carrying sales. Elsewhere, industrial coatings grew 31.8% and international 29.5%, and new products made up about 18% of revenue in the quarter.",
      },
      note: "Q2 FY27 (July to September 2026), consolidated.",
      prompt: "A year earlier the bars were the other way round: volume grew faster than value. What changed between the two quarters?",
      sources: [
        own,
        release,
        mix,
        segments,
        { label: "New products about 18% of revenue: Multibagg." },
        { label: "Net profit: most reports give about ₹1,068 crore (+7.5%); one aggregator gives ₹1,085 crore after minority interest. Check the exchange filing for the exact figure." },
      ],
    },
    {
      n: 5,
      kind: "reveal",
      chapter: "Root causes",
      title: "Root causes",
      tag: "Analysis",
      items: [
        { label: "Input cost inflation", text: "Raw material costs rise faster than price hikes can recover them." },
        { label: "A well-funded new entrant", text: "Birla Opus committed ₹10,000 cr and built dealers fast." },
        { label: "Rival consolidation", text: "JSW Paints bought Dulux owner Akzo Nobel India." },
        { label: "Muted category demand", text: "FY25 was among the weakest volume years in two decades." },
        { label: "Higher value per litre", text: "Value growth is more than double volume growth." },
      ],
      note: "The core tension: raising prices protects margin but risks share. Holding prices protects share but squeezes margin.",
      prompt: "Five causes feed one tension. Which of them can management actually control?",
      sources: [own, rivals, mix],
    },
    {
      n: 6,
      kind: "table",
      chapter: "Levers & KPIs",
      title: "Levers and KPIs",
      tag: "Analysis",
      head: ["Lever", "What it means", "KPIs to monitor"],
      rows: [
        ["Pricing and mix discipline", "Phase price hikes and shift the mix toward premium, value-added products with higher margins.", "Realisation per litre, premium mix %, gross margin"],
        ["Distribution and dealer economics", "Defend the dealer and painter network where rivals are expanding, with targeted rather than blanket incentives.", "Share in key markets, dealer throughput, active dealer count"],
        ["Cost and portfolio resilience", "Cut cost through buying and formulation, and grow industrial and international to widen the base.", "PBDIT margin, material cost % of sales, new product share"],
      ],
      prompt: "Each lever pairs an action with the measure that would show it working.",
      sources: [own],
    },
    {
      n: 7,
      kind: "steps",
      chapter: "Strategy",
      title: "Recommended strategy",
      tag: "Analysis",
      steps: [
        "Defend the premium core. Hold share in premium and mid-premium with value-added products.",
        "Phase the price hikes. Raise prices in small, targeted steps so the volume gap stays narrow.",
        "Fortify dealers where it matters. Back dealers and painters in contested markets with targeted support.",
        "Engineer out cost. Use scale in buying and formulation to protect margins.",
        "Widen the base. Grow industrial and international, up 31.8% and 29.5% in Q2.",
      ],
      prompt: "Five actions, each answering one root cause. Track profit per litre alongside market share. The recommendations are my analysis, not company statements.",
      sources: [own, release, segments],
    },
    {
      n: 8,
      kind: "brief",
      chapter: "Your part",
      title: "Your part",
      text: "You are advising Asian Paints on its pricing strategy. Review the situation and choose a response.",
      cta: "Review the scenario",
      sources: [scenario],
    },
    {
      n: 9,
      kind: "choice",
      chapter: "Scenario",
      title: "The board asks: what do we do about price?",
      tag: "Hypothetical",
      situation: "It is Q3 FY27. Assume three changes occur in the same week.",
      notes: ["COSTS", "Key raw material costs jump another 8%.", "COMPETITION", "A challenger cuts mid-range emulsion prices by 5% and signs 10,000 new dealers.", "DEMAND", "Decorative volume growth slips to 4%."],
      options: [
        { letter: "A", title: "Raise prices again", detail: "Pass the cost on to protect margin per litre.", to: 101 },
        { letter: "B", title: "Hold prices and absorb the cost", detail: "Keep prices where they are to defend volume and share.", to: 102 },
        { letter: "C", title: "Respond selectively", detail: "Hold price where rivals push; take small hikes where the brand is strong.", to: 103 },
      ],
      compareTo: 10,
      prompt: "All numbers on this page are invented for the exercise. Form your own answer before opening an option.",
      sources: [scenario],
    },
    {
      n: 101,
      kind: "branch",
      ...outcome("A"),
      title: "Raise prices again",
      tag: "Hypothetical",
      verdict: "Risky",
      points: [
        { label: "What it protects", text: "Margin per litre." },
        { label: "What it risks", text: "Volume and market share." },
      ],
      calc: {
        title: "Likely direction in this scenario",
        basis: "Qualitative",
        lines: [
          { label: "Margin per litre", value: "Protected" },
          { label: "Volume and share", value: "At risk" },
        ],
        note: "With a challenger 5% cheaper on mid-range emulsions and volume growth already down to 4%, a further price rise widens the gap rivals can sell against. This is a reasoned outcome, not a forecast.",
      },
      kpi: "Volume growth and market share.",
      prompt: "How much share could Asian Paints lose before the higher margin per litre stops paying for it?",
      sources: [own, scenario],
    },
    {
      n: 102,
      kind: "branch",
      ...outcome("B"),
      title: "Hold prices and absorb the cost",
      tag: "Hypothetical",
      verdict: "Costly",
      points: [
        { label: "What it protects", text: "Volume and share." },
        { label: "What it risks", text: "Margin slips again while costs stay high." },
      ],
      calc: {
        title: "Likely direction in this scenario",
        basis: "Qualitative",
        lines: [
          { label: "Volume and share", value: "Defended" },
          { label: "PBDIT and gross margin", value: "Slip again" },
        ],
        note: "Key raw materials are up another 8% on a margin that already fell 202 bps. Holding every price means absorbing all of it. This is a reasoned outcome, not a forecast.",
      },
      kpi: "PBDIT margin and gross margin.",
      prompt: "How long could the company hold prices before shareholders, rather than rivals, became the bigger pressure?",
      sources: [own, scenario, release],
    },
    {
      n: 103,
      kind: "branch",
      ...outcome("C"),
      title: "Respond selectively",
      tag: "Hypothetical",
      verdict: "Best fit for this case",
      best: true,
      points: [
        { label: "What it protects", text: "Share in contested markets, while allowing measured price increases elsewhere." },
        { label: "What it needs", text: "Sharp data and execution." },
      ],
      calc: {
        title: "Likely direction in this scenario",
        basis: "Qualitative",
        lines: [
          { label: "Share where the challenger pushes", value: "Defended" },
          { label: "Margin where the brand is strong", value: "Partly recovered" },
        ],
        note: "Prices hold where the challenger is signing dealers and cutting prices, and rise in small steps where the brand is strong. This is a reasoned outcome, not a forecast.",
      },
      kpi: "Regional share and realisation.",
      prompt: "What data would you need, market by market, to know where the brand is strong enough to raise prices?",
      sources: [own, scenario],
    },
    {
      n: 10,
      kind: "compare",
      chapter: "Weighing",
      title: "Weighing the options",
      tag: "Analysis",
      options: [
        { letter: "A", title: "Raise prices again", text: "Protects margin per litre. Could cost volume and market share.", kpi: "KPIs to watch: volume growth, market share.", badge: "Risky", to: 101 },
        { letter: "B", title: "Hold and absorb", text: "Defends volume and share. Margin slips again while costs stay high.", kpi: "KPIs to watch: PBDIT margin, gross margin.", badge: "Costly", to: 102 },
        {
          letter: "C",
          title: "Respond selectively",
          text: "Hold price where rivals are pushing, take small hikes where the brand is strong. Needs sharp data and execution.",
          kpi: "KPIs to watch: regional share, realisation.",
          best: true,
          badge: "Best fit",
          to: 103,
        },
      ],
      verdict: "Option C protects share in contested markets while allowing measured price increases elsewhere.",
      retryTo: 9,
      prompt: "Each option trades margin against share differently. Which KPI would tell you first that your choice was wrong?",
      sources: [own, scenario],
    },
    {
      n: 11,
      kind: "summary",
      chapter: "Summary",
      title: "Summary",
      points: [
        { title: "Pricing supports growth", text: "Group sales rose 16.9% and profit 7.5%; India decorative volume rose 6.4%." },
        { title: "Share is contested", text: "Birla Opus and JSW Paints are increasing competitive pressure." },
        { title: "Resilient profit is the goal", text: "Phase prices, defend dealers, cut cost and widen the base, so profit holds across cycles." },
      ],
      prompt: "Judge growth by margins as well as sales.",
      sources: [own, release, rivals],
    },
    {
      n: 12,
      kind: "end",
      title: "Thank you",
      question: "Judge growth by margins as well as sales. Thank you for reading to the end.",
      revisitTo: 9,
      sources: [own, release, rivals, segments, mix],
    },
  ],
};
