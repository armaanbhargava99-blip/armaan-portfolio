"use client";
import { Courier_Prime, Work_Sans } from "next/font/google";
import { TLink } from "@/components/interactions/TLink";
import { pad2 } from "@/lib/utils";
import { CaseEngine, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ValueReveal, cursorVars, isValueReveal } from "./shared";
import "./dmart.css";

/**
 * DMart: "the monthly ration run". A shopping list, shelf-edge price tags, a trolley and a till receipt, drawn as
 * in the deck (which has no photographs). Presentation only; the engine does the rest.
 */
const sans = Work_Sans({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--dm-sans", display: "swap" });
const till = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--dm-till", display: "swap" });

function Trolley() {
  return (
    <svg className="dm-trolley" viewBox="0 0 320 240" role="img" aria-label="Line drawing of a shopping trolley loaded with bags">
      <path className="dm-trolley-frame" d="M18 40h40l34 128h170l26-96H78" />
      <path className="dm-trolley-frame" d="M92 168l-10 30h188" />
      <path className="dm-trolley-grid" d="M98 92h182M106 120h166M114 146h150M140 72l12 96M180 72l6 96M220 72l0 96M258 72l-6 96" />
      <rect className="dm-trolley-bag" x="120" y="44" width="58" height="62" />
      <rect className="dm-trolley-bag dm-trolley-bag-2" x="184" y="30" width="46" height="76" />
      <rect className="dm-trolley-bag dm-trolley-bag-3" x="234" y="56" width="34" height="50" />
      <circle className="dm-trolley-wheel" cx="104" cy="214" r="13" />
      <circle className="dm-trolley-wheel" cx="246" cy="214" r="13" />
    </svg>
  );
}

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  return (
    <div className="dm-cover">
      <div className="dm-cover-copy">
        <p className="dm-kicker">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="dm-wordmark">
          DMart
        </h2>
        <p className="dm-cover-q">{stage.question}</p>
        <p className="dm-by">Case by Armaan Bhargava</p>
      </div>
      <div className="dm-cover-art">
        <Trolley />
        <div className="dm-tag dm-cover-tag">
          <span className="dm-tag-l">Older-store growth</span>
          <span className="dm-tag-v">9.5%</span>
          <span className="dm-tag-t">Stores open two years or more, Q2 FY27</span>
        </div>
      </div>
    </div>
  );
}

/** Reported figures as shelf-edge price tags. */
function ShelfTags(p: StageProps) {
  return (
    <div className="dm-shelf">
      <ValueReveal
        p={p}
        className="dm-tags"
        item={(it) => (
          <div className="dm-tag">
            <span className="dm-tag-l">{it.label}</span>
            <span className="dm-tag-v">{it.value}</span>
            <span className="dm-tag-t">{it.text}</span>
          </div>
        )}
      />
    </div>
  );
}

/** The close: the deck's own bill for the case. */
function Bill({ stage, meta, headingRef, goTo, nextCase }: StageProps) {
  if (stage.kind !== "end") return null;
  const lines: [string, number][] = [
    ["Business problem", 1],
    ["Key figures", 3],
    ["Options reviewed", 3],
    ["Your decision", 1],
  ];
  return (
    <div className="dm-end">
      <div className="dm-end-copy">
        <p className="dm-kicker">{stage.title}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="ce-title display">
          Thank you
        </h2>
        <p className="ce-question serif">{stage.question}</p>
        <div className="ce-end-ctl">
          <button type="button" className="ce-btn mono" onClick={() => goTo(stage.revisitTo)}>
            Revisit the decision
          </button>
          <TLink href={`/case-studies?study=${meta.slug}`} className="ce-link mono">
            Back to the Lab
          </TLink>
          {nextCase && (
            <TLink href={`/case-studies/${nextCase.slug}`} className="ce-link mono" label={pad2(nextCase.n)}>
              Next: {pad2(nextCase.n)} {nextCase.company} →
            </TLink>
          )}
        </div>
      </div>
      <div className="dm-receipt" aria-label="Your bill">
        <p className="dm-receipt-h">Your bill</p>
        <dl>
          {lines.map(([l, n]) => (
            <div key={l}>
              <dt>{l}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
        <p className="dm-receipt-f">Thank you for shopping</p>
      </div>
    </div>
  );
}

const skin: CaseSkin = {
  id: "dmart",
  className: `${sans.variable} ${till.variable}`,
  style: cursorVars("#1f6b37", "#fbfcf7"),
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (p.stage.kind === "end") return <Bill {...p} />;
    if (isValueReveal(p.stage)) return <ShelfTags {...p} />;
    return undefined;
  },
};

export default function DMartCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={skin} />;
}
