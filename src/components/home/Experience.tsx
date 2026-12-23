import { experience } from "@/content/experience";
import { Reveal } from "@/components/ui/Reveal";
import { Testimonial } from "./Testimonial";
import { pad2 } from "@/lib/utils";

export function Experience() {
  const [studeals, cry] = experience;
  return (
    <section id="experience" data-chapter="experience" className="chapter exp" aria-labelledby="exp-h">
      <div className="wrap">
        <header className="chapter-head">
          <h2 id="exp-h" className="display h2">
            Experience
          </h2>
          <p className="mono mute">03 · Startup operations and community work</p>
        </header>

        <article className="exp-main" aria-labelledby="exp-studeals">
          <Reveal className="exp-intro">
            <p className="mono fade-up">{studeals.period}</p>
            <h3 id="exp-studeals" className="display exp-org fade-up">
              {studeals.organisation}
            </h3>
            <p className="exp-role fade-up">{studeals.role}</p>
            <p className="lead fade-up">{studeals.overview}</p>
            {studeals.evidence && <p className="mono mute exp-evidence fade-up">Evidence · {studeals.evidence}</p>}
          </Reveal>
          <ol className="exp-board" aria-label="Workstreams">
            {studeals.workstreams.map((w, i) => (
              <li key={w.title} style={{ "--i": i } as React.CSSProperties}>
                <span className="mono exp-n">{pad2(i + 1)}</span>
                <h4>{w.title}</h4>
                <p>{w.detail}</p>
              </li>
            ))}
          </ol>
          <Testimonial />
        </article>

        <article className="exp-second" aria-labelledby="exp-cry">
          <div>
            <p className="mono mute">{cry.period}</p>
            <h3 id="exp-cry" className="display exp-org">
              {cry.organisation}
            </h3>
            <p className="exp-role">{cry.role}</p>
          </div>
          <div>
            <p className="lead">{cry.overview}</p>
            <ul className="exp-plain">
              {cry.workstreams.map((w) => (
                <li key={w.title}>
                  <strong>{w.title}.</strong> {w.detail}
                </li>
              ))}
            </ul>
          </div>
          {cry.figures?.map((f) => (
            <p key={f.label} className="exp-fig">
              <span className="display">{f.value}</span>
              <span className="mono mute">
                {f.label} · {f.source}
              </span>
            </p>
          ))}
        </article>
      </div>
    </section>
  );
}
