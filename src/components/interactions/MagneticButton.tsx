"use client";
import { useEffect, useRef } from "react";
import { TLink } from "./TLink";
import { Spring } from "@/lib/spring";
import { spring, intensity } from "@/lib/motion";
import { useFinePointer, useReducedMotion } from "@/hooks/useReducedMotion";
import { cx } from "@/lib/utils";

/**
 * The *outer* element (link/button) never moves: it owns the hit area, focus ring and
 * semantics. Only the visual body inside it is nudged toward the cursor on a spring.
 */
export function MagneticButton({
  href,
  onClick,
  children,
  className,
  variant = "outline",
  strength = intensity.magnetic,
  cursor,
  label,
  disabled,
  type = "button",
  ...aria
}: {
  href?: string;
  onClick?: React.MouseEventHandler;
  children: React.ReactNode;
  className?: string;
  variant?: "outline" | "solid" | "bare";
  strength?: number;
  cursor?: string;
  label?: string;
  disabled?: boolean;
  type?: "button" | "submit";
} & React.AriaAttributes) {
  const outer = useRef<HTMLElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!fine || reduced || disabled) return;
    const el = outer.current;
    const b = body.current;
    if (!el || !b) return;
    const x = new Spring(0, spring.magnetic);
    const y = new Spring(0, spring.magnetic);
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      const dt = (t - last) / 1000 || 0.016;
      last = t;
      const a = x.step(dt);
      const c = y.step(dt);
      b.style.transform = `translate3d(${x.value.toFixed(2)}px, ${y.value.toFixed(2)}px, 0)`;
      raf = a || c ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    // Listeners live on the element itself (no global pointermove), and the rect is
    // measured once on enter rather than on every move.
    let r = el.getBoundingClientRect();
    const onEnter = () => {
      b.style.transform = "translate3d(0,0,0)";
      r = el.getBoundingClientRect();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.target = (e.clientX - (r.left + r.width / 2)) * strength;
      y.target = (e.clientY - (r.top + r.height / 2)) * strength;
      kick();
    };
    const onLeave = () => {
      x.target = 0;
      y.target = 0;
      kick();
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
      b.style.transform = "";
    };
  }, [fine, reduced, strength, disabled]);

  const inner = (
    <span ref={body} className={cx("mag-body", variant !== "bare" && "btn", variant === "solid" && "solid")}>
      {children}
    </span>
  );
  const common = { className: cx("mag", className), "data-cursor": cursor, "aria-label": label, ...aria };
  if (href) {
    return /^(https?:|mailto:)/.test(href) ? (
      <a ref={outer as React.RefObject<HTMLAnchorElement>} href={href} {...common}>
        {inner}
      </a>
    ) : (
      <TLink ref={outer as React.RefObject<HTMLAnchorElement>} href={href} {...common}>
        {inner}
      </TLink>
    );
  }
  return (
    <button ref={outer as React.RefObject<HTMLButtonElement>} type={type} onClick={onClick} disabled={disabled} {...common}>
      {inner}
    </button>
  );
}
