// Characters as real skeletons: joints live in 3D, are posed every frame (IK legs, swinging torso, turning head),
// then projected on the camera axes and drawn as flat 2D ink cartoons. Any angle works, so the camera can orbit.
import * as THREE from "three";
import { Pen, blobPts, headBlob, taper, thickAngle, mul, INK } from "../lib/toon";
import { clamp, lerp } from "./util";

type P2 = [number, number];
export type Face = { lid: number; eye: number; px: number; py: number; brow: number; tilt: number; open: number; w: number; curve: number; happy?: number; teeth?: number; sweat?: number; asym?: number; skew?: number; drip?: number; wink?: number };
export type Look = { shirt: string; shirtSh: string; stripe: string; shoe: string; bike: string; skin: string; hat: string; hatKind: "helmet" | "cap" | "none"; hair: string; scarf?: string; flag?: string; seed: number };
export type Pose = {
  crank: number; wheel: number; steer: number; roll: number; lean: number; sway: number; bob: number; wheelie: number;
  yaw: number; pitch: number; tilt: number; face: Face; hatOn: boolean; wind: number; t: number; foot: number; point: number;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const pill = (a: P2, b: P2, ra: number, rb: number, n = 14): P2[] => {
  const th = Math.atan2(b[1] - a[1], b[0] - a[0]), o: P2[] = [];
  for (let i = 0; i <= n; i++) { const k = th + Math.PI / 2 + (Math.PI * i) / n; o.push([a[0] + ra * Math.cos(k), a[1] + ra * Math.sin(k)]); }
  for (let i = 0; i <= n; i++) { const k = th - Math.PI / 2 + (Math.PI * i) / n; o.push([b[0] + rb * Math.cos(k), b[1] + rb * Math.sin(k)]); }
  return o;
};
export const bez = (a: THREE.Vector3, k: THREE.Vector3, b: THREE.Vector3, n = 12) => new THREE.QuadraticBezierCurve3(a, k.clone().multiplyScalar(2).sub(a.clone().add(b).multiplyScalar(0.5)), b).getPoints(n);

export type HeadLook = { skin: string; hat: string; hatKind: "helmet" | "cap" | "pilot" | "beanie" | "none"; hair: string; seed: number; moustache?: string; long?: boolean; bun?: boolean; glasses?: boolean; headset?: boolean; noMic?: boolean; beard?: string; bald?: boolean; neat?: boolean };
/** features sit on the head sphere and slide round it as the head turns */
export const drawHead = (p: Pen, c: P2, R: number, B: { f: THREE.Vector3; s: THREE.Vector3; u: THREE.Vector3 }, cam: { r: THREE.Vector3; u: THREE.Vector3; back: THREE.Vector3 },
  L: HeadLook, F: Face, hatOn: boolean, light: number, wind: number) => {
  const at = (a: number, b: number, k = 1) => {
    const d = B.f.clone().multiplyScalar(Math.cos(a) * Math.cos(b)).addScaledVector(B.s, Math.sin(a) * Math.cos(b)).addScaledVector(B.u, Math.sin(b));
    const x = d.dot(cam.r), y = d.dot(cam.u);
    return { x: c[0] + x * R * k, y: c[1] - y * R * 0.95 * k, z: d.dot(cam.back), kx: Math.sqrt(Math.max(0, 1 - x * x)) };
  };
  const u = R / 50, up2 = Math.atan2(B.u.dot(cam.r), B.u.dot(cam.u)), front = B.f.dot(cam.back), fx = B.f.dot(cam.r);
  const H = { ...headBlob(L.seed, R, 0), asym: 0.03 * Math.sign(fx), rot: up2 };
  const hp = blobPts(c[0], c[1], H), ow = 5 * u, thick = thickAngle(light);
  /** 2D point in the head's own screen frame (x right, y up, in head radii) */
  const loc = (x: number, y: number): P2 => [c[0] + R * (x * Math.cos(up2) + y * Math.sin(up2)), c[1] - R * (y * Math.cos(up2) - x * Math.sin(up2))];
  const smooth = (pts: P2[], n = 6): P2[] => { const o: P2[] = [], m = pts.length; for (let i = 0; i < m; i++) { const [p0, p1, p2, p3] = [pts[(i + m - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, q = (k: 0 | 1) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3); o.push([q(0), q(1)]); } } return o; };
  const visor = (col: string, lo = 0.47, out = 1.42, hi = 0.62) => {
    const inn: P2[] = [], o: P2[] = [];
    for (let i = -10; i <= 10; i++) { const k = i / 10, a = k * 0.82, q = at(a, hi, 1.03), w = at(a * 0.9, lerp(lo, hi, Math.abs(k) ** 4), 1.03 + (out - 1.03) * Math.sqrt(1 - k ** 4)); inn.push([q.x, q.y]); o.push([w.x, w.y]); }
    p.poly([...inn, ...o.reverse()], col, 4 * u);
  };
  const dome = (b0: number, k: number, col: string, bangs: number) => {
    const rim: P2[] = [];
    const N = 60, loop = Array.from({ length: N }, (_, i) => at((i / N) * Math.PI * 2, b0 + (bangs ? (L.neat ? 0.055 * Math.sin((i / N) * Math.PI * 2 * 3 + 0.9) + 0.02 * Math.sin((i / N) * Math.PI * 2 * 9) : 0.07 * Math.sin((i / N) * Math.PI * 2 * 11)) : 0), k));
    const st = loop.findIndex((q, i) => q.z > 0 && loop[(i + N - 1) % N].z <= 0); if (st < 0) return [];
    for (let i = 0; i < N && loop[(st + i) % N].z > 0; i++) { const q = loop[(st + i) % N]; rim.push([q.x, q.y]); }
    if (rim.length < 3) return [];
    const l = rim[0], r = rim[rim.length - 1], a0 = Math.atan2(l[1] - c[1], l[0] - c[0]), a1 = Math.atan2(r[1] - c[1], r[0] - c[0]), mod = (x: number) => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const pos = mod(a1 - a0), sweep = mod(up2 - Math.PI / 2 - a0) < pos ? pos : pos - 2 * Math.PI; // go over the crown
    const arc: P2[] = [];
    for (let i = 1; i < 26; i++) { const a = a0 + (sweep * i) / 26, up = Math.max(0, -Math.sin(a - up2)); const rr = R * k * (1 + (bangs ? 0.05 * wind * Math.sin(i * 1.3 + wind * 9) * up : 0.03 * up)); arc.push([c[0] + rr * Math.cos(a), c[1] + rr * 0.95 * Math.sin(a)]); }
    const pts = [l, ...arc, r, ...rim.slice(1, -1).reverse()];
    p.shadedFill(pts, col, mul(col, [0.6, 0.58, 0.72]), light, R, 0.35);
    return pts;
  };
  const hat = hatOn ? L.hatKind : "none", hairSh = mul(L.hair, [0.62, 0.58, 0.7]);
  if (L.long) { const pts = smooth([loc(-1.1, 0.35), loc(-0.7, 0.98), loc(0, 1.12), loc(0.7, 0.98), loc(1.1, 0.35), loc(1.2, -0.45), loc(0.95, -1.18), loc(0, -1.05), loc(-0.95, -1.18), loc(-1.2, -0.45)]); p.shadedFill(pts, L.hair, hairSh, light, R * 1.2, 0.35); p.inkRing(pts, ow, thick); }
  if (L.bun) { const q = loc(-0.25 * fx, 1.16); p.ell(q[0], q[1], R * 0.36, R * 0.33, L.hair, ow * 0.9); }
  if ((hat === "helmet" || hat === "cap") && front < -0.1) visor(mul(L.hat, [0.75, 0.75, 0.8]));
  /** headphones: whatever lies beyond the head's outline plane is drawn before the head, so the band goes round it instead of across the face */
  const phones = (far: boolean) => {
    const run: P2[][] = [[]]; for (let i = 0; i <= 40; i++) { const q = at(Math.PI / 2, lerp(-0.05, Math.PI + 0.05, i / 40), 1.12); if (far ? q.z < 0.03 : q.z >= 0) run[run.length - 1].push([q.x, q.y]); else if (run[run.length - 1].length) run.push([]); }
    for (const w of [[9, INK], [4, "#59658a"]] as [number, string][]) for (const r of run) if (r.length > 1) p.stroke(r, w[0] * u, w[1]);
    for (const k of [-1, 1]) { const q = at(k * 1.5, -0.02, 1.02); if (far !== q.z < -0.03) continue; p.ell(q.x, q.y, 11 * u * clamp(1 - Math.abs(q.z) * 0.1 + 0.05, 0.5, 1), 15 * u, "#ff5a3c", 4 * u); }
  };
  if (L.headset) phones(true);
  p.shadedFill(hp, L.skin, mul(L.skin, [0.8, 0.74, 0.84]), light, R, 0.4);
  const backHair = () => p.clip(hp, () => { const b0 = L.long ? -1.4 : -0.82, side = (b: number) => (L.long ? 1.3 : 1.34 + 0.62 * clamp(-b / 0.62) ** 1.6), row = (k: number) => Array.from({ length: 13 }, (_, j) => { void k; const b = b0 + (j * (1.18 - b0)) / 12, s = side(b); return at(lerp(s, 2 * Math.PI - s, Math.min(k, 1)), b); }); for (let i = 0; i < 30; i++) { const e0 = row(i / 30), e1 = row((i + 1.1) / 30); for (let j = 0; j < 12; j++) { const q = [e0[j], e1[j], e1[Math.min(12, j + 1)], e0[Math.min(12, j + 1)]]; if (q.every((v) => v.z > -0.12)) { const pts = q.map((v) => [v.x, v.y] as P2); p.poly(pts, L.hair, 0); p.stroke([...pts, pts[0]], 0.9 * u, L.hair); } } } });
  if (!L.bald) backHair();
  const eyeAt: { q: ReturnType<typeof at>; s: number; kx: number }[] = [];
  p.clip(hp, () => {
    if (L.beard) { // jaw hair as a patch on the sphere: complete from the front, three-quarter and side
      const top = (a: number) => { const x = Math.abs(a); const k = clamp((x - 0.3) / 1.2); return -0.25 + 0.05 * Math.cos(Math.min(x, 0.5) * 6.28) + 0.4 * k * k * (3 - 2 * k); }, cells: P2[][] = [];
      for (let i = -24; i < 24; i++) for (let j = 0; j < 9; j++) { const a0 = (i / 24) * 1.5, a1 = ((i + 1) / 24) * 1.5, b = (a: number, n: number) => lerp(top(a), -1.45, n / 9), q = [at(a0, b(a0, j)), at(a1, b(a1, j)), at(a1, b(a1, j + 1)), at(a0, b(a0, j + 1))]; if (q.every((v) => v.z > -0.14)) cells.push(q.map((v) => [v.x, v.y] as P2)); }
      cells.forEach((q) => p.stroke([...q, q[0]], 5 * u)); cells.forEach((q) => { p.poly(q, L.beard!, 0); p.stroke([...q, q[0]], 0.9 * u, L.beard!); });
    }
    // cheeks on a real smile
    const joy = clamp((F.curve - 0.5) * 2) * clamp(F.w); if (joy > 0.05) for (const s of [-1, 1]) { const q = at(s * 0.62, -0.26); if (q.z > 0.1) { p.g.globalAlpha = 0.38 * joy; p.ell(q.x, q.y, 9 * u * q.kx, 6 * u, "#ff8f7a", 0); p.g.globalAlpha = 1; } }
    for (const s of [-1, 1]) {
      const q = at(s * 0.33, 0.02); if (q.z < 0.06) continue;
      const kx = clamp(q.kx, 0.3, 1), hap = Math.max(F.happy ?? 0, s > 0 ? (F.wink ?? 0) : 0), open = clamp((1 - F.lid) * (1 - hap * 1.7)), w = F.eye; eyeAt.push({ q, s, kx });
      if (hap > 0.55) { p.arc(q.x, q.y + 4 * u, 9.5 * u * kx, 9 * u * hap, 205, 335, 4.6 * u); continue; }
      if (open < 0.16) { p.stroke([[q.x - 10 * u * kx, q.y], [q.x + 10 * u * kx, q.y]], 4.4 * u); continue; }
      if (w > 0.05) p.ell(q.x, q.y, 14.5 * u * Math.min(w, 1.12) * kx, 16 * u * Math.min(w, 1.12) * open, "#ffffff", L.glasses ? 0 : 3 * u); // inside glasses the lens is the outline: a second ring reads as a cartoon shock
      p.ell(q.x + F.px * lerp(3, 6, clamp(w)) * u * kx, q.y - F.py * lerp(3, 6, clamp(w)) * u, lerp(5.2, 4.2, clamp(w)) * u * kx, lerp(8.4, 5.2, clamp(w)) * u * open, INK, 0);
      if (F.lid > 0.12 && w < 0.3) p.stroke([[q.x - 9 * u * kx, q.y - 8.4 * u * open], [q.x + 9 * u * kx, q.y - 8.4 * u * open]], 4 * u);
    }
    if (L.glasses) for (const e of eyeAt) { p.ell(e.q.x, e.q.y, 17 * u * e.kx, 17 * u, null, 3.2 * u); }
    const m = at(0, -0.44 - Math.min(F.open, 1) * 0.06);
    if (m.z > 0.04) {
      const kx = clamp(m.kx, 0.28, 1), w = F.w * 17 * u * kx, cv = F.curve * 6.5 * u, o = F.open * 19 * u, sk = (F.skew ?? 0) * 5 * u, gr = F.teeth ?? 0;
      const top: P2[] = [], bot: P2[] = [];
      for (let i = 0; i <= 16; i++) { const k = (i / 16) * 2 - 1, r = lerp(Math.sqrt(1 - k * k), (1 - k ** 8), gr), base = m.y + cv * (0.45 - k * k) - sk * k; top.push([m.x + k * w, base - o * lerp(0.34 * (1 - clamp(F.curve) * 0.8), 0.45, gr) * r]); bot.push([m.x + k * w, base + o * lerp(1, 0.45, gr) * r]); }
      if (F.open < 0.07) p.stroke(top, 4.8 * u);
      else {
        const shape = [...top, ...bot.slice().reverse()];
        p.poly(shape, gr > 0.5 ? "#ffffff" : "#6b1626", 0);
        p.clip(shape, () => {
          if (gr > 0.5) { p.stroke(top.map(([x, y], i) => [x, (y + bot[i][1]) / 2] as P2), 2.4 * u); for (let i = 3; i < 16; i += 3) p.stroke([top[i], bot[i]], 2.2 * u); }
          else { p.ell(m.x, m.y + o * 1.02, w * 0.62, o * 0.46, "#ee6f77", 0); p.poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y + Math.min(5.5 * u, o * 0.3)] as P2)], "#ffffff", 0); }
        });
        p.poly(shape, null, 4 * u);
      }
    }
    if (L.moustache) for (const s of [-1, 1]) { const a = at(s * 0.04, -0.2), b = at(s * 0.3, -0.18), d = at(s * 0.52, -0.27 + 0.1 * clamp(F.curve, -1, 1)); if (a.z > 0) { p.stroke([[a.x, a.y], [b.x, b.y]], 12.5 * u); p.stroke([[b.x, b.y], [d.x, d.y]], 9 * u); p.stroke([[a.x, a.y], [b.x, b.y]], 8 * u, L.moustache); p.stroke([[b.x, b.y], [d.x, d.y]], 4.6 * u, L.moustache); } }
  });
  p.inkRing(hp, ow, thick); if (L.long) { const cy = hp.reduce((q, v) => q + v[1], 0) / hp.length, seg: P2[] = [], n = hp.length; let i0 = hp.findIndex((v, i) => v[1] < cy + 0.5 * R && hp[(i + n - 1) % n][1] >= cy + 0.5 * R); if (i0 < 0) i0 = 0; for (let i = 0; i < n; i++) { const v = hp[(i0 + i) % n]; if (v[1] < cy + 0.5 * R) seg.push(v); else break; } p.stroke(seg, ow * 1.5, L.hair); }
  // hats and hair
  if (hat === "none" && !L.bald) { const pts = dome(0.58, 1.05, L.hair, 1); if (pts.length) { p.inkRing(pts, ow * 0.95, thick); if (L.long) p.stroke(pts.slice(1, 26), ow * 1.7, L.hair); } if (L.neat) backHair(); }
  if (hat === "helmet" || hat === "cap" || hat === "beanie") {
    const pts = dome(hat === "helmet" ? 0.56 : hat === "beanie" ? 0.6 : 0.62, hat === "beanie" ? 1.08 : 1.09, L.hat, 0);
    if (pts.length) {
      if (hat === "helmet") p.clip(pts, () => { const s: P2[] = []; for (let i = 0; i <= 14; i++) { const q = at(0, 0.5 + (i / 14) * 2.3, 1.12); if (q.z > -0.15) s.push([q.x, q.y]); } if (s.length > 1) p.stroke(s, 15 * u, "#fff3d6"); });
      if (hat === "beanie") { p.clip(pts, () => { const s: P2[] = []; for (let i = -12; i <= 12; i++) { const q = at((i / 12) * 1.7, 0.68, 1.09); if (q.z > -0.2) s.push([q.x, q.y]); } if (s.length > 1) { p.stroke(s, 17 * u); p.stroke(s, 12 * u, mul(L.hat, [0.82, 0.78, 0.86])); } }); }
      p.inkRing(pts, ow * 0.95, thick);
      if (hat === "beanie") { const q = loc(0, 1.2); p.ell(q[0], q[1], R * 0.2, R * 0.2, "#fff3dc", ow * 0.8); }
    }
    if (hat !== "beanie" && front >= -0.1) visor(mul(L.hat, [0.82, 0.8, 0.86]));
  }
  if (hat === "pilot") {
    if (front < -0.1) visor("#1b1830", 0.56, 1.36, 0.76);
    const sx = 0.14 * fx, cr = smooth([loc(-0.9, 0.62), loc(-1.28 + sx, 1.1), loc(-0.84 + sx, 1.42), loc(sx, 1.52), loc(0.84 + sx, 1.42), loc(1.28 + sx, 1.1), loc(0.9, 0.62), loc(0, 0.6)]);
    p.shadedFill(cr, L.hat, mul(L.hat, [0.55, 0.55, 0.7]), light, R * 1.2, 0.35); p.inkRing(cr, ow, thick);
    p.clip(cr, () => { const dip = B.u.dot(cam.back) * 0.55, s: P2[] = []; for (let i = -12; i <= 12; i++) { const x = i / 12; s.push(loc(x * 1.15, 0.74 - dip * (1 - x * x))); } p.stroke(s, 20 * u); p.stroke(s, 13.5 * u, "#ffc23a"); });
    const bd = at(0, 0.98, 1.2); if (front > 0.15) { p.ell(bd.x, bd.y, 10 * u * bd.kx, 10 * u, "#ff5a3c", 3 * u); p.ell(bd.x, bd.y, 4 * u * bd.kx, 4 * u, "#fff3d6", 0); }
    if (front >= -0.1) visor("#1b1830", 0.56, 1.36, 0.76);
  }
  if (L.headset) { phones(false); const a = at(1.45, -0.2, 1.02), b = at(0.75, -0.62, 1.14); if (!L.noMic && a.z > -0.1) { p.stroke([[a.x, a.y], [b.x, b.y]], 4 * u); p.dot(b.x, b.y, 5 * u); } }
  // brows last, over any hat, so every emotion reads
  for (const s of [-1, 1]) {
    const asy = (F.asym ?? 0) * s, b = at(s * 0.34, 0.37 + F.brow * 0.07 + clamp(F.eye) * 0.05 + asy * 0.09); if (b.z < 0.05) continue;
    const bx = clamp(b.kx, 0.3, 1), dir = s * Math.sign(B.s.dot(cam.r) || 1), lift = (F.happy ?? 0) * 2 * u;
    const x0 = b.x - dir * 10 * u * bx, y0 = b.y - F.tilt * 7 * u - lift, x1 = b.x + dir * 11 * u * bx, y1 = b.y + F.tilt * 3.5 * u;
    taper(p, [x0, y0], [x1, y1], 7.4 * u, 4 * u);
  }
  // sweat
  const sw = F.sweat ?? 0; if (sw > 0.05 && front > -0.2) for (const [a, b, ph] of [[1.0, 0.5, 0], [-0.98, 0.3, 0.5]]) { const k = ((F.drip ?? 0) + ph) % 1, q = at(a, b - k * 0.75, 1.02); if (q.z < 0) continue; const r = 5.4 * u * sw * Math.min(1, k * 5) * (1 - Math.max(0, k - 0.8) * 5); if (r > 1.9 * u) p.poly([[q.x, q.y - r * 2.1], [q.x + r * 0.95, q.y], [q.x + r * 0.6, q.y + r * 0.85], [q.x, q.y + r * 1.1], [q.x - r * 0.6, q.y + r * 0.85], [q.x - r * 0.95, q.y]], "#9fdcff", Math.min(2.6 * u, r * 0.5)); }
};

