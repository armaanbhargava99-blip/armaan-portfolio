"use client";
import { Fredoka } from "next/font/google";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./swiggy.css";

/**
 * Swiggy: "1:00 a.m., the fridge is nearly empty". A dark kitchen lit by an open fridge, magnets on the door and a
 * clock that moves one minute per page, as in the deck (no photographs, no logo). Presentation only.
 */
const round = Fredoka({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--sw-round", display: "swap" });

function Fridge() {
  return (
    <svg className="sw-fridge" viewBox="0 0 300 360" role="img" aria-label="Drawing of a home fridge with magnets and a note on its door">
      <rect className="sw-fridge-glow" x="40" y="20" width="170" height="320" />
      <g className="sw-fridge-inside">
        <rect x="40" y="20" width="170" height="320" className="sw-fridge-cab" />
        <path d="M48 120 H202 M48 200 H202 M48 270 H202" className="sw-fridge-shelf" />
        <rect x="64" y="86" width="26" height="34" className="sw-item sw-item-1" />
        <rect x="150" y="176" width="34" height="24" className="sw-item sw-item-2" />
      </g>
      <g className="sw-fridge-door">
        <rect x="40" y="20" width="170" height="320" className="sw-door" />
        <rect x="186" y="90" width="8" height="70" className="sw-handle" />
        <circle cx="80" cy="70" r="9" className="sw-magnet sw-magnet-1" />
        <rect x="110" y="56" width="22" height="16" className="sw-magnet sw-magnet-2" />
        <rect x="70" y="150" width="56" height="44" className="sw-note" />
      </g>
    </svg>
  );
}

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  return (
    <div className="sw-cover">
      <div className="sw-cover-copy">
        <p className="sw-clock">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="sw-wordmark">
          Swiggy
        </h2>
        <p className="sw-cover-q">{stage.question}</p>
        <p className="sw-by">Case by Armaan Bhargava</p>
      </div>
      <Fridge />
    </div>
  );
}

/** Reported figures as lit shelves in the open fridge. */
function Shelves(p: StageProps) {
  return (
    <ValueReveal
      p={p}
      className="sw-shelves"
      item={(it) => (
        <div className="sw-shelf">
          <p className="sw-shelf-v">{it.value}</p>
          <p className="sw-shelf-l">{it.label}</p>
          <p className="sw-shelf-t">{it.text}</p>
        </div>
      )}
    />
  );
}

const skin: CaseSkin = {
  id: "swiggy",
  className: round.variable,
  style: cursorVars("#ff8a3d", "#15110e"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (isValueReveal(p.stage)) return <Shelves {...p} />;
    return undefined;
  },
};

export default function SwiggyCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
