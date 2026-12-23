"use client";
import { useEffect, useRef } from "react";

/** Adds `is-in` to the element once it enters the viewport. CSS does the animating. */
export function useInView<T extends HTMLElement>(threshold = 0.18, once = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          if (once) io.disconnect();
        } else if (!once) el.classList.remove("is-in");
      },
      { threshold, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);
  return ref;
}
