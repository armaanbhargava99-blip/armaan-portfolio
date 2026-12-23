/**
 * Shared motion tokens. CSS mirrors these in styles/tokens.css.
 * Change here + there to retune the whole site's feel.
 */
export const duration = {
  micro: 0.2, // 150–300ms  hovers, toggles
  ui: 0.45, // 300–600ms  menus, panels
  section: 0.8, // 500–900ms  reveals
  cinematic: 1.05, // 800–1200ms route / shared-element transitions
} as const;

export const ease = {
  /** Default: confident deceleration. */
  out: "expo.out",
  inOut: "power3.inOut",
  soft: "power2.out",
  css: {
    out: "cubic-bezier(0.22, 1, 0.36, 1)",
    inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  },
} as const;

export const spring = {
  /** Magnetic buttons: soft, slightly under-damped return. */
  magnetic: { stiffness: 170, damping: 14, mass: 1 },
  /** Camera / helix smoothing: critically damped, no bounce. */
  helix: { stiffness: 90, damping: 19, mass: 1 },
  cursor: { stiffness: 260, damping: 26, mass: 1 },
} as const;

export const stagger = {
  chars: 0.018,
  lines: 0.08,
  items: 0.06,
} as const;

/** 0..1 multiplier applied to cursor-driven effects. Lower = calmer. */
export const intensity = {
  magnetic: 0.32,
  parallax: 1,
  cursorText: 1,
} as const;
