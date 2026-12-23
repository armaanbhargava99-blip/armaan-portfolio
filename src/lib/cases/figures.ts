import type { CaseScript, Figure } from "./types";

/** Shape of src/content/cases/figures.json (per case): deck slide number → images on that slide. */
export type FigureMap = Record<string, Figure[]>;

/**
 * Attaches deck images to stages by slide number. On the decision stage, one image per option
 * (left-to-right on the slide, so A/B/C) is attached to the options themselves.
 */
export function withFigures(script: CaseScript, map: FigureMap | undefined): CaseScript {
  if (!map) return script;
  return {
    ...script,
    stages: script.stages.map((s) => {
      const figs = map[String(s.n)];
      if (!figs?.length || s.figures) return s;
      if (s.kind === "choice" && figs.length === s.options.length) {
        return { ...s, options: s.options.map((o, i) => ({ ...o, figure: o.figure ?? figs[i] })) };
      }
      return { ...s, figures: figs };
    }),
  };
}
