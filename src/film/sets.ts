// Interior and special sets. Every set is a group shown only in its own shots.
import * as THREE from "three";
import { NOINK } from "../lib/ink";
import { ctex, rep } from "../lib/paint";
import { lathe, mat, windU } from "./world";
import { hash, lerp } from "./util";
void windU;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type G2 = CanvasRenderingContext2D;
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const adder = (R: THREE.Group) => (g: THREE.BufferGeometry, m: THREE.Material, p: number[], r = [0, 0, 0], shadow = true) => { const o = new THREE.Mesh(g, m); o.position.set(p[0], p[1], p[2]); o.rotation.set(r[0], r[1], r[2]); o.castShadow = shadow; o.receiveShadow = true; R.add(o); return o; };
const grime = (g: G2, r: () => number, w: number, h: number, n = 60, c = "60,45,80") => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${c},${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 20 + r() * 140, 3 + r() * 14); } };

// ---------------- sea of clouds ----------------
export const makeClouds = () => {
  const n = 460, g = new THREE.IcosahedronGeometry(1, 3), I = new THREE.InstancedMesh(g, mat("#cddcf6"), n), o = new THREE.Object3D(); I.frustumCulled = false; I.layers.set(NOINK); I.castShadow = false; I.receiveShadow = false;
  const update = (dz: number, y0: number) => { for (let i = 0; i < n; i++) { const L = 560, z = ((((hash(i * 3.1) * L + dz) % L) + L) % L) - L / 2, r = 6 + hash(i * 7) ** 1.7 * 23; o.position.set((hash(i * 1.9) - 0.5) * 560, y0 + (hash(i * 5) - 0.5) * 13 - r * 0.2, z); o.scale.set(r * 1.35, r * (0.62 + hash(i) * 0.3), r * 1.25); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.instanceMatrix.needsUpdate = true; };
  update(0, -40); return { I, update };
};

// ---------------- cockpit ----------------
const screenTex = (k: number) => ctex("scr" + k, 256, 256, (g) => {
  g.fillStyle = "#0c1330"; g.fillRect(0, 0, 256, 256);
  if (k === 0) { g.fillStyle = "#3f8fe8"; g.fillRect(28, 28, 200, 100); g.fillStyle = "#b9783a"; g.fillRect(28, 128, 200, 100); g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(28, 128); g.lineTo(228, 128); g.stroke(); for (const y of [72, 100, 156, 184]) { g.lineWidth = 4; g.beginPath(); g.moveTo(104, y); g.lineTo(152, y); g.stroke(); } g.strokeStyle = "#ffd23a"; g.lineWidth = 12; g.beginPath(); g.moveTo(58, 128); g.lineTo(104, 128); g.lineTo(128, 150); g.lineTo(152, 128); g.lineTo(198, 128); g.stroke(); }
  if (k === 1) { g.strokeStyle = "#46e08a"; g.lineWidth = 7; g.beginPath(); g.arc(128, 150, 88, Math.PI, 0); g.stroke(); g.lineWidth = 5; for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; g.beginPath(); g.moveTo(128 + 88 * Math.cos(a), 150 + 88 * Math.sin(a)); g.lineTo(128 + 72 * Math.cos(a), 150 + 72 * Math.sin(a)); g.stroke(); } g.strokeStyle = "#ff6bd0"; g.lineWidth = 8; g.beginPath(); g.moveTo(128, 200); g.lineTo(128, 120); g.lineTo(172, 72); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(128, 176); g.lineTo(112, 212); g.lineTo(144, 212); g.fill(); }
  if (k === 2) for (let i = 0; i < 4; i++) { const x = 46 + i * 46; g.fillStyle = "#26325e"; g.fillRect(x, 40, 28, 170); g.fillStyle = i > 1 ? "#ffd23a" : "#46e08a"; g.fillRect(x, 210 - 120, 28, 120); g.strokeStyle = "#ff5a3c"; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 6, 62); g.lineTo(x + 34, 62); g.stroke(); }
});
export const makeCockpit = () => {
  const R = new THREE.Group(), front = new THREE.Group(), rear = new THREE.Group(); R.add(front, rear); const add = adder(R), addF = adder(front), addB = adder(rear), wall = mat("#8d93b5"), dark = mat("#3b3d5e"), trim = mat("#5a5d86"), seat = mat("#35a7a0"), seat2 = mat("#2a7f86"), red = mat("#ff5a3c"), cream = mat("#fff3dc");
  const panelT = ctex("breakers", 1024, 1024, (g, r) => { g.fillStyle = "#9aa0c2"; g.fillRect(0, 0, 1024, 1024); grime(g, r, 1024, 1024, 90); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.strokeStyle = "rgba(40,36,70,.7)"; g.lineWidth = 6; g.strokeRect(30 + x * 490, 30 + y * 490, 470, 470); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const cx = 80 + x * 490 + i * 46, cy = 90 + y * 490 + j * 56; g.fillStyle = "#2f3154"; g.beginPath(); g.arc(cx, cy, 13, 0, 7); g.fill(); g.fillStyle = ["#d9dcec", "#d9dcec", "#ffc23a", "#ff6b4a", "#8fe0c0"][Math.floor(r() * 5)]; g.beginPath(); g.arc(cx - 2, cy - 3, 7, 0, 7); g.fill(); } } });
  add(box(3.0, 0.1, 3.2), mat("#4a4d74"), [0, -0.05, 0.1], [0, 0, 0], false);
  addB(box(3.0, 2.5, 0.1), mat("#ffffff", panelT), [0, 1.2, -1.15], [0, 0, 0], false); addB(box(0.86, 1.95, 0.06), mat("#aeb5d6"), [0, 1.0, -1.08], [0, 0, 0], false); addB(box(0.6, 0.5, 0.03), mat("#8d95bd"), [0, 1.5, -1.05], [0, 0, 0], false); addB(new THREE.SphereGeometry(0.05, 12, 10), cream, [0.32, 1.0, -1.02], [0, 0, 0], false);
  for (const s of [-1, 1]) { add(box(0.1, 1.05, 2.9), mat("#ffffff", panelT), [s * 1.42, 0.5, 0.2], [0, 0, 0], false); add(box(0.12, 0.62, 1.1), wall, [s * 1.4, 1.75, -0.6], [0, 0, 0], false); add(box(0.1, 1.2, 0.09), trim, [s * 1.36, 1.55, 0.7], [0.18, 0, 0], false); addF(box(0.12, 1.2, 0.12), trim, [s * 1.3, 1.56, 1.5], [-0.32, 0, 0], false); add(box(0.12, 0.1, 2.4), trim, [s * 1.4, 1.03, 0.4], [0, 0, 0], false); }
  add(box(3.0, 0.1, 1.9), wall, [0, 2.14, -0.3], [0, 0, 0], false); addF(box(0.1, 1.1, 0.1), trim, [0, 1.62, 1.52], [-0.34, 0, 0], false); addF(box(2.8, 0.12, 0.12), trim, [0, 2.1, 1.3], [0, 0, 0], false); addB(box(5, 2.4, 0.12), mat("#6d72a3"), [0, 3.27, 0.72], [0, 0, 0], false); addB(box(5, 0.09, 0.16), trim, [0, 2.1, 0.74], [0, 0, 0], false); for (const s of [-1, 1]) addB(box(1.2, 5, 0.12), mat("#6d72a3"), [s * 2.05, 1.6, 0.9], [0, 0, 0], false);
  const over = add(box(1.1, 0.1, 1.0), mat("#ffffff", rep(panelT, 0.5, 0.5)), [0, 2.02, 0.5], [0.16, 0, 0], false); void over;
  // seats
  for (const s of [-1, 1]) { const x = s * 0.42; add(box(0.58, 0.72, 0.16), seat, [x, 0.82, -0.36], [-0.1, 0, 0]); addB(box(0.4, 0.26, 0.13), seat2, [x, 1.44, -0.44], [-0.1, 0, 0]); add(box(0.6, 0.16, 0.58), seat, [x, 0.42, -0.02]); add(box(0.3, 0.36, 0.3), dark, [x, 0.18, -0.02]); for (const q of [-1, 1]) add(box(0.08, 0.08, 0.44), dark, [x + q * 0.31, 0.72, -0.1]); }
  // dashboard, glare shield, screens
  add(box(2.75, 0.62, 0.42), mat("#565b94"), [0, 0.72, 1.22]); add(box(2.8, 0.09, 0.62), mat("#3d4170"), [0, 1.07, 1.13]); for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.018, 10, 8), mat("#c9cfe0"), [-1.2 + i * 0.4, 0.98, 1.44]); add(box(2.76, 0.05, 0.43), mat("#ff5a3c"), [0, 0.86, 1.225]);
  const screens: THREE.Mesh[] = [];
  for (const [x, y, k] of [[-0.35, 0.87, 0], [0, 0.87, 2], [0.35, 0.87, 0], [-0.35, 0.56, 1], [0, 0.56, 2], [0.35, 0.56, 1]]) { add(box(0.33, 0.295, 0.05), mat("#15162a"), [x, y, 0.995]); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.245), new THREE.MeshBasicMaterial({ map: screenTex(k), fog: false })); m.position.set(x, y, 0.966); m.rotation.y = Math.PI; screens.push(m); R.add(m); }
  add(box(0.3, 0.36, 0.7), trim, [0, 0.18, 0.55]); const levers = new THREE.Group(); R.add(levers); const la = adder(levers); for (const s of [-1, 1]) { la(box(0.045, 0.22, 0.045), mat("#c9cfe0"), [s * 0.07, 0.42, 0.5], [0.3, 0, 0]); la(new THREE.SphereGeometry(0.05, 14, 10), s > 0 ? red : cream, [s * 0.07, 0.53, 0.535]); }
  const yokes = [-1, 1].map((s) => { const y = new THREE.Group(), ya = adder(y); ya(new THREE.TorusGeometry(0.17, 0.028, 10, 24, Math.PI), mat("#23243c"), [0, 0, 0], [0, 0, Math.PI]); for (const q of [-1, 1]) ya(new THREE.CylinderGeometry(0.036, 0.036, 0.15, 12), mat("#23243c"), [q * 0.17, 0.06, 0]); ya(box(0.12, 0.09, 0.07), red, [0, -0.16, 0]); const c = new THREE.Group(); c.add(y); adder(c)(new THREE.CylinderGeometry(0.035, 0.045, 0.5, 12), mat("#c9cfe0"), [0, -0.3, 0.14], [0.5, 0, 0]); c.position.set(s * 0.42, 0.98, 0.6); R.add(c); return { c, y }; });
  // master warning lamps on the glare shield, facing the crew and the camera
  const lamps = [-0.42, 0.42].map((x) => { add(box(0.24, 0.13, 0.12), mat("#15162a"), [x, 1.16, 1.0]); const m = new THREE.Mesh(box(0.19, 0.085, 0.16), new THREE.MeshBasicMaterial({ color: 0x551111, fog: false })); m.position.set(x, 1.165, 1.0); R.add(m); return m; });
  const seats = new THREE.Group(); void seats;
  // coffee cup sliding on the shield
  const cup = new THREE.Group(), ca = adder(cup); ca(lathe([[0.001, 0], [0.05, 0], [0.062, 0.13]], 20), cream, [0, 0, 0]); ca(new THREE.TorusGeometry(0.035, 0.012, 8, 16), cream, [0.075, 0.07, 0]); ca(new THREE.CircleGeometry(0.055, 20), mat("#5a3020"), [0, 0.118, 0], [-Math.PI / 2, 0, 0]); cup.position.set(0.1, 1.115, 1.0); R.add(cup);
  return { R, front, rear, screens, lamps, yokes, levers, cup };
};