export class Cyclist {
  static S = 2.7; // card size, metres
  mesh: THREE.Mesh; tex: THREE.CanvasTexture; pen: Pen; cv: HTMLCanvasElement; proxy = new THREE.Group();
  mat: THREE.MeshBasicMaterial;
  constructor(public look: Look, public res = 1152) {
    this.cv = document.createElement("canvas"); this.cv.width = this.cv.height = res;
    this.pen = new Pen(this.cv.getContext("2d")!);
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, depthWrite: true, fog: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(Cyclist.S, Cyclist.S), this.mat);
    const inv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const add = (g: THREE.BufferGeometry, x: number, y: number, z: number, ry = 0) => { const m = new THREE.Mesh(g, inv); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; this.proxy.add(m); };
    add(new THREE.SphereGeometry(0.31, 20, 14), 0, 1.66, 0.04); add(new THREE.CapsuleGeometry(0.17, 0.3, 6, 14), 0, 1.12, -0.12);
    add(new THREE.TorusGeometry(0.31, 0.03, 6, 24), 0, 0.33, 0.5, Math.PI / 2); add(new THREE.TorusGeometry(0.31, 0.03, 6, 24), 0, 0.33, -0.45, Math.PI / 2);
    add(new THREE.BoxGeometry(0.05, 0.05, 0.8), 0, 0.7, 0.05);
  }
  draw(root: THREE.Vector3, pose: Pose, camera: THREE.PerspectiveCamera, sun: THREE.Vector3) {
    const S = Cyclist.S, k = this.res / S, p = this.pen, g = p.g, L = this.look;
    const anchor = V(root.x, root.y + 1.12, root.z), back = camera.position.clone().sub(anchor).normalize();
    // axes of the real view ray, so the drawing matches what a 3D figure would show at the frame edge too
    const cu0 = V(0, 1, 0).applyQuaternion(camera.quaternion), r = cu0.clone().cross(back).normalize(), u = back.clone().cross(r).normalize(), cam = { r, u, back };
    const off = 0.62, dc = camera.position.distanceTo(anchor); this.mesh.position.copy(anchor).addScaledVector(back, off); this.mesh.scale.setScalar((dc - off) / dc); // nearer the lens, so the road never cuts the tyres
    this.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, back));
    this.proxy.position.copy(root);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.res, this.res); g.setTransform(k, 0, 0, k, this.res / 2, this.res / 2);
    // bike lean (roll about the ground line) and wheelie
    const M = new THREE.Matrix4().makeRotationZ(pose.roll).multiply(new THREE.Matrix4().makeTranslation(0, 0.33, -0.45)).multiply(new THREE.Matrix4().makeRotationX(-pose.wheelie)).multiply(new THREE.Matrix4().makeTranslation(0, -0.33, 0.45));
    const W = (x: number, y: number, z: number) => V(x, y, z).applyMatrix4(M).add(root);
    const X = (q: THREE.Vector3): P2 => { const d = q.clone().sub(anchor); return [d.dot(r), -d.dot(u)]; };
    const D = (q: THREE.Vector3) => q.clone().sub(anchor).dot(back);
    const items: { z: number; f: () => void }[] = [], put = (z: number, f: () => void) => items.push({ z, f });
    const light = Math.atan2(-sun.dot(u), sun.dot(r)), thick = thickAngle(light);
    const tube = (a: THREE.Vector3, b: THREE.Vector3, w: number, col: string, z = 0) => put((D(a) + D(b)) / 2 + z, () => { p.stroke([X(a), X(b)], w + 0.034); p.stroke([X(a), X(b)], w, col); });
    p.ol = 0.02;
    // wheels
    const Rw = 0.31, wheel = (z: number, st: number, ang: number) => {
      const c = V(0, 0.33, z), pt = (a: number, R: number) => { const y = Math.sin(a) * R, h = Math.cos(a) * R; return W(c.x + Math.sin(st) * h, c.y + y, c.z + Math.cos(st) * h); };
      put(D(W(0, 0.33, z)) - 0.02, () => {
        for (let i = 0; i < 9; i++) p.stroke([X(W(0, 0.33, z)), X(pt(ang + (i / 9) * Math.PI * 2, Rw))], 0.009, "#c9cfdf");
        const ring: P2[] = []; for (let i = 0; i <= 40; i++) ring.push(X(pt((i / 40) * Math.PI * 2, Rw)));
        p.stroke(ring, 0.082); p.stroke(ring, 0.036, "#4a4e63");
        for (let i = 0; i < 2; i++) { const a = ang + i * Math.PI + 0.3; p.stroke([X(pt(a, Rw * 0.62)), X(pt(a, Rw * 0.78))], 0.036, "#ffb52e"); }
        p.dot(...X(W(0, 0.33, z)), 0.035); 
      });
    };
    wheel(-0.45, 0, pose.wheel); wheel(0.5, pose.steer, pose.wheel + 1);
    const BB = W(0, 0.34, -0.02), seat = W(0, 0.82, -0.2), ht = W(0, 0.84, 0.34), hub = W(0, 0.33, -0.45), fh = W(0, 0.33, 0.5);
    tube(seat, hub, 0.024, L.bike, -0.03); tube(BB, hub, 0.024, L.bike, -0.03); tube(BB, seat, 0.036, L.bike); tube(BB, ht, 0.046, L.bike); tube(seat, ht, 0.036, L.bike, 0.01); tube(ht, fh, 0.034, "#e9e4da", 0.01);
    put(D(seat) + 0.01, () => p.stroke([X(W(0, 0.88, -0.32)), X(W(0, 0.88, -0.08))], 0.085));
    const bx = Math.cos(pose.steer) * 0.27, bz = Math.sin(pose.steer) * 0.27, bar = W(0, 1.0, 0.3), gl = W(bx, 1.05, 0.24 - bz), gr = W(-bx, 1.05, 0.24 + bz);
    tube(ht, bar, 0.03, "#e9e4da", 0.02); tube(gl, bar, 0.028, "#e9e4da", 0.03); tube(gr, bar, 0.028, "#e9e4da", 0.03);
    if (L.flag) { // whippy pole + pennant
      const base = W(0.05, 0.4, -0.5), bend = pose.wind, top = W(0.42, 1.42, -0.62 - 0.26 * bend + 0.05 * Math.sin(pose.t * 13)), mid = W(0.16, 0.95, -0.55 - 0.04 * bend);
      put(D(mid) - 0.02, () => { p.stroke(bez(base, mid, top).map(X), 0.022); const a = top, b = top.clone().add(V(0, -0.2, 0.03)); const tp: P2[] = [], bt: P2[] = []; for (let i = 0; i <= 8; i++) { const s = i / 8, wv = 0.05 * s * Math.sin(pose.t * 17 - s * 5), z = -0.42 * s * (0.35 + 0.65 * bend), dr = -0.24 * s * (1 - bend); tp.push(X(a.clone().add(V(wv, dr + wv * 0.6 - 0.08 * s, z)))); bt.push(X(b.clone().add(V(wv, dr + wv * 0.6 + 0.08 * s, z)))); } p.poly([...tp, ...bt.reverse()], L.flag!, 0.022); });
    }
    // body
    const hip = W(pose.sway, 0.93 + pose.bob, -0.2), neck = W(pose.sway * 0.3, 1.36 + pose.bob * 0.7 - pose.lean * 0.12, -0.12 + pose.lean * 0.3);
    const leg = (s: number) => {
      const a = pose.crank + (s > 0 ? 0 : Math.PI);
      const ped = W(s * 0.12, 0.34 + Math.sin(a) * 0.15, -0.02 + Math.cos(a) * 0.15), gnd = V(root.x + s * 0.3, 0.05, root.z + 0.02);
      const an = ped.clone().lerp(gnd, s > 0 ? pose.foot : 0).add(V(0, 0.07, -0.03));
      const hp = hip.clone().add(V(s * 0.09, -0.04, 0.02)), d = an.clone().sub(hp), len = Math.min(d.length(), 0.779), T = 0.39, C = 0.39;
      const dir = d.clone().normalize(), h = Math.sqrt(Math.max(0, T * T - (len / 2) ** 2)), fw = V(s * 0.18, 0.25, 1).addScaledVector(dir, -V(s * 0.18, 0.25, 1).dot(dir)).normalize();
      const knee = hp.clone().addScaledVector(d, 0.5).addScaledVector(fw, h); void C;
      const toe = 0.2 * Math.sin(a + 0.6) * (1 - pose.foot);
      put((D(knee) + D(an)) / 2 + 0.02, () => {
        p.stroke([...bez(hp, hp.clone().lerp(knee, 0.5), knee, 4), ...bez(knee, knee.clone().lerp(an, 0.5), an, 4)].map(X), 0.056);
        const A = an.clone().add(V(0, -0.035, -0.05)), Bq = an.clone().add(V(s * 0.015, -0.04 - toe * 0.12, 0.14)), sh = pill(X(A), X(Bq), 0.05, 0.056);
        p.poly(sh, L.shoe, 0.022);
      });
      if (s > 0 || pose.foot < 1) tube(W(0, 0.34, -0.02), ped, 0.012, "#8d93a8", s * 0.01);
    };
    leg(1); leg(-1);
    put((D(hip) + D(neck)) / 2, () => {
      const a = X(hip), b = X(neck), tp = pill(a, b, 0.2, 0.155);
      p.gradFill(tp, L.shirt, L.shirtSh, light);
      p.clip(tp, () => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; for (const [q, w] of [[0.3, 0.075], [0.62, 0.075]]) { const cx = a[0] + dx * q, cy = a[1] + dy * q; p.stroke([[cx - nx * 0.3, cy - ny * 0.3], [cx, cy + 0.02], [cx + nx * 0.3, cy + ny * 0.3]], w, L.stripe); } g.globalAlpha = 0.25; const s2 = pill([a[0] - Math.cos(light) * 0.15, a[1]], [b[0] - Math.cos(light) * 0.15, b[1]], 0.13, 0.1); p.poly(s2, "#2a1c50", 0); g.globalAlpha = 1; });
      p.inkRing(tp, 0.034, thick);
    });
    const headC = neck.clone().add(V(pose.sway * -0.4, 0.245 + pose.bob * 0.25, 0.02 + pose.lean * 0.05));
    if (L.scarf) { // two tails streaming behind the neck
      const back0 = neck.clone().add(V(0, -0.05, -0.15)), wd = V(0, 0.045, 0).addScaledVector(cam.r, 0.035);
      for (const s of [-1, 1]) put(D(back0.clone().add(V(0, 0, -0.2))), () => {
        const A: P2[] = [], Bb: P2[] = [];
        for (let i = 0; i <= 12; i++) { const q = i / 12, a = pose.t * 15 - q * 6 + s, z = -0.72 * q * (0.25 + 0.75 * pose.wind), y = -0.5 * q * (1 - pose.wind) + 0.1 * q * Math.sin(a) * (0.3 + pose.wind), x = s * 0.05 + 0.09 * q * Math.cos(a * 0.9); const c0 = back0.clone().add(V(x, y + s * 0.03 * q, z)); A.push(X(c0.clone().addScaledVector(wd, 1 + 0.4 * q))); Bb.push(X(c0.clone().addScaledVector(wd, -1 - 0.4 * q))); }
        p.poly([...A, ...Bb.reverse()], s > 0 ? L.scarf! : mul(L.scarf!, [0.75, 0.72, 0.82]), 0.024);
      });
      put(D(neck) + 0.09, () => { const c = X(neck.clone().add(V(0, 0.02, 0))); p.poly(pill([c[0] - 0.11, c[1]], [c[0] + 0.11, c[1]], 0.06, 0.06), L.scarf!, 0.024); });
    }
    for (const s of [-1, 1]) {
      const sh = neck.clone().add(V(s * 0.14, -0.1, 0)), grip = s > 0 ? gl : gr, up = s < 0 ? pose.point : 0;
      const hand = grip.clone().add(V(0, 0.03, -0.01)).lerp(neck.clone().add(V(s * 0.3, 0.86 + 0.03 * Math.sin(pose.t * 13), 0.02 + 0.16 * Math.sin(pose.t * 13 + 0.5))), up), el = sh.clone().lerp(hand, 0.5).add(V(s * (0.13 - 0.02 * pose.lean), -0.06 * (1 - up) - 0.02, -0.03));
      put((D(sh) + D(hand)) / 2 + 0.1, () => { p.stroke(bez(sh, el, hand, 10).map(X), 0.052); const h = X(hand); p.dot(h[0], h[1], 0.056); p.dot(h[0], h[1], 0.036, L.skin); });
    }
    const e = new THREE.Euler(-pose.pitch, pose.yaw, pose.tilt, "YXZ"), B = { f: V(0, 0, 1).applyEuler(e), s: V(1, 0, 0).applyEuler(e), u: V(0, 1, 0).applyEuler(e) };
    put(D(headC) + 0.3, () => drawHead(p, X(headC), 0.31, B, cam, L, pose.face, pose.hatOn, light, pose.wind));
    items.sort((a, b) => a.z - b.z).forEach((i) => i.f());
    this.tex.needsUpdate = true;
  }
}

