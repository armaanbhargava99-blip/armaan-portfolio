"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SectionId } from "@/types";
import { onScroll } from "@/lib/scroll";

function fromPath(p: string): SectionId | null {
  if (p.startsWith("/case-studies")) return "case-studies";
  return null;
}

/**
 * Current chapter (React state, changes only when the chapter changes) plus a ref-driven
 * progress element and a "solid" flag written straight to the DOM, with no per-frame renders.
 */
export function useChapter(bar: React.RefObject<HTMLElement | null>, header: React.RefObject<HTMLElement | null>) {
  const pathname = usePathname();
  const [chapter, setChapter] = useState<SectionId>("home");
  const cur = useRef<SectionId>("home");

  useEffect(() => {
    const fixed = fromPath(pathname);
    let secs: { id: SectionId; top: number }[] = [];
    const collect = () => {
      secs = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]")).map((s) => ({
        id: s.dataset.chapter as SectionId,
        top: s.getBoundingClientRect().top + window.scrollY,
      }));
    };
    collect();
    const t = window.setTimeout(collect, 500); // after fonts / images settle
    const ro = new ResizeObserver(collect);
    ro.observe(document.body);
    const off = onScroll(({ y, vh, progress }) => {
      if (bar.current) bar.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      if (header.current) header.current.dataset.solid = String(y > 24);
      let next: SectionId = fixed ?? "home";
      if (!fixed) for (const s of secs) if (s.top <= y + vh * 0.4) next = s.id;
      if (next !== cur.current) {
        cur.current = next;
        setChapter(next);
      }
    });
    return () => {
      off();
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, [pathname, bar, header]);

  return chapter;
}