// ---------------- cabin ----------------
export const makeCabin = () => {
  const R = new THREE.Group(), add = adder(R), seat = mat("#3f63c9"), head = mat("#fff3dc"), arm = mat("#4b4d6e"), wallC = mat("#f3e6d2"), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 1.0, 0.86), fog: false }), sky = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.72, 1.15), fog: false });
  add(box(3.6, 0.1, 11), mat("#5b4c86"), [0, -0.05, -3.6], [0, 0, 0], false); add(box(0.5, 0.012, 11), mat("#8d6bb8"), [0, 0.006, -3.6], [0, 0, 0], false);
  for (const s of [-1, 1]) {
    add(box(0.1, 2.0, 11), wallC, [s * 1.82, 0.95, -3.6], [0, 0, s * -0.06], false); add(box(0.75, 0.42, 11), mat("#e4d5c4"), [s * 1.45, 2.05, -3.6], [0, 0, s * 0.25], false); add(box(0.06, 0.03, 11), glow, [s * 1.0, 1.9, -3.6], [0, 0, 0], false); add(box(0.04, 0.05, 11), mat("#ff5a3c"), [s * 1.755, 0.72, -3.6], [0, 0, 0], false);
    for (let i = 0; i < 12; i++) { const z = 1.2 - i * 0.82; add(box(0.05, 0.5, 0.36), mat("#cdbfae"), [s * 1.755, 1.2, z], [0, 0, s * -0.06], false); const w = new THREE.Mesh(box(0.06, 0.4, 0.26), sky); w.position.set(s * 1.745, 1.2, z); w.rotation.z = s * -0.06; R.add(w); add(box(0.55, 0.012, 0.02), mat("#a99a8c"), [s * 1.32, 1.86, z + 0.4], [0, 0, s * 0.25], false); }
  }
  add(box(2.4, 0.08, 11), mat("#fdf5e8"), [0, 2.3, -3.6], [0, 0, 0], false); add(box(3.7, 2.6, 0.1), mat("#e9dac6"), [0, 1.1, -8.8], [0, 0, 0], false); add(box(0.8, 1.9, 0.06), mat("#c5b39f"), [0, 0.95, -8.72], [0, 0, 0], false);
  const seats: THREE.Vector3[] = [];
  for (let r = 0; r < 8; r++) for (const x of [-1.1, -0.52, 0.52, 1.1]) { const z = -r * 1.02; add(box(0.54, 0.74, 0.15), seat, [x, 0.86, z - 0.3], [-0.12, 0, 0]); add(box(0.4, 0.24, 0.06), head, [x, 1.16, z - 0.235], [-0.12, 0, 0]); add(box(0.54, 0.16, 0.52), seat, [x, 0.42, z]); add(box(0.4, 0.34, 0.3), arm, [x, 0.17, z - 0.05]); add(box(0.05, 0.07, 0.42), arm, [x + (x > 0 ? -0.29 : 0.29), 0.68, z - 0.05]); seats.push(V(x, 0, z)); }
  return { R, seats };
};

