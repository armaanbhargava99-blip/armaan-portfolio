"use client";
import Image from "next/image";
import { Oswald } from "next/font/google";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./sapphire.css";

/**
 * Sapphire Foods: "restaurant order board". Red gingham, a condensed menu-board face and kitchen order tickets,
 * taken from the deck's own visual language. Presentation only; the engine does the rest.
 */
const board = Oswald({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--sf-display", display: "swap" });

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  const fig = stage.figures?.[0];
  return (
    <div className="sf-cover">
      <div className="sf-cover-copy">
        <p className="sf-kicker">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="sf-wordmark">
          <span>Sapphire</span>
          <span>Foods</span>
        </h2>
        <p className="sf-cover-q">{stage.question}</p>
        <p className="sf-by">Case by Armaan Bhargava</p>
      </div>
      {fig && (
        <figure className="sf-cover-fig">
          <Image src={fig.src} alt={fig.alt} width={fig.w} height={fig.h} sizes="(max-width: 860px) 92vw, 44vw" priority />
        </figure>
      )}
    </div>
  );
}

/** Reported figures as kitchen order tickets clipped to the pass rail. */
function Tickets(p: StageProps) {
  return (
    <div className="sf-pass">
      <ValueReveal
        p={p}
        className="sf-tickets"
        item={(it, i) => (
          <div className="sf-ticket">
            <p className="sf-ticket-h">
              <span>Order {String(i + 1).padStart(2, "0")}</span>
              <span>Q2 FY26</span>
            </p>
            <p className="sf-ticket-l">{it.label}</p>
            <p className="sf-ticket-v">{it.value}</p>
            <p className="sf-ticket-t">{it.text}</p>
          </div>
        )}
      />
    </div>
  );
}

const skin: CaseSkin = {
  id: "sapphire",
  className: board.variable,
  style: cursorVars("#a3262b", "#fdfaf3"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (isValueReveal(p.stage)) return <Tickets {...p} />;
    return undefined;
  },
};

export default function SapphireCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
