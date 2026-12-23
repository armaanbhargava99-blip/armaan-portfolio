"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/content/projects";
import type { WebProject } from "@/types";
import { GlideTabs } from "@/components/interactions/GlideTabs";
import { MagneticButton } from "@/components/interactions/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";

type View = "desktop" | "mobile";

/** Browser frame around a genuine screenshot of the live site. No live iframe. */
function Mockup({ p, view }: { p: WebProject; view: View }) {
  const src = view === "desktop" ? p.shots?.desktop : p.shots?.mobile;
  const host = p.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <div className="mock" data-view={view}>
      <div className="mock-bar" aria-hidden="true">
        <span className="mock-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="mock-url mono">{host}</span>
      </div>
      <div className="mock-screen">
        {src ? (
          <Image
            key={src}
            src={src}
            alt={`${p.name} home page, ${view} view, captured from ${host}`}
            fill
            loading="eager"
            sizes={view === "desktop" ? "(max-width: 900px) 92vw, 56vw" : "300px"}
            className="mock-img"
          />
        ) : (
          <div className="mock-pending">
            <p className="mono">Screenshot pending</p>
            <p>Visit the live site for the current design.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Project({ p, i }: { p: WebProject; i: number }) {
  const [view, setView] = useState<View>("desktop");
  return (
    <article className="proj" data-flip={i % 2 === 1 || undefined} aria-labelledby={`proj-${p.id}`}>
      <div className="proj-visual">
        <Mockup p={p} view={view} />
        <div className="proj-switch">
          <GlideTabs
            label={`${p.name} preview size`}
            value={view}
            onChange={setView}
            items={[
              { id: "desktop", label: "Desktop" },
              { id: "mobile", label: "Mobile" },
            ]}
          />
          {p.shots && <p className="mono mute proj-cap">Captured from the live site, {p.shots.capturedOn}</p>}
        </div>
      </div>
      <Reveal className="proj-copy">
        <p className="mono fade-up">
          0{i + 1} · {p.kind}
        </p>
        <h3 id={`proj-${p.id}`} className="display proj-name fade-up">
          {p.name}
        </h3>
        <p className="lead fade-up">{p.summary}</p>
        <p className="serif proj-emph fade-up">{p.emphasis}</p>
        <dl className="proj-dl fade-up">
          <div>
            <dt className="mono">Client</dt>
            <dd>{p.client}</dd>
          </div>
          <div>
            <dt className="mono">Armaan’s role</dt>
            <dd>
              <ul>
                {p.contribution.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <div className="fade-up">
          <MagneticButton href={p.url} variant="outline" cursor="open" label={`Visit website: ${p.name} (opens the live site)`}>
            Visit website <ArrowUpRight size={15} aria-hidden="true" />
          </MagneticButton>
        </div>
      </Reveal>
    </article>
  );
}

export function Work() {
  return (
    <section id="work" data-chapter="work" className="chapter work" aria-labelledby="work-h">
      <div className="wrap">
        <header className="chapter-head">
          <h2 id="work-h" className="display h2">
            Work
          </h2>
          <p className="mono mute">02 · Two websites, designed and built end to end</p>
        </header>
        <div className="proj-list">
          {projects.map((p, i) => (
            <Project key={p.id} p={p} i={i} />
          ))}
        </div>
        <p className="work-note mono mute">Business results of these companies belong to them; the role described is the design, build and content work.</p>
      </div>
    </section>
  );
}
