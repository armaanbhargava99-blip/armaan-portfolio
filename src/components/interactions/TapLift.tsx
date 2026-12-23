"use client";
import { useEffect } from "react";

// The four lists that lift on hover (see LIFT in home.css). Touch screens have no hover and
// iOS Safari ignores :active, so a press on one of them sets data-lift instead.
const TARGETS = ".lead-list li, .exp-board li, .cred-list > li, .lt-row";
const MIN_MS = 260; // a quick tap still shows the lift long enough to read as one

export function TapLift() {
  useEffect(() => {
    let el: HTMLElement | null = null;
    let since = 0;
    let timer = 0;

    const drop = () => {
      window.clearTimeout(timer);
      el?.removeAttribute("data-lift");
      el = null;
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      drop();
      const hit = (e.target as Element | null)?.closest<HTMLElement>(TARGETS);
      if (!hit) return;
      el = hit;
      since = performance.now();
      hit.setAttribute("data-lift", "");
    };
    const up = () => {
      if (!el) return;
      timer = window.setTimeout(drop, Math.max(0, MIN_MS - (performance.now() - since)));
    };

    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    // a press that turns into a scroll is cancelled: the item settles at once
    document.addEventListener("pointercancel", drop, { passive: true });
    return () => {
      drop();
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", drop);
    };
  }, []);
  return null;
}
