"use client";
import { Bars, StageHeading, type StageProps } from "../CaseEngine";
import { ChartView } from "../charts";
import type { Stage } from "@/lib/cases/types";

type RevealItem = Extract<Stage, { kind: "reveal" }>["items"][number];

/**
 * A reveal stage whose items are all figures, drawn in a brand's own object (a kitchen ticket, a shipping label,
 * a shelf tag…). Builds, charts, bars and the note behave exactly as in the default layout; only the object changes.
 */
export function ValueReveal({ p, className, item }: { p: StageProps; className: string; item: (it: RevealItem, i: number) => React.ReactNode }) {
  const { stage, revealCount } = p;
  if (stage.kind !== "reveal") return null;
  const all = revealCount >= stage.items.length;
  return (
    <>
      <StageHeading stage={stage} headingRef={p.headingRef} routeColor={p.routeColor} />
      <ol className={className}>
        {stage.items.map((it, i) => {
          const on = i < revealCount;
          return (
            <li key={it.label} data-build={on ? "on" : "off"} data-build-i={i} aria-hidden={!on || undefined} inert={!on} style={{ "--i": i } as React.CSSProperties}>
              {item(it, i)}
            </li>
          );
        })}
      </ol>
      {stage.chart && revealCount >= (stage.chartAt ?? stage.items.length) && <ChartView chart={stage.chart} />}
      {all && stage.bars && <Bars bars={stage.bars} />}
      {all && stage.note && <p className="ce-note ce-fade">{stage.note}</p>}
    </>
  );
}

export const isValueReveal = (s: Stage) => s.kind === "reveal" && s.items.every((it) => it.value);

/** Click-zone cursors in a brand's colours (fill, then arrow). */
export const cursorVars = (fill: string, ink: string) => {
  const svg = (d: string) =>
    `url("data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><circle cx='16' cy='16' r='14.5' fill='${fill}' stroke='${ink}' stroke-width='1.5'/><path d='${d}' fill='none' stroke='${ink}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg>`,
    )}") 16 16`;
  return {
    "--ce-cur-next": `${svg("M10 16h11.5M17 11l5 5-5 5")}, e-resize`,
    "--ce-cur-back": `${svg("M22 16H10.5M15 11l-5 5 5 5")}, w-resize`,
  } as React.CSSProperties;
};
