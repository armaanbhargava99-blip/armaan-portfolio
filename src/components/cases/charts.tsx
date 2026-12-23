"use client";
import { useId, useState } from "react";
import type { Calc, Chart } from "@/lib/cases/types";

/**
 * Data charts for case stages. Structure is shared; every brand skin restyles them through CSS.
 * Numbers come only from the case script (reported figures or values computed from them).
 * Animation uses transform and opacity only.
 */
export function ChartView({ chart }: { chart: Chart }) {
  switch (chart.type) {
    case "share":
      return <ShareChart chart={chart} />;
    case "count":
      return <CountChart chart={chart} />;
    case "bars":
      return <BarsChart chart={chart} />;
  }
}

function PeriodSwitch({ labels, value, onChange, label }: { labels: string[]; value: number; onChange: (i: number) => void; label: string }) {
  return (
    <div className="cc-switch" role="group" aria-label={label}>
      {labels.map((l, i) => (
        <button key={l} type="button" className="mono" aria-pressed={value === i} onClick={() => onChange(i)}>
          {l}
        </button>
      ))}
    </div>
  );
}

const fmt1 = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function ShareChart({ chart }: { chart: Extract<Chart, { type: "share" }> }) {
  const [p, setP] = useState(chart.periods.length - 1);
  const id = useId();
  const shares = chart.periods.map((x) => (x.part / x.whole) * 100);
  const v = shares[p];
  const full = Math.floor(v);
  const frac = v - full;
  return (
    <figure className="cc cc-share" aria-labelledby={id}>
      <figcaption id={id} className="mono cc-title">
        {chart.title}
      </figcaption>
      <div className="cc-share-body">
        <div className="cc-share-read">
          <PeriodSwitch labels={chart.periods.map((x) => x.label)} value={p} onChange={setP} label="Choose a year" />
          <p className="cc-big display" aria-live="polite">
            ₹{fmt1(v)}
          </p>
          <p className="cc-cap">{chart.caption}</p>
          <ol className="cc-share-list mono">
            {chart.periods.map((x, i) => (
              <li key={x.label} data-on={i === p || undefined}>
                {x.label}: {chart.unit ?? "₹"}{fmt1(shares[i])}
              </li>
            ))}
          </ol>
        </div>
        <div className="cc-grid" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => {
            const s = i < full ? 1 : i === full ? frac : 0;
            return (
              <span key={i} className="cc-cell">
                <span className="cc-cell-fill" style={{ transform: `scaleX(${s})`, transitionDelay: `${Math.min(i, 14) * 18}ms` }} />
              </span>
            );
          })}
        </div>
      </div>
      {chart.note && <p className="cc-note">{chart.note}</p>}
    </figure>
  );
}

function CountChart({ chart }: { chart: Extract<Chart, { type: "count" }> }) {
  const [p, setP] = useState(chart.periods.length - 1);
  const id = useId();
  const labels = chart.periods[0].values.map((v) => v.label);
  return (
    <figure className="cc cc-count" aria-labelledby={id}>
      <figcaption id={id} className="mono cc-title">
        {chart.title}
      </figcaption>
      <PeriodSwitch labels={chart.periods.map((x) => x.label)} value={p} onChange={setP} label="Choose a period" />
      <dl className="cc-count-rows">
        {labels.map((label, r) => {
          const max = Math.max(...chart.periods.map((x) => x.values[r].n));
          const n = chart.periods[p].values[r].n;
          const prev = chart.periods.map((x) => x.values[r].n);
          return (
            <div key={label} className="cc-count-row">
              <dt className="mono">{label}</dt>
              <dd>
                <span className="cc-glyphs" aria-hidden="true">
                  {Array.from({ length: max }, (_, i) => (
                    <span key={i} className="cc-glyph" data-on={i < n || undefined} />
                  ))}
                </span>
                <span className="cc-count-n display" aria-live="polite">
                  {n}
                </span>
                <span className="sr-only">
                  ({chart.periods.map((x, i) => `${x.label}: ${prev[i]}`).join("; ")})
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      {chart.note && <p className="cc-note">{chart.note}</p>}
    </figure>
  );
}

const fmtBar = (v: number, unit: "%" | "cr" | "n", dp: number) => {
  const n = v.toLocaleString("en-IN", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  return unit === "%" ? `${n}%` : unit === "cr" ? `₹${n} cr` : n;
};

/** Horizontal bars grown from zero (scaleX), one row per label, one bar per series. */
function BarsChart({ chart }: { chart: Extract<Chart, { type: "bars" }> }) {
  const id = useId();
  const all = chart.rows.flatMap((r) => r.values);
  const max = Math.max(...all.map(Math.abs));
  // every value in the chart prints with the same number of decimals (6.0%, not 6%)
  const dp = Math.min(2, Math.max(...all.map((v) => (String(v).split(".")[1] ?? "").length)));
  return (
    <figure className="cc cc-bars" aria-labelledby={id}>
      <figcaption id={id} className="mono cc-title">
        {chart.title}
      </figcaption>
      {chart.series && chart.series.length > 1 && (
        <ul className="cc-key mono" aria-hidden="true">
          {chart.series.map((s, i) => (
            <li key={s} data-s={i}>
              {s}
            </li>
          ))}
        </ul>
      )}
      <dl className="cc-bars-rows">
        {chart.rows.map((r, ri) => (
          <div key={r.label} className="cc-bars-row">
            <dt className="mono">{r.label}</dt>
            <dd>
              {r.values.map((v, i) => (
                <span key={i} className="cc-bars-line" data-s={i}>
                  <span className="cc-bars-track" aria-hidden="true">
                    <span className="cc-bars-fill" style={{ transform: `scaleX(${Math.abs(v) / max})`, animationDelay: `${(ri * r.values.length + i) * 90}ms` }} />
                  </span>
                  <span className="cc-bars-v">
                    {chart.series && chart.series.length > 1 && <span className="sr-only">{chart.series[i]}: </span>}
                    {fmtBar(v, chart.unit, dp)}
                  </span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      {chart.note && <p className="cc-note">{chart.note}</p>}
    </figure>
  );
}

/** A worked calculation as a ledger, with its basis (reported or assumed) stated up front. */
export function CalcView({ calc }: { calc: Calc }) {
  const id = useId();
  return (
    <figure className="cc-calc" data-basis={calc.basis} aria-labelledby={id}>
      <figcaption className="cc-calc-head">
        <span id={id} className="mono cc-calc-title">
          {calc.title}
        </span>
        <span className="mono cc-calc-basis">{calc.basis === "Illustrative" ? "Illustrative figures" : calc.basis === "Reported" ? "Reported figures" : calc.basis === "Qualitative" ? "Qualitative outcome, no figures" : "Reported and assumed figures"}</span>
      </figcaption>
      <dl className="cc-calc-lines">
        {calc.lines.map((l, i) => (
          <div key={i} data-op={l.op}>
            <dt>{l.label}</dt>
            <dd>
              {l.op && l.op !== "+" && <span className="cc-calc-op" aria-hidden="true">{l.op} </span>}
              {l.value}
            </dd>
          </div>
        ))}
      </dl>
      {calc.result && (
        <p className="cc-calc-result">
          <span>{calc.result.label}</span>
          <strong className="display">{calc.result.value}</strong>
        </p>
      )}
      {calc.note && <p className="cc-calc-note">{calc.note}</p>}
    </figure>
  );
}
