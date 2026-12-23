/**
 * ONE scroll source for the whole site.
 *
 * A single passive `scroll` + `resize` listener, coalesced to one callback per animation
 * frame. Components subscribe instead of attaching their own listeners, so every
 * scroll-linked effect reads the same `y` in the same frame (no drift between effects,
 * no duplicate layout reads, and no React state updates per frame).
 */
export interface ScrollState {
  y: number;
  vh: number;
  vw: number;
  /** 0..1 progress through the whole document. */
  progress: number;
}
type Sub = (s: ScrollState) => void;

const subs = new Set<Sub>();
const state: ScrollState = { y: 0, vh: 1, vw: 1, progress: 0 };
let raf = 0;
let bound = false;

function read() {
  state.y = window.scrollY;
  state.vh = window.innerHeight;
  state.vw = window.innerWidth;
  const max = document.documentElement.scrollHeight - state.vh;
  state.progress = max > 0 ? Math.min(1, Math.max(0, state.y / max)) : 0;
}
function flush() {
  raf = 0;
  read();
  subs.forEach((fn) => fn(state));
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(flush);
}
function bind() {
  if (bound || typeof window === "undefined") return;
  bound = true;
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

/** Subscribe; the callback fires immediately with the current state, then once per scrolled frame. */
export function onScroll(fn: Sub) {
  bind();
  subs.add(fn);
  read();
  fn(state);
  return () => {
    subs.delete(fn);
  };
}

/** Force a notification (e.g. after content height changes). */
export function refreshScroll() {
  schedule();
}

export function getScroll() {
  return state;
}