/** spectators: one atlas, every cell redrawn each frame */
export class Crowd {
  static N = 8; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; pen: Pen; mats: THREE.MeshBasicMaterial[] = [];
  constructor() {
    this.cv = document.createElement("canvas"); this.cv.width = 2048; this.cv.height = 512; this.pen = new Pen(this.cv.getContext("2d")!);
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
  }
  geo(i: number) { const g = new THREE.PlaneGeometry(1.25, 2.5), uv = g.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < 4; k++) uv.setX(k, (i + uv.getX(k)) / Crowd.N); return g; }
  draw(t: number, awe: number, turn: number) {
    const g = this.pen.g, p = this.pen; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 2048, 512);
    const cols = ["#3f7fd6", "#e2574c", "#f0a92e", "#3aa58a", "#8d5cc7", "#e78ab0", "#5b6b8f", "#d8713a"], skins = ["#fff1e2", "#f3cda6", "#ffe3c6", "#c98f63"], hats = ["#2f3a66", "#f4e4c0", "#d8483e", "#4b9a57"];
    const cam = { r: V(1, 0, 0), u: V(0, 1, 0), back: V(0, 0, 1) };
    for (let i = 0; i < Crowd.N; i++) {
      g.setTransform(200, 0, 0, 200, i * 256 + 128, 500);
      const hop = Math.abs(Math.sin(t * (5.4 + (i % 3) * 0.7) + i * 1.7)) * 0.1 * (1 - awe), sq = 0.03 * Math.sin(t * 10.8 + i), lean = 0.05 * Math.sin(t * 2.2 + i * 2), y = -hop;
      for (const s of [-1, 1]) { p.stroke([[s * 0.08, y - 0.78], [s * 0.1 + lean * 0.4, y * 0.5 - 0.4], [s * 0.1, -0.03]], 0.05); p.stroke([[s * 0.1, -0.03], [s * 0.17, -0.03]], 0.07); }
      const a: P2 = [0, y - 0.86], b: P2 = [lean, y - 1.24 - sq], tp = pill(a, b, 0.19, 0.15);
      p.gradFill(tp, cols[i], mul(cols[i], [0.58, 0.56, 0.74]), -2.2); p.inkRing(tp, 0.034, 0.9);
      const wave = Math.sin(t * 9 + i * 2.1);
      for (const s of [-1, 1]) { const sh: P2 = [lean + s * 0.13, y - 1.22], up = (i + s) % 3 === 0 ? 1 : 0.15 + 0.85 * (1 - awe) * ((i + s) % 2), hx = lean + s * lerp(0.24, 0.34 + 0.07 * wave, up), hy = y + lerp(-0.86, -1.78 + 0.04 * wave, up), ex = lean + s * 0.33, ey = y - lerp(1.02, 1.4, up); const q: P2[] = []; for (let k = 0; k <= 8; k++) { const m = k / 8, n = 1 - m; q.push([n * n * sh[0] + 2 * n * m * ex + m * m * hx, n * n * sh[1] + 2 * n * m * ey + m * m * hy]); } p.stroke(q, 0.048); p.dot(hx, hy, 0.045); }
      const e = new THREE.Euler(-lerp(0, 0.45, awe), lerp(0.5 * Math.sin(t * 0.9 + i * 2), turn, awe), lean, "YXZ");
      const B = { f: V(0, 0, 1).applyEuler(e), s: V(1, 0, 0).applyEuler(e), u: V(0, 1, 0).applyEuler(e) };
      drawHead(p, [lean * 1.4, y - 1.57 - sq], 0.27, B, cam, { skin: skins[i % 4], hat: hats[i % 4], hatKind: "cap", hair: ["#4a2f28", "#23202b", "#b06a32", "#7b4a2a"][(i * 3) % 4], seed: i + 3 },
        { lid: clamp(1.2 - Math.abs(((t * 0.7 + i * 0.37) % 1.6) - 0.8) / 0.05), eye: awe, px: 0, py: awe * 0.6, brow: awe, tilt: awe * 0.5, open: lerp(0.45 + 0.25 * Math.sin(t * 8 + i), 0.75, awe), w: lerp(1, 0.6, awe), curve: lerp(1, 0, awe) }, i % 2 === 0, -2.2, 0.3);
    }
    this.tex.needsUpdate = true;
  }
}

