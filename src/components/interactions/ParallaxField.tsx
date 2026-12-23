"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Spring } from "@/lib/spring";
import { spring } from "@/lib/motion";
import { onScroll as subscribeScroll } from "@/lib/scroll";

/**
 * Layered depth: children carrying `data-depth="0.2"` drift at different rates with the pointer
 * (and gently with scroll). Foreground > midground > background. Pauses off-screen.
 */
export function ParallaxField({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]"));
    const mx = new Spring(0, spring.helix);
    const my = new Spring(0, spring.helix);
    let visible = false;
    let raf = 0;
    let last = 0;
    let scrollP = 0;
    const apply = () => {
      for (const l of layers) {
        const d = parseFloat(l.dataset.depth || "0");
        l.style.transform = `translate3d(${(mx.value * d * 46).toFixed(2)}px, ${(my.value * d * 30 + scrollP * d * -90).toFixed(2)}px, 0)`;
      }
    };
    const tick = (t: number) => {
      const dt = (t - last) / 1000 || 0.016;
      last = t;
      const a = mx.step(dt);
      const b = my.step(dt);
      apply();
      raf = a || b ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      const r = el.getBoundingClientRect();
      mx.target = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my.target = ((e.clientY - r.top) / r.height - 0.5) * 2;
      kick();
    };
    const off = subscribeScroll(() => {
      if (!visible) return;
      const r = el.getBoundingClientRect();
      scrollP = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      apply();
    });
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      off();
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
