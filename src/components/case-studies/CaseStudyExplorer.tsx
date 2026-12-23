"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { cases } from "@/content/cases";
import { labLooks, moreLook, type LabLook } from "@/content/cases/lab";
import { MagneticButton } from "@/components/interactions/MagneticButton";
import { TLink } from "@/components/interactions/TLink";
import { afterVeil, useTransitionNav } from "@/components/interactions/TransitionProvider";
import { useMedia, useReducedMotion } from "@/hooks/useReducedMotion";
import type { CardScheme } from "@/components/three/SpiralScene";
import { onScroll, refreshScroll } from "@/lib/scroll";
import { clamp, pad2 } from "@/lib/utils";
import { labFamily, labFontVars, labWarm } from "./labFonts";

const SpiralScene = dynamic(() => import("@/components/three/SpiralScene"), {
  ssr: false,
  loading: () => <div className="sp-loading mono">Winding the spiral…</div>,
});

/** Scroll distance between two cards, in small-viewport heights. */
const STEP_VH = 62;
const KEY = "lab:v2";
const N = cases.length;
/** The ten cases plus the "many more to come" card at the top of the spiral. */
const M = N + 1;

const lookOf = (i: number): LabLook => (i < N ? (labLooks[cases[i].slug] ?? { ...moreLook, image: `/cases/${cases[i].slug}/snapshot.jpg` }) : moreLook);
const IMAGES = Array.from({ length: M }, (_, i) => lookOf(i).image);
/** What each card's picture shows, for screen readers (the 3D scene itself is hidden from them). */
const cardAlt = (i: number) =>
  i < N ? `Snapshot of case study ${pad2(cases[i].n)}, ${cases[i].company}: ${cases[i].question}` : "Card reading: many more to come, new case studies are being written";
/** The colour side of each card: its panel colours plus the case's two route colours. The top card uses the site's own palette. */
const SCHEMES: CardScheme[] = Array.from({ length: M }, (_, i) => {
  const l = lookOf(i);
  const c = cases[i];
  return c
    ? { bg: l.bg, accent: l.accent, swatches: [l.ink, c.theme.b, c.theme.c, l.soft] }
    : { bg: l.bg, accent: l.accent, swatches: [l.ink, "#9b6250", l.line, l.soft] };
});

class SceneBoundary extends React.Component<{ onError: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** The value once it has stopped changing for `ms`: one panel wipe however many cards you pass. */
function useSettled(value: number, ms = 140) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (value === shown) return;
    const t = window.setTimeout(() => setShown(value), ms);
    return () => window.clearTimeout(t);
  }, [value, shown, ms]);
  return shown;
}

