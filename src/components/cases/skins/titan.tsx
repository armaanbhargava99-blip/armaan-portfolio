"use client";
import { Cormorant_Garamond } from "next/font/google";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./titan.css";

/**
 * Titan: "under the loupe". A jeweller's tray, a loupe over a cut stone and a grading certificate, drawn as in the
 * deck (no photographs, no brand marks). Presentation only; the engine does the rest.
 */
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--ti-serif", display: "swap" });

/** A round brilliant seen from above, drawn in facets. */
function Stone({ className }: { className?: string }) {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i - Math.PI / 8;
    return [Math.cos(a), Math.sin(a)] as const;
  });
  const ring = (r: number) => pts.map(([x, y]) => `${(x * r).toFixed(1)},${(y * r).toFixed(1)}`).join(" ");
  return (
    <g className={className}>
      <circle r="100" className="ti-girdle" />
      <polygon points={ring(58)} className="ti-table" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <line x1={x * 58} y1={y * 58} x2={x * 100} y2={y * 100} />
          <line x1={x * 58} y1={y * 58} x2={pts[(i + 1) % 8][0] * 100} y2={pts[(i + 1) % 8][1] * 100} />
        </g>
      ))}
    </g>
  );
}

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  return (
    <div className="ti-cover">
      <div className="ti-cover-copy">
        <p className="ti-kicker">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="ti-wordmark">
          Titan
        </h2>
        <p className="ti-cover-q">{stage.question}</p>
        <p className="ti-by">Case by Armaan Bhargava</p>
      </div>
      <svg className="ti-loupe" viewBox="-170 -170 340 340" role="img" aria-label="A jeweller’s loupe held over a cut gemstone">
        <Stone className="ti-stone" />
        <g className="ti-lens">
          <circle r="74" className="ti-lens-glass" />
          <circle r="74" className="ti-lens-ring" />
          <path d="M52 52 L118 118" className="ti-lens-handle" />
        </g>
      </svg>
    </div>
  );
}

/** Reported figures, each under its own lens. */
function Lenses(p: StageProps) {
  return (
    <ValueReveal
      p={p}
      className="ti-lenses"
      item={(it) => (
        <div className="ti-lensed">
          <div className="ti-glass">
            <span className="ti-glass-v">{it.value}</span>
          </div>
          <p className="ti-lensed-l">{it.label}</p>
          <p className="ti-lensed-t">{it.text}</p>
        </div>
      )}
    />
  );
}

const skin: CaseSkin = {
  id: "titan",
  className: serif.variable,
  style: cursorVars("#7a2e3a", "#fdfaf4"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (isValueReveal(p.stage)) return <Lenses {...p} />;
    return undefined;
  },
};

export default function TitanCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
