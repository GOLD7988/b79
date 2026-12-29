// Faces of the ink figures: the same round white eyes, thick brows and thick mouth line as before, painted fresh each frame on the
// front of the head. Feelings are sets of numbers, so any two blend without a jump; speech opens the mouth inside the feeling.
import type { Look } from "./look"; import { INK, mul } from "../lib/toon"; import { name } from "./marks";
export type Face = {
  /** upper lid 0 open .. 1 closed, lower lid, eye size, pupil size, gaze */ lid: number; low: number; eye: number; pup: number; px: number; py: number;
  /** brow height, angle (+ angry, - sad), one brow higher, pulled together */ by: number; ba: number; bs: number; fr: number;
  /** mouth: width, corners, open, teeth together, skew, round */ mw: number; mc: number; mo: number; mt: number; ms: number; mr: number; sweat: number; /** blink */ shut: number; drip?: number; blush?: number; /** what the dark glasses mirror */ lens?: HTMLCanvasElement;
};
const F = (o: Partial<Face>): Face => ({ lid: 0, low: 0, eye: 0.86, pup: 1, px: 0, py: 0, by: 0, ba: 0, bs: 0, fr: 0, mw: 0.52, mc: 0.05, mo: 0, mt: 0, ms: 0, mr: 0, sweat: 0, shut: 0, ...o });
export const MOODS = {
  calm: F({ lid: 0.14 }),
  worried: F({ eye: 0.92, by: 0.6, ba: -0.95, mw: 0.62, mc: -0.85 }),
  afraid: F({ eye: 1.06, pup: 0.72, by: 1.15, ba: -1.1, mw: 0.95, mc: -0.35, mo: 0.44, mt: 1, sweat: 1 }),
  shocked: F({ eye: 1.14, pup: 0.6, by: 1.5, ba: -0.25, mw: 0.62, mo: 1.05, mr: 1 }),
  angry: F({ eye: 0.88, lid: 0.3, by: -0.7, ba: 1.25, mw: 0.85, mc: -0.8 }),
  shouting: F({ eye: 0.95, lid: 0.18, by: -0.55, ba: 1.3, mw: 1.05, mc: -0.4, mo: 1.05 }),
  sad: F({ lid: 0.3, by: 0.4, ba: -1.35, mw: 0.62, mc: -1.1, py: -0.5 }),
  relieved: F({ lid: 0.26, low: 0.24, by: 0.5, ba: -0.3, mw: 1.0, mc: 1.05, blush: 1 }),
  suspicious: F({ lid: 0.42, low: 0.18, by: -0.25, ba: 0.6, bs: 1, mw: 0.5, mc: -0.25, ms: 0.6, px: 0.55 }),
  tired: F({ lid: 0.55, by: 0.05, ba: -0.55, mw: 0.5, mc: -0.5 }),
  cold: F({ lid: 0.36, by: -0.25, ba: 0.35, mw: 0.62, mc: -0.12 }),
  smirk: F({ lid: 0.34, by: 0.15, ba: 0.3, bs: 0.7, mw: 0.85, mc: 0.75, ms: 0.8 }),
};
export type Mood = keyof typeof MOODS;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, k: number) => a + (b - a) * k, ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mixFace = (a: Face, b: Face, k: number): Face => { const o: any = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) if (q !== "lens") o[q] = lerp((a as any)[q] ?? 0, (b as any)[q] ?? 0, k); return o; };
const h1 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** feelings over time with a small overshoot, natural blinks and small eye movements; everything depends on t only */
export const feel = (keys: [number, Mood | Partial<Face>, number?][], seed = 1) => (t: number, x: Partial<Face> = {}): Face => {
  const of = (m: Mood | Partial<Face>) => (typeof m === "string" ? MOODS[m] : F(m)); let f = of(keys[0][1]);
  for (let i = 1; i < keys.length; i++) { const [a, m, d = 0.24] = keys[i]; if (t <= a) break; const u = clamp((t - a) / d), k = 1 - (1 - u) ** 3 + 0.09 * Math.sin(Math.PI * clamp((t - a) / (d * 2.2))) * (u >= 1 ? 1 : u); f = mixFace(f, of(m), k); }
  // blinks: every 2 to 4.5 s, 5 frames, never two in a row by accident
  let b = 0, at = 0.6 + 1.7 * h1(seed * 7.3); for (let i = 0; at < t + 0.2 && i < 400; i++) { const d = (t - at) / 0.075; if (d > -1 && d < 1.6) b = Math.max(b, d < 0 ? ss(-1, 0, d) : 1 - ss(0, 1.6, d)); at += 2 + 2.5 * h1(seed * 3.1 + i * 1.7); }
  // eyes rest, then move quickly
  const seg = 1.35 + 0.5 * h1(seed), n = Math.floor(t / seg), q = ss(0, 0.07, t - n * seg), g = (i: number, s: number) => (h1(i * 1.9 + seed * s) - 0.5) * 2; const gx = lerp(g(n - 1, 5.1), g(n, 5.1), q) * 0.16, gy = lerp(g(n - 1, 8.7), g(n, 8.7), q) * 0.08;
  return { ...f, px: f.px + gx, py: f.py + gy, drip: (t * 0.55 + seed * 0.37) % 1, shut: b, ...x };
};
/** speech on top of a feeling: open 0..1, wide 0..1 (ee) */
export const speak = (f: Face, open: number, wide = 0.5): Face => { const k = clamp(open * 4), mo = Math.max(f.mo * (1 - 0.5 * k), 0.12 + 0.75 * clamp(open)); return { ...f, mo: lerp(f.mo, mo, k), mt: f.mt * (1 - k), mw: lerp(f.mw, lerp(0.5, 0.92, wide) * lerp(1, f.mw / 0.6, 0.35), k), mr: lerp(f.mr, 0.55 * (1 - wide), k), mc: f.mc * (1 - 0.25 * k), by: f.by + 0.14 * k * open }; };