// ---------------- fuel stand ----------------
export const makeFuel = () => {
  const R = new THREE.Group(), add = adder(R), iron = mat("#4b4d6e"), brass = mat("#ffb52e"), wood = mat("#b5703f"), red = mat("#ff5a3c"), cream = mat("#fff3dc"), dark = mat("#2f2d49");
  // tanker truck
  const truck = new THREE.Group(), T = adder(truck); T(lathe([[0.001, -2.6], [0.9, -2.55], [1.15, -2.3], [1.15, 2.3], [0.9, 2.55], [0.001, 2.6]], 36), cream, [0, 2.05, -0.6], [Math.PI / 2, 0, 0]); T(new THREE.CylinderGeometry(1.165, 1.165, 0.7, 36, 1, true), red, [0, 2.05, -0.6], [Math.PI / 2, 0, 0]); T(box(1.9, 0.25, 7), iron, [0, 0.82, 0.3]); T(box(2.1, 1.7, 1.5), red, [0, 1.75, 3.0]); T(box(2.14, 0.7, 0.9), mat("#6fb2e8"), [0, 2.1, 3.15]); T(box(1.8, 0.66, 0.1), mat("#6fb2e8"), [0, 2.1, 3.74]); T(box(2.2, 0.3, 0.2), cream, [0, 0.9, 3.8]); for (const z of [-2.2, -1.2, 2.9]) for (const s of [-1, 1]) { T(new THREE.CylinderGeometry(0.52, 0.52, 0.36, 24), dark, [s * 0.95, 0.52, z], [0, 0, Math.PI / 2]); T(new THREE.CylinderGeometry(0.24, 0.24, 0.4, 16), cream, [s * 0.95, 0.52, z], [0, 0, Math.PI / 2]); } R.add(truck);
  // balance scale on a table
  const scale = new THREE.Group(), S = adder(scale); S(box(2.1, 0.08, 0.8), wood, [0, 0.42, 0]); for (const x of [-1, 1]) for (const z of [-0.3, 0.3]) S(box(0.08, 0.42, 0.08), wood, [x * 0.92, 0.21, z]); S(new THREE.CylinderGeometry(0.16, 0.22, 0.06, 28), brass, [0, 0.49, 0]); S(new THREE.CylinderGeometry(0.026, 0.036, 0.5, 14), brass, [0, 0.76, 0]); S(new THREE.SphereGeometry(0.05, 16, 12), brass, [0, 1.03, 0]);
  const beam = new THREE.Group(); beam.position.set(0, 1.0, 0); adder(beam)(box(1.3, 0.045, 0.045), brass, [0, 0, 0]); scale.add(beam);
  const lbl = (t: string, bg: string, fg: string) => ctex("w" + t, 256, 256, (g, r) => { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); grime(g, r, 256, 256, 30, "20,16,40"); g.fillStyle = fg; g.font = "900 132px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 128, 138); });
  const pans = [-1, 1].map((s) => { const q = new THREE.Group(), a = adder(q); a(lathe([[0.001, 0], [0.24, 0.01], [0.29, 0.06]], 30), mat("#ffb52e", undefined, THREE.DoubleSide), [0, 0, 0]); for (let i = 0; i < 3; i++) { const t = (i / 3) * Math.PI * 2 + 0.5, x = Math.cos(t) * 0.27, z = Math.sin(t) * 0.27, L = Math.hypot(0.27, 0.38), c = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, L, 6), iron); c.position.set(x / 2, 0.25, z / 2); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(-x, 0.38, -z).normalize()); q.add(c); } scale.add(q); void s; return q; });
  const kg = new THREE.Group(), ka = adder(kg); ka(box(0.36, 0.34, 0.28), mat("#ffffff", lbl("KG", "#4c4f78", "#fff3dc")), [0, 0.17, 0]); ka(new THREE.TorusGeometry(0.08, 0.022, 8, 18), dark, [0, 0.38, 0]); const lb = new THREE.Group(), lba = adder(lb); lba(box(0.23, 0.2, 0.18), mat("#ffffff", lbl("LB", "#ff7a4d", "#fff3dc")), [0, 0.1, 0]); lba(new THREE.TorusGeometry(0.05, 0.015, 8, 16), dark, [0, 0.23, 0]); scale.add(kg, lb); R.add(scale);
  // glass gauge
  const gauge = new THREE.Group(), g = adder(gauge); g(new THREE.CylinderGeometry(0.52, 0.58, 0.18, 34), iron, [0, 0.09, 0]); g(new THREE.CylinderGeometry(0.52, 0.52, 0.14, 34), iron, [0, 2.4, 0]); g(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 14), red, [0, 2.55, 0]); for (let i = 0; i < 4; i++) { const t = (i / 4) * Math.PI * 2 + Math.PI / 4; g(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 10), iron, [Math.cos(t) * 0.5, 1.25, Math.sin(t) * 0.5]); }
  const fuel = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 1, 34), mat("#f0780a")); fuel.castShadow = true; gauge.add(fuel); const top = new THREE.Mesh(new THREE.CircleGeometry(0.43, 34), mat("#ffab2e")); top.rotation.x = -Math.PI / 2; gauge.add(top);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 2.12, 34, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide })); glass.position.y = 1.25; glass.layers.set(NOINK); gauge.add(glass); const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false })); shine.position.set(-0.24, 1.3, 0.42); shine.rotation.y = -0.5; shine.layers.set(NOINK); gauge.add(shine);
  g(new THREE.TorusGeometry(0.475, 0.022, 8, 40), red, [0, 2.12, 0], [Math.PI / 2, 0, 0]); for (let i = 1; i < 8; i++) g(box(0.13, 0.02, 0.02), i === 4 ? cream : iron, [0.24, 0.2 + i * 0.24, 0.43], [0, 0.5, 0]); const arrow = g(new THREE.ConeGeometry(0.09, 0.2, 4), red, [0.66, 2.12, 0.1], [0, 0, Math.PI / 2]); R.add(gauge);
  return { R, truck, scale, beam, pans, kg, lb, gauge, fuel, top, arrow };
};

