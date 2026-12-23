"use client";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./indigo.css";

/**
 * IndiGo: "aviation safety card". Seat-pocket card panels, numbered drills and exit signs, drawn originally as in the
 * deck (no photographs, no airline logo). Presentation only; the engine does the rest.
 */
const sans = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--ig-sans", display: "swap" });
const cond = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--ig-cond", display: "swap" });

function Route() {
  return (
    <svg className="ig-route" viewBox="0 0 420 200" role="img" aria-label="Flight route drawn from Delhi to Europe, with 2028 marked on the way">
      <path className="ig-route-path" d="M40 160 C 140 40, 280 30, 380 90" />
      <path className="ig-route-dash" d="M40 160 C 140 40, 280 30, 380 90" />
      {[
        [40, 160, "1", "DEL"],
        [214, 58, "2", "2028"],
        [380, 90, "3", "EUROPE"],
      ].map(([x, y, n, l]) => (
        <g key={n as string} className="ig-route-stop" transform={`translate(${x} ${y})`}>
          <circle r="15" />
          <text className="ig-route-n" dy="5">
            {n}
          </text>
          <text className="ig-route-l" y="36">
            {l}
          </text>
        </g>
      ))}
      <g className="ig-plane">
        <path d="M-14 0 L12 0 M2 -9 L6 0 L2 9 M-12 -4 L-10 0 L-12 4" />
      </g>
    </svg>
  );
}

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  return (
    <div className="ig-card ig-cover">
      <p className="ig-strip">{stage.kicker}</p>
      <div className="ig-cover-body">
        <div className="ig-cover-copy">
          <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="ig-wordmark">
            IndiGo
          </h2>
          <p className="ig-cover-q">{stage.question}</p>
          <p className="ig-by">Case by Armaan Bhargava</p>
        </div>
        <Route />
      </div>
    </div>
  );
}

/** Reported figures as card panels with numbered call-outs. */
function Panels(p: StageProps) {
  return (
    <ValueReveal
      p={p}
      className="ig-panels"
      item={(it, i) => (
        <div className="ig-panel">
          <span className="ig-num" aria-hidden="true">
            {i + 1}
          </span>
          <p className="ig-panel-v">{it.value}</p>
          <p className="ig-panel-l">{it.label}</p>
          <p className="ig-panel-t">{it.text}</p>
        </div>
      )}
    />
  );
}

const skin: CaseSkin = {
  id: "indigo",
  className: `${sans.variable} ${cond.variable}`,
  style: cursorVars("#1b2a8c", "#fbfbfe"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (isValueReveal(p.stage)) return <Panels {...p} />;
    return undefined;
  },
};

export default function IndigoCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
