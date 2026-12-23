"use client";
import Image from "next/image";
import { Playfair_Display } from "next/font/google";
import { CaseEngine, StageHeading, type CaseEngineProps, type CaseSkin, type StageProps } from "../CaseEngine";
import { ChartView } from "../charts";
import "./zara.css";

/**
 * Zara India: "fashion lookbook". Cream paper, burgundy, a high-contrast serif and hangtags,
 * taken from the deck's own visual language. Only the presentation lives here; navigation,
 * state and charts come from the shared engine.
 */
const display = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--zr-display", display: "swap" });

function Cover({ stage, headingRef }: StageProps) {
  if (stage.kind !== "cover") return null;
  const fig = stage.figures?.[0];
  return (
    <div className="zr-cover">
      <div className="zr-cover-copy">
        <p className="zr-kicker">{stage.kicker}</p>
        <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="zr-wordmark">
          <span className="zr-wordmark-z">Zara</span>
          <span className="zr-wordmark-i">India</span>
        </h2>
        <p className="zr-cover-q">{stage.question}</p>
        <p className="zr-by">Armaan Bhargava</p>
      </div>
      {fig && (
        <figure className="zr-cover-fig">
          <Image src={fig.src} alt={fig.alt} width={fig.w} height={fig.h} sizes="(max-width: 860px) 92vw, 42vw" priority />
        </figure>
      )}
    </div>
  );
}

/** Reported figures as hangtags on a burgundy rail; each tag swings in as it is revealed. */
function Hangtags(p: StageProps) {
  const { stage, revealCount } = p;
  if (stage.kind !== "reveal") return null;
  // Each click swings the next tag onto the rail (the skin's own build effect).
  return (
    <>
      <StageHeading stage={stage} headingRef={p.headingRef} routeColor={p.routeColor} />
      <div className="zr-rail">
        <ol className="zr-tags">
          {stage.items.map((it, i) => {
            const on = i < revealCount;
            return (
              <li key={it.label} data-on={on} data-build-i={i} aria-hidden={!on} inert={!on} style={{ "--i": i } as React.CSSProperties}>
                <span className="zr-tag-cord" aria-hidden="true" />
                <div className="zr-tag">
                  <span className="zr-tag-hole" aria-hidden="true" />
                  <span className="zr-tag-l">{it.label}</span>
                  <span className="zr-tag-v">{it.value}</span>
                  <p className="zr-tag-t">{it.text}</p>
                  <span className="zr-tag-code" aria-hidden="true" />
                </div>
              </li>
            );
          })}
        </ol>
        {stage.note && <p className="zr-rail-note">{stage.note}</p>}
      </div>
      {stage.chart && revealCount >= (stage.chartAt ?? stage.items.length) && <ChartView chart={stage.chart} />}
    </>
  );
}

const zaraSkin: CaseSkin = {
  id: "zara",
  className: display.variable,
  render: (p) => {
    if (p.stage.kind === "cover") return <Cover {...p} />;
    if (p.stage.kind === "reveal" && p.stage.items.every((it) => it.value)) return <Hangtags {...p} />;
    return undefined;
  },
};

export default function ZaraCase(props: CaseEngineProps) {
  return <CaseEngine {...props} skin={zaraSkin} />;
}
