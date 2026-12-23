"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ListOrdered, MapPin, RotateCcw } from "lucide-react";
import type { CaseMeta } from "@/content/cases";
import type { CaseScript, Figure, Stage } from "@/lib/cases/types";
import { HoldToConfirm } from "@/components/interactions/HoldToConfirm";
import { MagneticButton } from "@/components/interactions/MagneticButton";
import { TLink } from "@/components/interactions/TLink";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cx, pad2 } from "@/lib/utils";
import { CalcView, ChartView } from "./charts";

type Saved = { cur: number; history: number[]; chosen: string | null; revealed: Record<number, number> };
const KEY = (slug: string) => `case:${slug}:v1`;

/** Click zones: the right half of the screen moves forward, the left half moves back. */
type Zone = "" | "next" | "back";
// Chrome, references and anything interactive keep their own behaviour.
const NO_ZONE =
  ".ce-head, .ce-route, .ce-foot, .ce-sources, a, button, input, select, textarea, label, summary, [role='button'], [role='radio'], [contenteditable]";
const NO_SWIPE = ".ce-head, .ce-route, input, select, textarea, [contenteditable]";
/** A swipe that starts inside something that scrolls sideways belongs to that scroller. */
const inSideScroller = (t: Element) => {
  for (let el: Element | null = t; el && !el.classList.contains("ce"); el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
  }
  return false;
};

/** Everything a stage layout needs. Shared by the default layouts and by brand skins. */
export interface StageProps {
  stage: Stage;
  meta: CaseMeta;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  revealCount: number;
  onReveal: () => void;
  onRevealAll: () => void;
  goTo: (n: number) => void;
  chosen: string | null;
  selected: string | null;
  setSelected: (l: string | null) => void;
  confirm: (l: string) => void;
  routeColor: (l: string) => string;
  nextCase?: CaseMeta;
}

/**
 * A brand skin: the case's own visual identity on top of the shared engine.
 * `render` may return a custom layout for a stage, or undefined to use the default one
 * (which the skin's CSS then restyles). Custom layouts render their own figures.
 */
export interface CaseSkin {
  id: string;
  className?: string;
  /** Extra CSS variables on the case root (e.g. brand cursors). */
  style?: React.CSSProperties;
  render?: (p: StageProps) => React.ReactNode | undefined;
}

/**
 * The reusable branching case-study engine. Configured per company by a CaseScript
 * (stages + branch graph) and a CaseMeta (brand theme, question, status).
 *
 * - One stage on screen at a time, with an in-place transition.
 * - Reveal stages disclose one finding at a time (click, tap, → / Enter), or all at once.
 * - Click the right half of the screen for next and the left half for back; on touch, swipe.
 * - Decisions use hold-to-confirm *and* a normal confirm button.
 * - Back = your own path through the case; Contents and Reset are always available.
 * - The current stage lives in the URL (?s=) so refresh and deep links land in place.
 */
export interface CaseEngineProps {
  meta: CaseMeta;
  script: CaseScript;
  nextCase?: CaseMeta;
}

