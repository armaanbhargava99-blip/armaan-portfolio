"use client";
import { useId, useState } from "react";
import { testimonial as t } from "@/content/credentials";

/** Short exact quotation; the full recommendation expands in place. */
export function Testimonial() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <figure className="testi" data-open={open}>
      <blockquote className="serif testi-q">
        <p className="hang">“{t.short}”</p>
      </blockquote>
      <div id={id} className="testi-full" hidden={!open}>
        <p className="hang">“{t.full}”</p>
      </div>
      <figcaption className="testi-cap">
        <span className="testi-name">{t.name}</span>
        <span className="mono mute">
          {t.organisation} · {t.context}, {t.date}
        </span>
      </figcaption>
      <button type="button" className="testi-btn mono link-u" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {open ? "Show less" : "Read the full recommendation"}
      </button>
    </figure>
  );
}
