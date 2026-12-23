"use client";
import Image from "next/image";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./reliance.css";

/**
 * Reliance Retail: "stockroom to doorstep". One pack of rice travels through the case as a parcel: shipping labels,
 * barcodes and a delivery slip, as in the deck. Presentation only; the engine does the rest.
 */
const sans = Archivo({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--rr-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--rr-mono", display: "swap" });

/** A decorative barcode (not a real code). */
function Barcode({ seed = 7 }: { seed?: number }) {
  const bars = Array.from({ length: 38 }, (_, i) => 1 + ((i * seed + 3) % 4));
  let x = 0;
  return (
    <svg className="rr-barcode" viewBox="0 0 140 34" preserveAspectRatio="none" aria-hidden="true">
      {bars.map((w, i) => {
        const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={34} /> : null;
        x += w + 0.9;
        return r;
      })}
    </svg>
  );
}

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  const fig = stage.figures?.[0];
  return (
    <div className="rr-cover">
      {fig && (
        <figure className="rr-cover-fig">
          <Image src={fig.src} alt={fig.alt} width={fig.w} height={fig.h} sizes="(max-width: 860px) 92vw, 60vw" priority />
        </figure>
      )}
      <div className="rr-label rr-cover-label">
        <p className="rr-label-row">
          <span>From: Stockroom</span>
          <span>To: Doorstep</span>
        </p>
        <p className="rr-kick">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="rr-wordmark">
          Reliance <span>Retail</span>
        </h2>
        <p className="rr-cover-q">{stage.question}</p>
        <div className="rr-label-foot">
          <Barcode />
          <span>Case by Armaan Bhargava</span>
        </div>
      </div>
    </div>
  );
}

/** Reported figures as dispatch labels. */
function Labels(p: StageProps) {
  return (
    <ValueReveal
      p={p}
      className="rr-labels"
      item={(it, i) => (
        <div className="rr-label">
          <p className="rr-label-row">
            <span>Label {String(i + 1).padStart(2, "0")}</span>
            <span>FY26</span>
          </p>
          <p className="rr-label-l">{it.label}</p>
          <p className="rr-label-v">{it.value}</p>
          <p className="rr-label-t">{it.text}</p>
          <Barcode seed={5 + i * 2} />
        </div>
      )}
    />
  );
}

const skin: CaseSkin = {
  id: "reliance",
  className: `${sans.variable} ${mono.variable}`,
  style: cursorVars("#1d3c6e", "#fbfaf6"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (isValueReveal(p.stage)) return <Labels {...p} />;
    return undefined;
  },
};

export default function RelianceCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