export function CaseStudyExplorer() {
  const reduced = useReducedMotion();
  const coarse = useMedia("(pointer: coarse), (max-width: 860px)");
  const { go } = useTransitionNav();

  const [index, setIndex] = useState(0);
  const [webgl, setWebgl] = useState(true);
  const [mounted, setMounted] = useState(false);
  /** The 3D scene starts once the page-change veil has lifted, so its start-up never stalls the veil. */
  const [calm, setCalm] = useState(false);
  useEffect(() => afterVeil(() => setCalm(true)), []);
  const [visible, setVisible] = useState(true);
  const shown = useSettled(index, 140);

  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const target = useRef(0);
  const canvasEl = useRef<HTMLDivElement>(null);
  const invalidate = useRef<() => void>(() => {});
  const metrics = useRef({ top: 0, total: 1 });
  const idxRef = useRef(0);
  /** True until the page has been scrolled to the restored card: scroll events are ignored meanwhile. */
  const restoring = useRef(true);
  idxRef.current = index;

  /* ---------- geometry of the pinned track ---------- */
  const measure = useCallback(() => {
    const t = track.current;
    const s = stage.current;
    if (!t || !s) return;
    metrics.current = { top: t.getBoundingClientRect().top + window.scrollY, total: Math.max(1, t.offsetHeight - s.offsetHeight) };
  }, []);
  const indexToY = useCallback((i: number) => metrics.current.top + (clamp(i, 0, M - 1) / (M - 1)) * metrics.current.total, []);

  /** Select a card by moving the page: scroll stays the single source of truth. */
  const select = useCallback(
    (i: number) => {
      const j = clamp(Math.round(i), 0, M - 1);
      measure();
      // Under reduced motion the page jumps, but the spiral still glides to the card.
      window.scrollTo({ top: indexToY(j), behavior: reduced ? "auto" : "smooth" });
    },
    [indexToY, measure, reduced],
  );

  /* ---------- mount: capability + restore (?study= from a case page, else session) ---------- */
  useEffect(() => {
    setWebgl(detectWebGL());
    let idx = 0;
    const q = new URLSearchParams(window.location.search).get("study");
    const fromQ = cases.findIndex((c) => c.slug === q);
    if (fromQ >= 0) {
      idx = fromQ;
      // Used once: drop it from the address so a reload keeps whatever card is chosen next.
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    } else
      try {
        const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
        if (saved && typeof saved.index === "number") idx = clamp(saved.index, 0, M - 1);
      } catch {}
    target.current = idx;
    setIndex(idx);
    setMounted(true);
  }, []);

  // After mount, put the page at the selected card.
  useEffect(() => {
    if (!mounted) return;
    restoring.current = true;
    let t = 0;
    const id = requestAnimationFrame(() => {
      measure();
      const i = idxRef.current;
      if (i > 0) window.scrollTo({ top: indexToY(i), behavior: "auto" });
      t = window.setTimeout(() => {
        restoring.current = false;
        refreshScroll();
      }, 60);
    });
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
    };
  }, [mounted, measure, indexToY]);

  // Fetch every case's display face in the background once the page has settled.
  useEffect(() => {
    if (!mounted) return;
    const t = window.setTimeout(() => labWarm.forEach((f) => document.fonts?.load(f).catch(() => {})), 700);
    return () => window.clearTimeout(t);
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ index }));
    } catch {}
  }, [index, mounted]);

  /* ---------- the single scroll progress → target index ---------- */
  useEffect(() => {
    if (!mounted) return;
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    const off = onScroll(({ y }) => {
      if (restoring.current) return;
      const { top, total } = metrics.current;
      const f = clamp((y - top) / total, 0, 1) * (M - 1);
      if (Math.abs(f - target.current) > 1e-4) {
        target.current = f;
        invalidate.current();
      }
      const r = Math.round(f);
      if (r !== idxRef.current) setIndex(r); // state only when the selected card changes
    });
    // Native, non-hijacking snap: proximity snap points exist only inside the track.
    document.documentElement.classList.add("snap-y");
    return () => {
      off();
      ro.disconnect();
      document.documentElement.classList.remove("snap-y");
    };
  }, [mounted, measure]);

  /* ---------- pause rendering off-screen ---------- */
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [mounted]);

  /* ---------- keyboard: arrows / J K while the stage is on screen; released at both ends ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
      const r = stage.current?.getBoundingClientRect();
      if (!r || r.bottom < window.innerHeight * 0.5 || r.top > window.innerHeight * 0.5) return;
      const fwd = e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "j";
      const bwd = e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "k";
      if (!fwd && !bwd) return;
      const cur = idxRef.current;
      if ((fwd && cur >= M - 1) || (bwd && cur <= 0)) return; // let the page scroll on
      e.preventDefault();
      select(cur + (fwd ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  // The cursor ring names what a click on the spiral will do.
  const onHover = useCallback((i: number | null, selected: boolean) => {
    const el = canvasEl.current;
    if (el) el.dataset.cursor = i === null ? "scroll" : selected ? "open" : "view";
  }, []);
  const onReady = useCallback((inv: () => void) => {
    invalidate.current = inv;
    inv();
  }, []);
  const open = useCallback(
    (i: number, e?: React.MouseEvent) => {
      if (e && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
      e?.preventDefault();
      if (i >= N) {
        document.getElementById("catalogue")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        return;
      }
      try {
        sessionStorage.setItem(KEY, JSON.stringify({ index: i }));
      } catch {}
      go(`/case-studies/${cases[i].slug}`, { label: pad2(cases[i].n) });
    },
    [go, reduced],
  );

  const show3d = mounted && webgl && calm;

  const ticks = (
    <nav className="sp-ticks" aria-label="Select a case study">
      <ol>
        {Array.from({ length: M }, (_, i) => {
          const c = cases[i];
          return (
            <li key={c?.slug ?? "more"}>
              <button
                type="button"
                aria-label={c ? `${pad2(c.n)}: ${c.company}` : "Many more to come"}
                aria-current={i === index ? "true" : undefined}
                onClick={() => select(i)}
              >
                <span className="tick" />
                <span className="tick-n mono">{c ? pad2(c.n) : "+"}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  return (
    <div className={`lab ${labFontVars}`}>
      <header className="lab-head wrap">
        <p className="mono">Case Study Lab · {N} interactive business cases</p>
        <h1 className="display lab-h1">A spiral of decisions.</h1>
        <p className="lab-lead">
          Each card is one case: a real company, a strategic question from its public results, and a decision you make. Scroll to turn the spiral; choose any card to open
          it.
        </p>
        <a href="#catalogue" className="lab-skip mono link-u">
          Skip the spiral: see all ten <ArrowDown size={13} aria-hidden="true" />
        </a>
      </header>

      <div ref={track} className="sp-track" style={{ height: `calc(100svh + ${(M - 1) * STEP_VH}svh)` }}>
        {Array.from({ length: M }, (_, i) => (
          <span key={i} className="sp-snap" style={{ top: `${i * STEP_VH}svh` }} aria-hidden="true" />
        ))}
        <div ref={stage} className="sp-stage" role="region" aria-label={`Spiral of ${N} case studies. Arrow keys move between cards.`}>
          {ticks}
          <div ref={canvasEl} className="sp-canvas" data-cursor="scroll" {...(webgl && { role: "img", "aria-label": `Spiral of case cards round a central pillar. Front card: ${cardAlt(index)}` })}>
            {show3d && (
              <SceneBoundary onError={() => setWebgl(false)}>
                <SpiralScene
                  images={IMAGES}
                  schemes={SCHEMES}
                  target={target}
                  onSelect={select}
                  onOpen={open}
                  onHover={onHover}
                  onReady={onReady}
                  visible={visible}
                  reduced={reduced}
                  lowPower={coarse}
                />
              </SceneBoundary>
            )}
            {mounted && webgl && !calm && <div className="sp-loading mono">Winding the spiral…</div>}
            {mounted && !webgl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="sp-still" src={lookOf(index).image} alt={cardAlt(index)} width={1024} height={576} />
            )}
          </div>
          <LabPanel index={shown} onOpen={open} />
          <p className="sp-hint mono" aria-hidden="true">
            Scroll · ← → · click a card
          </p>
        </div>
      </div>

      <section id="catalogue" className="catalogue wrap" aria-labelledby="cat-h">
        <div className="cat-head">
          <h2 id="cat-h" className="display h3">
            All ten, in order
          </h2>
          <p className="mono mute">Independent educational simulations · not affiliated with the brands</p>
        </div>
        <ol className="cat-list">
          {cases.map((c, i) => (
            <li key={c.slug} style={{ "--i": i } as React.CSSProperties} data-selected={i === index || undefined}>
              <TLink href={`/case-studies/${c.slug}`} className="cat-row" label={pad2(c.n)} data-cursor="open" onClick={() => setIndex(i)}>
                <span className="mono cat-n">{pad2(c.n)}</span>
                <span className="cat-co">{c.company}</span>
                <span className="cat-q">{c.question}</span>
                <span className="mono cat-m">
                  {c.motif}
                  {c.status === "in-progress" ? " · in progress" : ""}
                </span>
              </TLink>
            </li>
          ))}
        </ol>
        <div className="cat-foot">
          <TLink href="/" className="link-u mono">
            ← Home
          </TLink>
          <TLink href="/#contact" className="link-u mono">
            Contact
          </TLink>
        </div>
      </section>
    </div>
  );
}

/** CSS custom properties that theme one panel layer in its case's colours and face. */
function lookVars(l: LabLook): React.CSSProperties {
  return {
    "--lp-bg": l.bg,
    "--lp-ink": l.ink,
    "--lp-soft": l.soft,
    "--lp-accent": l.accent,
    "--lp-on": l.onAccent,
    "--lp-line": l.line,
    "--lp-font": labFamily[l.font],
    "--lp-weight": l.weight,
    "--lp-case": l.upper ? "uppercase" : "none",
    "--lp-track": l.tracking ?? "0",
    "--bg": l.bg,
    "--fg": l.ink,
  } as React.CSSProperties;
}

