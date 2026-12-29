// Movement of episode-4 characters. Everything is a function of time alone, so any frame can be drawn on its own.
import type { Foot, Pose, V3 } from "./puppet"; import { BONE } from "./puppet";
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, k: number) => a + (b - a) * k, ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** ease with a little wind-up and a little overshoot, settles at 1 */
export const act = (a: number, b: number, t: number, over = 0.07, wind = 0.04) => { const u = clamp((t - a) / (b - a)); const s = u * u * u * (u * (u * 6 - 15) + 10); return s - wind * Math.sin(Math.PI * clamp(u / 0.3)) * (1 - u) + over * Math.sin(Math.PI * clamp((t - lerp(a, b, 0.72)) / ((b - a) * 0.75))); };
const v = (x: number, y: number, z: number): V3 => [x, y, z];
export type Gait = { speed: number; run?: number; phase?: number; arms?: number; bounce?: number; k?: number };
/** one step cycle; d = metres walked in body scale. Feet stay fixed on the ground during contact: heel first, roll, push off with the toes */
export const gait = (d: number, o: Gait): Partial<Pose> => {
  const run = o.run ?? 0, st = lerp(0.9, 1.5, run), ph = (((d / st + (o.phase ?? 0)) % 1) + 1) % 1, duty = lerp(0.62, 0.36, run), A = o.arms ?? 1, foot = (s: number): Foot => {
    const q = (ph + (s > 0 ? 0.5 : 0)) % 1, half = (st * duty) / 2, x = s * lerp(0.1, 0.075, run), g = BONE.ankle; if (q < duty) { const u = q / duty, z = lerp(half, -half, u) + 0.0, heel = lerp(0.36, 0.12, run) * (1 - ss(0, 0.16, u)), toe = ss(0.6, 1, u), pt = heel - lerp(0.72, 0.8, run) * toe, lift = heel > 0 ? 0.045 * Math.sin(heel) : 0.128 * Math.sin(-pt); return { p: v(x, g + lift, z + (toe > 0 ? 0.13 * (1 - Math.cos(pt)) : 0)), pitch: pt, yaw: s * 0.1 }; }
    const u = (q - duty) / (1 - duty), e = u * u * (3 - 2 * u), z0 = -half + 0.13 * (1 - Math.cos(lerp(0.72, 0.8, run))), z1 = half, h0 = 0.128 * Math.sin(lerp(0.72, 0.8, run)), h1 = 0.045 * Math.sin(lerp(0.36, 0.12, run)); return { p: v(x, g + lerp(h0, h1, ss(0.1, 1, u)) + lerp(0.045, 0.26, run) * Math.sin(Math.PI * u) ** 1.3 * (1 - 0.35 * u), lerp(z0, z1, e)), pitch: lerp(-lerp(0.72, 0.8, run), lerp(0.36, 0.12, run), ss(0.12, 0.92, u)) - run * 0.5 * Math.sin(Math.PI * u) * (1 - u), yaw: s * 0.1 }; };
  const c = Math.cos(2 * Math.PI * ph), s = Math.sin(2 * Math.PI * ph), c2 = Math.cos(4 * Math.PI * (ph - lerp(0.03, 0.0, run))), sw = -Math.cos(2 * Math.PI * (ph - 0.03)) * A, bob = lerp(0.016, 0.034, run) * (o.bounce ?? 1);
  // hands swing against the legs, elbows bend more when the hand comes forward
  const hand = (sd: number): V3 => { const w = sw * (sd < 0 ? 1 : -1), f = lerp(0.19, 0.27, run) * w, up = lerp(0.0, 0.09, run); return v(sd * (lerp(0.262, 0.235, run) - 0.035 * Math.max(0, w)), 0.855 + up + (w > 0 ? 0.075 : 0.022) * w * w * lerp(1, 1.5, run), lerp(0.045, 0.21, run) + f * lerp(1, 0.72, run)); };
  return { hip: lerp(0.822, 0.8, run) - bob * c2, hx: 0.017 * s * (1 - run), roll: 0.045 * s, twist: -0.13 * sw * lerp(1, 1.4, run), lean: lerp(0.035, 0.2, run), side: -0.018 * s, yaw: 0.05 * sw, pitch: lerp(0, 0.1, run) + 0.012 * c2, fl: foot(-1), fr: foot(1), hl: hand(-1), hr: hand(1), gl: { open: 0 }, gr: { open: 0 }, breathe: 0 * c };
};
/** standing still but alive: breathing, weight moving from leg to leg */
export const stand = (t: number, seed = 0): Partial<Pose> => { const b = Math.sin(t * 1.7 + seed), w = Math.sin(t * 0.43 + seed * 2.1); return { hip: 0.85 - 0.004 * Math.abs(w), hx: 0.014 * w, roll: 0.022 * w, side: -0.012 * w, breathe: b, lean: 0.012 + 0.004 * b, fl: { p: v(-0.115, BONE.ankle, 0.0), yaw: -0.2 }, fr: { p: v(0.115, BONE.ankle, 0.01), yaw: 0.2 }, hl: v(-0.262, 0.835 + 0.004 * b, 0.05), hr: v(0.262, 0.835 + 0.004 * b, 0.05) }; };
/** seated on a seat of height h (body scale) */
export const sit = (t: number, h = 0.42, seed = 0): Partial<Pose> => { const b = Math.sin(t * 1.6 + seed); return { sit: 1, hip: h + 0.115, hz: 0, lean: -0.04 + 0.006 * b, breathe: b, fl: { p: v(-0.115, BONE.ankle, 0.39), yaw: -0.12 }, fr: { p: v(0.115, BONE.ankle, 0.39), yaw: 0.12 }, hl: v(-0.13, h + 0.135, 0.31), hr: v(0.13, h + 0.135, 0.31) }; };
const isN = (x: any) => typeof x === "number";
/** blend two poses, field by field */
export const mixPose = (a: any, b: any, k: number): any => { if (k <= 0) return a; if (isN(a) && isN(b)) return lerp(a, b, k); if (Array.isArray(a) && Array.isArray(b)) return a.map((q, i) => lerp(q, b[i], k)); if (a && b && typeof a === "object" && typeof b === "object") { const o: any = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[q], y = b[q]; o[q] = x === undefined ? (isN(y) ? lerp(DEF[q] ?? 0, y, k) : y) : y === undefined ? (isN(x) ? lerp(x, DEF[q] ?? 0, k) : x) : mixPose(x, y, k); } return o; } return k < 0.5 ? a : b; };
const DEF: Record<string, number> = { hip: 0.852, k: 1 };
/** let hands and head arrive a moment after the body: blend f(t) with its own past */
export const late = (f: (t: number) => Partial<Pose>, t: number, lag = 0.05): Partial<Pose> => { const a = f(t) as any, b = f(t - lag) as any; return { ...a, hl: b.hl ?? a.hl, hr: b.hr ?? a.hr, yaw: a.yaw, tilt: b.tilt ?? a.tilt }; };

