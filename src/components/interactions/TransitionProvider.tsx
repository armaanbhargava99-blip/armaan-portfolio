"use client";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ease } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface GoOptions {
  /** Origin rect of the clicked element: the curtain grows out of it (shared-element feel). */
  rect?: DOMRect;
  /** Big label shown while the curtain covers the page (e.g. "07"). */
  label?: string;
}
interface Ctx {
  go: (href: string, opts?: GoOptions) => void;
}
const TransitionCtx = createContext<Ctx>({ go: () => {} });
export const useTransitionNav = () => useContext(TransitionCtx);

/**
 * Runs `cb` once no route veil is on screen: at once if there is none. Heavy start-up work
 * (the 3D spiral) waits for this, so it never stalls the veil mid-lift. Returns a cancel function.
 */
export function afterVeil(cb: () => void): () => void {
  if (!document.documentElement.hasAttribute("data-veil")) {
    cb();
    return () => {};
  }
  window.addEventListener("veil:lifted", cb, { once: true });
  return () => window.removeEventListener("veil:lifted", cb);
}

/**
 * Route transitions. A calm paper-coloured veil rises quickly (0.34s, routes are prefetched),
 * the route changes under it, and the veil lifts as soon as the new route has rendered. Interruptible;
 * reduced motion = plain navigation.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const reduced = useReducedMotion();
  const safety = useRef<number | undefined>(undefined);

  const covered = useRef(false);
  const arrived = useRef(false);
  const lift = useCallback(() => {
    const el = curtain.current;
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.to(el, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.5,
      ease: ease.inOut,
      onComplete: () => {
        el.style.display = "none";
        busy.current = false;
        document.documentElement.removeAttribute("data-veil");
        window.dispatchEvent(new Event("veil:lifted"));
      },
    });
    gsap.to(label.current, { opacity: 0, duration: 0.18 });
  }, []);
  const finish = useCallback(() => {
    arrived.current = true;
    if (covered.current) lift();
  }, [lift]);

  const go = useCallback(
    (href: string, opts?: GoOptions) => {
      if (busy.current) return;
      const url = new URL(href, window.location.href);
      const same = url.pathname === window.location.pathname;
      if (same) {
        if (url.hash) {
          document.querySelector(url.hash)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
          history.pushState(null, "", url.hash);
        } else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        return;
      }
      if (reduced || !curtain.current) {
        router.push(href);
        return;
      }
      busy.current = true;
      covered.current = false;
      arrived.current = false;
      document.documentElement.setAttribute("data-veil", "");
      const el = curtain.current;
      const w = window.innerWidth;
      const h = window.innerHeight;
      el.style.display = "flex";
      if (label.current) {
        label.current.textContent = opts?.label ?? "";
        gsap.set(label.current, { opacity: 0, y: 16 });
      }
      let from = "inset(100% 0% 0% 0%)";
      if (opts?.rect) {
        const r = opts.rect;
        from = `inset(${r.top}px ${w - r.right}px ${h - r.bottom}px ${r.left}px)`;
      }
      gsap.fromTo(
        el,
        { clipPath: from },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.34,
          ease: ease.inOut,
          onComplete: () => {
            covered.current = true;
            router.push(href);
            if (arrived.current) lift();
          },
        },
      );
      gsap.to(label.current, { opacity: 1, y: 0, duration: 0.35, delay: 0.12, ease: ease.out });
      window.clearTimeout(safety.current);
      safety.current = window.setTimeout(() => {
        covered.current = true;
        lift();
      }, 3500);
    },
    [reduced, router, lift],
  );

  useEffect(() => {
    if (busy.current) {
      window.clearTimeout(safety.current);
      finish();
    }
  }, [pathname, finish]);

  return (
    <TransitionCtx.Provider value={{ go }}>
      {children}
      <div ref={curtain} className="curtain" aria-hidden="true">
        <span ref={label} className="curtain-label display" />
      </div>
    </TransitionCtx.Provider>
  );
}