// ---------------- glider ----------------
export const makeGlider = () => {
  const G = new THREE.Group(), add = adder(G), w = mat("#fffaf0"), c = mat("#ff5a3c");
  const prof = (z: number) => (z < 1.4 ? 0.52 * Math.sqrt(1 - (1 - z / 1.4) ** 2) : z < 3 ? 0.52 : 0.52 * (1 - 0.8 * Math.min(1, (z - 3) / 2.6)));
  const body = lathe([[0.001, 0], ...Array.from({ length: 34 }, (_, i) => { const z = 0.03 + (i / 33) * 7; return [prof(z), -z]; }), [0.001, -7.02]], 34); add(body, w, [0, 0, 1.6], [Math.PI / 2, 0, 0]);
  add(lathe([[prof(0.02) + 0.01, -0.02], [prof(0.2) + 0.012, -0.2], [prof(0.5) + 0.012, -0.5]], 34), c, [0, 0, 1.6], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(8.4, 0.09, 0.82), q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) if (q.getX(i) * s > 0) { q.setZ(i, q.getZ(i) * 0.5 - 0.06); q.setY(i, q.getY(i) * 0.6 + 0.42); } g.computeVertexNormals(); add(g, w, [s * 4.5, 0.3, -1.1]); const t = box(0.9, 0.07, 0.6); add(t, c, [s * 8.3, 0.7, -1.16], [0, 0, s * 0.05]); add(box(1.35, 0.05, 0.42), w, [s * 0.66, 1.05, -5.05]); }
  add(box(0.07, 1.25, 0.7), c, [0, 0.55, -4.98], [-0.14, 0, 0]);
  add(new THREE.CylinderGeometry(0.33, 0.33, 0.02, 32), mat("#3a3658"), [0, 0.525, 0.0]); add(new THREE.TorusGeometry(0.33, 0.045, 10, 36), mat("#ff5a3c"), [0, 0.53, 0.0], [Math.PI / 2, 0, 0]); // open cockpit rim
  return G;
};

