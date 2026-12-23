"use client";
import { Fraunces } from "next/font/google";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./asian-paints.css";

/**
 * Asian Paints: "paint swatches". A shade card, fanned paint chips and swatch-coded findings, drawn in CSS from the
 * deck's own "Clay 01" palette. No photographs. Presentation only; the engine does the rest.
 */
const serif = Fraunces({ subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"], variable: "--ap-serif", display: "swap" });

const CHIPS = [
  { name: "Clay 01", c: "#a8322b" },
  { name: "Ochre 02", c: "#c98a2b" },
  { name: "Sage 03", c: "#7f9a7a" },
  { name: "Teal 04", c: "#2f6a62" },
  { name: "Plum 05", c: "#6a4c8c" },
  { name: "Sand 06", c: "#d9c3a5" },
];

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  return (
    <div className="ap-cover">
      <div className="ap-cover-copy">
        <p className="ap-kicker">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="ap-wordmark">
          Asian Paints
        </h2>
        <p className="ap-cover-q">{stage.question}</p>
        <p className="ap-by">Case by Armaan Bhargava</p>
      </div>
      <div className="ap-fan" role="img" aria-label="A fan of paint shade cards">
        {CHIPS.map((ch, i) => (
          <span key={ch.name} className="ap-chip" style={{ "--c": ch.c, "--i": i } as React.CSSProperties}>
            <span className="ap-chip-n">{ch.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Reported figures as large paint swatches. */
function Swatches(p: StageProps) {
  return (
    <ValueReveal
      p={p}
      className="ap-swatches"
      item={(it, i) => (
        <div className="ap-swatch" style={{ "--c": CHIPS[[0, 3, 4][i % 3]].c } as React.CSSProperties}>
          <div className="ap-swatch-chip">
            <span className="ap-swatch-v">{it.value}</span>
          </div>
          <div className="ap-swatch-body">
            <p className="ap-swatch-l">{it.label}</p>
            <p className="ap-swatch-t">{it.text}</p>
            <p className="ap-swatch-code">Q2 FY27 · {String(i + 1).padStart(2, "0")}</p>
          </div>
        </div>
      )}
    />
  );
}

const skin: CaseSkin = {
  id: "asian-paints",
  className: serif.variable,
  style: cursorVars("#a8322b", "#fdfaf7"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (isValueReveal(p.stage)) return <Swatches {...p} />;
    return undefined;
  },
};

export default function AsianPaintsCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
