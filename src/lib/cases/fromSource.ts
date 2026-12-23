import type { CaseMeta } from "@/content/cases";
import type { CaseScript, Source, Stage } from "./types";

/** Shape written by scripts/convert-cases.mjs. */
export interface SourceDeck {
  id: string;
  slug: string;
  slideCount: number;
  choiceSlide: number | null;
  sharedOutcome: boolean;
  options: { letter: string; title: string; detail: string; to: number }[];
  slides: {
    n: number;
    kicker: string;
    items: string[];
    links: { label: string; to: number }[];
    cue: string;
    sources: Source[];
  }[];
}

const KICKERISH = /^(\d{1,2}:\d{2} [ap]\.m\.|\d{1,2}|[A-Z0-9 /&|.'’-]{2,40})$/;

/** Split leading label-like fragments (times, ALL-CAPS motif labels) from the first real heading. */
function splitTitle(items: string[]) {
  const kick: string[] = [];
  let i = 0;
  while (i < items.length - 1 && KICKERISH.test(items[i]) && items[i].split(" ").length <= 6) kick.push(items[i++]);
  return { kicker: kick.join(" · "), title: items[i] ?? "", rest: items.slice(i + 1) };
}

/**
 * Builds a navigable, branching script from the verbatim deck outline.
 * Used for cases whose web-native layout is still in progress: nothing is invented,
 * text is shown as written in the deck and the deck's own links drive navigation.
 */
export function scriptFromSource(meta: CaseMeta, deck: SourceDeck): CaseScript {
  const branchOnly = new Set(deck.sharedOutcome ? [] : deck.options.map((o) => o.to));
  const path = deck.slides.map((s) => s.n).filter((n) => !branchOnly.has(n));
  const stages: Stage[] = deck.slides.map((s) => {
    const sources = s.sources;
    if (s.n === 1) {
      return { n: 1, kind: "cover", kicker: `${meta.motif} / ${meta.period}`, title: meta.company, question: meta.question, cta: "Open the case", sources };
    }
    const { kicker, title, rest } = splitTitle(s.items);
    if (s.n === deck.choiceSlide && deck.options.length >= 2) {
      // Keep every scenario line, in deck order (some decks list several simultaneous changes).
      const lines = rest.filter((x) => !/^(hypothetical|select a route|[A-C]|\d{1,2})$/i.test(x));
      const situation = lines[0] && lines[0].length > 30 ? lines[0] : "";
      const notes = situation ? lines.slice(1) : lines;
      const compare = s.links.find((l) => /^compare/i.test(l.label));
      return {
        n: s.n,
        kind: "choice",
        chapter: "Decision",
        title,
        tag: /hypothetical/i.test(s.items.join(" ")) ? "Hypothetical" : undefined,
        situation,
        notes,
        options: deck.options,
        compareTo: compare?.to,
        sources,
      };
    }
    const nextLink = s.links.find((l) => /^(next|start|open the case|review the options|see the|find the exits|choose a route|finish|complete|compare)/i.test(l.label));
    return {
      n: s.n,
      kind: "source",
      kicker: kicker || s.kicker || undefined,
      title: title || meta.company,
      chapter: s.n === 2 ? "Contents" : undefined,
      items: rest,
      links: s.links.filter((l) => l !== nextLink),
      next: nextLink?.to,
      sources,
    };
  });
  return { slug: meta.slug, path, hub: deck.choiceSlide ?? 0, stages };
}
