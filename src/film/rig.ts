// Characters as real skeletons: joints live in 3D, are posed every frame (IK legs, swinging torso, turning head),
// then projected on the camera axes and drawn as flat 2D ink cartoons. Any angle works, so the camera can orbit.
import * as THREE from "three";
import { Pen, blobPts, headBlob, taper, thickAngle, mul, INK } from "../lib/toon";
import { clamp, lerp } from "./util";

type P2 = [number, number];
export type Face = { lid: number; eye: number; px: number; py: number; brow: number; tilt: number; open: number; w: number; curve: number };
export type Look = { shirt: string; shirtSh: string; stripe: string; shoe: string; bike: string; skin: string; hat: string; hatKind: "helmet" | "cap"; hair: string; scarf?: string; flag?: string; seed: number };
export type Pose = {
  crank: number; wheel: number; steer: number; roll: number; lean: number; sway: number; bob: number; wheelie: number;
  yaw: number; pitch: number; tilt: number; face: Face; hatOn: boolean; wind: number; t: number; foot: number; point: number;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const pill = (a: P2, b: P2, ra: number, rb: number, n = 14): P2[] => {
  const th = Math.atan2(b[1] - a[1], b[0] - a[0]), o: P2[] = [];
  for (let i = 0; i <= n; i++) { const k = th + Math.PI / 2 + (Math.PI * i) / n; o.push([a[0] + ra * Math.cos(k), a[1] + ra * Math.sin(k)]); }
  for (let i = 0; i <= n; i++) { const k = th - Math.PI / 2 + (Math.PI * i) / n; o.push([b[0] + rb * Math.cos(k), b[1] + rb * Math.sin(k)]); }
  return o;
};
const bez = (a: THREE.Vector3, k: THREE.Vector3, b: THREE.Vector3, n = 12) => new THREE.QuadraticBezierCurve3(a, k.clone().multiplyScalar(2).sub(a.clone().add(b).multiplyScalar(0.5)), b).getPoints(n);

/** features sit on the head sphere and slide round it as the head turns */
export const drawHead = (p: Pen, c: P2, R: number, B: { f: THREE.Vector3; s: THREE.Vector3; u: THREE.Vector3 }, cam: { r: THREE.Vector3; u: THREE.Vector3; back: THREE.Vector3 },
  L: { skin: string; hat: string; hatKind: string; hair: string; seed: number }, F: Face, hatOn: boolean, light: number, wind: number) => {
  const at = (a: number, b: number, k = 1) => {
    const d = B.f.clone().multiplyScalar(Math.cos(a) * Math.cos(b)).addScaledVector(B.s, Math.sin(a) * Math.cos(b)).addScaledVector(B.u, Math.sin(b));
    const x = d.dot(cam.r), y = d.dot(cam.u);
    return { x: c[0] + x * R * k, y: c[1] - y * R * 0.95 * k, z: d.dot(cam.back), kx: Math.sqrt(Math.max(0, 1 - x * x)) };
  };
  const u = R / 50, up2 = Math.atan2(B.u.dot(cam.r), B.u.dot(cam.u)), front = B.f.dot(cam.back);
  const H = { ...headBlob(L.seed, R, 0), asym: 0.03 * Math.sign(B.f.dot(cam.r)), rot: up2 };
  const hp = blobPts(c[0], c[1], H), ow = 5 * u, thick = thickAngle(light);
  // hat / hair: rim circle on the sphere + crown arc
  const visor = (col: string) => {
    const inn: P2[] = [], out: P2[] = [];
    for (let i = -8; i <= 8; i++) { const a = i / 8 * 0.95, q = at(a, 0.42, 1.06), w = at(a * 0.86, 0.3, 1.52 - 0.12 * (i / 8) ** 2); inn.push([q.x, q.y]); out.push([w.x, w.y]); }
    p.poly([...inn, ...out.reverse()], col, 4 * u);
  };
  const dome = (b0: number, k: number, col: string, bangs: number) => {
    const rim: P2[] = [];
    const N = 60, loop = Array.from({ length: N }, (_, i) => at((i / N) * Math.PI * 2, b0 + (bangs ? 0.07 * Math.sin((i / N) * Math.PI * 2 * 11) : 0), k));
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
  if (hatOn && front < -0.1) visor(mul(L.hat, [0.75, 0.75, 0.8]));
  p.shadedFill(hp, L.skin, mul(L.skin, [0.78, 0.74, 0.86]), light, R, 0.4);
  // face
  p.clip(hp, () => {
    for (const s of [-1, 1]) {
      const q = at(s * 0.3, 0.03); if (q.z < 0.06) continue;
      const kx = clamp(q.kx, 0.3, 1), open = 1 - F.lid, w = F.eye;
      if (open < 0.16) p.stroke([[q.x - 8 * u * kx, q.y], [q.x + 8 * u * kx, q.y]], 3.8 * u);
      else {
        if (w > 0.05) p.ell(q.x, q.y, 12 * u * w * kx, 13 * u * w * open, "#ffffff", 2.8 * u);
        p.ell(q.x + F.px * 4 * u * kx, q.y - F.py * 4 * u, lerp(4.6, 3.6, w) * u * kx, lerp(7, 4.4, w) * u * open, INK, 0);
      }
      const b = at(s * 0.31, 0.4 + F.brow * 0.14 + w * 0.1); if (b.z < 0.03) continue;
      const bx = clamp(b.kx, 0.3, 1), dir = s * Math.sign(B.s.dot(cam.r) || 1);
      taper(p, [b.x - dir * 8 * u * bx, b.y - F.tilt * 5 * u], [b.x + dir * 9 * u * bx, b.y + F.tilt * 3 * u], 5 * u, 2.6 * u);
    }
    const m = at(0, -0.42 - F.open * 0.05);
    if (m.z > 0.04) {
      const kx = clamp(m.kx, 0.28, 1), w = F.w * 13 * u * kx, cv = F.curve * 5 * u, o = F.open * 17 * u;
      const top: P2[] = [], bot: P2[] = [];
      for (let i = 0; i <= 14; i++) { const k = (i / 14) * 2 - 1, r = Math.sqrt(1 - k * k); top.push([m.x + k * w, m.y + cv * (0.4 - k * k) - o * 0.32 * r * (1 - clamp(F.curve))]); bot.push([m.x + k * w, m.y + cv * (0.4 - k * k) + o * r]); }
      if (F.open < 0.07) p.stroke(top, 4 * u);
      else {
        const shape = [...top, ...bot.slice().reverse()];
        p.poly(shape, "#6b1626", 0);
        p.clip(shape, () => { p.ell(m.x, m.y + o * 1.05, w * 0.62, o * 0.5, "#ee6f77", 0); p.poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y + 4.5 * u] as P2)], "#ffffff", 0); });
        p.poly(shape, null, 3.4 * u);
      }
    }
  });
  p.inkRing(hp, ow, thick);
  const pts = hatOn ? dome(L.hatKind === "helmet" ? 0.3 : 0.4, 1.1, L.hat, 0) : dome(0.42, 1.05, L.hair, 1);
  if (pts.length) {
    if (hatOn && L.hatKind === "helmet") p.clip(pts, () => { for (const a of [0]) { const s: P2[] = []; for (let i = 0; i <= 14; i++) { const q = at(a, 0.3 + (i / 14) * 2.6, 1.12); if (q.z > -0.15) s.push([q.x, q.y]); } if (s.length > 1) p.stroke(s, 15 * u, "#fff3d6"); } });
    p.inkRing(pts, ow * 0.95, thick);
  }
  if (hatOn && front >= -0.1) visor(mul(L.hat, [0.82, 0.8, 0.86]));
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
      const base = W(0.05, 0.4, -0.5), bend = pose.wind, top = W(0.05, 2.02, -0.52 - 0.3 * bend + 0.05 * Math.sin(pose.t * 13)), mid = W(0.05, 1.2, -0.5 - 0.04 * bend);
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
    put(D(headC) + 0.16, () => drawHead(p, X(headC), 0.31, B, cam, L, pose.face, pose.hatOn, light, pose.wind));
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
