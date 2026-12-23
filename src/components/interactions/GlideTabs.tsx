"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/utils";

export interface TabItem<T extends string> {
  id: T;
  label: React.ReactNode;
  ariaLabel?: string;
}

/**
 * Tabs. "line": each tab has its own underline that wipes out from its centre when
 * selected or hovered, like the navigation bar. "block": a single highlight glides
 * between the items.
 */
export function GlideTabs<T extends string>({
  items,
  value,
  onChange,
  variant = "line",
  className,
  label,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  variant?: "line" | "block";
  className?: string;
  label: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ x: 0, w: 0, ready: false });

  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(value)}"]`);
      if (el) setBox({ x: el.offsetLeft, w: el.offsetWidth, ready: true });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [value, items.length]);

  return (
    <div ref={wrap} role="group" aria-label={label} className={cx("glide", `glide-${variant}`, className)}>
      {variant === "block" && (
        <span
          className="glide-ind"
          aria-hidden="true"
          style={{ transform: `translateX(${box.x}px) scaleX(${box.w})`, opacity: box.ready ? 1 : 0 }}
        />
      )}
      {items.map((it) => (
        <button
          key={it.id}
          data-id={it.id}
          type="button"
          aria-pressed={it.id === value}
          aria-label={it.ariaLabel}
          className="glide-item mono"
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