// ---------------- go-karts ----------------
export const makeKart = (col: string, n: number) => {
  const G = new THREE.Group(), add = adder(G), body = mat(col), dark = mat("#2f2d49"), cream = mat("#fff3dc"), steel = mat("#c9cfe0");
  add(box(0.9, 0.1, 1.7), dark, [0, 0.2, 0]); add(box(0.62, 0.22, 0.62), body, [0, 0.34, 0.72], [0.22, 0, 0]); add(box(1.15, 0.13, 0.24), body, [0, 0.22, 1.1]); for (const s of [-1, 1]) add(box(0.22, 0.24, 0.85), body, [s * 0.54, 0.32, 0.02]);
  add(box(0.52, 0.55, 0.12), dark, [0, 0.55, -0.42], [-0.2, 0, 0]); add(box(0.5, 0.1, 0.46), dark, [0, 0.3, -0.18]); add(box(0.4, 0.3, 0.34), steel, [0.32, 0.45, -0.72]); add(box(1.1, 0.1, 0.14), body, [0, 0.36, -0.98]);
  const num = ctex("num" + n, 128, 128, (g) => { g.fillStyle = "#fff3dc"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#241726"; g.font = "900 96px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 64, 70); }); add(box(0.34, 0.3, 0.03), mat("#ffffff", num), [0, 0.5, 1.02], [-0.5, 0, 0]);
  const wheels: THREE.Object3D[] = []; for (const z of [-0.62, 0.74]) for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(s * 0.66, 0.24, z); const a = adder(h); a(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 22), dark, [0, 0, 0], [0, 0, Math.PI / 2]); a(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12), cream, [0, 0, 0], [0, 0, Math.PI / 2]); a(box(0.29, 0.05, 0.2), steel, [0, 0, 0]); G.add(h); wheels.push(h); }
  const st = add(new THREE.TorusGeometry(0.15, 0.025, 8, 22), dark, [0, 0.72, 0.36], [-0.5, 0, 0]); return { G, wheels, st };
};

