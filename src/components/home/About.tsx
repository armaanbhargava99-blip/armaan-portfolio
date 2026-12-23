"use client";
import { useState } from "react";
import Image from "next/image";
import { profile } from "@/content/profile";
import { leadership } from "@/content/leadership";
import { credentials } from "@/content/credentials";
import { Reveal } from "@/components/ui/Reveal";

export function About() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section id="about" data-chapter="about" className="chapter theme-oat about" aria-labelledby="about-h">
      <div className="wrap">
        <header className="chapter-head">
          <h2 id="about-h" className="display h2">
            About
          </h2>
          <p className="mono mute">04 · Leadership, credentials, interests</p>
        </header>

        <div className="about-grid">
          <Reveal className="about-intro">
            {profile.portrait && (
              <figure className="about-portrait fade-up">
                <Image src={profile.portrait.src} alt={profile.portrait.alt} width={profile.portrait.w} height={profile.portrait.h} sizes="(max-width: 860px) 70vw, 320px" />
              </figure>
            )}
            {profile.intro.map((p, i) => (
              <p key={i} className={i === 0 ? "lead fade-up" : "fade-up"} style={{ "--i": i } as React.CSSProperties}>
                {p}
              </p>
            ))}
            <ul className="about-interests fade-up" aria-label="Interests">
              {profile.interests.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </Reveal>

          <div className="about-lead">
            <h3 className="mono about-sub">Leadership & events</h3>
            <ul className="lead-list">
              {leadership.map((l) => (
                <li key={l.id}>
                  <span className="mono lead-kind">{l.kind}</span>
                  <div>
                    <p className="lead-role">
                      {l.role}
                      <span className="lead-org">{l.organisation}</span>
                    </p>
                    <p className="lead-detail">{l.detail}</p>
                  </div>
                  <span className="mono mute lead-period">{l.period ?? ""}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="creds">
          <h3 className="mono about-sub">Credentials</h3>
          <ul className="cred-list">
            {credentials.map((c) => {
              const isOpen = open === c.id;
              return (
                <li key={c.id} data-open={isOpen || undefined}>
                  <button type="button" className="cred-row" aria-expanded={isOpen} aria-controls={`cred-${c.id}`} onClick={() => setOpen(isOpen ? null : c.id)}>
                    <span className="mono cred-kind">{c.kind}</span>
                    <span className="cred-title">{c.title}</span>
                    <span className="cred-issuer">{c.issuer}</span>
                    <span className="mono mute cred-date">{c.date}</span>
                    <span className="cred-plus" aria-hidden="true" />
                  </button>
                  <div id={`cred-${c.id}`} className="cred-body" hidden={!isOpen}>
                    <p>{c.detail}</p>
                    {c.points && (
                      <ul className="cred-points">
                        {c.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    )}
                    {c.scopeNote && <p className="mono mute">{c.scopeNote}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