export function CaseEngine({ meta, script, nextCase, skin }: CaseEngineProps & { skin?: CaseSkin }) {
  const reduced = useReducedMotion();
  const byN = useMemo(() => new Map(script.stages.map((s) => [s.n, s])), [script]);
  const first = script.path[0];
  const [cur, setCur] = useState(first);
  const [history, setHistory] = useState<number[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<number, number>>({});
  const [dir, setDir] = useState<1 | -1>(1);
  const [ready, setReady] = useState(false);
  const [said, setSaid] = useState(""); // screen-reader note when a build fades in
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  /* ---------- restore: URL first, then session ---------- */
  useEffect(() => {
    let saved: Saved | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(KEY(script.slug)) || "null");
    } catch {}
    const q = Number(new URLSearchParams(window.location.search).get("s"));
    const start = byN.has(q) ? q : saved && byN.has(saved.cur) ? saved.cur : first;
    if (saved) {
      setHistory(saved.history ?? []);
      setChosen(saved.chosen ?? null);
      setRevealed(saved.revealed ?? {});
    }
    setCur(start);
    setReady(true);
  }, [byN, first, script.slug]);

  /* ---------- persist + URL (replaceState: browser Back still returns to the Lab) ---------- */
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(KEY(script.slug), JSON.stringify({ cur, history, chosen, revealed } satisfies Saved));
    } catch {}
    const url = new URL(window.location.href);
    if (cur === first) url.searchParams.delete("s");
    else url.searchParams.set("s", String(cur));
    window.history.replaceState(window.history.state, "", url);
  }, [cur, history, chosen, revealed, ready, script.slug, first]);

  /* ---------- after a move: focus the heading, keep the stage in view ---------- */
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    const r = top.current?.getBoundingClientRect();
    if (r && r.top < 0) top.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, [cur, reduced]);

  const stage = byN.get(cur) ?? byN.get(first)!;
  const pathIdx = script.path.indexOf(cur);
  const nextOf = useCallback(
    (s: Stage): number | undefined => {
      if (s.next) return s.next;
      if (s.kind === "branch") return s.compareTo;
      const i = script.path.indexOf(s.n);
      return i >= 0 ? script.path[i + 1] : undefined;
    },
    [script.path],
  );

  const goTo = useCallback(
    (n: number, opts?: { back?: boolean }) => {
      if (!byN.has(n) || n === cur) return;
      moved.current = true;
      setDir(opts?.back ? -1 : 1);
      setSelected(null);
      setSaid("");
      if (opts?.back) setHistory((h) => h.slice(0, -1));
      else setHistory((h) => [...h, cur].slice(-40));
      setCur(n);
    },
    [byN, cur],
  );
  const back = useCallback(() => {
    const prev = history[history.length - 1];
    if (prev !== undefined) goTo(prev, { back: true });
    else if (pathIdx > 0) goTo(script.path[pathIdx - 1], { back: true });
  }, [history, goTo, pathIdx, script.path]);

  /* ---------- builds: like slide animations, each click fades in the next piece of the stage ---------- */
  const revealTotal = buildTotal(stage);
  const revealCount = Math.min(revealed[stage.n] ?? 1, revealTotal);
  const built = useRef(false);
  const revealMore = useCallback(() => {
    if (revealCount >= revealTotal) return;
    built.current = true;
    setSaid(`${revealCount + 1} of ${revealTotal} shown`);
    setRevealed((r) => ({ ...r, [stage.n]: Math.min(revealTotal, (r[stage.n] ?? 1) + 1) }));
  }, [stage.n, revealCount, revealTotal]);
  const revealAll = () => {
    setSaid(`All ${revealTotal} shown`);
    setRevealed((r) => ({ ...r, [stage.n]: revealTotal }));
    // The Show all link unmounts; keep keyboard focus in the controls.
    requestAnimationFrame(() => document.querySelector<HTMLElement>(".ce-next, .ce-stage button")?.focus({ preventScroll: true }));
  };
  // Bring a piece that fades in below the fold into view (mostly phones).
  useEffect(() => {
    if (!built.current) return;
    built.current = false;
    const el = document.querySelector<HTMLElement>(`.ce-stage [data-build-i="${revealCount - 1}"]`);
    const r = el?.getBoundingClientRect();
    if (el && r && (r.bottom > window.innerHeight - 12 || r.top < 0)) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  }, [revealCount, reduced]);
  const advance = useCallback(() => {
    if (revealCount < revealTotal) return revealMore();
    const n = nextOf(stage);
    if (n !== undefined) goTo(n);
  }, [stage, revealCount, revealTotal, revealMore, nextOf, goTo]);

  const confirm = useCallback(
    (letter: string) => {
      if (stage.kind !== "choice") return;
      const o = stage.options.find((x) => x.letter === letter);
      if (!o) return;
      setChosen(letter);
      goTo(o.to);
    },
    [stage, goTo],
  );

  const reset = () => {
    try {
      sessionStorage.removeItem(KEY(script.slug));
    } catch {}
    setHistory([]);
    setChosen(null);
    setRevealed({});
    setSaid("");
    moved.current = true;
    setDir(-1);
    setCur(first);
  };

  /* ---------- click either side (mouse, pen) or swipe (touch), like a slide presenter ---------- */
  // The decision stage never advances on a stray click: a route has to be chosen on purpose.
  const canNext = stage.kind !== "choice" && (revealCount < revealTotal || nextOf(stage) !== undefined);
  const canBack = history.length > 0 || pathIdx > 0;
  const root = useRef<HTMLDivElement>(null);
  const nav = useRef({ canNext, canBack, advance, back });
  const down = useRef<{ x: number; y: number; type: string } | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    nav.current = { canNext, canBack, advance, back };
  });
  const zoneAt = useCallback((t: Element | null, x: number): Zone => {
    if (!t || t.closest(NO_ZONE)) return "";
    if (x >= window.innerWidth / 2) return nav.current.canNext ? "next" : "";
    return nav.current.canBack ? "back" : "";
  }, []);
  const setZone = useCallback((z: Zone) => {
    const el = root.current;
    if (el && (el.dataset.zone ?? "") !== z) el.dataset.zone = z;
  }, []);
  // After a move the content under a still pointer changes, so re-read the zone.
  useEffect(() => {
    const p = pointer.current;
    if (p) setZone(zoneAt(document.elementFromPoint(p.x, p.y), p.x));
  }, [cur, revealCount, canNext, canBack, zoneAt, setZone]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer.current = { x: e.clientX, y: e.clientY };
    setZone(zoneAt(e.target as Element, e.clientX));
  };
  const onPointerLeave = () => {
    pointer.current = null;
    setZone("");
  };
  const onPointerDown = (e: React.PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY, type: e.pointerType };
  };
  const onClick = (e: React.MouseEvent) => {
    const d = down.current;
    if (!d || d.type === "touch" || e.button !== 0 || e.detail > 1) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // a drag (text selection, image drag) is not a click
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || window.getSelection()?.toString()) return;
    const z = zoneAt(e.target as Element, e.clientX);
    if (z === "next") advance();
    else if (z === "back") back();
  };

  // Touch: tapping a long scrolling page would cause accidental jumps, so phones swipe instead.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let s: { x: number; y: number; t: number } | null = null;
    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      const target = e.target as Element;
      const edge = 24; // leave the screen edges to the system's own back gesture
      s =
        e.touches.length === 1 && t.clientX > edge && t.clientX < window.innerWidth - edge && !target.closest(NO_SWIPE) && !inSideScroller(target)
          ? { x: t.clientX, y: t.clientY, t: performance.now() }
          : null;
    };
    const onEnd = (e: TouchEvent) => {
      if (!s) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - s.x;
      const dy = t.clientY - s.y;
      const quick = performance.now() - s.t < 700;
      s = null;
      if (!quick || Math.abs(dx) < 64 || Math.abs(dx) < 2 * Math.abs(dy)) return;
      if (dx < 0) {
        if (nav.current.canNext) nav.current.advance();
      } else if (nav.current.canBack) nav.current.back();
    };
    const onCancel = () => (s = null);
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onCancel, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onCancel);
    };
  }, []);

  /* ---------- keyboard: → / Enter advance, ← back ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], details summary")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        advance();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, back]);

  const contentsStage = script.stages.find((s) => s.kind === "contents" || s.chapter === "Contents");
  const nextN = nextOf(stage);
  const nextStage = nextN !== undefined ? byN.get(nextN) : undefined;
  const allBuilt = revealCount >= revealTotal;
  const nextLabel = !allBuilt
    ? `Reveal next (${revealCount + 1} of ${revealTotal})`
      : nextStage
        ? `Next: ${nextStage.chapter ?? nextStage.title}`
        : null;

  const themeVars = {
    "--cs-bg": meta.theme.bg,
    "--cs-surface": meta.theme.surface,
    "--cs-ink": meta.theme.ink,
    "--cs-soft": meta.theme.soft,
    "--cs-accent": meta.theme.accent,
    "--cs-a": meta.theme.a,
    "--cs-b": meta.theme.b,
    "--cs-c": meta.theme.c,
    "--cs-line": meta.theme.line,
  } as React.CSSProperties;

  const routeColor = (l: string) => (l === "A" ? "var(--cs-a)" : l === "B" ? "var(--cs-b)" : "var(--cs-c)");
  const stageProps: StageProps = {
    stage,
    meta,
    headingRef: heading,
    revealCount,
    onReveal: revealMore,
    onRevealAll: revealAll,
    goTo,
    chosen,
    selected,
    setSelected,
    confirm,
    routeColor,
    nextCase,
  };
  const custom = skin?.render?.(stageProps);

  return (
    <div
      ref={root}
      className={cx("ce", skin?.className)}
      style={skin?.style ? { ...themeVars, ...skin.style } : themeVars}
      data-case={meta.slug}
      data-skin={skin?.id}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      <header className="ce-head wrap">
        <h1 className="sr-only">
          {meta.company} case study: {meta.question}
        </h1>
        <TLink href={`/case-studies?study=${meta.slug}`} className="ce-back mono" label="Lab">
          <ArrowLeft size={14} aria-hidden="true" /> Case Study Lab
        </TLink>
        <p className="mono ce-id">
          {pad2(meta.n)} / 10 · {meta.company} · {meta.period}
        </p>
        <div className="ce-tools">
          {contentsStage && (
            <button type="button" className="ce-tool mono" onClick={() => goTo(contentsStage.n)}>
              <ListOrdered size={14} aria-hidden="true" /> Contents
            </button>
          )}
          <button type="button" className="ce-tool mono" onClick={reset}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>
      </header>

      {meta.status === "in-progress" && (
        <div className="wrap">
          <p className="ce-wip mono" role="note">
            In progress. This case runs on the same engine with the deck’s own text and branch structure. Its web-native layouts are still being rebuilt.
          </p>
        </div>
      )}

      {/* Route bar: the main path through the case, with your position on it. */}
      <nav className="ce-route wrap" aria-label="Case progress">
        <ol>
          {script.path.map((n, i) => {
            const s = byN.get(n)!;
            const here = n === cur || (pathIdx < 0 && n === script.hub);
            const done = pathIdx >= 0 ? i < pathIdx : script.path.indexOf(script.hub) > i;
            return (
              <li key={n} data-here={here || undefined} data-done={done || undefined}>
                <button type="button" onClick={() => goTo(n)} aria-current={here ? "step" : undefined} aria-label={`Stage ${i + 1}: ${s.chapter ?? s.title}`}>
                  <span className="ce-dot" aria-hidden="true">
                    {here && <MapPin size={15} strokeWidth={2.2} />}
                  </span>
                  {s.chapter && <span className="ce-route-l mono">{s.chapter}</span>}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mono ce-route-count" aria-live="polite">
          {pathIdx >= 0 ? `${pad2(pathIdx + 1)} / ${pad2(script.path.length)}` : `Route ${stage.kind === "branch" ? stage.letter : ""}`}
        </p>
      </nav>

      <div ref={top} className="ce-stage-wrap wrap">
        <section key={stage.n} className="ce-stage" data-kind={stage.kind} data-n={stage.n} data-dir={dir} aria-labelledby={`st-${stage.n}`}>
          <div className="ce-meta">
            {stage.kind === "source" && stage.kicker && <span className="mono">{stage.kicker}</span>}
            {stage.tag && <span className="ce-tag mono" data-tag={stage.tag}>{stage.tag}</span>}
          </div>

          {custom !== undefined ? (
            <div className="ce-body ce-custom">{custom}</div>
          ) : (
            <div className="ce-body" data-fig={stage.figures ? (stage.figures.length === 1 ? "side" : "strip") : undefined}>
              <div className="ce-main">
                <StageBody {...stageProps} />
              </div>
              {stage.figures && <StageFigures figures={stage.figures} />}
            </div>
          )}

          {stage.prompt && (
            // The question for the reader fades in last, once the stage is fully built.
            <aside className="ce-prompt" data-build={allBuilt ? "on" : "off"} aria-hidden={allBuilt ? undefined : true} inert={!allBuilt}>
              <span className="mono">Think it through</span>
              <p className="serif">{stage.prompt}</p>
            </aside>
          )}

          {stage.sources && stage.sources.length > 0 && (
            <details className="ce-sources">
              <summary className="mono">Sources ({stage.sources.length})</summary>
              <ul>
                {stage.sources.map((s, i) => (
                  <li key={i}>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-u">
                        {s.label}
                      </a>
                    ) : (
                      s.label
                    )}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>

        <div className="ce-controls">
          <button type="button" className="ce-btn ghost mono" onClick={back} disabled={history.length === 0 && pathIdx <= 0}>
            <ArrowLeft size={14} aria-hidden="true" /> Back
          </button>
          {nextLabel && stage.kind !== "choice" && (
            <MagneticButton onClick={advance} variant="solid" className="ce-next" cursor="open">
              <span className="ce-next-l">{nextLabel}</span> <ArrowRight size={14} aria-hidden="true" />
            </MagneticButton>
          )}
          {!allBuilt && (
            <button type="button" className="ce-link mono" onClick={revealAll}>
              Show all
            </button>
          )}
          <p className="sr-only" aria-live="polite">
            {said}
          </p>
          <p className="mono ce-keys" aria-hidden="true">
            <span className="ce-keys-fine">Click the right side or press → for next</span>
            <span className="ce-keys-touch">Swipe left for next, right for back</span>
          </p>
        </div>
      </div>

      <footer className="ce-foot wrap">
        <p>
          Independent educational simulation by Armaan Bhargava, built from his own case-study deck. Not affiliated with, sponsored or endorsed by {meta.company}. Reported figures cite
          the public sources listed on each stage; scenarios marked hypothetical, and the recommendations, are the author’s analysis rather than company facts.
        </p>
      </footer>
    </div>
  );
}

export function StageFigures({ figures }: { figures: Figure[] }) {
  const one = figures.length === 1;
  return (
    <div className="ce-figs">
      {figures.map((f) => (
        <figure key={f.src} className="ce-fig">
          <Image src={f.src} alt={f.alt} width={f.w} height={f.h} sizes={one ? "(max-width: 860px) 92vw, 40vw" : "(max-width: 860px) 46vw, 24vw"} priority={one} />
        </figure>
      ))}
    </div>
  );
}

const FIGURE = /^[₹+\-−]?\s?[\d][\d,.]*\s?(%|cr|crore|lakh|x|bps|stores)?$/i;

/** The stage heading. Receives focus after every move (screen readers announce the new stage). */
export function StageHeading({ stage, headingRef, routeColor, className }: Pick<StageProps, "stage" | "headingRef" | "routeColor"> & { className?: string }) {
  return (
    <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className={cx("ce-title display", className)}>
      {stage.kind === "branch" ? (
        <>
          <span className="ce-letter" style={{ background: routeColor(stage.letter) }}>
            {stage.letter}
          </span>{" "}
          {stage.title}
        </>
      ) : (
        stage.title
      )}
    </h2>
  );
}

/* ---------- Builds ----------
   Like slide animations set to "fade, on click": a stage arrives with its first piece and each
   click (right side, →, Next, swipe) fades in the next. Pages people act on (cover, contents,
   decision, closing) arrive whole. */

/** Where each piece of a branch stage sits in its build order (-1 when absent). */
export function branchUnits(s: Extract<Stage, { kind: "branch" }>) {
  const body = s.body ? 0 : -1;
  const firstPoint = s.body ? 1 : 0;
  const n = s.points?.length ?? 0;
  const calc = s.calc ? firstPoint + n : -1;
  const afterCalc = firstPoint + n + (s.calc ? 1 : 0);
  const ask = s.question || s.kpi ? afterCalc : -1;
  return { body, firstPoint, calc, ask, total: afterCalc + (ask >= 0 ? 1 : 0) };
}

/** How many clicks a stage builds over (1 = shown whole). */
export function buildTotal(s: Stage): number {
  const n =
    s.kind === "reveal" ? s.items.length
    : s.kind === "table" ? s.rows.length
    : s.kind === "steps" ? s.steps.length
    : s.kind === "summary" ? s.points.length
    : s.kind === "compare" ? (s.matrix ? s.matrix.length : s.options.length)
    : s.kind === "branch" ? branchUnits(s).total
    : 1;
  return Math.max(1, n);
}

/** Attributes for build piece `i`: a faint empty frame until the click that fades it in. */
export function build(i: number, count: number) {
  const on = i < count;
  return { "data-build": on ? "on" : "off", "data-build-i": i, "aria-hidden": on ? undefined : true, inert: !on } as const;
}

function StageBody(props: StageProps) {
  const { stage, meta, headingRef, revealCount, goTo, chosen, selected, setSelected, confirm, routeColor, nextCase } = props;
  const H = <StageHeading stage={stage} headingRef={headingRef} routeColor={routeColor} />;

  switch (stage.kind) {
    case "cover":
      return (
        <div className="ce-cover">
          <p className="mono ce-kicker">{stage.kicker}</p>
          {H}
          <p className="ce-question serif">{stage.question}</p>
          <p className="mono ce-by">Presented by Armaan Bhargava</p>
        </div>
      );
    case "contents":
      return (
        <>
          {H}
          <ol className="ce-contents">
            {stage.chapters.map((c, i) => (
              <li key={c.to}>
                <button type="button" onClick={() => goTo(c.to)}>
                  <span className="mono">{pad2(i + 1)}</span>
                  <span className="ce-contents-l">{c.label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </>
      );
    case "reveal": {
      const all = revealCount >= stage.items.length;
      return (
        <>
          {H}
          <ol className="ce-reveal">
            {stage.items.map((it, i) => (
              <li key={i} {...build(i, revealCount)}>
                <span className="mono ce-reveal-l">{it.label}</span>
                {it.value && <span className="ce-figure display">{it.value}</span>}
                <p>{it.text}</p>
              </li>
            ))}
          </ol>
          {stage.chart && revealCount >= (stage.chartAt ?? stage.items.length) && <ChartView chart={stage.chart} />}
          {all && stage.bars && <Bars bars={stage.bars} />}
          {all && stage.note && <p className="ce-note ce-fade">{stage.note}</p>}
        </>
      );
    }
    case "table":
      return (
        <>
          {H}
          <div className="ce-table-wrap">
            {/* Explicit roles keep table semantics when small screens restyle rows as blocks. */}
            <table className="ce-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  {stage.head.map((h) => (
                    <th key={h} scope="col" role="columnheader" className="mono">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {stage.rows.map((r, i) => (
                  <tr key={i} role="row" {...build(i, revealCount)}>
                    {r.map((c, j) =>
                      j === 0 ? (
                        <th key={j} scope="row" role="rowheader">
                          {c}
                        </th>
                      ) : (
                        <td key={j} role="cell" data-label={stage.head[j]}>
                          {c}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      );
    case "steps":
      return (
        <>
          {H}
          <ol className="ce-steps">
            {stage.steps.map((s, i) => (
              <li key={i} style={{ "--i": i } as React.CSSProperties} {...build(i, revealCount)}>
                <span className="display">{i + 1}</span>
                <p>{s}</p>
              </li>
            ))}
          </ol>
        </>
      );
    case "brief":
      return (
        <div className="ce-brief" data-facts={stage.facts ? "" : undefined}>
          <div className="ce-brief-copy">
            {H}
            <p className="lead">{stage.text}</p>
          </div>
          {stage.facts && <Facts title={stage.factsTitle} facts={stage.facts} note={stage.factsNote} />}
        </div>
      );
    case "choice": {
      const sel = stage.options.find((o) => o.letter === selected);
      return (
        <>
          {H}
          {stage.situation && <p className="ce-situation">{stage.situation}</p>}
          {stage.notes && stage.notes.length > 0 && (
            <ul className="ce-choice-notes">
              {stage.notes.map((x, i) =>
                /^[A-Z0-9 &/,.\-]{3,30}$/.test(x) ? (
                  <li key={i} className="mono ce-choice-label">
                    {x}
                  </li>
                ) : (
                  <li key={i}>{x}</li>
                ),
              )}
            </ul>
          )}
          <p className="mono ce-choose">Select a route</p>
          <div className="ce-options" role="group" aria-label="Options" data-layout={stage.layout ?? "list"}>
            {stage.options.map((o) => (
              <button
                key={o.letter}
                type="button"
                className="ce-option"
                aria-pressed={selected === o.letter}
                data-chosen={chosen === o.letter || undefined}
                style={{ "--route": routeColor(o.letter) } as React.CSSProperties}
                onClick={() => setSelected(selected === o.letter ? null : o.letter)}
              >
                <svg className="ce-option-path" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 20 C 40 20, 60 20, 100 20" />
                </svg>
                <span className="ce-letter">{o.letter}</span>
                {o.figure && (
                  <span className="ce-option-fig">
                    <Image src={o.figure.src} alt={o.figure.alt} width={o.figure.w} height={o.figure.h} sizes={stage.layout === "cards" ? "(max-width: 860px) 92vw, 30vw" : "160px"} />
                  </span>
                )}
                <span className="ce-option-t">{o.title}</span>
                <span className="ce-option-d">{o.detail}</span>
                {chosen === o.letter && <span className="mono ce-option-prev">Your last route</span>}
              </button>
            ))}
          </div>
          <div className="ce-confirm" data-ready={!!sel}>
            {sel ? (
              <>
                <HoldToConfirm key={sel.letter} label={`Hold to commit to route ${sel.letter}`} doneLabel="Committed" onConfirm={() => confirm(sel.letter)} />
                <button type="button" className="ce-btn mono" onClick={() => confirm(sel.letter)}>
                  Confirm route {sel.letter}
                </button>
              </>
            ) : (
              <p className="mono ce-hint">Pick a route to see what it puts at risk.</p>
            )}
            {stage.compareTo && (
              <button type="button" className="ce-link mono" onClick={() => goTo(stage.compareTo!)}>
                Compare all options
              </button>
            )}
          </div>
        </>
      );
    }
    case "branch": {
      const u = branchUnits(stage);
      return (
        <div className="ce-branch" style={{ "--route": routeColor(stage.letter) } as React.CSSProperties}>
          <p className="mono ce-kicker">Your choice · Route {stage.letter}</p>
          {H}
          <p className="ce-verdict mono" data-best={stage.best || undefined}>
            {stage.verdict}
          </p>
          {stage.body && (
            <p className="lead ce-branch-body" {...build(u.body, revealCount)}>
              {stage.body}
            </p>
          )}
          {stage.points && (
            <dl className="ce-branch-points">
              {stage.points.map((pt, i) => (
                <div key={pt.label} {...build(u.firstPoint + i, revealCount)}>
                  <dt className="mono">{pt.label}</dt>
                  <dd>{pt.text}</dd>
                </div>
              ))}
            </dl>
          )}
          {stage.calc && (
            <div className="ce-branch-calc" {...build(u.calc, revealCount)}>
              <CalcView calc={stage.calc} />
            </div>
          )}
          {(stage.question || stage.kpi) && (
            <dl className="ce-branch-dl" {...build(u.ask, revealCount)}>
              {stage.question && (
                <div>
                  <dt className="mono">Ask</dt>
                  <dd>{stage.question}</dd>
                </div>
              )}
              {stage.kpi && (
                <div>
                  <dt className="mono">Measure</dt>
                  <dd>{stage.kpi}</dd>
                </div>
              )}
            </dl>
          )}
          <div className="ce-branch-ctl">
            <button type="button" className="ce-btn mono ce-retry" onClick={() => goTo(stage.retryTo)}>
              <RotateCcw size={14} aria-hidden="true" /> Try again
            </button>
            <button type="button" className="ce-link mono" onClick={() => goTo(stage.compareTo)}>
              Compare all options
            </button>
          </div>
        </div>
      );
    }
    case "compare":
      if (stage.matrix) return <Matrix {...props} />;
      return (
        <>
          {H}
          <div className="ce-compare">
            {stage.options.map((o, i) => (
              <article
                key={o.letter}
                className="ce-col"
                data-best={o.best || undefined}
                data-chosen={chosen === o.letter || undefined}
                style={{ "--route": routeColor(o.letter) } as React.CSSProperties}
                {...build(i, revealCount)}
              >
                <header>
                  <span className="ce-letter">{o.letter}</span>
                  <h3>{o.title}</h3>
                </header>
                <div className="ce-col-tags mono">
                  {chosen === o.letter && <span>Your route</span>}
                  {o.best ? <span data-best>{o.badge ?? "Best fit for this case"}</span> : o.badge && <span>{o.badge}</span>}
                </div>
                {o.text && <p>{o.text}</p>}
                {o.kpi && <p className="mono ce-kpi">{o.kpi}</p>}
                {o.to && (
                  <button type="button" className="ce-link mono" onClick={() => goTo(o.to!)}>
                    Open route {o.letter}
                  </button>
                )}
              </article>
            ))}
          </div>
          {revealCount >= stage.options.length && stage.verdict && <p className="ce-matrix-verdict ce-fade">{stage.verdict}</p>}
          <button type="button" className="ce-btn mono ce-retry" onClick={() => goTo(stage.retryTo)}>
            <RotateCcw size={14} aria-hidden="true" /> Try again
          </button>
        </>
      );
    case "summary":
      return (
        <>
          {H}
          <ol className="ce-summary">
            {stage.points.map((p, i) => (
              <li key={i} {...build(i, revealCount)}>
                <span className="mono">{pad2(i + 1)}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </>
      );
    case "end":
      return (
        <div className="ce-end">
          <p className="mono ce-kicker">
            {meta.company} / {stage.title}
          </p>
          <h2 id={`st-${stage.n}`} ref={headingRef} tabIndex={-1} className="ce-title display">
            Thank you
          </h2>
          <p className="ce-question serif">{stage.question}</p>
          <div className="ce-end-ctl">
            <button type="button" className="ce-btn mono" onClick={() => goTo(stage.revisitTo)}>
              Revisit the scenario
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
      );
    case "source":
      return (
        <>
          {H}
          <ul className="ce-source">
            {stage.items.map((t, i) => (
              <li key={i} data-figure={FIGURE.test(t) || undefined} style={{ "--i": Math.min(i, 12) } as React.CSSProperties}>
                {t}
              </li>
            ))}
          </ul>
          {stage.links.length > 0 && (
            <div className="ce-source-links">
              {stage.links.map((l, i) => (
                <button key={i} type="button" className="ce-btn mono" onClick={() => goTo(l.to)}>
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </>
      );
  }
}

/** A desk note: the figures to have in hand before deciding. */
export function Facts({ title, facts, note }: { title?: string; facts: { label: string; value: string }[]; note?: string }) {
  return (
    <aside className="ce-facts" aria-label={title ?? "On your desk"}>
      <p className="mono ce-facts-t">{title ?? "On your desk"}</p>
      <dl>
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd className="display">{f.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="ce-facts-note">{note}</p>}
    </aside>
  );
}

/** Comparison as a grid: one row per question, one column per option. Builds row by row. */
export function Matrix({ stage, headingRef, routeColor, revealCount, goTo, chosen }: StageProps) {
  if (stage.kind !== "compare" || !stage.matrix) return null;
  const all = revealCount >= stage.matrix.length;
  return (
    <>
      <StageHeading stage={stage} headingRef={headingRef} routeColor={routeColor} />
      {stage.intro && <p className="ce-matrix-intro">{stage.intro}</p>}
      <div className="ce-table-wrap">
        <table className="ce-table ce-matrix" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" aria-hidden="true" />
              {stage.options.map((o) => (
                <th key={o.letter} scope="col" role="columnheader" style={{ "--route": routeColor(o.letter) } as React.CSSProperties} data-best={o.best || undefined} data-chosen={chosen === o.letter || undefined}>
                  <button type="button" className="ce-matrix-opt" onClick={() => o.to && goTo(o.to)} disabled={!o.to}>
                    <span className="ce-letter">{o.letter}</span>
                    <span className="ce-matrix-t">{o.title}</span>
                  </button>
                  {(o.best || chosen === o.letter) && (
                    <span className="mono ce-matrix-tag">{o.best ? "Best fit for this case" : "Your route"}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {stage.matrix.map((r, i) => (
              <tr key={r.label} role="row" {...build(i, revealCount)}>
                <th scope="row" role="rowheader" className="mono">
                  {r.label}
                </th>
                {r.cells.map((c, j) => (
                  <td key={j} role="cell" data-label={`${stage.options[j].letter} · ${stage.options[j].title}`} style={{ "--route": routeColor(stage.options[j].letter) } as React.CSSProperties}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {all && stage.verdict && <p className="ce-matrix-verdict ce-fade">{stage.verdict}</p>}
      {/* Phones hide the column headers, so the routes get their own links. */}
      <p className="ce-matrix-links">
        {stage.options.map((o) =>
          o.to ? (
            <button key={o.letter} type="button" className="ce-link mono" onClick={() => goTo(o.to!)}>
              Open route {o.letter}
            </button>
          ) : null,
        )}
      </p>
      <button type="button" className="ce-btn mono ce-retry" onClick={() => goTo(stage.retryTo)}>
        <RotateCcw size={14} aria-hidden="true" /> Try again
      </button>
    </>
  );
}

const fmtBarValue = (v: number, unit: string, dp: number) => {
  const n = Math.abs(v).toLocaleString("en-IN", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  return `${v < 0 ? "−" : ""}${unit === "%" ? `${n}%` : `₹${n} cr`}`;
};

/** Before/after bars for two reported figures. Zero line shown when a value is negative. */
export function Bars({ bars }: { bars: NonNullable<Extract<Stage, { kind: "reveal" }>["bars"]> }) {
  return (
    <div className="ce-bars">
      {bars.map((b) => {
        const vals = [b.from.value, b.to.value];
        const max = Math.max(...vals.map(Math.abs));
        const neg = vals.some((v) => v < 0);
        // both rows of a bar print with the same number of decimals
        const dp = Math.max(...vals.map((v) => (String(v).split(".")[1] ?? "").length));
        return (
          <figure key={b.label} className="ce-bar">
            <figcaption className="mono">{b.label}</figcaption>
            {[b.from, b.to].map((p, i) => {
              const w = (Math.abs(p.value) / max) * (neg ? 50 : 100);
              const style = neg
                ? ({ left: p.value < 0 ? `${50 - w}%` : "50%", width: `${w}%` } as React.CSSProperties)
                : ({ left: 0, width: `${w}%` } as React.CSSProperties);
              return (
                <div key={i} className="ce-bar-row" data-last={i === 1 || undefined}>
                  <span className="mono">{p.label}</span>
                  <span className="ce-bar-track" data-neg={neg || undefined}>
                    <span className="ce-bar-fill" data-negv={p.value < 0 || undefined} style={style} />
                  </span>
                  <span className="ce-bar-v">{fmtBarValue(p.value, b.unit, dp)}</span>
                </div>
              );
            })}
          </figure>
        );
      })}
    </div>
  );
}
