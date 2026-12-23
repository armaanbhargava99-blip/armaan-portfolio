"use client";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/content/site";
import { TLink } from "@/components/interactions/TLink";
import { pad2 } from "@/lib/utils";
import type { SectionId } from "@/types";

export function MenuOverlay({ open, onClose, activeId }: { open: boolean; onClose: () => void; activeId: SectionId }) {
  const [hover, setHover] = useState<SectionId>(activeId);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [marker, setMarker] = useState({ y: 0, h: 0 });

  // Move the glide marker to the hovered / focused row.
  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>(`[data-id="${hover}"]`);
    if (row) setMarker({ y: row.offsetTop, h: row.offsetHeight });
  }, [hover, open]);

  useEffect(() => {
    if (!open) return;
    setHover(activeId);
    lastFocus.current = document.activeElement as HTMLElement;
    document.documentElement.style.overflow = "hidden";
    const first = root.current?.querySelector<HTMLElement>("a");
    window.setTimeout(() => first?.focus(), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const f = Array.from(root.current!.querySelectorAll<HTMLElement>("a,button")).filter((x) => !x.hasAttribute("disabled"));
        const a = f[0];
        const z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus?.();
    };
  }, [open, onClose, activeId]);

  const current = nav.find((n) => n.id === hover) ?? nav[0];

  return (
    <div
      ref={root}
      className="menu"
      data-open={open}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      inert={!open}
    >
      <div className="menu-inner wrap">
        <div className="menu-top">
          <span className="mono">Index</span>
          <button type="button" className="mono menu-close" onClick={onClose}>
            Close <span aria-hidden="true">Esc</span>
          </button>
        </div>
        <div className="menu-body">
          <nav aria-label="Primary">
            <ul ref={list} className="menu-list">
              <span className="menu-marker" aria-hidden="true" style={{ transform: `translateY(${marker.y}px) scaleY(${marker.h})` }} />
              {nav.map((n, i) => (
                <li key={n.id} data-id={n.id} style={{ "--i": i } as React.CSSProperties}>
                  <TLink
                    href={n.href}
                    label={n.label}
                    className="menu-link"
                    aria-current={activeId === n.id ? "location" : undefined}
                    onMouseEnter={() => setHover(n.id)}
                    onFocus={() => setHover(n.id)}
                    onClick={onClose}
                  >
                    <span className="mono menu-num">{pad2(i + 1)} /</span>
                    <span className="menu-label display">{n.label}</span>
                    {activeId === n.id && <span className="menu-here mono">You are here</span>}
                  </TLink>
                </li>
              ))}
            </ul>
          </nav>
          <aside className="menu-preview" aria-hidden="true">
            <p className="display menu-big">{pad2(nav.indexOf(current) + 1)}</p>
            <p className="mono menu-caption">
              {pad2(nav.indexOf(current) + 1)} · {current.label}
            </p>
            <p className="serif menu-blurb">{current.blurb}</p>
          </aside>
        </div>
        <p className="mono menu-foot mute">↑ ↓ Tab to move · Enter to go · Esc to close</p>
      </div>
    </div>
  );
}
