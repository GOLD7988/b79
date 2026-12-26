// The place: an old airbase runway turned racetrack at sunset, painted textures + ink, and the silent airliner.
import * as THREE from "three";
import { NOINK } from "../lib/ink";
import { twoTone, untone, TONE } from "../lib/shade";
import { ctex, rep, grassHD } from "../lib/paint";
import { hash } from "./util";

export const SUN = new THREE.Vector3(-0.6, 0.5, 0.34).normalize();
const M = new Map<string, THREE.MeshLambertMaterial>();
export const mat = (c: string, map?: THREE.Texture, side: THREE.Side = THREE.FrontSide) => {
  const k = c + (map?.uuid ?? "") + side; let m = M.get(k);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: c, map: map ?? null, side })); M.set(k, m); }
  return m;
};
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: number[], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(p[0], p[1], p[2]); o.rotation.set(r[0], r[1], r[2]); o.castShadow = o.receiveShadow = true; return o; };

const asphalt = () => ctex("asphaltRace", 1024, 2048, (g, r) => { // 14 m x 28 m
  const W = 1024, H = 2048;
  g.fillStyle = "#77748a"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, R = 60 + r() * 200, c = r() > 0.5 ? "150,144,160" : "84,80,108"; for (const oy of [-H, 0, H]) { const q = g.createRadialGradient(x, y + oy, 0, x, y + oy, R); q.addColorStop(0, `rgba(${c},.32)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y + oy - R, 2 * R, 2 * R); } }
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? "rgba(190,184,196,.35)" : "rgba(50,46,70,.35)"; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
  g.lineCap = "round"; g.lineJoin = "round";
  for (let y = 0; y < H; y += 512) { g.strokeStyle = "rgba(38,33,56,.75)"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.strokeStyle = "rgba(190,184,200,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y + 5); g.lineTo(W, y + 5); g.stroke(); }
  for (let i = 0; i < 12; i++) { let x = r() * W, y = 60 + r() * (H - 400); const p: number[][] = [[x, y]]; for (let k = 0; k < 7; k++) p.push([(x += (r() - 0.5) * 120), (y += 15 + r() * 40)]); for (const [w, c] of [[7, "rgba(38,33,56,.35)"], [3, "rgba(30,25,46,.9)"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([a, b], n) => (n ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); } }
  for (let i = 0; i < 5; i++) { const x = 140 + r() * 700, y = r() * 1700; g.fillStyle = "rgba(62,58,84,.5)"; g.strokeStyle = "rgba(30,25,46,.7)"; g.lineWidth = 3; g.beginPath(); g.rect(x, y, 90 + r() * 120, 60 + r() * 150); g.fill(); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = 200 + r() * 620, a = (r() - 0.5) * 160; g.strokeStyle = "rgba(34,29,48,.38)"; g.lineWidth = 15; for (const o of [0, 70]) for (const oy of [-H, 0]) { const y = r() * 200 + oy + i * 300; g.beginPath(); g.moveTo(x + o, y); g.bezierCurveTo(x + o + a, y + 300, x + o - a, y + 600, x + o + a * 0.4, y + 1000); g.stroke(); } }
  const paint = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = "rgba(90,84,110,.55)"; for (let i = 0; i < (w * h) / 260; i++) g.fillRect(x + r() * w, y + r() * h, 1 + r() * 7, 1 + r() * 4); };
  for (let y = 80; y < H; y += 512) paint(492, y, 40, 260, "#fff4dc");
  paint(44, 0, 18, H, "#ffb52e"); paint(962, 0, 18, H, "#ffb52e");
});
const canvasStripes = (a: string, b: string) => ctex("stripe" + a + b, 256, 256, (g, r) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 256); } const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "rgba(255,240,200,.25)"); q.addColorStop(1, "rgba(60,20,80,.3)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(60,30,60,.08)"; g.fillRect(r() * 256, r() * 256, 40, 4); } });
const checker = () => ctex("checker", 512, 128, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? "#2a2438" : "#fff6e4"; g.fillRect(x * 32, y * 32, 32, 32); } });
const cloudTex = (seed: number) => ctex("cl" + seed, 1024, 512, (g) => {
  const L: number[][] = []; for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; L.push([130 + t * 764 + (hash(seed + i) - 0.5) * 60, 400, (55 + 120 * Math.sin(Math.PI * t)) * (0.7 + 0.5 * hash(seed * 3 + i))]); }
  for (let i = 0; i < 5; i++) L.push([330 + hash(seed + i * 5) * 360, 270 - hash(seed + i * 9) * 70, 60 + hash(seed + i * 2) * 60]);
  const lay = (dx: number, dy: number, k: number, c: string) => { g.fillStyle = c; g.beginPath(); for (const [x, y, R] of L) { g.moveTo(x + dx * R + R * k, y + dy * R); g.arc(x + dx * R, y + dy * R, R * k, 0, 7); } g.fill(); };
  g.beginPath(); g.rect(0, 0, 1024, 404); g.clip();
  lay(0, 0, 1, "#b58fc0"); g.globalCompositeOperation = "source-atop"; lay(-0.05, -0.1, 0.95, "#d99fb4"); lay(-0.08, -0.2, 0.85, "#f7b795"); lay(-0.12, -0.32, 0.7, "#ffdca8"); lay(-0.16, -0.42, 0.5, "#fff0cf");
});

const pineTex = () => ctex("pine", 256, 256, (g, r) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#fff7c8"); q.addColorStop(0.55, "#c9d6b8"); q.addColorStop(1, "#6f7fa0"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); g.lineCap = "round"; for (let i = 0; i < 220; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = r() > 0.5 ? "rgba(255,250,200,.35)" : "rgba(40,50,90,.3)"; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 14, y + 14 + r() * 22); g.stroke(); } });
/** surface of revolution whose outside really faces out (three needs the profile to climb in y) */
export const lathe = (pts: number[][], n: number, a0 = 0, a1 = Math.PI * 2) => { const v = pts.map(([r, y]) => new THREE.Vector2(r, y)); if (v[0].y > v[v.length - 1].y) v.reverse(); return new THREE.LatheGeometry(v, n, a0, a1); };
/** flat-sided slab from an outline (x, y), thickness along +z; ExtrudeGeometry leaves these outlines without lids */
export const prism = (pts: number[][], d: number) => {
  const v = pts.map(([x, y]) => new THREE.Vector2(x, y)); if (THREE.ShapeUtils.isClockWise(v)) v.reverse();
  const o: number[] = [], P = (i: number, z: number) => o.push(v[i].x, v[i].y, z), n = v.length;
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v, [])) { P(a, d); P(b, d); P(c, d); P(a, 0); P(c, 0); P(b, 0); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; P(i, 0); P(j, 0); P(j, d); P(i, 0); P(j, d); P(i, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(o, 3)); g.computeVertexNormals(); return g;
};
/** wind: every tuft shears with a travelling wave; `gust` spikes when the plane passes */
export const windU = { uT: { value: 0 }, uGust: { value: 0 } };
const tufts = (n: number, z0: number, z1: number) => {
  const v: number[] = [], c: number[] = []; const ca = new THREE.Color("#4f8a35"), cb = new THREE.Color("#b9d65c");
  for (let i = 0; i < 7; i++) { const a = i * 0.9, x = Math.cos(a) * 0.09, z = Math.sin(a) * 0.09, h = 0.22 + 0.2 * hash(i), l = (hash(i + 9) - 0.5) * 0.18; v.push(x - 0.022, 0, z, x + 0.022, 0, z, x + l, h, z + l * 0.5); for (const q of [ca, ca, cb]) c.push(q.r, q.g, q.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, windU); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT; uniform float uGust;").replace("#include <begin_vertex>", "vec3 transformed=position; vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.); float w=sin(uT*3.1+ip.x*.6+ip.z*.35)*.12+sin(uT*7.3+ip.z*1.7)*.05; transformed.z+=(w+uGust*(.75+.25*sin(uT*31.+ip.x*3.)))*position.y*1.3; transformed.x+=w*.6*position.y;"); };
  const I = new THREE.InstancedMesh(g, m, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, d = hash(i * 1.7) ** 2 * 13; o.position.set(s * (7.35 + d), 0, z0 + hash(i * 3.1) * (z1 - z0)); o.rotation.y = hash(i) * 6; o.scale.setScalar(0.7 + hash(i * 5) * 0.9); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }
  I.layers.set(NOINK); I.frustumCulled = false; return I;
};

export const makePlane = () => {
  const G = new THREE.Group(), add = (g: THREE.BufferGeometry, m: THREE.Material, p = [0, 0, 0], r = [0, 0, 0]) => { const o = mesh(g, m, p, r); G.add(o); return o; };
  const LEN = 47, rad = (z: number) => (z < 6 ? 2.5 * Math.sqrt(1 - (1 - z / 6) ** 2) ** 0.9 : z < 32 ? 2.5 : 2.5 * (1 - 0.9 * ((z - 32) / 15) ** 1.7));
  const skin = ctex("fuselage", 4096, 1024, (g, r) => { // x = along the body, y = around (top = middle)
    const X = (z: number) => (z / LEN) * 4096, Y = (phi: number) => (phi / (Math.PI * 2)) * 1024;
    g.fillStyle = "#f6f1ea"; g.fillRect(0, 0, 4096, 1024);
    for (const s of [-1, 1]) {
      const c = Math.PI + s * 1.72; g.fillStyle = "#ff5a3c"; g.beginPath(); g.moveTo(X(2.4), Y(c)); g.lineTo(X(8), Y(c - 0.13)); g.lineTo(X(36), Y(c - 0.13)); g.lineTo(X(47), Y(c - 0.5 * (s > 0 ? 1 : 1))); g.lineTo(X(47), Y(c + 0.4)); g.lineTo(X(36), Y(c + 0.13)); g.lineTo(X(8), Y(c + 0.13)); g.closePath(); g.fill();
      g.fillStyle = "#ffb52e"; g.fillRect(X(7), Y(c + s * 0.21) - 5, X(30), 10);
      for (let i = 0; i < 44; i++) { const z = 7.4 + i * 0.66; if (i === 13 || i === 28) continue; const y = Y(Math.PI + s * 1.36); g.fillStyle = "#2a2f52"; g.beginPath(); g.roundRect(X(z) - 11, y - 17, 22, 34, 9); g.fill(); g.fillStyle = "#6fb2e8"; g.beginPath(); g.roundRect(X(z) - 7, y - 13, 14, 26, 6); g.fill(); }
      g.strokeStyle = "#3b3550"; g.lineWidth = 6; for (const z of [5.4, 15.7, 25.6, 37.4]) { g.beginPath(); g.roundRect(X(z), Y(Math.PI + s * 1.45) - 62, 78, 124, 18); g.stroke(); }
    }
    g.strokeStyle = "rgba(70,60,95,.28)"; g.lineWidth = 3; for (let z = 4; z < 46; z += 3.4) { g.beginPath(); g.moveTo(X(z), 0); g.lineTo(X(z), 1024); g.stroke(); }
    for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(90,70,110,.05)"; g.fillRect(r() * 4096, r() * 1024, 200 + r() * 300, 4 + r() * 12); }
  });
  const zs = [...Array.from({ length: 22 }, (_, i) => 6 * (1 - Math.cos(((i / 21) * Math.PI) / 2)) + 1e-3), ...Array.from({ length: 30 }, (_, i) => 6.4 + (i / 29) * (LEN - 6.4))];
  const body = lathe([[0.0001, 0], ...zs.map((z) => [rad(z), -z]), [0.0001, -LEN - 0.05]], 64), uv = body.attributes.uv as THREE.BufferAttribute, ps = body.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, -ps.getY(i) / LEN, 1 - uv.getX(i));
  skin.wrapS = THREE.ClampToEdgeWrapping; add(body, mat("#ffffff", skin), [0, 0, 0], [Math.PI / 2, 0, 0]).receiveShadow = false;
  const wheels: THREE.Object3D[] = []; const glass = mat("#223a66"), steel = mat("#b9bfd2"), dark = mat("#2d2b45"), wingM = mat("#dfe3ee"), coral = mat("#ff5a3c"), flapM = mat("#c3c9dc");
  const patch = (z0: number, z1: number, c: number, w: number, m: THREE.Material = glass) => add(lathe(Array.from({ length: 9 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / 8; return [rad(z) + 0.05, -z]; }), 10, c - w / 2, w), m, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const fans: THREE.Object3D[] = [], gear = new THREE.Group(), flaps = new THREE.Group(), panes: THREE.Mesh[] = []; G.add(gear, flaps);
  const into = (g: THREE.Group, o: THREE.Object3D) => { g.add(o); return o; };
  for (const s of [-1, 1]) {
    { const pm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); panes.push(patch(1.0, 2.35, Math.PI + s * 0.33, 0.6, pm)); } patch(1.3, 2.5, Math.PI + s * 0.95, 0.5);
    const slab = (p: number[][], d: number) => { const g = prism(p.map(([x, y]) => [x * s, y]), d); g.rotateX(-Math.PI / 2); g.scale(1, 1, -1); const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i += 3) { const t = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, t[0], t[1], t[2]); } g.computeVertexNormals(); return g; };
    const dbl = (m: THREE.MeshLambertMaterial) => mat("#" + m.color.getHexString(), undefined, THREE.DoubleSide);
    add(slab([[0, 0], [21.5, -11], [21.5, -13.2], [7, -9.6], [0, -9.6]], 0.55), dbl(wingM), [s * 1.8, -1.15, -14], [0, 0, s * 0.09]);
    into(flaps, add(slab([[0.6, 0], [8, 0], [8, -2.4], [0.6, -2.4]], 0.18), dbl(flapM), [s * 1.8, -1.25, -23.3], [0.55, 0, s * 0.09]));
    into(flaps, add(slab([[8.8, 0], [15.5, -2.1], [15.5, -3.7], [8.8, -2.1]], 0.16), dbl(flapM), [s * 1.8, -1.2, -23.8], [0.5, 0, s * 0.09]));
    add(slab([[0, 0], [8, -4.4], [8, -6], [0, -4.6]], 0.3), dbl(wingM), [s * 0.8, 0.9, -40], [0, 0, s * 0.1]);
    const e = [[1.02, 0.3], [1.2, 0], [1.42, 0.12], [1.6, 0.8], [1.62, 2.4], [1.35, 4.2], [0.75, 5.4]];
    add(lathe(e.map(([r, z]) => [r, -z]), 40), mat("#ff5a3c", undefined, THREE.DoubleSide), [s * 7.8, -2.75, -14.2], [Math.PI / 2, 0, 0]);
    add(new THREE.TorusGeometry(1.3, 0.13, 8, 36), steel, [s * 7.8, -2.75, -14.25]);
    const fan = new THREE.Group(); fan.position.set(s * 7.8, -2.75, -14.9); fan.add(mesh(new THREE.CircleGeometry(1.15, 30), dark, [0, 0, -0.1])); for (let k = 0; k < 9; k++) fan.add(mesh(new THREE.BoxGeometry(0.2, 2.1, 0.05), steel, [0, 0, 0], [0, 0.5, (k * Math.PI) / 9])); fan.add(mesh(new THREE.ConeGeometry(0.34, 0.6, 18), mat("#fff3d6"), [0, 0, 0.2], [Math.PI / 2, 0, 0])); fans.push(fan); G.add(fan);
    add(new THREE.BoxGeometry(0.3, 1.2, 3.4), wingM, [s * 7.6, -1.3, -16.6]);
    into(gear, add(new THREE.CylinderGeometry(0.2, 0.2, 2.6, 10), steel, [s * 3, -3, -22])); into(gear, add(new THREE.BoxGeometry(0.08, 1.3, 1.7), wingM, [s * 3.5, -2.6, -22]));
    for (const q of [-0.5, 0.5]) for (const w of [-0.65, 0.65]) { const h = new THREE.Group(); h.position.set(s * 3 + q, -4.4, -22 + w); h.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.4, 28), mat("#3d3a48"), [0, 0, 0], [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.43, 18), steel, [0, 0, 0], [0, 0, Math.PI / 2])); for (let k = 0; k < 3; k++) h.add(mesh(new THREE.BoxGeometry(0.45, 0.09, 0.44), mat("#8088a4"), [0, 0, 0], [(k * Math.PI) / 3, 0, 0])); wheels.push(h); gear.add(h); }
  }
  const fg = prism([[1, 0], [-8.6, 0], [-11, 9], [-7.2, 9]], 0.42); fg.rotateY(-Math.PI / 2);
  add(fg, mat("#ff5a3c", undefined, THREE.DoubleSide), [0.21, 1.6, -36]); add(new THREE.CylinderGeometry(1.35, 1.35, 0.5, 30), mat("#ffb52e"), [0, 6.6, -43.4], [0, 0, Math.PI / 2]);
  return { G, fans, gear, flaps, panes, wheels };
};

const puffTex = () => ctex("puff", 256, 256, (g) => { const L = [[90, 150, 58], [150, 160, 56], [118, 98, 58], [172, 108, 44], [66, 108, 40]]; const d = (k: number, dx: number, dy: number, c: string) => { g.fillStyle = c; for (const [x, y, r] of L) { g.beginPath(); g.arc(x + dx, y + dy, r * 1 + k, 0, 7); g.fill(); } }; d(7, 0, 0, "#2b2338"); d(0, 0, 0, "#cbb2c4"); d(-8, -5, -8, "#f3dfd2"); d(-26, -12, -20, "#fff8ea"); });
export class Puffs {
  g = new THREE.Group(); P: { m: THREE.Mesh; t0: number; p: THREE.Vector3; v: THREE.Vector3; s: number; life: number; r: number }[] = [];
  add(t0: number, p: THREE.Vector3, v: THREE.Vector3, s: number, life: number) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: puffTex(), alphaTest: 0.35, alphaToCoverage: true, color: new THREE.Color(1, 0.94, 0.9), fog: false })); m.layers.set(NOINK); this.g.add(m); this.P.push({ m, t0, p, v, s, life, r: hash(t0 * 91 + p.x) * 6 }); }
  update(t: number, cam: THREE.Camera) { for (const q of this.P) { const a = (t - q.t0) / q.life; q.m.visible = a > 0 && a < 1; if (!q.m.visible) continue; const e = 1 - (1 - a) ** 3; q.m.position.copy(q.p).addScaledVector(q.v, e * q.life * 0.6); q.m.position.y += a * a * q.s * 0.35; q.m.scale.setScalar(q.s * (0.2 + 0.95 * e) * (1 - Math.max(0, (a - 0.4) / 0.6) ** 2)); q.m.quaternion.copy(cam.quaternion); q.m.rotateZ(q.r + a * 0.5); } }
}

export const SKY = { ground: ["#2a5fb8", "#6f9fe0", "#f3c6a0", "#ffd58a", "#ff9d6a"], high: ["#123f9a", "#3f86e2", "#bfe0fb", "#d9ecff", "#9cc8f6"] };
export const makeWorld = (crowdGeo: (i: number) => THREE.BufferGeometry, crowdTex: THREE.Texture) => {
  const env = new THREE.Group(), base = new THREE.Group(), race = new THREE.Group(); let R = env; const add = (g: THREE.BufferGeometry, m: THREE.Material, p: number[], r = [0, 0, 0]) => { const o = mesh(g, m, p, r); R.add(o); return o; };
  const c = (h: string) => { const q = untone(h); return new THREE.Vector3(q.r, q.g, q.b); };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 30), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: c("#2a5fb8") }, b: { value: c("#6f9fe0") }, d: { value: c("#f3c6a0") }, e: { value: c("#ffd58a") }, w: { value: c("#ff9d6a") } },
    vertexShader: "varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 a,b,d,e,w; varying vec3 v; void main(){ vec3 n=normalize(v); float h=max(n.y,0.); vec3 k=mix(d,b,smoothstep(.0,.26,h)); k=mix(k,a,smoothstep(.2,.75,h)); float s=max(dot(normalize(vec3(n.x,0.,n.z)),normalize(vec3(-.3,0.,.95))),0.); float g=pow(s,2.5)*(1.-smoothstep(.0,.62,h)); k=mix(k,mix(e,w,smoothstep(.05,.42,h)),g*.92); float d2=distance(n,normalize(vec3(-.36,.13,.93))); k=mix(k,vec3(1.35,1.02,.62),1.-smoothstep(.05,.058,d2)); k+=vec3(.5,.26,.08)*exp(-d2*6.); gl_FragColor=vec4(k,1.); }" }));
  sky.layers.set(NOINK); sky.renderOrder = -2; R.add(sky);
  const clouds: THREE.Mesh[] = [];
  for (let i = 0; i < 34; i++) { const a = (i / 17) * Math.PI * 2 + hash(i) * 0.3, d = 620, hi = i >= 17, s = (hi ? 150 : 190) + hash(i * 3) * 210, m = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), new THREE.MeshBasicMaterial({ map: cloudTex(i % 5), transparent: true, depthWrite: false, fog: false })); m.position.set(Math.sin(a) * d, (hi ? 290 : 60) + hash(i * 7) * (hi ? 330 : 170), Math.cos(a) * d); m.lookAt(0, 60, 0); m.layers.set(NOINK); m.renderOrder = -1; clouds.push(m); R.add(m); }
  R = base;
  add(new THREE.PlaneGeometry(14, 616), mat("#ffffff", rep(asphalt(), 1, 22)), [0, 0.01, 120], [-Math.PI / 2, 0, 0]).castShadow = false;
  add(new THREE.PlaneGeometry(1600, 1600), mat("#ffffff", rep(grassHD(), 200, 200)), [0, -0.04, 100], [-Math.PI / 2, 0, 0]).castShadow = false;
  // farmland, seen from above
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, w = 60 + hash(i) * 90, l = 60 + hash(i * 3) * 110; add(new THREE.PlaneGeometry(w, l), mat(["#d9c25a", "#8fbf4a", "#5f9a3f", "#c8d06a", "#a9853f"][i % 5]), [s * (120 + hash(i * 5) * 420), 0.35 + (i % 7) * 0.06, -330 + (i >> 1) * 42], [-Math.PI / 2, 0, hash(i * 9) * 0.3]).castShadow = false; }
  R.add(tufts(5200, -30, 110));
  // hills
  const hills = new THREE.Group(); base.add(hills);
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-700, -20); for (let i = 0; i <= 60; i++) { const x = -700 + i * 24; sh.lineTo(x, 14 + k * 9 + 10 * Math.sin(i * 0.31 + k * 2 + s) + 7 * Math.sin(i * 0.77 + k)); } sh.lineTo(740, -20); sh.closePath(); const g = new THREE.ShapeGeometry(sh), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: untone(["#5c8a57", "#6f8fa0", "#94a2cb"][k]), fog: false, side: THREE.DoubleSide })); m.position.set(s * (210 + k * 70), 0, 100); m.rotation.y = (-s * Math.PI) / 2; m.layers.set(NOINK); hills.add(m); }
  R = race;
  // barriers, tyres, bunting
  const box = new THREE.BoxGeometry(0.34, 0.62, 2.3), n = 128, B = [new THREE.InstancedMesh(box, mat("#ff5a3c"), n), new THREE.InstancedMesh(box, mat("#fff3dc"), n)], o = new THREE.Object3D(), ct = [0, 0];
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, z = -40 + (i >> 1) * 2.4, w = ((i >> 1) + (s > 0 ? 1 : 0)) % 2; o.position.set(s * 7.75, 0.31, z); o.rotation.set(0, 0, 0); o.updateMatrix(); B[w].setMatrixAt(ct[w]++, o.matrix); }
  B.forEach((b, i) => { b.count = ct[i]; b.castShadow = b.receiveShadow = true; b.frustumCulled = false; R.add(b); });
  const T = new THREE.InstancedMesh(new THREE.TorusGeometry(0.33, 0.15, 10, 20), mat("#3a3650"), 90); let q = 0;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++) { o.position.set((i % 2 ? 1 : -1) * 7.1, 0.16 + k * 0.29, -8 + i * 13 + j * 0.92); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); T.setMatrixAt(q++, o.matrix); }
  T.castShadow = T.receiveShadow = true; T.frustumCulled = false; R.add(T);
  const flags: THREE.Object3D[] = [], fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, -0.5, 0], 3)); fg.computeVertexNormals();
  const fc = ["#ff5a3c", "#ffb52e", "#35a7a0", "#fff3dc", "#5b7be0"].map((h) => mat(h, undefined, THREE.DoubleSide));
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const z = -24 + i * 7; add(new THREE.CylinderGeometry(0.05, 0.06, 3.5, 8), mat("#e8ddd0"), [s * 8.6, 1.75, z]); for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9, f = new THREE.Mesh(fg, fc[(k + i) % 5]); f.rotation.order = "YXZ"; f.rotation.y = Math.PI / 2; f.position.set(s * 8.6, 3.4 - 0.75 * 4 * t * (1 - t), z + t * 7); f.castShadow = true; flags.push(f); R.add(f); } }
  // tents, caravans, pines
  const tc = [["#ff5a3c", "#fff3dc"], ["#35a7a0", "#fff3dc"], ["#ffb52e", "#fff3dc"], ["#5b7be0", "#ffe0a0"]];
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = -26 + (i >> 1) * 8.4 + hash(i) * 2, x = s * (14 + hash(i * 3) * 5);
    if (i % 3 === 1) { const C = new THREE.Group(); C.add(mesh(new THREE.BoxGeometry(2.3, 2, 4.4), mat("#fdf3e2"), [0, 1.45, 0]), mesh(new THREE.BoxGeometry(2.36, 0.5, 4.46), mat(tc[i % 4][0]), [0, 1.0, 0]), mesh(new THREE.BoxGeometry(2.42, 0.75, 1.3), mat("#3b5f92"), [0, 1.85, 0.9]), mesh(new THREE.BoxGeometry(2.42, 1.45, 0.75), mat("#c9b9a4"), [0, 1.3, -1.1]), mesh(new THREE.BoxGeometry(2.5, 0.14, 4.6), mat("#d9cfc4"), [0, 2.5, 0])); for (const w of [-1, 1]) C.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.4, 18), mat("#3a3650"), [0, 0.36, w * 0.45], [0, 0, Math.PI / 2])); C.position.set(x, 0, z); C.rotation.y = (hash(i * 9) - 0.5) * 0.4; R.add(C); }
    else { const g = new THREE.ConeGeometry(2.5, 1.9, 4, 1, true), b = new THREE.CylinderGeometry(2.38, 2.38, 1.5, 4, 1, true), m = mat("#ffffff", rep(canvasStripes(tc[i % 4][0], tc[i % 4][1]), 4, 1), THREE.DoubleSide); add(g, m, [x, 2.6, z], [0, Math.PI / 4, 0]); add(b, m, [x, 0.85, z], [0, Math.PI / 4, 0]); } }
  R = base;
  const pine = (k: number) => { const g = new THREE.ConeGeometry(1.9 - k * 0.45, 3 - k * 0.3, 9); g.translate(0, 2 + k * 1.55, 0); return g; };
  for (let k = 0; k < 3; k++) { const I = new THREE.InstancedMesh(pine(k), mat(["#2f7a55", "#3b8d5c", "#4fa164"][k], pineTex()), 170); for (let i = 0; i < 170; i++) { const s = i % 2 ? 1 : -1; o.position.set(s * (27 + hash(i * 2.3) * 60), -0.3, -110 + hash(i * 7.7) * 330); o.rotation.set(0, i, 0); o.scale.setScalar(1.3 + hash(i * 4.1) * 1.7); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } o.scale.setScalar(1); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; R.add(I); }
  // old air force hangars
  for (let i = 0; i < 3; i++) { const h = new THREE.CylinderGeometry(9, 9, 24, 24, 1, false, -Math.PI / 2, Math.PI), z = 66 + i * 30; h.rotateX(Math.PI / 2); add(h, mat("#8fa39a", undefined, THREE.DoubleSide), [36, 0, z], [0, Math.PI / 2, 0]); add(new THREE.BoxGeometry(0.4, 6.2, 11), mat("#4c5a63"), [23.9, 3.1, z]); add(new THREE.BoxGeometry(0.5, 0.8, 11.6), mat("#d9cfb8"), [23.8, 6.5, z]); }
  R = race;
  // start gantry
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.4, 5.6, 0.4), mat("#ff5a3c"), [s * 8.1, 2.8, -13]);
  add(new THREE.BoxGeometry(16.6, 1.3, 0.3), mat("#ffffff", rep(checker(), 2, 1)), [0, 5.5, -13]);
  // people
  const people: THREE.Mesh[] = []; const pm = new THREE.MeshBasicMaterial({ map: crowdTex, transparent: true, alphaTest: 0.05, color: new THREE.Color(0.98, 0.92, 0.88) });
  for (let i = 0; i < 58; i++) { const s = i % 2 ? 1 : -1, m = new THREE.Mesh(crowdGeo((i * 5 + (i >> 3)) % 8), pm); m.position.set(s * (8.35 + hash(i * 2) * 1.9), 1.24, -20 + (i >> 1) * 2.7 + hash(i * 5) * 1.6); m.scale.setScalar(0.88 + hash(i * 11) * 0.24); m.position.y *= m.scale.x; m.layers.set(NOINK); people.push(m); R.add(m); }
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 160 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2;

  TONE.uLitCol.value.set(1.5, 1.2, 0.88); TONE.uShadeCol.value.set(0.42, 0.38, 0.54); TONE.uShadeLift.value.set(0.025, 0.018, 0.048); TONE.uSat.value = 1.12; TONE.uTerm.value = 0.16;
  return { env, base, race, clouds, flags, people, sun, sky, hills };
};