const INKC = INK; type P2 = [number, number];
/** features in head radii: x to the figure's left, y up */
export const drawFace = (g: CanvasRenderingContext2D, L: Look, f: Face, res: number) => {
  const k = res / 2.02; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = L.skin; g.fillRect(0, 0, res, res); g.setTransform(k, 0, 0, -k, res / 2, res / 2); g.lineCap = g.lineJoin = "round";
  const path = (p: P2[], close = false) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); }, line = (p: P2[], w: number, c = INKC) => { path(p); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }, shape = (p: P2[], c: string | null, w = 0) => { path(p, true); if (c) { g.fillStyle = c; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = INKC; g.stroke(); } }, ell = (x: number, y: number, rx: number, ry: number, c: string | null, w = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7); if (c) { g.fillStyle = c; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = INKC; g.stroke(); } };
  if (L.beard) { const P: P2[] = []; for (let i = 0; i <= 48; i++) { const a = lerp(-1.5, 1.5, i / 48), q = clamp((Math.abs(a) - 0.3) / 1.2), t = -0.25 + 0.05 * Math.cos(Math.min(Math.abs(a), 0.5) * 6.28) + 0.4 * q * q * (3 - 2 * q); P.push([Math.sin(a) * 1.02, t]); } P.push([1.1, -1.1], [-1.1, -1.1]); shape(P, L.beard, 0.09); }
  if (f.blush) for (const s of [-1, 1]) { g.globalAlpha = 0.38 * f.blush; ell(s * 0.57, -0.26, 0.17, 0.11, "#ff8f7a"); g.globalAlpha = 1; }
  /* a brim sits low on the forehead: eyes and brows move under it, so no feeling is ever hidden */ const brim = !["none", "crew", "beanie"].includes(L.hatKind), lim = brim ? 0.37 : L.long ? 0.46 : 0.53, dark = !!L.shades, X = 0.33, Y = brim ? -0.05 : 0.03, lidC = mul(L.skin, [0.88, 0.83, 0.88]);
  if (!dark) for (const s of [-1, 1]) {
    const sz = Math.min(f.eye, 1.14) * (brim ? 0.94 : 1), open = 1 - clamp(f.shut), w = 0.285 * sz, h = 0.315 * sz * open, cx = s * X, cy = Y; if (open < 0.16) { line([[cx - 0.21, cy], [cx + 0.21, cy]], 0.088); continue; }
    ell(cx, cy, w, h, "#f7f4ee"); g.save(); g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, 7); g.clip();
    ell(cx + f.px * 0.13, cy + f.py * 0.13, 0.092 * f.pup, 0.112 * f.pup * open, INKC);
    if (f.low > 0.02) { const y = cy - h + 2 * h * f.low * 0.7; shape([[cx - 0.5, y - 0.02], [cx, y + 0.04], [cx + 0.5, y - 0.02], [cx + 0.5, -0.6], [cx - 0.5, -0.6]], lidC); line([[cx - 0.5, y - 0.02], [cx - 0.15, y + 0.03], [cx + 0.15, y + 0.03], [cx + 0.5, y - 0.02]], 0.05); }
    if (f.lid > 0.02) { const y = cy + h - 2 * h * f.lid, sl = f.ba * 0.26 * ss(0.05, 0.2, f.lid), a: P2 = [cx - s * 0.5, y - sl * 0.5], b: P2 = [cx + s * 0.5, y + sl * 0.5]; shape([a, b, [b[0], 0.8], [a[0], 0.8]], lidC); line([a, b], 0.078); }
    g.restore(); ell(cx, cy, w, h, null, L.glasses ? 0 : 0.062); if (L.lash) for (const [a, l] of [[0.35, 0.15], [0.75, 0.13]]) { const c = Math.cos(a) * s, d = Math.sin(a); line([[cx + c * w, cy + d * h], [cx + c * (w + l * 0.8), cy + d * (h + l * 0.5) + 0.02]], 0.055); }
  }
  if (L.moustache) { const S = [-1, 1].map((s) => { const u = 0.08 * clamp(f.mc, -1, 1); return [[s * 0.03, -0.375], [s * 0.2, -0.365], [s * 0.4, -0.45 + u]] as P2[]; }); for (const [a, b, d] of S) { line([a, b], 0.2); line([b, d], 0.15); } for (const [a, b, d] of S) { line([a, b], 0.105, L.moustache); line([b, d], 0.055, L.moustache); } }
  if (L.glasses) { for (const s of [-1, 1]) { ell(s * X, Y, 0.345, 0.355, null, 0.07); line([[s * (X + 0.345), Y + 0.05], [s * 1.02, Y + 0.08]], 0.06); } }
  if (dark) { for (const s of [-1, 1]) { const P: P2[] = []; const n = f.lens ? 160 : 40; for (let i = 0; i < n; i++) { const q = (i / n) * 2 * Math.PI, c = Math.cos(q), d = Math.sin(q), e = 3, r = (Math.abs(c) ** e + Math.abs(d) ** e) ** (-1 / e); P.push([s * X + c * r * 0.3 * (d < 0 ? 0.94 : 1), Y + 0.01 + d * r * 0.24]); } shape(P, "#3b3559", 0.075); g.save(); path(P, true); g.clip(); shape([[s * X - 0.36, Y + 0.3], [s * X + 0.36, Y + 0.3], [s * X + 0.36, Y - 0.02], [s * X - 0.36, Y - 0.02]], "#2a2442"); if (f.lens) { const m = f.lens, h = 0.52, q = (h * m.width) / m.height; g.save(); g.translate(s * X, Y + 0.01); g.scale(1, -1); g.drawImage(m, -q / 2 - 0.012 * s, -h / 2, q, h); g.restore(); if (s > 0) { g.save(); g.scale(1, -1); name(g, X + 0.075, -(Y - 0.17), 0.021, "#c9d2f2", { sp: 0.2, a: 0.42 }); g.restore(); } g.globalAlpha = 0.09; shape([[s * X - 0.02, Y + 0.3], [s * X + 0.05, Y + 0.3], [s * X - 0.15, Y - 0.3], [s * X - 0.22, Y - 0.3]], "#cfd8ff"); g.globalAlpha = 1; } else shape([[s * X - 0.02, Y + 0.3], [s * X + 0.11, Y + 0.3], [s * X - 0.09, Y - 0.3], [s * X - 0.22, Y - 0.3]], "#8f95bd"); g.restore(); shape(P, null, 0.075); line([[s * (X + 0.29), Y + 0.13], [s * 1.02, Y + 0.12]], 0.085); } line([[-0.1, Y + 0.12], [0.1, Y + 0.12]], 0.085); }
  // mouth
  { const w = f.mw * lerp(0.34, 0.27, f.mr), o = f.mo * 0.36, y0 = (L.moustache ? -0.57 : brim ? -0.49 : -0.44) - Math.min(f.mo, 1) * 0.04, cv = f.mc * 0.13, sk = f.ms * 0.075, top: P2[] = [], bot: P2[] = []; for (let i = 0; i <= 24; i++) { const q = i / 12 - 1, r = lerp(Math.sqrt(Math.max(0, 1 - q * q)), 1 - q ** 8, f.mt), b = y0 - cv * (0.45 - q * q) + sk * q, x = q * w + 0.04 * f.ms; top.push([x, b + o * lerp(lerp(0.34, 0.5, f.mr) * (1 - clamp(f.mc) * 0.8), 0.72, f.mt) * r]); bot.push([x, b - o * lerp(lerp(1, 0.75, f.mr), 0.78, f.mt) * r]); }
    if (o < 0.03) { line(top, L.lips ? 0.085 : 0.094, INKC); if (L.lips) line(top.slice(5, 20), 0.05, L.lips); }
    else { const P = [...top, ...bot.slice().reverse()]; shape(P, f.mt > 0.5 ? "#f7f4ee" : "#6b1626"); g.save(); path(P, true); g.clip(); if (f.mt > 0.5) { line(top.map(([x, y], i) => [x, (y + bot[i][1]) / 2] as P2), 0.032); for (let i = 4; i < 24; i += 4) line([top[i], bot[i]], 0.028); } else { ell(0.04 * f.ms, y0 - o * 1.0, w * 0.62, o * 0.46, "#ee6f77"); shape([...top, ...top.slice().reverse().map(([x, y]) => [x, y - Math.min(0.11, o * 0.3)] as P2)], "#ffffff"); } g.restore(); shape(P, null, 0.08); if (L.lips && f.mt < 0.5) line(bot.slice(4, 21), 0.035, L.lips); } }
  // brows last: thick at the nose, thin outside
  for (const s of [-1, 1]) { const y1 = Y + (dark ? 0.37 : 0.39) + f.by * 0.072 + (f.eye - 0.86) * 0.22 + s * f.bs * 0.05, y = Math.min(y1, lim - Math.max(-f.ba * 0.105, f.ba * 0.055 - 0.02, 0.02)), a: P2 = [s * 0.13, y - f.ba * 0.105], b: P2 = [s * 0.53, y + f.ba * 0.055 - 0.02], m: P2 = [s * 0.34, y + 0.03 + 0.02 * Math.max(0, f.by)], T = L.lash ? 0.7 : 1, P: P2[] = [], Q: P2[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14, x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], v = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1], r = T * lerp(0.07, 0.04, t) * Math.sqrt(Math.min(1, 0.35 + t * 9, 0.35 + (1 - t) * 9)); P.push([x, v + r]); Q.push([x, v - r]); } shape([...P, ...Q.reverse()], INKC, 0.012); }
  if (f.sweat > 0.05) for (const [x, y0, ph] of [[0.72, 0.36, 0], [-0.74, 0.2, 0.5]]) { const q = ((f.drip ?? 0) + ph) % 1, y = y0 - 0.55 * q * q, r = 0.105 * f.sweat * Math.min(1, q * 5) * (1 - Math.max(0, q - 0.8) * 5); if (r > 0.035) shape([[x, y + r * 2.1] as P2, ...Array.from({ length: 17 }, (_, i) => { const a = 0.35 - (i / 16) * (Math.PI + 0.7); return [x + Math.cos(a) * r, y - 0.1 * r + Math.sin(a) * r] as P2; })], "#9fdcff", Math.min(0.05, r * 0.5)); }
};