const wrapA = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export type Way = (t: number) => { x: number; z: number; /** where the body faces */ by: number; y?: number };
/** Walking on a real path: every step has a place on the floor and the foot stays exactly there until it lifts again, also when starting, turning on the spot and stopping. */
export class Walk {
  T: { t: number; f: number; v: number }[] = []; f0 = 0.31; fT = 0; fEnd = 0; D = 0.62; tE: number;
  constructor(public way: Way, public t0: number, public t1: number, public o: { k?: number; run?: number; tail?: number; feetL?: number[]; feetR?: number[] } = {}) {
    const dt = 1 / 120, K = o.k ?? 1, run = o.run ?? 0, st = lerp(0.9, 1.5, run) * K; this.D = lerp(0.62, 0.4, run); let f = this.f0, a = way(t0); this.T.push({ t: t0, f, v: 0 }); for (let t = t0 + dt; t <= t1 + 1e-6; t += dt) { const b = way(t), ds = Math.hypot(b.x - a.x, b.z - a.z), db = Math.abs(wrapA(b.by - a.by)); f += Math.hypot(ds / st, db * 0.52); this.T.push({ t, f, v: ds / dt }); a = b; }
    this.fT = f; this.fEnd = this.fT <= this.f0 + 1e-4 ? this.fT : Math.max(...[0, 1].map((s) => this.last(s))) + 0.115; this.tE = t1 + (this.fEnd - this.fT) * (o.tail ?? 0.75);
  }
  /** phase at which foot s comes down for its last stance (beside the other one, at the end point) */
  private last(s: number) { const k = Math.ceil(this.fT - this.D / 2 + s / 2 - 1e-6); return k - s / 2; }
  phase(t: number) { if (t <= this.t0) return this.f0; if (t >= this.t1) { const u = clamp((t - this.t1) / Math.max(1e-3, this.tE - this.t1)); return this.fT + (this.fEnd - this.fT) * (1 - (1 - u) ** 1.6); } const i = (t - this.t0) * 120, k = Math.min(this.T.length - 2, Math.floor(i)); return lerp(this.T[k].f, this.T[k + 1].f, clamp(i - k)); }
  private when(f: number) { if (f <= this.f0) return this.t0; if (f >= this.fT) return this.t1; let a = 0, b = this.T.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.T[m].f < f) a = m; else b = m; } return lerp(this.T[a].t, this.T[b].t, clamp((f - this.T[a].f) / (this.T[b].f - this.T[a].f || 1))); }
  /** floor place of foot s in stance k */
  private spot(s: number, k: number) { const f = k - s / 2 + this.D / 2, w = this.way(this.when(f)), K = this.o.k ?? 1, end = f >= this.fT || f <= this.f0, side = (s ? 1 : -1) * (end ? 0.115 : lerp(0.095, 0.07, this.o.run ?? 0)) * K, yaw = w.by + (s ? 1 : -1) * (end ? 0.2 : 0.1); return { x: w.x + Math.cos(w.by) * side, z: w.z - Math.sin(w.by) * side, yaw, y: w.y ?? 0 }; }
  /** ankle in body space */
  private foot(s: number, t: number): Foot {
    const run = this.o.run ?? 0, K = this.o.k ?? 1, F = this.phase(t), D = this.D, q = F + s / 2, k = Math.floor(q), u0 = q - k, A = this.spot(s, k), B = this.spot(s, k + 1), step = Math.hypot(B.x - A.x, B.z - A.z) / K, big = clamp(step / 0.7), P0 = this.spot(s, k - 1), bigIn = clamp(Math.hypot(A.x - P0.x, A.z - P0.z) / K / 0.7), toe = lerp(0.72, 0.85, run) * big, heel = lerp(0.34, 0.1, run); let pt: number, x: number, z: number, y: number, yaw: number; const up = (p: number) => (p > 0 ? 0.045 * Math.sin(p) : 0.128 * Math.sin(-p)), fwd = (p: number) => (p < 0 ? 0.128 * (1 - Math.cos(p)) : 0);
    if (u0 < D || step < 0.004) { const u = clamp(u0 / D), held = step < 0.004; pt = heel * bigIn * (1 - ss(0, 0.17, u)) - (held ? 0 : toe * ss(0.6, 1, u)); yaw = A.yaw; const f = fwd(pt) * K; x = A.x + Math.sin(yaw) * f; z = A.z + Math.cos(yaw) * f; y = A.y + up(pt) * K; }
    else { const start = k - s / 2 <= this.f0 && this.f0 < k + 1 - s / 2 ? Math.max(D, this.f0 + s / 2 - k) : D, u = clamp((u0 - start) / (1 - start)), e = u * u * (3 - 2 * u), p0 = start > D ? 0 : -toe; pt = lerp(p0, heel * big, ss(0.1, 0.92, u)) - run * 0.6 * Math.sin(Math.PI * u) * (1 - u); yaw = A.yaw + wrapA(B.yaw - A.yaw) * e; const f = fwd(p0) * K; x = lerp(A.x + Math.sin(A.yaw) * f, B.x, e); z = lerp(A.z + Math.cos(A.yaw) * f, B.z, e); y = lerp(A.y + up(p0) * K, B.y + up(heel * big) * K, ss(0.1, 1, u)) + (0.02 + lerp(0.05, 0.22, run) * big) * K * Math.sin(Math.PI * u) ** 1.2 * (1 - 0.3 * u); }
    const w = this.way(clamp(t, this.t0, this.t1)), dx = (x - w.x) / K, dz = (z - w.z) / K, c = Math.cos(w.by), n = Math.sin(w.by); return { p: [dx * c - dz * n, BONE.ankle + (y - (w.y ?? 0)) / K, dx * n + dz * c], pitch: pt, yaw: wrapA(yaw - w.by) };
  }
  /** how much of a walk it is right now (0 standing, 1 full stride) */
  amount(t: number) { const run = this.o.run ?? 0, full = lerp(0.75, 2.2, run) * (this.o.k ?? 1); let a = 0, n = 0; for (let i = -4; i <= 4; i++) { const q = t + i * 0.035; a += q <= this.t0 || q >= this.t1 ? 0 : clamp(this.T[Math.min(this.T.length - 1, Math.max(0, Math.round((q - this.t0) * 120)))].v / full); n++; } return a / n; }
  at(t: number, seed = 0): Partial<Pose> & { root: V3; by: number } {
    const w = this.way(clamp(t, this.t0, this.t1)), K = this.o.k ?? 1, run = this.o.run ?? 0, a = this.amount(t), F = this.phase(t), g = gait(F * lerp(0.9, 1.5, run), { speed: 1, run }), s = stand(t, seed), p = mixPose(s, g, a) as Partial<Pose>, busy = clamp((this.fEnd - F) * 4) * ss(this.t0, this.t0 + 0.25, t); return { ...p, hip: (p.hip ?? 0.85) - 0.012 * busy * (1 - a), fl: this.foot(0, t), fr: this.foot(1, t), root: [w.x, w.y ?? 0, w.z], by: w.by, k: K === 1 ? undefined : undefined };
  }
}
/** a path through points [time, x, z, facing], smooth start and stop between them */
export const path = (P: number[][]): Way => (t) => { if (t <= P[0][0]) return { x: P[0][1], z: P[0][2], by: P[0][3] }; for (let i = 1; i < P.length; i++) if (t < P[i][0]) { const a = P[i - 1], b = P[i], T = b[0] - a[0], u = (t - a[0]) / T, r = Math.min(0.45, 0.35 / T), k = u < r ? (u * u) / (2 * r * (1 - r)) : u > 1 - r ? 1 - ((1 - u) ** 2) / (2 * r * (1 - r)) : (u - r / 2) / (1 - r); return { x: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), by: a[3] + wrapA(b[3] - a[3]) * ss(0, 1, u) }; } const e = P[P.length - 1]; return { x: e[1], z: e[2], by: e[3] }; };
/** sitting down on a seat of height h behind the feet: k 0 standing .. 1 seated */
export const seat = (base: Partial<Pose>, k: number, t: number, h = 0.42, back = 0.36): Partial<Pose> => { const s = sit(t, h), e = clamp(k); return { ...base, sit: ss(0.55, 1, e), hip: lerp(base.hip ?? 0.85, s.hip!, e), hz: (base.hz ?? 0) - back * ss(0, 0.9, e), hx: lerp(base.hx ?? 0, 0, e), roll: lerp(base.roll ?? 0, 0, e), lean: lerp(base.lean ?? 0, s.lean!, e) + 0.62 * Math.sin(Math.PI * clamp(e)) , pitch: (base.pitch ?? 0) + 0.12 * Math.sin(Math.PI * e), breathe: s.breathe, hl: mixPose(base.hl, [s.hl![0], s.hl![1], s.hl![2] - back], ss(0.1, 0.95, e)), hr: mixPose(base.hr, [s.hr![0], s.hr![1], s.hr![2] - back], ss(0.1, 0.95, e)) }; };
