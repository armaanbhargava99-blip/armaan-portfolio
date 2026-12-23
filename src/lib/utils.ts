export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const pad2 = (n: number) => String(n).padStart(2, "0");
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
