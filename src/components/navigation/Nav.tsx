"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { nav } from "@/content/site";
import { profile } from "@/content/profile";
import { useChapter } from "@/hooks/useChapter";
import { TLink } from "@/components/interactions/TLink";
import { MagneticButton } from "@/components/interactions/MagneticButton";
import { MenuOverlay } from "./MenuOverlay";

const primary = nav.filter((n) => n.id !== "home");

export function Nav() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const chapter = useChapter(bar, header);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header ref={header} className="nav" data-solid="false">
        <TLink href="/" className="nav-mark" aria-label={`${profile.name}, home`}>
          <span className="nav-mark-dot" aria-hidden="true" />
          {profile.wordmark}
        </TLink>
        <nav className="nav-links" aria-label="Primary">
          <ul>
            {primary.map((n) => (
              <li key={n.id}>
                <TLink href={n.href} label={n.label} className="nav-link mono" aria-current={chapter === n.id ? "true" : undefined}>
                  {n.label}
                </TLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-right">
          <MagneticButton variant="bare" className="nav-menu" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
            <span className="mono">Menu</span>
            <span className="nav-burger" aria-hidden="true">
              <i />
              <i />
            </span>
          </MagneticButton>
        </div>
        <div ref={bar} className="nav-progress" aria-hidden="true" />
      </header>
      <MenuOverlay open={open} onClose={() => setOpen(false)} activeId={chapter} />
    </>
  );
}
