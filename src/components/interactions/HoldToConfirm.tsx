"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Press-and-hold to confirm a deliberate action. Pointer *or* keyboard (hold Space / Enter).
 * Releasing early drains the fill. Never used for plain navigation.
 */
export function HoldToConfirm({
  onConfirm,
  label,
  doneLabel = "Done",
  holdMs = 900,
}: {
  onConfirm: () => void;
  label: string;
  doneLabel?: string;
  holdMs?: number;
}) {
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  const raf = useRef(0);
  const start = useRef<number | null>(null);
  const prog = useRef(0);

  const loop = useCallback(
    (t: number) => {
      if (start.current !== null) {
        prog.current = Math.min(1, (t - start.current) / holdMs);
      } else {
        prog.current = Math.max(0, prog.current - 0.06);
      }
      setP(prog.current);
      if (prog.current >= 1 && start.current !== null) {
        start.current = null;
        setDone(true);
        onConfirm();
        window.setTimeout(() => {
          setDone(false);
          prog.current = 0;
          setP(0);
        }, 1400);
        return;
      }
      if (start.current !== null || prog.current > 0) raf.current = requestAnimationFrame(loop);
    },
    [holdMs, onConfirm],
  );
  const press = () => {
    if (done) return;
    cancelAnimationFrame(raf.current);
    start.current = performance.now() - prog.current * holdMs;
    raf.current = requestAnimationFrame(loop);
  };
  const release = () => {
    start.current = null;
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <button
      type="button"
      className="hold"
      data-done={done}
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          press();
        }
      }}
      onKeyUp={(e) => (e.key === " " || e.key === "Enter") && release()}
      onBlur={release}
      aria-describedby="hold-hint"
    >
      <span className="hold-fill" style={{ transform: `scaleX(${p})` }} />
      <span className="hold-label mono">{done ? `✓ ${doneLabel}` : p > 0 ? `${Math.round(p * 100)}%` : label}</span>
      <span id="hold-hint" className="sr-only">
        Press and hold for about one second to confirm.
      </span>
      <span className="sr-only" aria-live="polite">
        {done ? doneLabel : ""}
      </span>
    </button>
  );
}