/**
 * The information panel beside the spiral. Each newly selected card wipes a fresh layer in
 * from the spiral side, in that case's colours and display face; the layer underneath is
 * dropped once the wipe has finished.
 */
function LabPanel({ index, onOpen }: { index: number; onOpen: (i: number, e?: React.MouseEvent) => void }) {
  const seq = useRef(0);
  const [layers, setLayers] = useState(() => [{ key: 0, index }]);

  useEffect(() => {
    setLayers((ls) => {
      if (ls[ls.length - 1].index === index) return ls;
      seq.current += 1;
      return [...ls, { key: seq.current, index }].slice(-4);
    });
  }, [index]);

  const settle = (key: number) => (e: React.AnimationEvent) => {
    if (e.target !== e.currentTarget) return; // ignore the text's own animations
    setLayers((ls) => {
      const at = ls.findIndex((l) => l.key === key);
      return at > 0 ? ls.slice(at) : ls;
    });
  };

  return (
    <div className="lp" aria-live="polite">
      {layers.map((l, k) => {
        const top = k === layers.length - 1;
        return (
          <div key={l.key} className="lp-layer" style={lookVars(lookOf(l.index))} onAnimationEnd={settle(l.key)} inert={!top} aria-hidden={!top || undefined}>
            <PanelBody index={l.index} onOpen={onOpen} />
          </div>
        );
      })}
    </div>
  );
}