// ---------------- barbecue spot ----------------
export const makeBbq = () => {
  const R = new THREE.Group(), add = adder(R), st = mat("#c9cfe0"), cl = mat("#35a7a0"), red = mat("#ff5a3c"), dark = mat("#2f2d49");
  add(box(0.62, 0.05, 0.5), cl, [0, 0.42, 0]); add(box(0.62, 0.62, 0.05), cl, [0, 0.78, -0.27], [-0.18, 0, 0]); for (const s of [-1, 1]) { add(box(0.04, 0.66, 0.04), st, [s * 0.33, 0.33, 0.1], [0.5, 0, 0]); add(box(0.04, 0.66, 0.04), st, [s * 0.33, 0.33, -0.1], [-0.5, 0, 0]); add(box(0.07, 0.05, 0.5), dark, [s * 0.34, 0.68, 0]); }
  const gr = new THREE.Group(), g = adder(gr); g(new THREE.SphereGeometry(0.36, 26, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), red, [0, 0.95, 0]); g(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 26), dark, [0, 0.95, 0]); for (let i = 0; i < 3; i++) { const t = (i / 3) * Math.PI * 2; g(new THREE.CylinderGeometry(0.02, 0.02, 0.75, 8), st, [Math.cos(t) * 0.22, 0.36, Math.sin(t) * 0.22], [Math.sin(t) * 0.2, 0, -Math.cos(t) * 0.2]); } for (let i = 0; i < 3; i++) g(new THREE.CapsuleGeometry(0.035, 0.18, 6, 12), mat("#c4562f"), [-0.12 + i * 0.12, 1.0, 0.02], [Math.PI / 2, 0, 0.2]); gr.position.set(-0.78, 0, 0.12); R.add(gr);
  return { R, grill: gr };
};
void lerp;
