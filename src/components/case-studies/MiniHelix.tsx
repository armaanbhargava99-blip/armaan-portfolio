import { cases } from "@/content/cases";
import { labLooks, moreLook } from "@/content/cases/lab";
import { pad2 } from "@/lib/utils";

/*
 * Same turn per card and proportions as the Lab's 3D spiral (SPIRAL in SpiralScene),
 * kept here so this file doesn't import three.js.
 */
const D_THETA = 0.9;
const W = 84;
const H = 47;
const R = 102;
const RISE = 25;
const BASE = 340;
/** Lift of the far side: drawn as if seen from a little above. */
const ELEV = 14;
/** The card drawn front and centre. */
const FOCUS = 2;
/** Pillar half-width, and how far it runs past the first and last card. */
const P = 7;
const OVER = 22;

const pos = (t: number) => {
  const phi = (t - FOCUS) * D_THETA;
  const z = Math.cos(phi); // 1 = facing the viewer, -1 = far side
  return { x: Math.sin(phi) * R, y: BASE - t * RISE - (1 - z) * ELEV, z };
};
/** Height of the pillar's axis level with card t (the axis sits midway in depth). */
const axisY = (t: number) => BASE - t * RISE - ELEV;

/**
 * Static drawing of the Lab spiral for the homepage: eleven cards held on arms round a central
 * pillar. Cards facing the viewer show their snapshot side (drawn as the case's colours with its
 * number); cards on the far side show their colour side. The dashed card at the top is "more to come".
 */
export function MiniHelix() {
  const items = [
    ...cases.map((c, i) => {
      const look = labLooks[c.slug] ?? moreLook;
      return { i, n: pad2(c.n), label: `${pad2(c.n)} ${c.company}`, look, swatches: [look.ink, c.theme.b, c.theme.c, look.soft], more: false };
    }),
    { i: cases.length, n: "+", label: "More to come", look: moreLook, swatches: [moreLook.ink, "#9b6250", moreLook.line, moreLook.soft], more: true },
  ].map((it) => ({ ...it, ...pos(it.i) }));
  type Item = (typeof items)[number];

  const arm = (t: Item) => <line key={`a${t.i}`} x1={Math.sign(t.x) * P} y1={axisY(t.i)} x2={t.x} y2={t.y} stroke="var(--c-slate)" strokeWidth="1" />;

  const card = (t: Item) => {
    const near = (t.z + 1) / 2; // 0 far .. 1 near
    const s = 0.72 + 0.28 * near;
    const w = Math.max(1.5, W * s * Math.abs(t.z));
    const h = H * s;
    const x = t.x - w / 2;
    const y = t.y - h / 2;
    const facing = t.z >= 0;
    let face: React.ReactNode;
    if (t.more && facing) {
      face = <rect x={x} y={y} width={w} height={h} fill="var(--c-ivory)" stroke="var(--c-slate)" strokeWidth="0.75" strokeDasharray="3 2.5" />;
    } else if (facing) {
      face = (
        <>
          <rect x={x} y={y} width={w} height={h} fill={t.look.bg} stroke="var(--c-slate)" strokeWidth="0.75" />
          <rect x={x + 0.4} y={y + 0.4} width={w - 0.8} height={Math.max(2, h * 0.13)} fill={t.look.accent} />
          {w > 24 && (
            <text x={x + 5 * s} y={y + h * 0.13 + 11 * s} fontSize={(9 * s).toFixed(1)} fill={t.look.ink} fontFamily="var(--font-mono)" style={{ fontVariantNumeric: "slashed-zero" }}>
              {t.n}
            </text>
          )}
        </>
      );
    } else {
      // the colour side: the accent field beside a column of the case's other colours
      const pad = Math.min(w, h) * 0.07;
      const fw = (w - 2 * pad) * 0.58;
      const cw = w - 3 * pad - fw;
      const ch = (h - 2 * pad - 1.5 * pad) / 4;
      face = (
        <>
          <rect x={x} y={y} width={w} height={h} fill={t.look.bg} stroke="var(--c-line)" strokeWidth="0.75" />
          <rect x={x + pad} y={y + pad} width={fw} height={h - 2 * pad} fill={t.look.accent} />
          {cw > 1 && t.swatches.map((c, k) => <rect key={k} x={x + 2 * pad + fw} y={y + pad + k * (ch + pad * 0.5)} width={cw} height={ch} fill={c} />)}
        </>
      );
    }
    return (
      <g key={t.i}>
        {/* opaque backing: a faded card hides what passes behind it */}
        <rect x={x} y={y} width={w} height={h} fill="var(--bg)" />
        <g opacity={(0.45 + 0.55 * near).toFixed(2)}>{face}</g>
        {t.more && (
          <text x={x + w + 8} y={t.y + 3} fontSize="9" fill="var(--c-slate)" fontFamily="var(--font-mono)">
            More to come
          </text>
        )}
        <title>{t.label}</title>
      </g>
    );
  };

  const sorted = [...items].sort((p, q) => p.z - q.z);
  const behind = sorted.filter((t) => t.z < 0);
  const before = sorted.filter((t) => t.z >= 0);
  const top = axisY(items.length - 1) - OVER;
  const bottom = axisY(0) + OVER;

  return (
    <svg viewBox="-200 22 400 340" className="mini-helix" role="img" aria-label="Drawing of the Case Study Lab: eleven cards held on arms round a central pillar, the top one marked more to come">
      {behind.map((t) => [card(t), arm(t)])}
      {/* the pillar: shaft with a shaded side, base and cap */}
      <rect x={-P} y={top} width={2 * P} height={bottom - top} fill="#ebe5d8" />
      <rect x={P * 0.25} y={top} width={P * 0.75} height={bottom - top} fill="#ddd5c6" />
      <rect x={-P * 1.5} y={bottom - 2} width={P * 3} height={6} fill="#ddd5c6" />
      <rect x={-P * 1.5} y={top - 4} width={P * 3} height={5} fill="#ddd5c6" />
      {before.map((t) => [arm(t), card(t)])}
    </svg>
  );
}
