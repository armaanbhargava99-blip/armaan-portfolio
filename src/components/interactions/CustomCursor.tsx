"use client";
import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/hooks/useReducedMotion";
import { Spring } from "@/lib/spring";
import { spring } from "@/lib/motion";
import { onScroll } from "@/lib/scroll";

/**
 * Contextual cursor ring. The native cursor always stays visible; this only adds a trailing
 * ring that labels intent when hovering something with `data-cursor="view|open|drag|explore|scroll"`.
 * Transform-only, no React state: the label text is written directly to the DOM.
 */
export function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!fine) return;
    const el = root.current!;
    const lab = text.current!;
    const x = new Spring(-100, spring.cursor);
    const y = new Spring(-100, spring.cursor);
    let raf = 0;
    let last = 0;
    let shown = false;
    let px = -1;
    let py = -1;
    let state = "";
    const setState = (v: string) => {
      if (v === state) return;
      state = v;
      el.dataset.state = v;
      if (v) lab.textContent = v;
    };
    const tick = (t: number) => {
      const dt = (t - last) / 1000 || 0.016;
      last = t;
      const a = x.step(dt);
      const b = y.step(dt);
      el.style.transform = `translate3d(${x.value.toFixed(1)}px, ${y.value.toFixed(1)}px, 0)`;
      raf = a || b ? requestAnimationFrame(tick) : 0;
    };
    const probe = (t: EventTarget | null) => {
      const hit = (t as HTMLElement | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      setState(hit?.dataset.cursor ?? "");
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      x.target = px;
      y.target = py;
      if (!shown) {
        shown = true;
        x.value = px;
        y.value = py;
        el.dataset.on = "1";
      }
      if (reduced) el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
      probe(e.target);
    };
    // content moves under a still pointer while scrolling: re-probe once per frame
    const off = onScroll(() => {
      if (px >= 0 && shown) probe(document.elementFromPoint(px, py));
    });
    const onLeave = () => {
      shown = false;
      el.dataset.on = "0";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      off();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [fine, reduced]);

  if (!fine) return null;
  return (
    <div ref={root} className="cursor" aria-hidden="true" data-on="0">
      <span className="cursor-ring" />
      <span ref={text} className="cursor-label mono" />
    </div>
  );
}