export type ALook = HeadLook & { shirt: string; shirtSh: string; pants?: string; shoe?: string; outfit: "pilot" | "hivis" | "plain" | "stripes" | "tee" | "kid" | "sweater" | "coat"; under?: string; accent?: string; bars?: number; scarf?: string; k?: number; fat?: number };
export type APose = {
  root: THREE.Vector3; by: number; hip?: number; sit?: number; lean?: number; side?: number; crouch?: number;
  /** hands in body space (side, up, forward); undefined = hanging. fingers: 0 fist, 1 thumb up, 2 pointing */
  hl?: number[]; hr?: number[]; gl?: number; gr?: number; feet?: number[][]; noLegs?: boolean;
  yaw: number; pitch: number; tilt: number; face: Face; t: number; hat?: boolean; wind?: number;
  /** extra drawing with the pen, sorted by depth: hand = "l" | "r" gives the prop its anchor */
  /** draw the arms on a second card at hand depth (hands on desks, consoles, wheels) */
  armsFront?: boolean;
  props?: { at: "l" | "r" | "chest"; z?: number; f: (p: Pen, x: number, y: number) => void }[];
};
/** standing / seated figure, same projected-skeleton idea as the cyclists */
export class Actor {
  static S = 2.9; mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; tex: THREE.CanvasTexture; pen: Pen; proxy = new THREE.Group(); used = false; front: { mesh: THREE.Mesh; tex: THREE.CanvasTexture; pen: Pen } | null = null;
  constructor(public look: ALook, public res = 896) {
    const cv = document.createElement("canvas"); cv.width = cv.height = res; this.pen = new Pen(cv.getContext("2d")!); this.pen.ol = 0.02;
    this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, depthWrite: true, fog: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat);
    const inv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 12), inv), b = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 6, 14), inv); h.position.y = 0.74; b.position.y = 0.2; h.castShadow = b.castShadow = true; this.proxy.add(h, b);
  }
  draw(P: APose, camera: THREE.PerspectiveCamera, sun: THREE.Vector3, off = 0.12) {
    this.used = true;
    const L = this.look, K = L.k ?? 1, S = Actor.S * K, k = this.res / S, p = this.pen, g = p.g, fat = L.fat ?? 1;
    const sit = P.sit ?? 0, hipY = (P.hip ?? lerp(0.852, 0.5, sit)) - (P.crouch ?? 0), bf = V(Math.sin(P.by), 0, Math.cos(P.by)), bs = V(Math.cos(P.by), 0, -Math.sin(P.by));
    const W = (x: number, y: number, z: number) => P.root.clone().addScaledVector(bs, x * K).addScaledVector(bf, z * K).add(V(0, y * K, 0));
    const lean = P.lean ?? 0, sd = P.side ?? 0, hip = W(0, hipY, 0), neck = W(Math.sin(sd) * 0.5, hipY + 0.5 * Math.cos(sd) * Math.cos(lean), Math.sin(lean) * 0.5);
    const anchor = W(Math.sin(sd) * 0.3, hipY + 0.28, Math.sin(lean) * 0.25), dv = camera.position.clone().sub(anchor), dc = dv.length(), back = dv.normalize();
    const cu0 = V(0, 1, 0).applyQuaternion(camera.quaternion), r = cu0.clone().cross(back).normalize(), u = back.clone().cross(r).normalize(), cam = { r, u, back }, of = Math.min(off, dc * 0.4);
    this.mesh.position.copy(anchor).addScaledVector(back, of); this.mesh.scale.setScalar(S * (dc - of) / dc); this.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, back));
    this.proxy.position.copy(hip); this.proxy.scale.setScalar(K);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.res, this.res); g.setTransform(k * K, 0, 0, k * K, this.res / 2, this.res / 2);
    const X = (q: THREE.Vector3): P2 => { const d = q.clone().sub(anchor); return [d.dot(r) / K, -d.dot(u) / K]; }, D = (q: THREE.Vector3) => q.clone().sub(anchor).dot(back) / K;
    const items: { z: number; f: () => void }[] = [], put = (z: number, f: () => void) => items.push({ z, f }), arms: { z: number; f: (p: Pen) => void }[] = []; let reach = 0;
    const light = Math.atan2(-sun.dot(u), sun.dot(r)), thick = thickAngle(light), pants = L.pants ?? INK, shoe = L.shoe ?? "#2b2740";
    // legs
    if (!P.noLegs) for (const s of [-1, 1]) {
      const hp = W(s * 0.1, hipY - 0.02, 0.02), ft = P.feet?.[s < 0 ? 0 : 1] ?? (sit > 0.5 ? [s * 0.14, 0.06, 0.46] : [s * 0.13, 0.06, 0.02]), an = W(ft[0], ft[1], ft[2]);
      const d = an.clone().sub(hp), len = Math.min(d.length() / K, 0.77), dir = d.clone().normalize(), h = Math.sqrt(Math.max(0, 0.39 ** 2 - (len / 2) ** 2)), pole = bf.clone().add(V(0, 0.35 * sit, 0)).addScaledVector(bs, s * 0.15), fw = pole.addScaledVector(dir, -pole.dot(dir)).normalize(), knee = hp.clone().addScaledVector(d, 0.5).addScaledVector(fw, h * K);
      const path = () => [...bez(hp, hp.clone().lerp(knee, 0.5), knee, 5), ...bez(knee, knee.clone().lerp(an, 0.5), an, 5)].map(X);
      put(Math.min(D(knee), D(an)) - 0.05, () => { p.stroke(path(), 0.086); p.stroke(path(), 0.05, pants); const A = an.clone().addScaledVector(bf, -0.05 * K), Bq = an.clone().addScaledVector(bf, 0.13 * K).addScaledVector(bs, s * 0.02 * K); p.poly(pill(X(A), X(Bq), 0.056, 0.062), shoe, 0.022); });
    }
    // torso
    const rb = 0.205 * fat, rt = 0.165 * Math.sqrt(fat), up = neck.clone().sub(hip).normalize(), tf = bf.clone().addScaledVector(up, -bf.dot(up)).normalize(), ts = bs.clone().addScaledVector(up, -bs.dot(up)).normalize();
    const T = (a: number, h: number, m = 1) => { const o = tf.clone().multiplyScalar(Math.cos(a)).addScaledVector(ts, Math.sin(a)); return { q: hip.clone().lerp(neck, h).addScaledVector(o, lerp(rb, rt, h) * K * m), z: o.dot(back) }; };
    const band = (h: number, w: number, c: string) => { const pts: P2[] = []; for (let i = 0; i <= 40; i++) { const v = T((i / 40) * Math.PI * 2, h, 1.03); if (v.z > -0.12) pts.push(X(v.q)); } pts.sort((a, b) => (a[0] - b[0])); if (pts.length > 2) p.stroke(pts, w, c); };
    const poly3 = (pts: number[][], c: string, ol = 0.016) => { const v = pts.map(([a, h]) => T(a, h)); if (v.some((q) => q.z < 0.02)) return; p.poly(v.map((q) => X(q.q)), c, ol); };
    put((D(hip) + D(neck)) / 2, () => {
      const a = X(hip), b = X(neck), tp = pill(a, b, rb, rt, 18);
      p.gradFill(tp, L.shirt, L.shirtSh, light);
      p.clip(tp, () => {
        if (L.outfit === "pilot") { band(-0.34, 0.3, "#263056"); band(-0.1, 0.16, "#263056"); band(0.03, 0.05, "#171a33"); poly3([[-0.1, 0.03], [0.1, 0.03], [0.1, 0.0], [-0.1, 0.0]], "#ffc23a", 0.012); poly3([[-0.13, 1.02], [0.13, 1.02], [0.17, 0.42], [0, 0.26], [-0.17, 0.42]], L.accent ?? "#ff5a3c"); for (const s of [-1, 1]) poly3([[s * 0.1, 1.12], [s * 0.62, 1.0], [s * 0.28, 0.78]], "#ffffff"); poly3([[0.5, 0.62], [0.86, 0.62], [0.84, 0.4], [0.5, 0.4]], mul(L.shirt, [0.93, 0.92, 0.95]), 0.012); }
        else if (L.outfit === "hivis") { band(0.3, 0.085, "#ffe34d"); band(0.3, 0.035, "#f4f6ff"); band(0.68, 0.085, "#ffe34d"); band(0.68, 0.035, "#f4f6ff"); const z0 = T(0, 0), z1 = T(0, 1); if (z0.z > 0.05) p.stroke([X(z0.q), X(z1.q)], 0.014); }
        else if (L.outfit === "stripes") { for (const h of [0.1, 0.38, 0.66, 0.94]) band(h, 0.07, L.accent ?? "#fff3dc"); }
        else if (L.outfit === "sweater") { band(-0.02, 0.035, mul(L.shirt, [0.78, 0.76, 0.84])); poly3([[-0.62, 1.1], [0.62, 1.1], [0.34, 0.86], [0, 0.66], [-0.34, 0.86]], L.under ?? "#fff3dc"); poly3([[-0.15, 1.05], [0.15, 1.05], [0.17, 0.78], [0, 0.66], [-0.17, 0.78]], L.accent ?? "#c8443a"); }
        else if (L.outfit === "coat") { poly3([[-0.5, 1.1], [0.5, 1.1], [0.2, 0.7], [0, 0.35], [-0.2, 0.7]], L.under ?? "#fff3dc"); for (const s of [-1, 1]) poly3([[s * 0.5, 1.1], [s * 0.95, 1.0], [s * 0.7, 0.72], [s * 0.08, 0.36]], mul(L.shirt, [1.12, 1.12, 1.1])); const z0 = T(0.06, -0.3), z1 = T(0.06, 0.36); if (z0.z > 0.05) p.stroke([X(z0.q), X(z1.q)], 0.014); for (const h of [0.22, 0.02]) { const v = T(0.24, h); if (v.z > 0.1) p.dot(...X(v.q), 0.015); } }
        else if (L.outfit === "kid") { for (const h of [0.35, 0.68]) band(h, 0.08, L.accent ?? "#fff3dc"); }
        else if (L.outfit === "plain") { for (const s of [-1, 1]) poly3([[s * 0.06, 1.1], [s * 0.6, 1.0], [s * 0.24, 0.8]], L.accent ?? "#fff3dc"); for (const h of [0.6, 0.35, 0.1]) { const v = T(0, h); if (v.z > 0.1) p.dot(...X(v.q), 0.014); } }
        g.globalAlpha = 0.2; p.poly(pill([a[0] - Math.cos(light) * 0.17 * fat, a[1]], [b[0] - Math.cos(light) * 0.17 * fat, b[1]], 0.13 * fat, 0.11 * fat), "#2a1c50", 0); g.globalAlpha = 1;
      });
      p.inkRing(tp, 0.034, thick);
      if (L.outfit === "pilot") for (const s of [-1, 1]) { const v0 = T(s * 1.35, 0.98, 0.72), v1 = T(s * 1.5, 0.84, 1.22); if (v1.z < -0.55) continue; const A = X(v0.q), Bq = X(v1.q), dx = Bq[0] - A[0], dy = Bq[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; p.stroke([A, Bq], 0.098); p.stroke([A, Bq], 0.062, "#263056"); for (let i = 0; i < (L.bars ?? 4); i++) { const c = lerp(0.2, 1, i / 3); p.stroke([[A[0] + dx * c - nx * 0.025, A[1] + dy * c - ny * 0.025], [A[0] + dx * c + nx * 0.025, A[1] + dy * c + ny * 0.025]], 0.013, "#ffc23a"); } }
    });
    const e = new THREE.Euler(-P.pitch, P.by + P.yaw, P.tilt, "YXZ"), B = { f: V(0, 0, 1).applyEuler(e), s: V(1, 0, 0).applyEuler(e), u: V(0, 1, 0).applyEuler(e) };
    const headC = neck.clone().addScaledVector(B.u, 0.2 * K).add(V(0, 0.055 * K, 0)).addScaledVector(B.f, 0.02 * K);
    if (L.scarf) {
      const wd = V(0, 0.05 * K, 0).addScaledVector(cam.r, 0.03 * K), b0 = neck.clone().addScaledVector(bf, -0.12 * K), wn = P.wind ?? 0;
      put(D(b0) - 0.02, () => { for (const s of [-1, 1]) { const A: P2[] = [], Bb: P2[] = []; for (let i = 0; i <= 12; i++) { const q = i / 12, a = P.t * 14 - q * 6 + s, c0 = b0.clone().addScaledVector(bf, -0.8 * q * wn * K).add(V(0, (-0.5 * q * (1 - wn) + 0.1 * q * Math.sin(a) + s * 0.04 * q) * K, 0)).addScaledVector(bs, (s * 0.05 + 0.08 * q * Math.cos(a)) * K); A.push(X(c0.clone().addScaledVector(wd, 1 + 0.4 * q))); Bb.push(X(c0.clone().addScaledVector(wd, -1 - 0.4 * q))); } p.poly([...A, ...Bb.reverse()], s > 0 ? L.scarf! : mul(L.scarf!, [0.75, 0.72, 0.82]), 0.024); } });
      put(D(neck) + 0.09, () => { const c = X(neck); p.poly(pill([c[0] - 0.12, c[1]], [c[0] + 0.12, c[1]], 0.065, 0.065), L.scarf!, 0.024); });
    }
    put(D(headC) + 0.24, () => drawHead(p, X(headC), 0.31, B, cam, L, P.face, P.hat ?? true, light, P.wind ?? 0));
    // arms
    for (const s of [-1, 1]) {
      const spec = s < 0 ? P.hl : P.hr, sh = T(s * 1.45, 0.82, 0.86).q, h3 = spec ?? [s * 0.27, hipY + 0.0, 0.05], hand = W(h3[0], h3[1], h3[2]), len = hand.distanceTo(sh) / K, out = clamp(0.26 - len * 0.3, 0.03, 0.2);
      const el = sh.clone().lerp(hand, 0.5).addScaledVector(bs, s * out * K).add(V(0, -out * 0.7 * K, 0)), z = Math.max((D(sh) + D(hand)) / 2, D(hand) - 0.1) + 0.1, gst = (s < 0 ? P.gl : P.gr) ?? 0, pr = P.props?.filter((q) => q.at === (s < 0 ? "l" : "r")) ?? [];
      const over = h3[1] > hipY + 0.42 && D(hand) > D(headC) - 0.05 ? D(headC) + 0.3 : -9; // a raised hand in front of the face stays in front
      reach = Math.max(reach, D(hand)); const arm = (p: Pen) => {
        const pts = bez(sh, el, hand, 12).map(X), hc = X(hand); p.stroke(pts, 0.082); p.stroke(pts, 0.046, L.outfit === "tee" || L.outfit === "kid" ? L.skin : L.shirt);
        pr.filter((q) => (q.z ?? 0) < 0).forEach((q) => q.f(p, hc[0], hc[1]));
        if (gst === 1) { p.stroke([hc, [hc[0], hc[1] - 0.12]], 0.075); p.stroke([hc, [hc[0], hc[1] - 0.12]], 0.04, L.skin); }
        if (gst === 2) { const n = pts[pts.length - 3], dx = hc[0] - n[0], dy = hc[1] - n[1], l = Math.hypot(dx, dy) || 1, tip: P2 = [hc[0] + (dx / l) * 0.14, hc[1] + (dy / l) * 0.14]; p.stroke([hc, tip], 0.068); p.stroke([hc, tip], 0.034, L.skin); }
        p.dot(hc[0], hc[1], 0.07); p.dot(hc[0], hc[1], 0.05, L.skin);
        pr.filter((q) => (q.z ?? 0) >= 0).forEach((q) => q.f(p, hc[0], hc[1]));
      };
      if (P.armsFront) arms.push({ z: Math.max(z, over), f: arm }); else put(Math.max(z, over), () => arm(p));
    }
    for (const q of P.props?.filter((q) => q.at === "chest") ?? []) { const v = T(0, 0.55, 1.05); put(D(v.q) + (q.z ?? 0.05), () => { const c = X(v.q); q.f(p, c[0], c[1]); }); }
    items.sort((a, b) => a.z - b.z).forEach((i) => i.f());
    this.tex.needsUpdate = true;
    if (P.armsFront) {
      if (!this.front) { const cv = document.createElement("canvas"); cv.width = cv.height = this.res; const tex = new THREE.CanvasTexture(cv), pen = new Pen(cv.getContext("2d")!); pen.ol = 0.02; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const m = this.mat.clone(); m.map = tex; const mesh = new THREE.Mesh(this.mesh.geometry, m); mesh.layers.mask = this.mesh.layers.mask; this.mesh.parent?.add(mesh); this.front = { mesh, tex, pen }; }
      const F = this.front, q = F.pen.g, o2 = Math.min(Math.max(of, reach * K + 0.06), dc * 0.8); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, this.res, this.res); q.setTransform(k * K, 0, 0, k * K, this.res / 2, this.res / 2); arms.sort((a, b) => a.z - b.z).forEach((a) => a.f(F.pen)); F.tex.needsUpdate = true;
      F.mesh.position.copy(anchor).addScaledVector(back, o2); F.mesh.scale.setScalar(S * (dc - o2) / dc); F.mesh.quaternion.copy(this.mesh.quaternion); (F.mesh.material as THREE.MeshBasicMaterial).color.copy(this.mat.color); F.mesh.visible = true;
    } else if (this.front) this.front.mesh.visible = false;
  }
}