function PanelBody({ index, onOpen }: { index: number; onOpen: (i: number, e?: React.MouseEvent) => void }) {
  const c = cases[index];
  if (!c) {
    return (
      <div className="lp-in">
        <p className="lp-count mono">
          <span className="lp-n">+</span> Coming next
        </p>
        <p className="lp-cat mono">Case Study Lab · in the works</p>
        <h2 className="lp-title">Many more to come</h2>
        <p className="lp-q">New case studies are being written: more companies, more decisions to make.</p>
        <div className="lp-open">
          <MagneticButton variant="solid" cursor="open" onClick={(e) => onOpen(index, e)}>
            See all ten <ArrowDown size={15} aria-hidden="true" />
          </MagneticButton>
        </div>
      </div>
    );
  }
  return (
    <div className="lp-in">
      <p className="lp-count mono">
        <span className="lp-n">{pad2(c.n)}</span> / {pad2(N)}
      </p>
      <p className="lp-cat mono">
        {c.sector} · {c.period}
        {c.status === "in-progress" && <span className="lp-wip">In progress</span>}
      </p>
      <h2 className="lp-title">{c.company}</h2>
      <p className="lp-q">{c.question}</p>
      <p className="lp-ctx">{c.context}</p>
      <div className="lp-open" onClickCapture={(e) => onOpen(index, e)}>
        <MagneticButton href={`/case-studies/${c.slug}`} variant="solid" cursor="open" label={`Explore case study ${pad2(c.n)}: ${c.company}`}>
          Explore Case Study <ArrowUpRight size={15} aria-hidden="true" />
        </MagneticButton>
      </div>
    </div>
  );
}
