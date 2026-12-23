/**
 * Case engine stage model. One reusable branching system, configured per company.
 * Every stage carries the deck slide number it came from (`n`) so the web version
 * can always be traced back to the source PPTX.
 */
export interface Source {
  label: string;
  url?: string;
}

/** An image taken from the case deck (cleared for public use). */
export interface Figure {
  src: string;
  alt: string;
  w: number;
  h: number;
}

/**
 * Data charts drawn from figures stated in the deck and its sources. Values are never invented:
 * every number must appear in, or be computed directly from, the cited source.
 */
export type Chart =
  | {
      /** "How much of every 100 is X": a 10×10 grid per period, with a period switcher. */
      type: "share";
      title: string;
      /** Currency shown before the number (default ₹). */
      unit?: string;
      /** Shown under the number, e.g. "of every ₹100 of operating revenue was kept as profit". */
      caption: string;
      periods: { label: string; whole: number; part: number }[];
      note?: string;
    }
  | {
      /** Counted things (stores, cities…) per period, drawn as glyph rows with a period switcher. */
      type: "count";
      title: string;
      periods: { label: string; values: { label: string; n: number }[] }[];
      note?: string;
    }
  | {
      /** Horizontal bars, optionally grouped (e.g. volume vs value growth per period). */
      type: "bars";
      title: string;
      /** How values print: "%" → 6.4%, "cr" → ₹740 cr, "n" → 2,751. */
      unit: "%" | "cr" | "n";
      /** Series names when each row holds several values (shown as a key). */
      series?: string[];
      rows: { label: string; values: number[] }[];
      note?: string;
    };

/**
 * A worked calculation shown as a ledger. `basis` says, in plain sight, whether the inputs are
 * reported or assumed; illustrative numbers are never presented as company data.
 */
export interface Calc {
  title: string;
  basis: "Illustrative" | "Reported" | "Reported and assumed" | "Qualitative";
  lines: { label: string; value: string; op?: "+" | "−" | "×" | "÷" | "=" }[];
  result?: { label: string; value: string };
  note?: string;
}

interface Base {
  /** Deck slide number. Also the stage id in the URL (?s=n). */
  n: number;
  /** Short chapter name used in the route bar. */
  chapter?: string;
  title: string;
  /** Discussion prompt taken from the deck's notes. */
  prompt?: string;
  sources?: Source[];
  /** Explicit "next" stage; defaults to the following stage in the main path. */
  next?: number;
  /** Marks content as hypothetical / illustrative so it is never read as reported fact. */
  tag?: "Hypothetical" | "Reported" | "Illustrative" | "Analysis" | "Recommendation";
  /** Images from the same deck slide. */
  figures?: Figure[];
}

export type Stage =
  | (Base & { kind: "cover"; kicker: string; question: string; cta: string })
  | (Base & { kind: "contents"; chapters: { label: string; to: number }[] })
  | (Base & {
      kind: "reveal";
      /** Items revealed one at a time. `value` renders as a large figure. */
      items: { label: string; text: string; value?: string }[];
      note?: string;
      /** Optional before/after bars from figures stated in the source. */
      bars?: { label: string; unit: string; from: { label: string; value: number }; to: { label: string; value: number } }[];
      chart?: Chart;
      /** Show the chart once this many items are revealed (default: all). */
      chartAt?: number;
    })
  | (Base & { kind: "table"; head: string[]; rows: string[][] })
  | (Base & { kind: "steps"; steps: string[] })
  | (Base & {
      kind: "brief";
      text: string;
      cta: string;
      /** A desk note of figures to have in hand before choosing. */
      facts?: { label: string; value: string }[];
      factsTitle?: string;
      factsNote?: string;
    })
  | (Base & {
      kind: "choice";
      situation: string;
      /** Further scenario lines (e.g. several simultaneous changes). */
      notes?: string[];
      options: { letter: string; title: string; detail: string; to: number; figure?: Figure }[];
      compareTo?: number;
      /** "cards": large image cards side by side (lookbook-style). Default "list". */
      layout?: "list" | "cards";
    })
  | (Base & {
      kind: "branch";
      letter: string;
      verdict: string;
      body?: string;
      /** Labelled blocks in the deck's own order, e.g. Why it fits / Risk / What to track. */
      points?: { label: string; text: string }[];
      /** A worked calculation (reported or illustrative inputs, labelled). */
      calc?: Calc;
      question?: string;
      kpi?: string;
      best?: boolean;
      compareTo: number;
      retryTo: number;
    })
  | (Base & {
      kind: "compare";
      options: { letter: string; title: string; text?: string; kpi?: string; best?: boolean; to?: number; /** Short verdict tag from the deck, e.g. "Risky". */ badge?: string }[];
      /** A grid instead of columns: one row per question, one cell per option (built row by row). */
      matrix?: { label: string; cells: string[] }[];
      intro?: string;
      /** Closing line, shown once everything is built. */
      verdict?: string;
      retryTo: number;
    })
  | (Base & { kind: "summary"; points: { title: string; text: string }[] })
  | (Base & { kind: "end"; question: string; revisitTo: number })
  /** Generic, verbatim deck outline used while a case is being rebuilt. */
  | (Base & { kind: "source"; kicker?: string; items: string[]; links: { label: string; to: number }[] });

export interface CaseScript {
  slug: string;
  /** Stage numbers in reading order (the main path, excluding branch-only stages). */
  path: number[];
  /** The decision stage (branch hub). */
  hub: number;
  stages: Stage[];
}
