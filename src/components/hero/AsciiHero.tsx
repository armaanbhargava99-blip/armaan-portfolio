"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { onScroll as subscribeScroll } from "@/lib/scroll";

const ATLAS = " .:-=+*#%@/\\|<>_";
const RAMP = " .:-=+*#%@"; // density ramp, index 0..9
const NOISE = "/\\|<>_:.-";

function hash(i: number, t: number) {
  let x = (Math.imul(i, 374761393) + Math.imul(t, 668265263)) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/**
 * Computational typography. A grid of monospace glyphs; the word is encoded as a coverage mask.
 * Each cell has a "resolution" value: 0 = fragmented noise, 1 = crisp letterform.
 * Cursor proximity resolves cells; scrolling dissolves them back. The loop sleeps whenever
 * nothing is changing, and reduced-motion renders one static, fully resolved frame.
 */
export function AsciiHero({ text = "ARMAAN" }: { text?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const host = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    let cols = 0, rows = 0, cw = 8, chh = 15, dpr = 1;
    let cov = new Float32Array(0);
    let res = new Float32Array(0);
    let atlas: HTMLCanvasElement;
    let cwD = 0, chD = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let introStart = performance.now();
    let introDone = reduced;
    let px = -9999, py = -9999, lastMove = -1e9;
    let scrollFade = 1;
    let tick = 0;
    let lastTick = 0;
    let disposed = false;

    const family = () => getComputedStyle(document.documentElement).getPropertyValue("--font-mono") || "monospace";

    function build() {
      const width = host.clientWidth;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = width < 640 ? 5 : width < 1100 ? 7 : 9;
      const fs = cw / 0.6;
      chh = Math.round(fs * 1.12);
      cols = Math.floor(width / cw);

      // mask: draw the word big, then average-downsample into cols × rows
      const k = 4;
      const probe = document.createElement("canvas").getContext("2d")!;
      const sansFam = getComputedStyle(document.documentElement).getPropertyValue("--font-sans") || "sans-serif";
      probe.font = `700 100px ${sansFam}`;
      // portrait / narrow screens: stack the word on two lines so it keeps its scale
      const half = Math.ceil(text.length / 2);
      const lines = width < 640 ? [text.slice(0, half), text.slice(half)] : [text];
      const w100 = Math.max(...lines.map((l) => probe.measureText(l).width)) || 400;
      const fsM = ((cols * k * (lines.length > 1 ? 0.9 : 0.985)) / w100) * 100;
      const capH = fsM * 0.73;
      const lineGap = capH * 0.22;
      const Mh = Math.ceil(capH * lines.length + lineGap * (lines.length - 1) + capH * 0.22);
      rows = Math.max(8, Math.round(((Mh / k) * cw) / chh));
      const M = document.createElement("canvas");
      M.width = cols * k;
      M.height = Mh;
      const mc = M.getContext("2d")!;
      mc.fillStyle = "#000";
      mc.font = `700 ${fsM}px ${sansFam}`;
      mc.textAlign = "center";
      mc.textBaseline = "alphabetic";
      const blockH = capH * lines.length + lineGap * (lines.length - 1);
      lines.forEach((l, li) => mc.fillText(l, M.width / 2, (Mh - blockH) / 2 + capH * (li + 1) + lineGap * li));
      const S = document.createElement("canvas");
      S.width = cols;
      S.height = rows;
      const sc = S.getContext("2d", { willReadFrequently: true })!;
      sc.imageSmoothingEnabled = true;
      sc.imageSmoothingQuality = "high";
      sc.drawImage(M, 0, 0, cols, rows);
      const data = sc.getImageData(0, 0, cols, rows).data;
      cov = new Float32Array(cols * rows);
      res = new Float32Array(cols * rows);
      for (let i = 0; i < cov.length; i++) cov[i] = data[i * 4 + 3] / 255;

      cv.width = cols * cw * dpr;
      cv.height = rows * chh * dpr;
      cv.style.width = `${cols * cw}px`;
      cv.style.height = `${rows * chh}px`;

      // glyph atlas: row 0 ink, row 1 accent
      cwD = Math.round(cw * dpr);
      chD = Math.round(chh * dpr);
      atlas = document.createElement("canvas");
      atlas.width = cwD * ATLAS.length;
      atlas.height = chD * 2;
      const ac = atlas.getContext("2d")!;
      ac.font = `500 ${fs * dpr}px ${family()}`;
      ac.textBaseline = "middle";
      ac.textAlign = "center";
      for (let row = 0; row < 2; row++) {
        ac.fillStyle = row ? "#4F7061" : "#29332e";
        for (let i = 0; i < ATLAS.length; i++) ac.fillText(ATLAS[i], i * cwD + cwD / 2, row * chD + chD / 2 + dpr);
      }
      if (reduced) res.fill(1);
    }

    function frame(now: number) {
      raf = 0;
      if (!visible) {
        running = false;
        return;
      }
      if (now - lastTick > 90) {
        tick++;
        lastTick = now;
      }
      const introT = introDone ? 1 : Math.min(1, (now - introStart) / 1300);
      if (introT >= 1) introDone = true;
      const pointerLive = now - lastMove < 2200;
      const rad = Math.max(160, cols * cw * 0.16);
      let maxDiff = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      const rect = cv.getBoundingClientRect();
      const mx = px - rect.left;
      const my = py - rect.top;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const c = cov[i];
          // intro: left-to-right sweep up to the resting resolution
          let target = 0.8 * Math.min(1, Math.max(0, introT * 1.6 - (x / cols) * 0.6));
          let glint = 0;
          if (pointerLive) {
            const d = Math.hypot(x * cw + cw / 2 - mx, y * chh + chh / 2 - my) / rad;
            if (d < 1) {
              const s = 1 - d;
              target = Math.max(target, 0.8 + 0.2 * s * s * (3 - 2 * s));
              if (d < 0.22 && c > 0.3) glint = 1;
            }
          }
          if (reduced) target = 1;
          target *= scrollFade;
          const r0 = res[i];
          const r = r0 + (target - r0) * (reduced ? 1 : 0.14);
          res[i] = r;
          const diff = Math.abs(target - r);
          if (diff > maxDiff) maxDiff = diff;

          const h = r > 0.995 ? 0.5 : hash(i, tick);
          let level: number;
          let alpha: number;
          if (c > 0.1) {
            level = r * c + (1 - r) * (0.12 + h * 0.75);
            alpha = 0.3 + 0.7 * r;
          } else {
            const live = (1 - r) * 0.9;
            level = h < live * 0.55 ? 0.14 + h * 0.5 : 0;
            alpha = 0.12 + 0.45 * (1 - r);
          }
          let ci = Math.round(level * (RAMP.length - 1));
          if (c <= 0.1 && level > 0 && h > 0.5) ci = ATLAS.indexOf(NOISE[Math.floor(h * 97) % NOISE.length]);
          else if (ci > 0) ci = ATLAS.indexOf(RAMP[ci]);
          if (ci <= 0) continue;
          ctx.globalAlpha = Math.min(1, alpha);
          ctx.drawImage(atlas, ci * cwD, glint * chD, cwD, chD, x * cwD, y * chD, cwD, chD);
        }
      }
      ctx.globalAlpha = 1;
      if (!reduced && (!introDone || pointerLive || maxDiff > 0.004)) {
        raf = requestAnimationFrame(frame);
      } else running = false;
    }

    const wake = () => {
      if (!running && visible) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      lastMove = performance.now();
      if (!introDone) introDone = true; // interrupt the intro: take over immediately
      wake();
    };
    const onScroll = ({ y, vh }: { y: number; vh: number }) => {
      const next = 1 - Math.min(1, y / (vh * 0.85)) * 0.88;
      if (Math.abs(next - scrollFade) > 0.002) {
        scrollFade = next;
        wake();
      }
    };
    let resizeT = 0;
    const onResize = () => {
      window.clearTimeout(resizeT);
      resizeT = window.setTimeout(() => {
        if (disposed) return;
        build();
        introDone = true;
        res.fill(reduced ? 1 : 0.8 * scrollFade);
        wake();
      }, 120);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    io.observe(host);

    (async () => {
      try {
        await document.fonts.ready;
        await document.fonts.load("700 100px " + (getComputedStyle(document.documentElement).getPropertyValue("--font-sans") || "sans-serif"));
      } catch {}
      if (disposed) return;
      build();
      introStart = performance.now();
      wake();
    })();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    const offScroll = subscribeScroll(onScroll);
    return () => {
      offScroll();
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.clearTimeout(resizeT);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, [text, reduced]);

  return (
    <div ref={wrap} className="ascii" data-cursor="explore">
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
