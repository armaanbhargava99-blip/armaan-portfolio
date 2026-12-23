import { cases } from "@/content/cases";
import { MiniHelix } from "@/components/case-studies/MiniHelix";
import { MagneticButton } from "@/components/interactions/MagneticButton";
import { TLink } from "@/components/interactions/TLink";
import { Reveal } from "@/components/ui/Reveal";
import { ParallaxField } from "@/components/interactions/ParallaxField";
import { pad2 } from "@/lib/utils";

export function LabTeaser() {
  return (
    <section id="lab" data-chapter="case-studies" className="chapter theme-oat lab-teaser" aria-labelledby="lab-h">
      <div className="wrap lt-grid">
        <Reveal className="lt-copy">
          <p className="mono fade-up">01 · Case Study Lab</p>
          <h2 id="lab-h" className="display h2 fade-up" style={{ "--i": 1 } as React.CSSProperties}>
            Ten decisions, <span className="serif">one spiral.</span>
          </h2>
          <p className="lead fade-up" style={{ "--i": 2 } as React.CSSProperties}>
            Interactive business cases built from public company results. Read the evidence one finding at a time, commit to a route, and see what your decision puts at risk.
          </p>
          <div className="fade-up" style={{ "--i": 3 } as React.CSSProperties}>
            <MagneticButton href="/case-studies" variant="solid" cursor="open">
              Turn the spiral <span aria-hidden="true">→</span>
            </MagneticButton>
          </div>
        </Reveal>
        <ParallaxField className="lt-art">
          <div data-depth="0.25">
            <MiniHelix />
          </div>
        </ParallaxField>
        <ol className="lt-list">
          {cases.map((c) => (
            <li key={c.slug}>
              <TLink href={`/case-studies/${c.slug}`} label={pad2(c.n)} className="lt-row" data-cursor="open">
                <span className="mono">{pad2(c.n)}</span>
                <span className="lt-co">{c.company}</span>
                <span className="lt-q">{c.question}</span>
              </TLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
