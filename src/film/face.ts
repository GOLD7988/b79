// Named moods; every parameter blends, so a face melts from one expression into the next.
import type { Face } from "./rig";
import { blink, lerp, ss } from "./util";
const M: Record<string, Partial<Face>> = {
  neutral: { brow: 0.15, w: 0.5, curve: 0.1 }, smile: { brow: 0.4, w: 0.95, curve: 1 }, grin: { brow: 0.55, open: 0.6, w: 1.15, curve: 1 },
  laugh: { happy: 1, brow: 0.7, open: 1.05, w: 1.2, curve: 1 }, bliss: { happy: 1, brow: 0.5, w: 1.05, curve: 1 }, proud: { lid: 0.42, brow: 0.5, tilt: -0.15, w: 1.05, curve: 1, skew: 0.2 },
  puzzled: { brow: 0.4, tilt: 0.35, asym: 0.9, w: 0.45, curve: -0.5, skew: 0.4 }, think: { brow: 0.45, tilt: 0.2, asym: 0.6, w: 0.4, curve: -0.2, skew: 0.5, py: 0.9, px: 0.5 },
  worry: { eye: 0.8, brow: 0.7, tilt: 1, open: 0.32, w: 0.7, curve: -0.9, sweat: 1 }, uneasy: { eye: 0.75, brow: 0.5, tilt: 0.8, w: 0.7, curve: -0.8, sweat: 0.6 },
  shock: { eye: 1, brow: 1.1, tilt: 0.4, open: 1.05, w: 0.72 }, scream: { eye: 1.12, brow: 1.2, tilt: 1, open: 1.5, w: 1.05, curve: -0.2, sweat: 1 }, stunned: { eye: 1, brow: 0.9, tilt: 0.25, w: 0.5, curve: -0.1 },
  grit: { eye: 0.62, lid: 0.12, brow: -0.5, tilt: -1.15, open: 0.62, w: 1.1, teeth: 1, sweat: 1 }, focus: { eye: 0.55, lid: 0.18, brow: -0.55, tilt: -1.2, w: 0.75, curve: 0.25, skew: 0.35 },
  smirk: { lid: 0.3, brow: 0.15, tilt: -0.5, asym: 0.75, w: 0.95, curve: 0.95, skew: 0.6 }, guilty: { eye: 0.85, brow: 0.8, tilt: 1.1, open: 0.5, w: 1.1, curve: 0.1, teeth: 1, sweat: 1 },
  calm: { lid: 0.12, brow: 0.1, w: 0.5, curve: 0.05 }, read: { lid: 0.3, brow: -0.05, tilt: -0.2, w: 0.42, py: -0.7 }, tired: { lid: 0.5, brow: 0.15, tilt: 0.55, w: 0.5, curve: -0.5 }, sad: { lid: 0.25, brow: 0.45, tilt: 1, w: 0.62, curve: -1, py: -0.3 }, notice: { eye: 0.75, brow: 0.7, tilt: 0.1, w: 0.42, open: 0.12 }, awe: { eye: 1, brow: 1.05, tilt: 0.35, open: 0.5, w: 0.5 }, fear: { eye: 1.08, brow: 1, tilt: 1.1, open: 0.42, w: 0.8, curve: -0.7 }, serious: { eye: 0.35, lid: 0.15, brow: -0.15, tilt: -0.55, w: 0.6, curve: -0.25 },
  sleep: { lid: 1, brow: 0.1, tilt: 0.3, open: 0.4, w: 0.42 }, bite: { eye: 0, brow: 0.3, open: 1.0, w: 0.85, happy: 0 }, idea: { eye: 0.85, brow: 1.2, tilt: -0.1, open: 0.75, w: 1.05, curve: 1 },
};
const K: (keyof Face)[] = ["lid", "eye", "px", "py", "brow", "tilt", "open", "w", "curve", "happy", "teeth", "sweat", "asym", "skew"];
export type Mood = [number, keyof typeof M | string, number?];
export const moods = (keys: Mood[], seed = 1, D = 0.17) => (t: number, o: Partial<Face> = {}): Face => {
  const f = {} as Record<string, number>;
  for (const k of K) f[k] = M[keys[0][1]][k] ?? 0;
  for (const [t0, m, d] of keys.slice(1)) { const a = ss(t0, t0 + (d ?? D), t); if (a > 0) for (const k of K) f[k] = lerp(f[k], M[m][k] ?? 0, a); }
  // a blink hides each expression change, plus irregular ones in between
  let b = blink(t + seed * 3.1, seed); for (const [t0] of keys.slice(1)) b = Math.max(b, 0.75 * Math.max(0, 1 - Math.abs(t - t0 - 0.03) / 0.07));
  if (f.eye < 0.95) f.lid = Math.max(f.lid, b); if (f.open > 0.2 && f.teeth < 0.5) f.open += 0.05 * Math.sin(t * 17 + seed);
  f.drip = (t * 0.9 + seed * 0.37) % 1;
  return { ...(f as unknown as Face), ...o };
};
