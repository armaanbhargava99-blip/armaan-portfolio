"use client";
import { Saira, Saira_Condensed } from "next/font/google";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./maruti.css";

/**
 * Maruti Suzuki: "built on the line". Blueprint paper, numbered stations, line readouts and a build sheet, drawn as in
 * the deck (no photographs, no logo). The car on the cover is drawn stroke by stroke. Presentation only.
 */
const sans = Saira({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--ms-sans", display: "swap" });
const cond = Saira_Condensed({ subsets: ["latin"], weight: ["500", "700"], variable: "--ms-cond", display: "swap" });

function Car() {
  return (
    <svg className="ms-car" viewBox="0 0 440 220" role="img" aria-label="Line drawing of a car on an assembly line">
      <path className="ms-car-body" d="M40 150 L52 118 Q60 104 78 100 L140 92 L182 62 Q194 54 212 54 L292 54 Q312 54 326 66 L362 98 L396 106 Q412 110 414 126 L416 150 Z" />
      <path className="ms-car-line" d="M150 92 L304 92 M196 62 L192 92 M262 56 L262 92 M330 70 L340 98" />
      <circle className="ms-car-wheel" cx="118" cy="152" r="26" />
      <circle className="ms-car-wheel" cx="342" cy="152" r="26" />
      <path className="ms-line" d="M10 192 H430" />
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} className="ms-roller" cx={24 + i * 40} cy={200} r="6" />
      ))}
    </svg>
  );
}

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  return (
    <div className="ms-cover">
      <div className="ms-cover-copy">
        <p className="ms-kicker">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="ms-wordmark">
          Maruti <span>Suzuki</span>
        </h2>
        <p className="ms-cover-q">{stage.question}</p>
        <p className="ms-by">Case by Armaan Bhargava</p>
      </div>
      <div className="ms-cover-art">
        <Car />
        <p className="ms-dim" aria-hidden="true">
          Station 01 / body in white
        </p>
      </div>
    </div>
  );
}

/** Reported figures as line readouts. */
function Readouts(p: StageProps) {
  return (
    <ValueReveal
      p={p}
      className="ms-readouts"
      item={(it, i) => (
        <div className="ms-readout">
          <p className="ms-readout-h">
            <span>Gauge {String(i + 1).padStart(2, "0")}</span>
            <span className="ms-led" aria-hidden="true" />
          </p>
          <p className="ms-readout-v">{it.value}</p>
          <p className="ms-readout-l">{it.label}</p>
          <p className="ms-readout-t">{it.text}</p>
        </div>
      )}
    />
  );
}

const skin: CaseSkin = {
  id: "maruti",
  className: `${sans.variable} ${cond.variable}`,
  style: cursorVars("#23358f", "#fafbfd"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (isValueReveal(p.stage)) return <Readouts {...p} />;
    return undefined;
  },
};

export default function MarutiCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
