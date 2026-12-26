// "Silent landing" test scene: one unbroken camera move, everything posed from the exact time t (any frame rate).
import * as THREE from "three";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK } from "../lib/ink";
import { LensBlur } from "../lib/lensblur";
import { GradeEffect, GRADES } from "../lib/grade";
import { untone } from "../lib/shade";
import { Actor, ALook, APose, Cyclist, Crowd, drawHead, Pose } from "./rig";
import { moods, Mood } from "./face";
import { makeBbq, makeCabin, makeClouds, makeCockpit, makeFuel, makeGlider, makeKart } from "./sets";
import { Pen } from "../lib/toon";
import { TONE } from "../lib/shade";
import { BlendFunction as BF, SepiaEffect } from "postprocessing";
import { makePlane, makeWorld, mat, Puffs, SKY, SUN, windU } from "./world";
import { clamp, hash, lerp, ss, track } from "./util";
void BF;

const LD = 10; // length of the landing take
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- timeline ----------
const speed = track([[0, 5.2], [3.4, 5.2], [5.0, 6.4], [6.3, 7.2], [7.0, 5.5], [8.3, 0], [10, 0]]);
const STEP = 1 / 240, dist: number[] = [0], crankA: number[] = [0];
const cad = track([[0, 7.2], [3.6, 7.2], [5.0, 13], [6.4, 15], [6.9, 5], [7.4, 0], [10, 0]]);
for (let i = 1; i <= LD / STEP + 2; i++) { dist.push(dist[i - 1] + speed(i * STEP) * STEP); crankA.push(crankA[i - 1] + cad(i * STEP) * STEP); }
const samp = (a: number[], t: number) => { const x = clamp(t / STEP, 0, a.length - 1.001), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i); };
const zK = (t: number) => samp(dist, t);

const PASS = 6.2, TOUCH = 7.55;
const nose = (() => { // plane nose z
  const v = track([[0, 40], [TOUCH, 38], [8.2, 27], [9.2, 11], [10, 4]]), a: number[] = [0];
  for (let i = 1; i <= LD / STEP + 2; i++) a.push(a[i - 1] + v(i * STEP) * STEP);
  const off = zK(PASS) + 1 - samp(a, PASS); return (t: number) => samp(a, t) + off;
})();
const planeY = track([[0, 72], [2.6, 54], [3.4, 43], [4.0, 34.5], [4.6, 26], [5.2, 18], [5.75, 13], [6.2, 10.9], [6.85, 9.0], [7.2, 7.0], [TOUCH, 5.06], [10, 5.06]]);
const planeX = track([[0, 34], [3, 20], [3.8, 13], [5.2, 3.4], [5.8, 0.9], [6.4, 0.3], [TOUCH, 0.4], [10, 2.6]]);
const planeRoll = track([[0, 0.42], [4.4, 0.42], [5.8, 0.06], [6.5, -0.03], [7.4, 0], [10, 0]]);
const planeYaw = track([[0, 0.3], [4.4, 0.27], [5.9, 0], [7.8, 0], [9.6, 0.3], [10, 0.31]]);
const planePitch = track([[0, 0.16], [4.8, 0.14], [6.0, 0.03], [7.0, -0.03], [TOUCH, -0.03], [8.0, -0.01], [8.45, 0.075], [10, 0.075]]);

type K = { t: number; p: number[]; l: number[]; fov: number; roll?: number; f?: number; c?: number };
const KEYS: K[] = [ // p, l = position / look point, z relative to the first rider
  { t: 0, p: [-5.0, 1.0, 0.9], l: [0.4, 1.05, -0.5], fov: 45, f: 5.0, c: 9 },
  { t: 1.5, p: [-4.3, 0.95, 0.5], l: [0.4, 1.12, -0.45], fov: 42, f: 4.3, c: 11 },
  { t: 2.3, p: [-3.9, 0.9, 1.3], l: [0.4, 1.15, -0.4], fov: 42, f: 4.1, c: 11 },
  { t: 3.2, p: [-2.4, 0.72, 3.2], l: [0.42, 1.4, -0.5], fov: 45, roll: -2.5, f: 4.0, c: 9 },
  { t: 4.0, p: [-0.35, 0.5, 4.3], l: [0.4, 2.15, -1], fov: 52, roll: 2, f: 4.4, c: 4 },
  { t: 5.1, p: [0.2, 0.45, 3.7], l: [0.5, 2.25, -1], fov: 54, roll: 0, f: 3.8, c: 3 },
  { t: 5.75, p: [-1.1, 0.55, 3.0], l: [0.3, 2.7, -1.6], fov: 60, roll: -4, f: 3.6, c: 2 },
  { t: 6.15, p: [-2.3, 0.7, 1.3], l: [0.45, 3.0, -0.9], fov: 64, roll: -7, f: 3.4, c: 1 },
  { t: 6.6, p: [-2.9, 1.0, -1.6], l: [0.55, 3.5, 2.4], fov: 64, roll: -5, f: 3.8, c: 1 },
  { t: 7.05, p: [-2.1, 1.35, -4.0], l: [0.5, 3.1, 6], fov: 58, roll: -1, f: 4.8, c: 1 },
  { t: 7.7, p: [-0.7, 1.6, -5.5], l: [0.55, 2.4, 6], fov: 50, roll: 1, f: 5.6, c: 1 },
  { t: 8.6, p: [0.1, 1.55, -5.5], l: [0.6, 2.0, 6], fov: 50, roll: 0, f: 5.4, c: 1 },
  { t: 10, p: [0.55, 1.45, -4.8], l: [0.6, 1.85, 6], fov: 49, roll: 0, f: 4.8, c: 3 },
];
const ang = (() => { let prev = 0; return KEYS.map((k, i) => { const d = V(k.l[0] - k.p[0], k.l[1] - k.p[1], k.l[2] - k.p[2]); let y = Math.atan2(d.x, d.z); if (i) { while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI; } prev = y; return { y, p: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; }); })();
const ch = (f: (k: K, i: number) => number) => track(KEYS.map((k, i) => [k.t, f(k, i)]));
const cam = { x: ch((k) => k.p[0]), y: ch((k) => k.p[1]), z: ch((k) => k.p[2]), yaw: ch((_, i) => ang[i].y), pit: ch((_, i) => ang[i].p), fov: ch((k) => k.fov), roll: ch((k) => ((k.roll ?? 0) * Math.PI) / 180), f: ch((k) => k.f ?? 5), c: ch((k) => k.c ?? 0) };

// acting: two riders, every channel is a smooth curve
type Act = { yaw: (t: number) => number; pitch: (t: number) => number; lean: (t: number) => number; point: (t: number) => number; px: (t: number) => number; face: ReturnType<typeof moods> };
const A: Act = {
  yaw: track([[0, -0.75], [0.7, -0.8], [1.25, -1.5], [2.0, -1.45], [2.5, -0.5], [3.3, 0], [4.1, 0.05], [4.45, -1.5], [4.95, -1.6], [5.25, 0.1], [6.0, 0.15], [6.5, -0.4], [7.2, 0], [8.8, 0], [9.25, 2.35], [10, 2.5]]),
  pitch: track([[0, 0], [2.4, 0.05], [3.6, 0.02], [4.5, 0.32], [4.95, 0.42], [5.3, -0.02], [6.0, -0.12], [6.35, 0.5], [7.0, 0.25], [8.6, 0.12], [9.3, 0], [10, 0]]),
  face: moods([[0, "grin"], [1.1, "laugh"], [2.2, "grin"], [3.3, "smile"], [3.95, "puzzled"], [5.0, "scream"], [7.6, "shock"], [9.0, "stunned"]], 5),
  lean: track([[0, 0.35], [3.6, 0.4], [5.2, 0.95], [6.4, 1.1], [7.2, 0.3], [8.4, 0.05], [10, 0.05]]), point: track([[0, 0], [10, 0]]), px: track([[0, 0], [5.2, 0], [5.6, 0.4], [6, -0.3], [9.4, 0], [10, 0]]),
};
const Bt: Act = {
  yaw: track([[0, -0.2], [0.9, -0.35], [1.7, -0.6], [2.6, -0.2], [3.35, 0], [3.7, 0.2], [4.05, 1.55], [4.4, 1.6], [4.75, 0.1], [6.0, 0], [6.5, 0.3], [7.2, 0], [9.05, 0], [9.5, -1.95], [10, -2.0]]),
  pitch: track([[0, 0], [2, 0.12], [3.4, 0], [4.1, 0.3], [4.4, 0.4], [4.8, 0.05], [6, -0.18], [6.4, 0.45], [7.2, 0.25], [8.4, 0.12], [10, 0.1]]),
  face: moods([[0, "laugh"], [0.9, "grin"], [2.6, "smile"], [3.6, "puzzled"], [4.55, "scream"], [7.6, "shock"], [9.2, "stunned"]], 11),
  lean: track([[0, 0.15], [2, 0.3], [4.8, 0.5], [5.3, 1], [6.4, 1.15], [7.3, 0.3], [8.5, 0], [10, 0]]), point: track([[0, 1], [1.5, 1], [2.1, 0], [10, 0]]), px: track([[0, 0], [10, 0]]),
};
const GAP = track([[0, -1.05], [2, -0.85], [5, -0.7], [8.4, -0.45], [10, -0.45]]);
const HATOFF = 6.42;
const pose = (a: Act, t: number, k: number): Pose => {
  const c = samp(crankA, t) * (k ? 0.94 : 1) + k * 1.9, eff = clamp(cad(t) / 15), v = speed(t) / 7;
  const stop = ss(7.9, 8.5, t), swing = Math.sin(c);
  const face = a.face(t, { px: a.px(t) });
  const wob = Math.sin(t * 2.1 + k * 2) * 0.03;
  return { crank: c, wheel: -zK(t) / 0.31, steer: Math.sin(t * 2.1 + k * 2 + 0.6) * 0.09 * (1 - stop) + swing * 0.1 * eff ** 2, roll: (wob - swing * 0.11 * eff ** 2) * (1 - stop) + (k ? -0.07 : 0.1) * stop,
    lean: a.lean(t), sway: swing * 0.028 * (0.4 + eff) * (1 - stop), bob: Math.abs(Math.cos(c)) * 0.03 * (0.4 + eff) + 0.006 * Math.sin(t * 2.5 + k) * stop - 0.1 * Math.exp(-(((t - 6.45) / 0.22) ** 2)), wheelie: 0,
    yaw: a.yaw(t), pitch: a.pitch(t) - 0.05 * Math.cos(2 * c) * eff, tilt: -swing * 0.05 * eff + 0.05 * Math.sin(t * 1.7 + k * 3), face, hatOn: !(k && t > HATOFF), wind: clamp(v * 0.95 + 0.6 * Math.exp(-(((t - 6.7) / 0.35) ** 2)), 0, 1.2), t: t + k * 0.37, foot: ss(8.0, 8.4, t), point: a.point(t) };
};

// ---------- cast ----------
const P0 = { shirt: "#fbf6ee", shirtSh: "#b4aed4", outfit: "pilot" as const };
const CAPTAIN: ALook = { ...P0, skin: "#ffe3c9", hat: "#2f3f7a", hatKind: "pilot", hair: "#8a4b2c", moustache: "#8a4b2c", accent: "#ff5a3c", pants: "#2f3f7a", bars: 4, seed: 21 };
const COPILOT: ALook = { ...P0, skin: "#fff1e2", hat: "#000000", hatKind: "none", hair: "#4a2b22", headset: true, accent: "#35a7a0", pants: "#2f3f7a", bars: 2, seed: 8 };
const CADET: ALook = { skin: "#fff1e2", shirt: "#7f9a6a", shirtSh: "#4a5a52", outfit: "plain", accent: "#d9c48a", hat: "#5f7a55", hatKind: "pilot", hair: "#4a2b22", pants: "#5f7a55", seed: 8 };
const FUELER: ALook = { skin: "#f0bf90", shirt: "#ff8a3c", shirtSh: "#c2443a", outfit: "hivis", hat: "#3f7fd6", hatKind: "cap", hair: "#33222b", glasses: true, pants: "#3a4a86", seed: 14 };
const GRILL: ALook = { skin: "#ffd9b8", shirt: "#e2574c", shirtSh: "#97305a", outfit: "plain", accent: "#fff3dc", hat: "#fff3dc", hatKind: "cap", hair: "#b06a32", beard: "#b06a32", pants: "#c9a86a", fat: 1.35, seed: 31 };
const KID_A: ALook = { skin: "#fff1e2", shirt: "#ffc23a", shirtSh: "#e8742c", outfit: "kid", accent: "#fff3dc", hat: "#e8432f", hatKind: "helmet", hair: "#4a2f28", scarf: "#35a7a0", shoe: "#ff5a3c", k: 0.86, seed: 5 };
const KID_B: ALook = { skin: "#ffe0bd", shirt: "#4f86ea", shirtSh: "#3a3f9e", outfit: "kid", accent: "#ffb52e", hat: "#35a7a0", hatKind: "none", hair: "#5a332a", shoe: "#fff3dc", k: 0.82, seed: 11 };
const PAX: ALook[] = [
  { skin: "#f3cda6", shirt: "#8d5cc7", shirtSh: "#4b3490", outfit: "plain", hat: "", hatKind: "none", hair: "#d9d4e6", bun: true, glasses: true, seed: 41 },
  { skin: "#fff1e2", shirt: "#4a5a94", shirtSh: "#2c2f63", outfit: "plain", accent: "#fff3dc", hat: "", hatKind: "none", hair: "#33222b", seed: 42 },
  { skin: "#c98f63", shirt: "#3aa58a", shirtSh: "#1f5f73", outfit: "stripes", hat: "", hatKind: "none", hair: "#23202b", long: true, seed: 43 },
  { skin: "#ffe3c6", shirt: "#ff7a4d", shirtSh: "#b13a5a", outfit: "kid", hat: "#4f86ea", hatKind: "beanie", hair: "#b06a32", seed: 44, k: 0.9 },
  { skin: "#ffe3c6", shirt: "#e78ab0", shirtSh: "#a04a92", outfit: "plain", hat: "", hatKind: "none", hair: "#e0a33c", long: true, seed: 45 },
  { skin: "#a86f4a", shirt: "#ffb52e", shirtSh: "#cf5a2c", outfit: "stripes", hat: "", hatKind: "none", hair: "#23202b", beard: "#23202b", seed: 46 },
  { skin: "#fff1e2", shirt: "#e2574c", shirtSh: "#97305a", outfit: "stripes", hat: "", hatKind: "none", hair: "#7b4a2a", bald: true, moustache: "#7b4a2a", fat: 1.2, seed: 47 },
  { skin: "#f3cda6", shirt: "#5b9bd6", shirtSh: "#3b4a9c", outfit: "plain", hat: "#d8483e", hatKind: "beanie", hair: "#4a2f28", seed: 48 },
];
const DRIVERS: ALook[] = [["#fff1e2", "#ff5a3c", "#a02a4a", "#ffc23a"], ["#c98f63", "#35a7a0", "#1f5f73", "#fff3dc"], ["#ffe3c6", "#5b7be0", "#3a3f9e", "#e8432f"]].map(([skin, shirt, shirtSh, hat], i) => ({ skin, shirt, shirtSh, outfit: "stripes" as const, accent: "#fff3dc", hat, hatKind: "helmet" as const, hair: "#33222b", scarf: i ? undefined : "#fff3dc", seed: 60 + i }));

// ---------- hand props (metres, drawn with the character's pen) ----------
const rr = (p: Pen, x: number, y: number, w: number, h: number, r: number, c: string, ol = 0.02) => { const g = p.g; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fillStyle = c; g.fill(); if (ol) { g.lineWidth = ol; g.strokeStyle = "#241726"; g.stroke(); } };
const calc = (rot = 0, val = "8", smoke = 0) => (p: Pen, x: number, y: number) => { const g = p.g; g.save(); g.translate(x, y - 0.1); g.rotate(rot); rr(p, 0, 0, 0.25, 0.34, 0.03, "#4c4f78", 0.024); rr(p, 0, -0.1, 0.19, 0.075, 0.012, smoke ? "#ffb09a" : "#c9f0b4", 0.012); g.fillStyle = "#24305a"; g.font = "bold 0.07px Arial, Helvetica, sans-serif"; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(val, 0.08, -0.097); for (let i = 0; i < 9; i++) rr(p, -0.062 + (i % 3) * 0.062, 0.0 + Math.floor(i / 3) * 0.055, 0.042, 0.036, 0.008, i === 8 ? "#ff5a3c" : "#fff3dc", 0.008); g.restore(); };
const burger = (p: Pen, x: number, y: number) => { const g = p.g; g.save(); g.translate(x + 0.07, y - 0.03); for (const [yy, h, c, w] of [[0.055, 0.05, "#e0953f", 0.27], [0.02, 0.035, "#6b3524", 0.28], [-0.008, 0.028, "#ffd23a", 0.29], [-0.03, 0.026, "#7cc24a", 0.3]] as const) rr(p, 0, yy, w, h, 0.014, c, 0.016); g.beginPath(); g.moveTo(-0.14, -0.04); g.bezierCurveTo(-0.14, -0.17, 0.14, -0.17, 0.14, -0.04); g.closePath(); g.fillStyle = "#efaa4f"; g.fill(); g.lineWidth = 0.018; g.strokeStyle = "#241726"; g.stroke(); for (const [a, b] of [[-0.05, -0.09], [0.02, -0.105], [0.07, -0.08]]) p.ell(a, b, 0.012, 0.007, "#fff3dc", 0); g.restore(); };
const toyGlider = (rot: number) => (p: Pen, x: number, y: number) => { const g = p.g; g.save(); g.translate(x + 0.07, y - 0.12); g.rotate(rot); g.scale(0.84, 0.84); g.lineJoin = "round"; g.lineWidth = 0.018; g.strokeStyle = "#241726"; const sh = (pts: number[][], c: string) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); }; sh([[-0.02, 0.0], [0.06, 0.0], [-0.1, -0.3], [-0.15, -0.3]], "#e9e2f2"); sh([[-0.32, -0.01], [-0.26, 0.03], [0.2, 0.045], [0.31, 0.01], [0.2, -0.035], [-0.26, -0.02]], "#fffaf0"); sh([[0.2, 0.045], [0.31, 0.01], [0.2, -0.035]], "#ff5a3c"); sh([[-0.32, -0.01], [-0.36, -0.14], [-0.29, -0.14], [-0.24, -0.02]], "#ff5a3c"); sh([[0.0, 0.02], [0.09, 0.02], [-0.06, 0.3], [-0.12, 0.3]], "#fffaf0"); g.restore(); };
const cupProp = (p: Pen, x: number, y: number) => { rr(p, x, y - 0.05, 0.1, 0.13, 0.015, "#fff3dc"); };
const book = (p: Pen, x: number, y: number) => { const g = p.g; g.save(); g.translate(x + 0.17, y - 0.03); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0.06); g.lineTo(s * 0.17, 0.02); g.lineTo(s * 0.17, -0.16); g.lineTo(0, -0.12); g.closePath(); g.fillStyle = "#ff5a3c"; g.fill(); g.lineWidth = 0.018; g.strokeStyle = "#241726"; g.stroke(); } g.restore(); };

type Key = number[]; // t, x,y,z, look x,y,z, fov, roll(deg)
const path = (k: Key[]) => { const tr = Array.from({ length: 8 }, (_, i) => track(k.map((q) => [q[0], q[i + 1] ?? 0]))); return (t: number) => tr.map((f) => f(t)); };
const tk = track, up1 = (t: number, a: number, b: number) => ss(a, b, t);
type Shot = { a: number; b: number; f: (t: number, T: number) => void };
export const DUR = 70.05;

export class Film {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(45, 9 / 16, 0.12, 1700);
  composer: EffectComposer; ink: InkPass; lens: LensBlur; sepia: SepiaEffect; world; plane; puffs = new Puffs(); smoke = new Puffs(); crowd = new Crowd();
  a: Cyclist; b: Cyclist; hat: THREE.Mesh; blobs: THREE.Mesh[] = []; sparks: THREE.InstancedMesh; streaks: THREE.InstancedMesh; planeBlob: THREE.Mesh; chunks: THREE.InstancedMesh; pop: THREE.Mesh;
  clouds = makeClouds(); pit = makeCockpit(); cabin = makeCabin(); fuel = makeFuel(); glider = makeGlider(); karts = [makeKart("#ff5a3c", 7), makeKart("#35a7a0", 3), makeKart("#5b7be0", 12)]; bbq = makeBbq();
  cast: Record<string, Actor> = {}; pax: Actor[]; drv: Actor[]; pane: { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; pen: Pen }[] = []; sunDir = SUN.clone(); shots: Shot[]; shades: THREE.Mesh[] = [];
  constructor(canvas: HTMLCanvasElement, w = 1080, h = 1920) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.renderer.toneMapping = THREE.NoToneMapping;
    this.scene.fog = new THREE.Fog(untone("#e9c3ae"), 90, 900);
    this.world = makeWorld((i) => this.crowd.geo(i), this.crowd.tex); const W = this.world;
    this.plane = makePlane(); this.plane.G.rotation.order = "YXZ";
    this.scene.add(W.env, W.base, W.race, W.sun, W.sun.target, this.puffs.g, this.smoke.g, this.plane.G, this.clouds.I, this.pit.R, this.cabin.R, this.fuel.R, this.glider, this.bbq.R, ...this.karts.map((k) => k.G));
    this.plane.panes.forEach((m) => { const cv = document.createElement("canvas"); cv.width = cv.height = 512; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.center.set(0.5, 0.5); tex.rotation = Math.PI; (m.material as THREE.MeshBasicMaterial).map = tex; this.pane.push({ cv, tex, pen: new Pen(cv.getContext("2d")!) }); });
    this.a = new Cyclist({ shirt: "#ffc23a", shirtSh: "#e8742c", stripe: "#fff3dc", shoe: "#ff5a3c", bike: "#ff5a3c", skin: "#fff1e2", hat: "#e8432f", hatKind: "helmet", hair: "#4a2f28", scarf: "#35a7a0", seed: 5 });
    this.b = new Cyclist({ shirt: "#4f86ea", shirtSh: "#3a3f9e", stripe: "#ffb52e", shoe: "#fff3dc", bike: "#35a7a0", skin: "#ffe0bd", hat: "#35a7a0", hatKind: "cap", hair: "#5a332a", flag: "#ff5a3c", seed: 11 });
    const mk = (l: ALook, r = 896) => { const a = new Actor(l, r); a.mesh.layers.set(NOINK); a.proxy.traverse((o) => o.layers.set(NOINK)); this.scene.add(a.mesh, a.proxy); return a; };
    this.cast = { captain: mk(CAPTAIN, 1152), copilot: mk(COPILOT, 1152), cadet: mk(CADET), fueler: mk(FUELER, 1152), grill: mk(GRILL, 1024), weekend: mk({ ...CAPTAIN, hatKind: "none", shirt: "#4f86ea", shirtSh: "#3a3f9e", outfit: "stripes", accent: "#fff3dc", scarf: "#ff5a3c" }, 1152), kidA: mk(KID_A), kidB: mk(KID_B) }; this.pax = PAX.map((l) => mk(l, 640)); this.drv = DRIVERS.map((l) => mk(l, 768));
    for (const c of [this.a, this.b]) { c.mesh.layers.set(NOINK); c.proxy.traverse((o) => o.layers.set(NOINK)); this.scene.add(c.mesh, c.proxy); }
    const bc = document.createElement("canvas"); bc.width = bc.height = 128; const bg = bc.getContext("2d")!, q = bg.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, "rgba(28,20,60,.75)"); q.addColorStop(0.5, "rgba(28,20,60,.4)"); q.addColorStop(1, "rgba(28,20,60,0)"); bg.fillStyle = q; bg.fillRect(0, 0, 128, 128);
    const bt = new THREE.CanvasTexture(bc), blob = (w2: number, l: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w2, l), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); m.renderOrder = 1; this.scene.add(m); return m; };
    this.blobs = [blob(0.6, 1.6), blob(0.6, 1.6)]; this.planeBlob = blob(16, 60); this.shades = Array.from({ length: 14 }, () => blob(1, 0.8));
    const hc = document.createElement("canvas"); hc.width = hc.height = 256; const hg = hc.getContext("2d")!; hg.lineWidth = 13; hg.strokeStyle = "#241726"; hg.lineJoin = "round"; hg.fillStyle = "#1f7f7a"; hg.beginPath(); hg.ellipse(182, 158, 62, 17, 0.1, 0, 7); hg.fill(); hg.stroke(); hg.fillStyle = "#35a7a0"; hg.beginPath(); hg.moveTo(44, 160); hg.bezierCurveTo(40, 40, 180, 40, 184, 156); hg.quadraticCurveTo(110, 176, 44, 160); hg.fill(); hg.stroke();
    const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace; this.hat = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: ht, transparent: true, alphaTest: 0.05 })); this.hat.layers.set(NOINK); this.scene.add(this.hat);
    const im = (n: number, col: THREE.Color, op: number) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: false, fog: false }), n); m.frustumCulled = false; m.layers.set(NOINK); this.scene.add(m); return m; };
    this.sparks = im(120, new THREE.Color(5, 2.3, 0.6), 1); this.streaks = im(60, new THREE.Color(1.1, 1.05, 1), 0.5);
    this.chunks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.16, 0.26), mat("#3d3a48"), 24); this.chunks.frustumCulled = false; this.chunks.castShadow = true; this.scene.add(this.chunks);
    { const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d")!, star = (r0: number, r1: number, c: string) => { g.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = (i % 2 ? r0 : r1 * (0.82 + 0.18 * hash(i))); g.lineTo(256 + r * Math.cos(a), 256 + r * Math.sin(a)); } g.closePath(); g.fillStyle = c; g.fill(); }; g.lineJoin = "round"; star(150, 250, "#241726"); star(138, 232, "#ff5a3c"); star(104, 178, "#ffc23a"); star(64, 112, "#fff6e0"); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; this.pop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, alphaTest: 0.3, alphaToCoverage: true, fog: false })); this.pop.layers.set(NOINK); this.scene.add(this.pop); }
    this.landingSmoke(); this.shots = this.board();
    this.composer = new EffectComposer(this.renderer, { multisampling: 4, frameBufferType: THREE.HalfFloatType, stencilBuffer: false });
    this.ink = new InkPass(this.scene, this.cam, { color: "#150d1e", widthNear: 4.6, widthFar: 3.0, farOpacity: 0.95 }); this.lens = new LensBlur({ maxCoC: 22, nearScale: 1.1 }); this.sepia = new SepiaEffect({ intensity: 0 });
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.65 });
    this.composer.addPass(new RenderPass(this.scene, this.cam)); this.composer.addPass(this.ink);
    this.composer.addPass(new EffectPass(this.cam, this.lens.pre)); this.composer.addPass(new EffectPass(this.cam, this.lens.main));
    this.composer.addPass(new EffectPass(this.cam, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), new GradeEffect(GRADES.day, 1), this.sepia));
    this.composer.setSize(w, h, false);
  }
  resize(w: number, h: number) { this.renderer.setSize(w, h, false); this.composer.setSize(w, h, false); }

  // ---------- stage helpers ----------
  private show(...g: THREE.Object3D[]) { g.forEach((o) => (o.visible = true)); }
  private look(p: number[], shake = 0, T = 0) {
    const c = this.cam; c.position.set(p[0] + shake * Math.sin(T * 61), p[1] + shake * Math.sin(T * 73 + 1), p[2]); c.up.set(0, 1, 0); c.lookAt(p[3], p[4] + shake * 0.4 * Math.sin(T * 67), p[5]); c.rotateZ(((p[7] ?? 0) * Math.PI) / 180); c.fov = p[6]; c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  private focus(p: THREE.Vector3 | number[], blur: number) { const v = Array.isArray(p) ? V(p[0], p[1], p[2]) : p; const d = V(0, 0, 0); this.cam.getWorldDirection(d); this.lens.focus = Math.max(0.3, v.clone().sub(this.cam.position).dot(d)); this.lens.cInf = blur; }
  /** light: lit colour, shade colour, lift; card tint; fog */
  private light(o: { dir?: THREE.Vector3; at?: number[]; size?: number; lit?: number[]; shade?: number[]; lift?: number[]; card?: number[]; fog?: [string, number, number] } = {}) {
    const S = this.world.sun, at = o.at ?? [0, 0, 0], sz = o.size ?? 26; this.sunDir.copy(o.dir ?? SUN); S.target.position.set(at[0], at[1], at[2]); S.position.copy(this.sunDir).multiplyScalar(80).add(S.target.position);
    const sc = S.shadow.camera as THREE.OrthographicCamera; if (sc.right !== sz) { sc.left = -sz; sc.right = sz; sc.top = sz; sc.bottom = -sz; sc.updateProjectionMatrix(); }
    const L = o.lit ?? [1.5, 1.2, 0.88], D = o.shade ?? [0.42, 0.38, 0.54], U = o.lift ?? [0.025, 0.018, 0.048]; TONE.uLitCol.value.set(L[0], L[1], L[2]); TONE.uShadeCol.value.set(D[0], D[1], D[2]); TONE.uShadeLift.value.set(U[0], U[1], U[2]);
    const c = o.card ?? [1.02, 0.96, 0.88]; for (const a of [...Object.values(this.cast), ...this.pax, ...this.drv]) a.mat.color.setRGB(c[0], c[1], c[2]);
    const f = o.fog ?? ["#e9c3ae", 90, 900], F = this.scene.fog as THREE.Fog; F.color.copy(untone(f[0])); F.near = f[1]; F.far = f[2];
  }
  private act(a: Actor, P: APose, off?: number, shadow = 0) { a.mesh.visible = a.proxy.visible = true; a.draw(P, this.cam, this.sunDir, off); if (shadow) { const m = this.shades.find((s) => !s.visible); if (m) { m.visible = true; m.position.set(P.root.x, P.root.y + 0.025, P.root.z); m.scale.setScalar(shadow); } } }
  private planeAt(x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, gear = true) { const p = this.plane; this.show(p.G); p.G.position.set(x, y, z); p.G.rotation.set(rx, ry, rz); p.wheels.forEach((w) => { w.scale.set(1, 1, 1); w.position.y = -4.4; }); p.gear.visible = p.flaps.visible = gear; this.panes("smile", "smile", 0, false); }
  /** the crew's faces behind the two front windows */
  private panes(capt: string | Mood[], cop: string | Mood[], t: number, on = true, yaw = 0) {
    [capt, cop].forEach((m, i) => {
      const k = i === 0 ? 1 : 0, q = this.pane[k], g = q.pen.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#1e3d6e"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#2b5596"; g.beginPath(); g.moveTo(0, 0); g.lineTo(210, 0); g.lineTo(60, 512); g.lineTo(0, 512); g.fill();
      if (on) { g.setTransform(1, 0, 0, 1, 256, 256); const F = moods(typeof m === "string" ? [[0, m]] : m, 3 + i)(t), e = new THREE.Euler(0, yaw + (i ? -0.2 : 0.2), 0.04 * Math.sin(t * 9 + i)), B = { f: V(0, 0, 1).applyEuler(e), s: V(1, 0, 0).applyEuler(e), u: V(0, 1, 0).applyEuler(e) }; q.pen.ol = 8; drawHead(q.pen, [0, 40 + 6 * Math.sin(t * 11 + i)], 190, B, { r: V(1, 0, 0), u: V(0, 1, 0), back: V(0, 0, 1) }, i ? COPILOT : CAPTAIN, F, true, -2.2, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.16; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(330, 0); g.lineTo(420, 0); g.lineTo(250, 512); g.lineTo(160, 512); g.fill(); g.globalAlpha = 1; }
      q.tex.needsUpdate = true;
    });
  }
  private streak(t: number, n: number, f: (i: number) => { p: number[]; d: number[]; len: number } | null) { const d = new THREE.Object3D(); this.show(this.streaks); for (let i = 0; i < 60; i++) { const s = i < n ? f(i) : null; if (s && s.len > 0.01) { d.position.set(s.p[0], s.p[1], s.p[2]); d.lookAt(s.p[0] + s.d[0], s.p[1] + s.d[1], s.p[2] + s.d[2]); d.scale.set(0.02 * Math.min(3, 0.6 + s.len * 0.12), 0.02 * Math.min(3, 0.6 + s.len * 0.12), s.len); } else d.scale.setScalar(0); d.updateMatrix(); this.streaks.setMatrixAt(i, d.matrix); } this.streaks.instanceMatrix.needsUpdate = true; void t; }
  private spray(t: number, t0: number, t1: number, src: (t: number) => number[], k = 1) {
    this.show(this.sparks); const d = new THREE.Object3D();
    for (let i = 0; i < 120; i++) { const life = 0.35 + hash(i) * 0.4, tt = t - t0 - hash(i * 3) * life, n = Math.floor(tt / life), kk = tt - n * life, st = t - kk, on = tt > 0 && st < t1, sd = i * 13 + n * 7, vx = (hash(sd) - 0.5) * 13 * k, vy = (2 + hash(sd + 1) * 6) * k, vz = (2 + hash(sd + 2) * 7) * k, s = src(st), v = V(vx, vy - 12 * kk, -vz), fade = on ? (1 - kk / life) * k : 0; d.position.set(s[0] + (hash(sd + 5) - 0.5) * 1.4 * k + vx * kk, Math.max(0.05, s[1] + vy * kk - 6 * kk * kk), s[2] - vz * kk); d.lookAt(d.position.clone().add(v)); d.scale.set(0.07 * fade, 0.07 * fade, 0.9 * fade); d.updateMatrix(); this.sparks.setMatrixAt(i, d.matrix); }
    this.sparks.instanceMatrix.needsUpdate = true;
  }
  private race(t: number, awe: number, turn: number, gust = 0) {
    this.show(this.world.race); windU.uT.value = t; windU.uGust.value = gust * 0.9;
    this.world.flags.forEach((f, i) => { f.rotation.y = Math.PI / 2 + 0.35 * Math.sin(t * 4 + i * 0.9); f.rotation.x = 0.25 + 0.3 * Math.sin(t * 5.3 + i * 0.7) + gust * (0.7 + 0.25 * Math.sin(t * 30 + i)); });
    let near = false; this.world.people.forEach((m) => { const s = V(0, 0, 0).subVectors(m.position, this.cam.position); m.rotation.set(0, Math.atan2(-s.x, -s.z), 0); near ||= s.length() < 90; }); if (near) this.crowd.draw(t, awe, turn);
  }
  private dome(k: keyof typeof SKY) { const u = (this.world.sky.material as THREE.ShaderMaterial).uniforms; ["a", "b", "d", "e", "w"].forEach((n, i) => { const c = untone(SKY[k][i]); (u[n].value as THREE.Vector3).set(c.r, c.g, c.b); }); }
  private ground(t: number) { this.show(this.world.env, this.world.base); this.dome("ground"); windU.uT.value = t; windU.uGust.value = 0; }
  private sky(t: number, speed = 34, y0 = -40) { this.show(this.world.env, this.clouds.I); this.dome("high"); this.world.env.position.y = -70; this.clouds.update(-t * speed, y0); }

  private landingSmoke() {
    const mainZ = (t: number) => nose(t) - 22, add = this.puffs.add.bind(this.puffs);
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const t0 = TOUCH + i * 0.035; add(t0, V(0.4 + s * 3 + (hash(i) - 0.5), 0.6 + hash(i * 3) * 0.6, mainZ(t0) - 0.5), V(s * (1 + hash(i * 7) * 2.5), 1.2 + hash(i * 5) * 2, 6 + hash(i) * 6), 2.4 + hash(i * 9) * 2.6, 1.1 + hash(i * 4) * 0.7); }
    for (let i = 0; i < 34; i++) { const t0 = 8.42 + i * 0.045; add(t0, V(0.4 + (hash(i * 2) - 0.5) * 2.4, 0.6, nose(t0) - 3), V((hash(i) - 0.5) * 6, 1 + hash(i * 3) * 2, 3), 2 + hash(i * 6) * 2.2, 1 + hash(i) * 0.7); }
    for (let i = 0; i < 30; i++) { const t0 = 6.35 + i * 0.03, s = (i % 2 ? 1 : -1) * (2.6 + hash(i * 3) * 3.6) + 0.5; add(t0, V(s, 0.12, zK(t0) - 2.5 + hash(i) * 5), V(s * 0.4, 0.5, 6), 0.35 + hash(i * 5) * 0.5, 0.6 + hash(i * 8) * 0.5); }
    for (let i = 0; i < 12; i++) { const t0 = 7.35 + i * 0.07; add(t0, V((i % 2) * 1.05, 0.1, zK(t0) - 0.5), V((hash(i) - 0.5) * 0.8, 0.4, 1), 0.25 + hash(i) * 0.2, 0.5); }
    // everything else lives on the film clock
    const S = this.smoke.add.bind(this.smoke);
    for (const [t0, s, k] of [[0.45, -1, 1], [0.95, 1, 1.1], [1.35, -1, 1.3], [1.7, 1, 1.2], [1.95, -1, 0.8]]) for (let i = 0; i < 5; i++) S(t0 + i * 0.05, V(s * 7.8 + (hash(i + t0) - 0.5) * 1.2, -2.7, -20.5 - i * 0.9), V((hash(i * 3) - 0.5) * 3, 1.6 + hash(i) * 2, -13), (2.2 + hash(i * 7) * 1.8) * k, 1.1);
    for (let i = 0; i < 10; i++) S(11.55 + i * 0.05, V(-7.8 + (hash(i) - 0.5) * 1.4, -2.7 + (hash(i * 3) - 0.5), -13.4), V((hash(i * 5) - 0.5) * 4, 2.5, 4), 0.9 + hash(i * 7) * 1.1, 0.9);
    for (const [t0, s] of [[56.98, 0], [57.36, 1]]) for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; S(t0 + (i % 4) * 0.02, V(-3.6, 0.55, 0.65 - s * 1.3), V(Math.cos(a) * 5, 1 + Math.abs(Math.sin(a)) * 4, Math.sin(a) * 4 - 3), 0.7 + hash(i * 3) * 1.1, 0.6 + hash(i) * 0.4); }
    for (let i = 0; i < 46; i++) S(56.6 + i * 0.03, V(-3 + (hash(i) - 0.5) * 1.6, 0.25, -1.6), V((hash(i * 3) - 0.5) * 4, 1.4, -16), 0.8 + hash(i * 7) * 1.4, 0.7);
    for (let i = 0; i < 44; i++) S(58.45 + i * 0.032, V((hash(i) - 0.5) * 3, 0.4, -5.5), V((hash(i * 3) - 0.5) * 12, 2.2, -12), 1.2 + hash(i * 7) * 1.9, 0.8);
    for (let i = 0; i < 26; i++) S(59.72 + i * 0.03, V((i % 2 ? 1 : -1) * (1.2 + hash(i) * 2.6), 0.4, 96.5 - hash(i * 3) * 3), V((i % 2 ? 1 : -1) * 2.4, 1.6, 2.2), 0.9 + hash(i * 7) * 1.5, 1.1 + hash(i) * 0.6);
  }

  // ---------- the landing take (its own clock, 0..10) ----------
  private landing(t: number, rumbleK = 1) {
    const z = zK(t), c = this.cam; this.ground(t); this.light({ at: [0, 0, t < 6 ? z + 2 : lerp(z + 2, z + 20, ss(6, 8, t))] });
    const hit = (t0: number, amp: number, life: number) => (t > t0 ? amp * Math.exp(-(t - t0) / life) : 0), rumble = rumbleK * (0.05 * Math.exp(-(((t - 6.5) / 0.35) ** 2)) + hit(TOUCH, 0.03, 0.12) + hit(8.44, 0.045, 0.14));
    c.position.set(cam.x(t) + rumble * Math.sin(t * 61), cam.y(t) + rumble * Math.sin(t * 73 + 1), z + cam.z(t));
    const yw = cam.yaw(t), pt = cam.pit(t) + rumble * 0.25 * Math.sin(t * 67); c.up.set(0, 1, 0);
    c.lookAt(c.position.x + Math.sin(yw) * Math.cos(pt), c.position.y + Math.sin(pt), c.position.z + Math.cos(yw) * Math.cos(pt)); c.rotateZ(cam.roll(t)); c.fov = cam.fov(t); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const gap = GAP(t), pa = V(-0.05, 0, z), pb = V(1.08, 0, z + gap); this.show(this.a.mesh, this.a.proxy, this.b.mesh, this.b.proxy, ...this.blobs);
    this.a.draw(pa, pose(A, t, 0), c, SUN); this.b.draw(pb, pose(Bt, t, 1), c, SUN);
    const shade = Math.exp(-(((t - 6.62) / 0.42) ** 4)), tint = (m: THREE.MeshBasicMaterial) => m.color.setRGB(lerp(1.02, 0.6, shade), lerp(0.96, 0.58, shade), lerp(0.88, 0.78, shade)); tint(this.a.mat); tint(this.b.mat);
    this.blobs.forEach((m, i) => { const q = i ? pb : pa; m.position.set(q.x, 0.03, q.z); });
    const h = t - HATOFF; if (h > 0) { this.show(this.hat); const e = Math.min(h, 1.72); this.hat.position.set(1.15 + 0.5 * e, 1.85 + 3.4 * e - 2.53 * e * e + (h > 1.72 ? 0 : 0.1 * Math.sin(h * 9) * (1 - h / 1.72)), zK(HATOFF) - 0.3 + 6.4 * e); this.hat.quaternion.copy(c.quaternion); this.hat.rotateZ(-e * 7.3); }
    const settle = t > TOUCH ? 0.012 * Math.exp(-(t - TOUCH) * 3) * Math.sin((t - TOUCH) * 26) : 0;
    this.planeAt(planeX(t) + 0.25 * Math.sin(t * 1.3), planeY(t) + 0.12 * Math.sin(t * 2.3) * (t < 7 ? 1 : 0), nose(t), planePitch(t) + settle, planeYaw(t), planeRoll(t) + 0.02 * Math.sin(t * 1.9)); this.panes("grit", "scream", t);
    const P = this.plane.G.position; this.show(this.planeBlob); this.planeBlob.position.set(P.x, 0.025, P.z - 23); (this.planeBlob.material as THREE.MeshBasicMaterial).opacity = clamp(1.25 - P.y / 14); this.plane.fans.forEach((f, i) => (f.rotation.z = t * 2.1 + i));
    const gust = Math.exp(-(((t - 6.75) / 0.4) ** 2)); this.race(t, ss(4.2, 5.4, t), t < 6.5 ? -0.8 : 0.9, gust); this.show(this.puffs.g); this.puffs.update(t, c);
    this.streak(t, 46, (i) => { const st = 6.15 + hash(i * 3) * 0.75, k = (t - st) / 0.38; return k > 0 && k < 1 ? { p: [(hash(i * 7) - 0.5) * 11, 0.6 + hash(i * 5) * 5, zK(st) - 9 + 22 * k + hash(i) * 6], d: [0, 0, 1], len: 2.6 * Math.sin(k * Math.PI) } : null; });
    this.lens.focus = cam.f(t); this.lens.cInf = cam.c(t);
  }

  // ---------- cockpit ----------
  private crew(t: number, o: { cap: Partial<APose>; cop: Partial<APose>; yoke?: number; pull?: number; lamps?: number[]; dark?: number; roll?: number; cup?: number }) {
    this.show(this.pit.R); this.sky(t); this.pit.front.visible = this.cam.position.z < 0; this.pit.rear.visible = this.cam.position.z > 0; const p = this.pit, roll = o.yoke ?? 0, pull = o.pull ?? 0;
    p.yokes.forEach(({ c, y }) => { y.rotation.z = roll; c.position.z = 0.6 - pull * 0.16; });
    p.lamps.forEach((m, i) => { const v = o.lamps?.[i] ?? 0; (m.material as THREE.MeshBasicMaterial).color.setRGB(0.32 + 5.2 * v, 0.05 + 0.5 * v, 0.06 + 0.25 * v); });
    p.cup.position.x = 0.02 + (o.cup ?? 0); p.cup.visible = Math.abs(o.cup ?? 0) < 1.2;
    const wh = (s: number, h: number) => [h * 0.17 * Math.cos(roll) + 0.06 * Math.sin(roll) * h, 1.03 + h * -0.17 * Math.sin(roll) * -1, 0.56 - pull * 0.16]; void wh;
    const hand = (h: number) => [h * 0.17 * Math.cos(roll), 1.04 + h * 0.17 * Math.sin(roll), 0.55 - pull * 0.16];
    const base = { by: 0, sit: 1, hip: 0.56, noLegs: true, yaw: 0, pitch: 0, tilt: 0, t };
    this.act(this.cast.captain, { ...base, root: V(0.42, 0, -0.02), hl: hand(-1), hr: hand(1), face: moods([[0, "smile"]])(t), ...o.cap }, this.cam.position.z > 0 ? 0.42 : 0.02);
    this.act(this.cast.copilot, { ...base, root: V(-0.42, 0, -0.02), hl: hand(-1), hr: hand(1), face: moods([[0, "smile"]])(t), ...o.cop }, this.cam.position.z > 0 ? 0.42 : 0.02);
  }
  private pitLight(red = 0, dim = 0) { const k = 1 - 0.38 * dim, r = red; this.light({ dir: V(-0.45, 0.62, 0.64).normalize(), at: [0, 1, 0], size: 4, lit: [1.42 * k + 0.5 * r, 1.22 * k * (1 - 0.35 * r), 1.0 * k * (1 - 0.35 * r)], shade: [0.46 * k + 0.32 * r, 0.44 * k * (1 - 0.3 * r), 0.66 * k * (1 - 0.3 * r)], card: [1.0 * k + 0.22 * r, 0.96 * k * (1 - 0.3 * r), 0.94 * k * (1 - 0.28 * r)], fog: ["#bcd6f2", 160, 520] }); }
  private ramp(f: (t: number) => void, a: number, b: number): Shot { return { a, b, f }; }

  // ---------- storyboard: a / b in film seconds, t = seconds inside the shot ----------
  private board(): Shot[] {
    const S: Shot[] = [], add = (a: number, b: number, f: (t: number, T: number) => void) => S.push({ a, b, f }), C = this.cast;
    const DAY = { fog: ["#93c0f2", 90, 380] as [string, number, number], lit: [1.12, 1.03, 0.94], shade: [0.42, 0.47, 0.8], dir: V(-0.74, 0.4, 0.5).normalize() };
    const flash = (T: number, t0: number, ph = 0) => (T < t0 ? 0 : 0.5 + 0.5 * Math.cos((T - t0) * 11 + ph));

    // 1a  a jet runs dry above the clouds
    { const c = path([[0, -27, 9, 25, 0, -2.5, -15, 54, -5], [1.3, -15, 5.6, 17, 0, -0.6, -9, 50, -1], [3.2, -2.2, 2.7, 8.6, 0.0, 1.0, -1.6, 40, 2]]), fan = tk([[0, 0], [0.6, 11], [1.4, 20], [2.2, 24], [3.3, 25]]);
      add(0, 3.2, (t) => { this.look(c(t), 0.02 * Math.exp(-(((t - 1.4) / 0.6) ** 2)), t); this.light({ ...DAY, at: [0, 0, -20], size: 36 }); this.sky(t); const j = Math.max(0, Math.sin(t * 22)) * 0.012 * Math.exp(-(((t - 1.3) / 0.7) ** 2)); this.planeAt(0, 0.25 * Math.sin(t * 1.6), 0, 0.03 + 0.09 * ss(1.6, 3.2, t) + j, 0, 0.05 * Math.sin(t * 1.3), false); this.plane.fans.forEach((f, i) => (f.rotation.z = fan(t) * 1.6 + i));
        this.panes([[0, "smile"], [0.75, "puzzled"], [1.9, "shock"]], [[0, "smile"], [1.05, "worry"], [2.1, "scream"]], t, true, tk([[0, 0], [2, 0.1], [3.2, -0.15]])(t)); this.show(this.smoke.g); this.smoke.update(t, this.cam); this.focus([0, 0.8, -1], 3);
        this.streak(t, 22, (i) => { const k = (t * 1.4 + hash(i)) % 1; return { p: [(hash(i * 3) - 0.5) * 34, (hash(i * 5) - 0.5) * 20, 20 - k * 70], d: [0, 0, 1], len: 4 * Math.sin(k * Math.PI) }; }); }); }
    // 1b  the maths, proudly presented
    { const c = path([[0, 0.4, 1.5, 23.2, -0.02, 1.36, 20, 42, 0], [1.9, 0.2, 1.52, 22.8, -0.02, 1.4, 20, 40, -2]]), f = moods([[0, "proud"], [0.35, "grin"], [1.25, "laugh"]], 7), h = tk([[0, 0.75], [0.35, 1.32], [1.9, 1.36]]);
      add(3.2, 5.05, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 18] }); this.ground(T); this.fuelSet(t, "truck"); this.planeAt(9, 5.06, 6, 0, -0.35, 0); this.act(C.fueler, { root: V(0, 0, 20), by: 0.12, hl: [-0.33, h(t), 0.34], hr: [0.36, 1.18 + 0.02 * Math.sin(t * 9), 0.3], gr: 1, yaw: 0, pitch: 0.02, tilt: 0.08 * Math.sin(t * 5), face: f(t), t, side: 0.04 * Math.sin(t * 5), props: [{ at: "l", z: 1, f: calc(-0.12 + 0.05 * Math.sin(t * 8), "1.77") }] }, 0.2, 1); this.focus([0, 1.5, 20], 9); }); }
    // 2a  sixty-nine calm passengers
    { const c = path([[0, 0.12, 1.62, 3.9, 0, 1.08, -1.2, 50, 0], [3.9, -0.04, 1.54, 3.5, 0, 1.1, -1.2, 49, 0]]);
      add(5.05, 8.95, (t, T) => { this.look(c(t)); this.cabinLight(); this.show(this.cabin.R); this.passengers(T, "calm"); this.focus([0.5, 1.2, 0], 7); }); }
    // 2b  alarm, then another
    { const c = path([[0, 0.95, 1.6, 3.15, 0.04, 1.42, 0, 50, 2], [1.4, 0.7, 1.58, 3.0, 0.04, 1.42, 0, 49, 0], [2.35, 0.3, 1.56, 2.95, 0.03, 1.42, 0, 50, -3]]), fc = moods([[0, "bliss"], [0.42, "stunned"], [0.75, "puzzled"], [1.62, "worry"]], 3), fp = moods([[0, "smile"], [0.5, "puzzled"], [1.55, "shock"]], 8);
      add(8.95, 11.25, (t, T) => { const l0 = flash(T, 9.27), l1 = flash(T, 10.45, 1.5); this.look(c(t)); this.pitLight(0.75 * Math.max(l0, l1) * (T > 9.27 ? 1 : 0)); this.crew(T, { lamps: [l1, l0], cap: { yaw: tk([[0, 0.12], [0.35, 0.1], [0.6, -0.05], [1.45, 0], [1.8, -0.7], [2.3, -0.75]])(t), pitch: tk([[0, 0.05], [0.5, -0.22], [1.4, -0.2], [1.8, 0]])(t), tilt: 0.03 * Math.sin(T * 3), face: fc(t), hl: t < 0.5 ? undefined : undefined }, cop: { yaw: tk([[0, 0.25], [0.5, 0.45], [1.45, 0.4], [1.85, 0.75], [2.3, 0.8]])(t), pitch: tk([[0, 0], [0.6, -0.1], [2.3, 0]])(t), face: fp(t) } }); this.focus([0.2, 1.3, 0], 4); }); }
    // 2c  the engine dies
    { const c = path([[0, -12.2, -1.4, -8.6, -7.9, -2.55, -14.6, 40, -3], [1.75, -10.6, -1.9, -9.4, -7.8, -2.7, -14.8, 36, 1]]), fan = tk([[0, 0], [0.4, 9], [0.9, 15], [1.35, 17.2], [1.7, 17.4], [2, 17.4]]);
      add(11.25, 13.0, (t, T) => { this.look(c(t), 0.012 * Math.exp(-(((t - 0.45) / 0.3) ** 2)), T); this.light({ ...DAY, at: [-6, -2, -14], size: 14 }); this.sky(T, 26); this.planeAt(0, 0, 0, 0.05, 0, 0.02 * Math.sin(T), false); this.plane.fans.forEach((f) => (f.rotation.z = fan(t) * 2.2)); this.show(this.smoke.g); this.smoke.update(T, this.cam); this.focus([-7.8, -2.75, -14.2], 8); }); }
    // 2d  screens go black, one by one (what the crew sees)
    { const c = path([[0, 0.02, 1.36, -0.62, 0, 0.8, 1.0, 62, 0], [1.4, 0.0, 1.3, -0.38, 0, 0.78, 1.0, 58, 2]]), off = [0.62, 0.95, 0.74, 0.86, 1.1, 0.5];
      add(13.0, 14.22, (t, T) => { this.look(c(t), 0.004, T); this.pitLight(0.25 * flash(T, 9.27), ss(0.5, 1.15, t) * 0.75); this.crew(T, { lamps: [flash(T, 10.45, 1.5), flash(T, 9.27)], yoke: 0.05 * Math.sin(T * 4), cap: {}, cop: {} }); for (const a of [C.captain, C.copilot]) a.mesh.visible = a.proxy.visible = false;
        this.pit.screens.forEach((m, i) => { const k = t < off[i] ? (t > off[i] - 0.16 ? (Math.sin(t * 160) > 0 ? 1.6 : 0.2) : 1.15) : 0.03; (m.material as THREE.MeshBasicMaterial).color.setScalar(k); }); this.focus([0, 0.8, 1], 0); }); }
    // 2e  and the faces that go with it
    { const c = path([[0, -0.1, 1.54, 2.75, 0.02, 1.42, 0, 50, 0], [0.85, 0.0, 1.52, 2.35, 0.02, 1.42, 0, 50, -2]]);
      add(14.22, 15.05, (t, T) => { this.look(c(t)); this.pitLight(0.35 * flash(T, 9.27), 0.7); this.dead(); this.crew(T, { lamps: [flash(T, 10.45, 1.5), flash(T, 9.27)], cap: { yaw: tk([[0, 0], [0.2, -0.05], [0.48, -0.8], [0.9, -0.85]])(t), pitch: tk([[0, -0.2], [0.3, 0.02], [0.9, 0.02]])(t), face: moods([[0, "worry"], [0.14, "shock"]], 3)(t) }, cop: { yaw: tk([[0, 0], [0.15, 0.05], [0.42, 0.8], [0.9, 0.85]])(t), pitch: tk([[0, -0.2], [0.25, 0.02], [0.9, 0.02]])(t), face: moods([[0, "worry"], [0.08, "scream"]], 8)(t) } }); this.focus([0, 1.35, 0], 4); }); }
    // 3a  kilograms are heavy
    { const c = path([[0, 0.4, 1.6, 25.6, 0, 1.08, 20.8, 45, 0], [1.15, 0.25, 1.56, 25.3, 0, 1.08, 20.8, 45, 0], [2.8, 0.05, 1.5, 25.1, 0, 1.14, 20.8, 43, 1]]), f = moods([[0, "puzzled"], [0.55, "smile"], [1.12, "shock"], [2.0, "grin"]], 7);
      add(15.05, 17.85, (t, T) => { const hit = t > 1.1 ? Math.exp(-(t - 1.1) * 7) : 0; this.look(c(t), 0.02 * hit, T); this.light({ at: [0, 0, 18] }); this.ground(T); this.fuelSet(t, "scale", t, -1); this.act(C.fueler, { root: V(0, 0, 20.35), by: 0, hop: 0, hl: [-0.4, 0.8 + 0.16 * hit, 0.3], hr: [tk([[0, 0.4], [0.5, 0.5], [0.95, 0.5], [1.3, 0.42]])(t), tk([[0, 1.5], [0.5, 1.9], [0.95, 1.7], [1.3, 0.85]])(t), 0.3], yaw: tk([[0, 0.3], [0.9, 0.35], [2.8, 0.25]])(t), pitch: tk([[0, 0], [0.5, 0.2], [1.1, -0.18], [2, -0.1], [2.8, 0]])(t), tilt: 0.04 * Math.sin(t * 4), face: f(t), t, crouch: -0.05 * hit } as APose, 0.1, 1); this.focus([0, 1.4, 20.6], 7); }); }
    // 3b  everyone agrees on pounds
    { const c = path([[0, 0.05, 1.55, 25.0, 0, 1.18, 20.8, 46, 0], [2, -0.1, 1.55, 24.9, 0, 1.22, 20.8, 44, -1.5]]), nod = (t: number, p: number) => -0.16 * Math.max(0, Math.sin(t * 10 + p)) * ss(0.7, 0.9, t);
      add(17.85, 19.85, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 18] }); this.ground(T); this.fuelSet(t, "scale", 9, t); const m = (n: number) => moods([[0, "think"], [0.55, n === 1 ? "grin" : "smile"], [0.95, n === 0 ? "proud" : n === 1 ? "laugh" : "bliss"]], 30 + n)(t);
        this.act(C.captain, { root: V(0.66, 0, 20.12), by: -0.25, hl: undefined, hr: [0.36, 1.1, 0.3], gr: 1, yaw: 0.05, pitch: nod(t, 0), tilt: 0.05, face: m(0), t, side: -0.08 }, 0.05, 1); this.act(C.copilot, { root: V(-0.66, 0, 20.12), by: 0.25, hl: [-0.36, 1.1, 0.3], gl: 1, yaw: -0.05, pitch: nod(t, 1.4), tilt: -0.05, face: m(1), t, side: 0.08 }, 0.05, 1);
        this.act(C.fueler, { root: V(0, 0, 20.4), by: 0, hl: [-0.14, 1.06, 0.4], hr: [0.24, 0.98, 0.36], yaw: 0, pitch: -0.06 + nod(t, 2.6), tilt: 0.04 * Math.sin(t * 6), face: m(2), t, props: [{ at: "l", z: 1, f: calc(0.1, "1.77") }] }, 0.1, 1); this.focus([0, 1.4, 20.3], 7); }); }
    // 3c  half a tank, bye bye
    { const c = path([[0, 0.15, 1.4, 25.3, -0.06, 1.45, 20.4, 45, 0], [1.0, 0.12, 1.42, 25.0, -0.05, 1.45, 20.4, 44, 0], [2.65, 0.15, 1.5, 24.2, 0.03, 1.46, 20.4, 42, -2]]), f = moods([[0, "grin"], [0.7, "laugh"], [1.38, "stunned"], [1.75, "guilty"]], 7), pz = tk([[0, -46], [1.2, -76], [2.65, -132]]), py = tk([[0, 5.06], [0.5, 5.5], [2.65, 34]]);
      add(19.85, 22.5, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 16] }); this.ground(T); this.fuelSet(t, "gauge"); this.planeAt(2.4, py(t), pz(t), -tk([[0, 0], [0.5, 0.16], [2.65, 0.22]])(t), Math.PI, 0.04 * Math.sin(t * 2)); this.plane.fans.forEach((q) => (q.rotation.z = t * 40));
        this.act(C.fueler, { root: V(0.5, 0, 20.45), by: 0.0, hl: tk([[0, 0], [1.4, 0], [1.8, 1]])(t) > 0.5 ? [-0.2, 1.2, 0.34] : [-0.34, 0.95, 0.25], hr: [0.42 + 0.1 * Math.sin(t * 13) * (1 - ss(1.2, 1.5, t)), lerp(1.95, 1.2, ss(1.3, 1.7, t)), 0.1], yaw: tk([[0, 0.12], [1.05, 0.1], [1.42, -1.0], [1.9, -0.9], [2.25, -0.05], [2.65, 0]])(t), pitch: tk([[0, 0.08], [1.4, 0], [2.65, -0.04]])(t), tilt: 0.05 * Math.sin(t * 5), face: f(t, { px: tk([[0, 0], [1.4, -0.4], [2.2, 0], [2.65, 0]])(t) }), t }, 0.1, 1); this.focus([0.2, 1.5, 20.45], 7); }); }
    // 4a  too far
    { const c = path([[0, -0.55, 1.6, 3.1, 0.02, 1.42, 0, 50, -2], [2, -0.2, 1.56, 2.8, 0.03, 1.42, 0, 49, 0]]), fc = moods([[0, "uneasy"], [0.75, "grit"], [1.45, "worry"]], 3), fp = moods([[0, "worry"], [1.0, "uneasy"]], 8);
      add(22.5, 24.45, (t, T) => { this.look(c(t)); this.pitLight(0.3 * flash(T, 9.27), 0.35); this.dead(); this.crew(T, { lamps: [flash(T, 10.45, 1.5), flash(T, 9.27)], yoke: 0.06 * Math.sin(T * 3), cap: { yaw: tk([[0, 0.3], [0.9, 0.35], [1.35, -0.55], [2, -0.6]])(t), pitch: -0.04, tilt: 0.05, face: fc(t) }, cop: { yaw: tk([[0, -0.3], [0.8, -0.25], [1.2, 0.6], [2, 0.55]])(t), pitch: 0, face: fp(t) } }); this.focus([0, 1.35, 0], 4); }); }
    // 4b  an idea
    { const c = path([[0, -0.05, 1.56, 2.2, -0.36, 1.36, 0, 42, 2], [0.75, -0.12, 1.56, 2.1, -0.36, 1.38, 0, 41, 1], [1.8, -0.22, 1.54, 1.85, -0.32, 1.42, 0, 43, -3]]), fp = moods([[0, "think"], [0.82, "idea"], [1.4, "grin"]], 8);
      add(24.45, 26.25, (t, T) => { this.look(c(t)); this.pitLight(0.15 * flash(T, 9.27), 0.1); this.dead(); this.crew(T, { lamps: [flash(T, 10.45, 1.5), flash(T, 9.27)], cap: { yaw: -0.8, face: moods([[0, "uneasy"], [1.1, "puzzled"]], 3)(t) }, cop: { yaw: tk([[0, 0.25], [0.7, 0.3], [0.9, 0.02], [1.8, 0.05]])(t), pitch: tk([[0, 0.12], [0.7, 0.18], [0.92, 0.06], [1.8, 0.02]])(t), tilt: tk([[0, 0.08], [0.8, 0.1], [0.95, -0.04], [1.8, -0.02]])(t), face: fp(t), hr: [tk([[0, 0.17], [0.7, 0.2], [0.95, 0.42], [1.8, 0.42]])(t), tk([[0, 1.04], [0.7, 1.1], [0.95, 1.74], [1.8, 1.7]])(t), tk([[0, 0.55], [0.95, 0.12], [1.8, 0.12]])(t)], gr: t > 0.8 ? 2 : 0 } }); this.focus([-0.5, 1.4, 0], 7); }); }
    // 4c + 5a  the old base, remembered
    { const c = path([[0, 0.5, 1.3, 53.2, 0.15, 1.5, 50, 46, 0], [2.3, 0.2, 1.25, 52.85, 0.05, 1.52, 50, 44, 0], [3.4, 0.05, 1.25, 52.55, 0.02, 1.53, 50, 42, 1]]), f = moods([[0, "smile"], [0.7, "proud"], [2.3, "stunned"], [2.75, "puzzled"]], 8);
      add(26.25, 29.6, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 48] }); this.ground(T); this.sepia.intensity = 0.72; this.world.sky.visible = true; this.act(C.cadet, { root: V(0, 0, 50), by: 0.05, hr: tk([[0, 0], [0.25, 0], [0.55, 1]])(t) > 0.02 ? [lerp(0.27, 0.36, ss(0.25, 0.5, t)), lerp(0.8, 1.74, ss(0.25, 0.5, t)), lerp(0.05, 0.22, ss(0.25, 0.5, t))] : undefined, yaw: tk([[0, 0.1], [2.2, 0.05], [2.6, -0.5], [3.05, -0.55], [3.35, -0.2]])(t), pitch: 0.06, tilt: 0, face: f(t), t, side: 0.02 * Math.sin(t * 2) }, 0.2, 1); this.kartAt(0, V(-1.35 + 0.0 * t, 0, 50 + (t - 3.36) * 26), T, "laugh", t > 2.9); this.focus([0, 1.5, 50], 5); }); }
    // 5b  race day
    { const c = path([[0, 0.05, 1.25, 52.55, 0.02, 1.5, 50, 44, 1], [0.5, 0.05, 1.3, 52.7, 0.05, 1.45, 48, 52, -2], [1.75, 0.3, 1.45, 53, 0.1, 1.4, 46, 56, 2]]);
      add(29.6, 31.35, (t, T) => { this.look(c(t), 0.012 * (0.5 + 0.5 * Math.sin(t * 6)), T); this.light({ at: [0, 0, 42] }); this.ground(T); this.race(T, 0, 0); const go = (k: number, x: number, t0: number, v: number) => this.kartAt(k, V(x + 0.15 * Math.sin(T * 5 + k), 0, 53 + (t - t0) * v), T, k === 1 ? "grin" : "laugh", true, 0.05 * Math.sin(T * 7 + k)); go(1, 1.35, 0.5, 17); go(2, -1.5, 0.95, 16); go(0, 0.35, 1.96, 13); this.focus([0, 1.2, 46], 0); }); }
    // 5c  a very happy driver
    { const c = path([[0, -1.7, 0.95, 3.0, 0.05, 0.98, -0.6, 44, -5], [1.65, 0.6, 0.85, 2.7, -0.02, 1.06, -0.6, 40, 4]]);
      add(31.35, 33.05, (t, T) => { const z = 5 + t * 21; const p = c(t); this.look([p[0], p[1], p[2] + z, p[3], p[4], p[5] + z, p[6], p[7]], 0.008, T); this.light({ at: [0, 0, z] }); this.ground(T); this.race(T, 0, 0); this.kartAt(0, V(0.0 + 0.08 * Math.sin(T * 6), 0, z), T, t < 0.8 ? "grin" : "laugh", true, 0.06 * Math.sin(T * 6)); this.kartAt(1, V(2.0, 0, z - 3.6 + 0.6 * Math.sin(t * 2)), T, "focus", true); this.kartAt(2, V(-2.1, 0, z - 5.5 - 0.6 * Math.sin(t * 2)), T, "grin", true); this.focus([0, 1, z - 0.3], 9); }); }
    // 6  silent, and two kids in the way
    { const m = tk([[0, 0.45], [2.6, 2.75], [3.9, 3.95], [5.75, 5.42]]); add(33.05, 38.8, (t) => this.landing(m(t))); }
    // 7a  way too high
    { const c = path([[0, -46, 112, -128, 6, 74, -34, 44, -6], [1.1, -30, 122, -122, 4, 66, -20, 46, 0], [2.15, -14, 130, -112, 2, 58, -8, 48, 4]]);
      add(38.8, 40.95, (t, T) => { this.look(c(t)); this.light({ at: [0, 84, -40], size: 40, fog: ["#c9cfe6", 220, 1100] }); this.ground(T); this.race(T, 0, 0); this.world.hills.visible = false; this.planeAt(2, 84 - t * 2.2, -30 + t * 4, 0.16, 0.03 * Math.sin(t * 2), 0.09 * Math.sin(t * 2.2)); this.focus([0, 84, -40], 0); this.streak(t, 26, (i) => { const k = (t * 1.5 + hash(i)) % 1; return { p: [(hash(i * 3) - 0.5) * 46, 78 + hash(i * 5) * 26, 10 - k * 90], d: [0, 0, 1], len: 5 * Math.sin(k * Math.PI) }; }); }); }
    // 7b  panic in the right seat
    { const c = path([[0, -0.75, 1.62, 3.0, 0.0, 1.44, 0, 51, 4], [1.6, -0.4, 1.58, 2.8, 0.0, 1.44, 0, 50, -3]]), fp = moods([[0, "scream"]], 8), fc = moods([[0, "grit"], [0.9, "focus"]], 3);
      add(40.95, 42.55, (t, T) => { this.look(c(t), 0.01, T); this.pitLight(0.4 * flash(T, 9.27), 0.15); this.dead(); this.crew(T, { lamps: [flash(T, 10.45, 1.5), flash(T, 9.27)], yoke: 0.12 * Math.sin(T * 7), cap: { yaw: 0.05, pitch: -0.05, face: fc(t) }, cop: { yaw: tk([[0, -0.05], [0.55, 0], [0.8, 0.55], [1.6, 0.5]])(t), pitch: tk([[0, -0.15], [0.8, 0.05]])(t), tilt: 0.09 * Math.sin(T * 15), face: fp(t), hl: [-0.1 + 0.03 * Math.sin(T * 24), 1.16 + 0.04 * Math.sin(T * 24), 0.62], gl: 2, hr: [0.36, 1.72 + 0.06 * Math.sin(T * 19), 0.12] } }); this.focus([-0.2, 1.4, 0], 4); }); }
    // 8a  the captain is oddly calm
    { const c = path([[0, 0.05, 1.56, 2.1, 0.36, 1.38, 0, 42, -2], [1.5, 0.28, 1.54, 1.75, 0.4, 1.41, 0, 40, 1]]), fc = moods([[0, "focus"], [0.4, "neutral"], [0.85, "smirk"]], 3);
      add(42.55, 44.05, (t, T) => { this.look(c(t)); this.pitLight(0.12 * flash(T, 9.27), 0); this.dead(); this.crew(T, { lamps: [flash(T, 10.45, 1.5), flash(T, 9.27)], cap: { yaw: tk([[0, 0.1], [0.6, -0.05], [1.5, -0.12]])(t), pitch: tk([[0, -0.06], [0.7, 0.05], [1.5, 0.06]])(t), tilt: tk([[0, 0], [0.8, 0.02], [1.5, 0.09]])(t), face: fc(t) }, cop: { yaw: 0.75, pitch: 0, face: moods([[0, "scream"], [0.9, "puzzled"]], 8)(t) } }); this.focus([0.5, 1.42, 0], 9); }); }
    // 8b  weekends
    { const c = path([[0, -4.6, 1.9, 5.6, 0.1, 0.5, 0.2, 44, -5], [1.6, -1.9, 1.35, 4.2, 0.02, 0.85, 0.2, 40, 2], [3.35, 1.0, 1.2, 3.1, 0, 1.0, 0.1, 38, 5]]), f = moods([[0, "grin"], [0.7, "bliss"], [2.35, "laugh"]], 3);
      add(44.05, 47.35, (t, T) => { this.look(c(t)); this.light({ ...DAY, at: [0, 0, 0], size: 14, dir: V(-0.5, 0.6, 0.62).normalize() }); this.sky(T, 9, -34); const r = 0.1 * Math.sin(t * 1.5), y = 0.12 * Math.sin(t * 1.8); this.show(this.glider); this.glider.position.set(0, y, 0); this.glider.rotation.set(0.02 * Math.sin(t * 1.2), 0, r); this.act(C.weekend, { root: V(0, y - 0.46, 0.0), by: 0, sit: 1, hip: 0.62, noLegs: true, side: -r, hl: [-0.2, 0.95, 0.3], hr: [tk([[0, 0.2], [2.2, 0.2], [2.6, 0.5], [3.35, 0.55]])(t), tk([[0, 0.95], [2.2, 0.95], [2.6, 1.6], [3.35, 1.62]])(t) + 0.03 * Math.sin(t * 12) * ss(2.4, 2.7, t), 0.2], yaw: tk([[0, -0.35], [1.4, -0.1], [2.2, 0.12], [3.35, 0.2]])(t), pitch: 0.1 + 0.03 * Math.sin(t * 2.4), tilt: 0.06 * Math.sin(t * 1.5), face: f(t), t, wind: 0.8 }, 0.02); this.birds(t); this.focus([0, 1, 0.1], 5); this.streak(t, 14, (i) => { const k = (t * 0.5 + hash(i)) % 1; return { p: [(hash(i * 3) - 0.5) * 14, (hash(i * 5) - 0.4) * 7, 8 - k * 26], d: [0, 0, 1], len: 2.2 * Math.sin(k * Math.PI) }; }); }); }
    // 9a  something you never see
    { const c = path([[0, 0.7, 1.6, 3.1, 0.04, 1.42, 0, 50, 0], [2.0, 0.4, 1.58, 2.9, 0.05, 1.42, 0, 49, 0], [2.9, 0.25, 1.6, 2.95, 0.03, 1.4, 0, 54, 17]]), fc = moods([[0, "smirk"], [0.8, "focus"], [2.2, "grit"]], 3), fp = moods([[0, "puzzled"], [1.3, "worry"], [2.25, "scream"]], 8), yk = tk([[0, 0], [1.3, -0.12], [2.1, -0.18], [2.6, 1.05], [2.9, 1.1]]);
      add(47.35, 50.25, (t, T) => { this.look(c(t), 0.012 * ss(2.2, 2.6, t), T); this.pitLight(0.2 * flash(T, 9.27), 0.05); this.dead(); const lean = tk([[0, 0], [2.1, -0.03], [2.7, 0.2], [2.9, 0.22]])(t); this.crew(T, { lamps: [flash(T, 10.45, 1.5), flash(T, 9.27)], yoke: yk(t), pull: 0.6 * ss(2.1, 2.6, t), cup: -1.3 * ss(2.25, 2.85, t), cap: { yaw: tk([[0, -0.4], [0.6, -0.35], [1.0, 0], [2.9, 0]])(t), pitch: tk([[0, 0.03], [1, -0.08], [2.9, -0.05]])(t), tilt: -lean * 0.6, side: lean, face: fc(t) }, cop: { yaw: tk([[0, 0.7], [1.8, 0.75], [2.3, 0.3], [2.9, 0.1]])(t), pitch: 0, tilt: -lean, side: lean * 1.4, face: fp(t) } }); this.focus([0.2, 1.4, 0], 4); }); }
    // 9b  sideways
    { const c = path([[0, 5, 5.5, 29, 0, 0, -10, 52, 6], [1.55, -5, 6.5, 24, 5, -0.5, -10, 58, -7]]), rl = tk([[0, 0.08], [0.8, 0.62], [1.55, 0.7]]), yw = tk([[0, 0], [0.8, -0.42], [1.55, -0.5]]);
      add(50.25, 51.75, (t, T) => { this.look(c(t), 0.05, T); this.light({ ...DAY, at: [0, 0, -14], size: 36, dir: V(-0.55, 0.3, 0.75).normalize() }); this.sky(T, 30, -52); this.planeAt(0, 0.2 * Math.sin(t * 9), 0, 0.12, yw(t), rl(t) + 0.02 * Math.sin(t * 21)); this.panes("grit", "scream", t); this.focus([0, 0, -4], 2); this.streak(t, 60, (i) => { const k = (t * 2.6 + hash(i)) % 1; return { p: [(hash(i * 3) - 0.5) * 50, (hash(i * 5) - 0.5) * 34, 26 - k * 74], d: [0, 0.12, 1], len: 8 * Math.sin(k * Math.PI) }; }); }); }
    // 9c  cabin tips over
    { const c = path([[0, 0.1, 1.55, 3.5, 0, 1.06, -1.2, 46, 6], [0.5, 0.1, 1.55, 3.4, 0, 1.06, -1.2, 47, 22], [1.85, -0.05, 1.5, 2.95, 0, 1.08, -1.2, 46, 26]]);
      add(51.75, 53.6, (t, T) => { this.look(c(t), 0.018, T); this.cabinLight(); this.show(this.cabin.R); this.passengers(T, "tilt", ss(0, 0.5, t)); this.focus([0, 1.2, 0], 5); }); }
    // 10a  levels out, slams down
    { const m = tk([[0, 5.42], [1.0, 6.2], [1.9, 7.52], [3.05, 8.02]]); add(53.6, 56.65, (t) => this.landing(m(t), 1.6)); }
    // 10b  two tyres
    { const c = path([[0, -7.0, 0.8, 4.4, -3.2, 0.95, -0.45, 46, -4], [1.35, -6.4, 0.66, 3.7, -3.2, 0.85, -0.45, 44, 3]]);
      add(56.65, 57.98, (t, T) => { const b1 = T > 56.98 ? 1 : 0, b2 = T > 57.36 ? 1 : 0, sh = 0.03 * (b1 * Math.exp(-(T - 56.98) * 9) + b2 * Math.exp(-(T - 57.36) * 9)) + 0.008; this.look(c(t), sh, T); this.light({ at: [0, 0, 0] }); const z = -120 - 30 * t; this.scroll(z, T); this.planeAt(0, 5.02 - 0.05 * (b1 + b2), 22, 0, 0, 0.01 * (b1 + b2));
        this.plane.wheels.forEach((w, i) => { const dead = (i === 1 && b1) || (i === 0 && b2); w.rotation.x = dead ? 0 : T * 34; if (dead) { w.scale.set(1.25, 0.62 + 0.05 * Math.sin(T * 50), 1.12); w.position.y = -4.66 + 0.03 * Math.sin(T * 50); } });
        this.show(this.chunks); const d = new THREE.Object3D(); for (let i = 0; i < 24; i++) { const k = i % 2, a = T - (k ? 57.36 : 56.98), on = a > 0 && a < 1.2, th = hash(i * 3) * 6.28, v = 3 + hash(i * 7) * 4; d.position.set(-3.6 - Math.abs(Math.cos(th)) * v * 0.5 * a, Math.max(0.1, 0.6 + (2.5 + hash(i) * 4) * a - 7 * a * a), (k ? -0.65 : 0.65) + Math.sin(th) * v * a - 6 * a); d.rotation.set(a * 9 + i, a * 7, i); d.scale.setScalar(on ? 0.6 + hash(i * 5) * 0.8 : 0); d.updateMatrix(); this.chunks.setMatrixAt(i, d.matrix); } this.chunks.instanceMatrix.needsUpdate = true;
        for (const [t0, z0] of [[56.98, 0.65], [57.36, -0.65]]) { const k = (T - t0) / 0.2; if (k > 0 && k < 1) { this.show(this.pop); this.pop.position.set(-3.7, 0.7, z0).lerp(this.cam.position, 0.34).add(V(0, 0.32, 0)); this.pop.quaternion.copy(this.cam.quaternion); this.pop.rotateZ(t0 * 7); this.pop.scale.setScalar(1.55 * (0.45 + 0.75 * Math.sqrt(k)) * (k > 0.7 ? 1 - (k - 0.7) / 0.3 * 0.6 : 1)); } } this.show(this.planeBlob, this.smoke.g); this.planeBlob.position.set(0, 0.03, 0); this.smoke.update(T, this.cam); this.spray(T, 57.0, 58.2, () => [-3, 0.15, -0.9], 0.75); this.focus([-3, 0.8, 0], 6); }); }
    // 10c  nose on the ground
    { const c = path([[0, -4.6, 6.4, 10.2, -0.1, 3.4, -1.6, 50, 3], [0.55, -4.1, 5.4, 10.0, -0.1, 2.5, -1.6, 50, -3], [1.8, -2.6, 4.9, 8.6, 0, 2.6, -1.4, 47, 2]]), dn = tk([[0, 0], [0.2, 0.05], [0.52, 1], [0.62, 0.93], [0.75, 1], [2, 1]]);
      add(57.98, 59.72, (t, T) => { const k = dn(t), hit = t > 0.52 ? Math.exp(-(t - 0.52) * 5) : 0; this.look(c(t), 0.05 * hit + 0.012 * ss(0.5, 0.6, t), T); this.light({ at: [0, 0, -6] }); this.scroll(-150 - 24 * t + 4 * t * t, T); this.planeAt(0, lerp(4.4, 2.75, k), 0, lerp(-0.03, 0.078, k) + 0.004 * Math.sin(T * 60) * k, 0, 0); this.panes([[0, "focus"], [0.45, "grit"]], [[0, "worry"], [0.4, "scream"]], t); this.show(this.planeBlob, this.smoke.g); this.planeBlob.position.set(0, 0.03, -18); this.smoke.update(T, this.cam); this.spray(T, 58.5, 59.8, () => [0, 0.25, -4.5], 1); this.focus([0, 2.6, -2], 3); }); }
    // 11  and it stops
    { const c = path([[0, 0.35, 1.05, 101.2, -0.1, 1.75, 97, 52, 0], [0.5, 0.3, 1.05, 101.0, -0.1, 1.65, 97, 50, 0], [1.6, 0.18, 1.12, 100.5, -0.06, 1.5, 97, 46, 0]]), nz = tk([[0, 91.5], [0.35, 95.2], [0.62, 96.35], [0.8, 96.55], [2, 96.55]]), f = moods([[0, "bite"], [0.42, "stunned"]], 31);
      add(59.72, 61.25, (t, T) => { this.look(c(t), 0.02 * Math.exp(-t * 4), T); this.light({ at: [0, 0, 94] }); this.ground(T); this.race(T, 1, 0.2); this.planeAt(0.25, 2.75, nz(t), 0.078 + 0.012 * Math.exp(-Math.max(0, t - 0.5) * 6) * Math.sin(t * 24), 0, 0); this.panes([[0, "grit"], [0.75, "stunned"]], [[0, "scream"], [0.85, "shock"]], t); this.show(this.bbq.R, this.smoke.g, this.planeBlob); this.planeBlob.position.set(0.25, 0.03, nz(t) - 18); this.bbq.R.position.set(-0.1, 0, 97.7); this.smoke.update(T, this.cam);
        this.act(C.grill, { root: V(-0.1, 0, 97.72), by: 0.05, sit: 1, hip: 0.56, hl: [-0.12, lerp(1.13, 1.0, ss(0.5, 0.8, t)), 0.4], hr: [0.2, lerp(1.13, 1.0, ss(0.5, 0.8, t)), 0.42], yaw: tk([[0, 0], [0.7, 0], [1.05, 0.62], [1.6, 0.68]])(t), pitch: tk([[0, 0.04], [0.8, 0.02], [1.1, 0.12]])(t), tilt: 0, face: f(t, { px: tk([[0, 0], [0.55, 0], [0.72, 1], [1.1, 0.5]])(t) }), t, props: [{ at: "l", z: 1, f: burger }] }, 0.05, 1); this.focus([0, 1.3, 97.9], 3); }); }
    // 12a  everyone walks away
    { const c = path([[0, 1.4, 1.5, 104.8, 0, 1.45, 99, 48, 3], [1.85, -0.9, 1.9, 104.2, 0, 1.5, 99, 50, -2]]);
      add(61.25, 63.05, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 97] }); this.ground(T); this.race(T, 0, 0); this.planeAt(0.25, 2.75, 95.4, 0.078, 0, 0); this.panes("smile", "smile", t, false); this.show(this.planeBlob); this.planeBlob.position.set(0.25, 0.03, 78); const hop = (p: number, h = 0.16) => Math.abs(Math.sin(T * 6.2 + p)) * h;
        const cheer = (a: Actor, x: number, z: number, p: number, m: string, both = true) => { const w = 0.07 * Math.sin(T * 12 + p), y = hop(p); this.act(a, { root: V(x, y, z), by: -x * 0.12, hl: [-0.42 + w, both ? 1.72 : 0.95, 0.12], hr: [0.42 + w, 1.74, 0.12], feet: [[-0.13, 0.06 - 0, 0.02 - y * 0.6], [0.13, 0.06, 0.02 - y * 0.6]], yaw: 0.15 * Math.sin(T * 3 + p), pitch: 0.1, tilt: 0.1 * Math.sin(T * 6.2 + p), face: moods([[0, m]], 50 + p)(t), t: T }, 0.15, 1); };
        this.pax.forEach((a, i) => cheer(a, [-1.75, -1.05, 1.1, 1.8, -2.3, 0.35, 2.4, -0.35][i], [98.3, 97.7, 97.7, 98.3, 97.3, 97.2, 97.3, 97.2][i], i * 1.3, i % 3 ? "laugh" : "grin")); cheer(C.captain, 0.45, 99.6, 0.4, "laugh"); cheer(C.copilot, -0.5, 99.5, 2.1, "laugh"); this.focus([0, 1.4, 99.4], 3); }); }
    // 12b  so do the kids
    { const c = path([[0, 0.3, 1.0, 74.1, 0, 1.25, 71, 46, -3], [1.35, -0.25, 1.0, 73.6, 0, 1.3, 71, 44, 3]]);
      add(63.05, 64.38, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 70] }); this.ground(T); this.race(T, 0, 0); const j = Math.max(0, Math.sin((t - 0.12) * 7.2)) * 0.36, k = ss(0.2, 0.42, t), five = [0, 1.62, 0.1]; void five; this.act(C.kidA, { root: V(-0.44, j, 71), by: 0.35, hr: [lerp(0.35, 0.5, k), lerp(1.0, 1.62 + 0.05 * Math.sin(T * 14), k), 0.15], hl: [-0.36, lerp(0.9, 1.55, k), 0.1], feet: [[-0.13, 0.06, -j * 0.7], [0.13, 0.06, 0.02 - j * 0.3]], yaw: 0.1, pitch: 0.08, tilt: 0.1 * Math.sin(T * 7), face: moods([[0, "stunned"], [0.18, "laugh"]], 5)(t), t: T, wind: 0.35 }, 0.15, 0.8);
        this.act(C.kidB, { root: V(0.44, j, 70.9), by: -0.35, hl: [lerp(-0.35, -0.5, k), lerp(1.0, 1.66 + 0.05 * Math.sin(T * 14), k), 0.15], hr: [0.36, lerp(0.9, 1.6, k), 0.1], feet: [[-0.13, 0.06, 0.02 - j * 0.3], [0.13, 0.06, -j * 0.7]], yaw: -0.1, pitch: 0.08, tilt: 0.1 * Math.sin(T * 7 + 1), face: moods([[0, "stunned"], [0.22, "laugh"]], 11)(t), t: T, wind: 0.3 }, 0.15, 0.8); this.focus([0, 1.3, 71], 8); }); }
    // 13a  the maths, less proudly presented
    { const c = path([[0, 0.25, 1.5, 23.5, -0.08, 1.38, 20.3, 41, 1], [3.1, 0.05, 1.52, 22.85, -0.02, 1.44, 20.3, 40, -2]]), f = moods([[0, "smile"], [0.75, "puzzled"], [1.35, "shock"], [2.0, "guilty"]], 7), hx = tk([[0, -0.3], [2.1, -0.28], [2.55, -0.38], [3.1, -0.4]]), hy = tk([[0, 1.18], [1.9, 1.2], [2.5, 0.72], [3.1, 0.7]]);
      add(64.38, 67.45, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 18] }); this.ground(T); this.fuelSet(3, "truck"); this.act(C.fueler, { root: V(0, 0, 20.3), by: 0.08, hl: [hx(t), hy(t), t > 2.2 ? -0.1 : 0.36], hr: [tk([[0, 0.05], [0.5, -0.12], [1.3, -0.12], [1.9, 0.3], [3.1, 0.36]])(t), tk([[0, 1.15], [0.5, 1.25], [1.3, 1.27], [1.9, 1.05], [2.4, 1.5], [3.1, 1.52]])(t) + 0.025 * Math.sin(t * 22) * (t < 1.3 ? 1 : 0), 0.42], gr: t < 1.4 ? 2 : 0, yaw: tk([[0, -0.3], [1.3, -0.32], [2.0, 0], [3.1, 0.05]])(t), pitch: tk([[0, -0.12], [1.3, -0.14], [2.0, 0.02]])(t), tilt: 0.05 * Math.sin(t * 3), face: f(t, { px: tk([[0, -0.3], [1.4, -0.4], [2.0, 0], [2.5, 0.8], [2.9, -0.7], [3.1, -0.6]])(t) }), t, props: [{ at: "l", z: t > 2.25 ? -1 : 1, f: calc(-0.1, t < 1.3 ? "8" : "OOPS", t < 1.3 ? 0 : 1) }] }, 0.2, 1); this.focus([0, 1.5, 20.4], 9); }); }
    // 13b  saved by a hobby
    { const c = path([[0, -0.6, 1.42, 103.2, 0.2, 1.42, 99.4, 42, 3], [1.1, -0.05, 1.5, 102.9, 0.22, 1.48, 99.4, 40, 0], [2.65, 0.15, 1.52, 102.45, 0.22, 1.52, 99.4, 39, 0]]), f = moods([[0, "smile"], [0.35, "grin"], [0.95, "smirk"]], 3), wk = tk([[0, 0], [0.98, 0], [1.1, 1], [1.5, 1], [1.62, 0], [3, 0]]);
      add(67.45, DUR + 1, (t, T) => { this.look(c(t)); this.light({ at: [0, 0, 97] }); this.ground(T); this.race(T, 0, 0); this.planeAt(1.4, 2.75, 95.0, 0.078, -0.12, 0); this.panes("smile", "smile", t, false); this.act(C.copilot, { root: V(-0.95, 0, 98.4), by: 0.3, hl: undefined, hr: undefined, yaw: 0.3, pitch: 0.05, tilt: 0.04 * Math.sin(T * 3), face: moods([[0, "smile"], [1.0, "bliss"]], 8)(t), t: T }, 0.1, 1); this.act(C.captain, { root: V(0, 0, 99.4), by: -0.05, hl: [-0.24, 0.86, 0.2], hr: [0.6, 1.3 + 0.03 * Math.sin(t * 3.4), 0.2], yaw: tk([[0, 0.45], [0.7, 0.4], [1.0, -0.02], [2.7, 0]])(t), pitch: 0.03, tilt: tk([[0, 0], [0.9, 0], [1.15, 0.12], [2.7, 0.08]])(t), face: f(t, { wink: wk(t) }), t: T, props: [{ at: "r", z: 1, f: toyGlider(-0.12 + 0.12 * Math.sin(t * 3)) }] }, 0.15, 1); this.focus([0, 1.5, 99.5], 9); }); }
    void this.ramp; return S;
  }
  private dead() { this.pit.screens.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.setScalar(i === 0 || i === 5 ? 0.55 : 0.03)); }
  private scroll(z: number, T: number) { this.ground(T); this.world.base.position.z = this.world.race.position.z = z; this.race(T, 1, 0.3, 0.4); }
  private cabinLight() { this.light({ dir: V(-0.6, 0.62, 0.5).normalize(), at: [0, 1, -2], size: 7, lit: [1.42, 1.24, 1.02], shade: [0.56, 0.5, 0.66], card: [1.02, 0.97, 0.92], fog: ["#e9dac6", 40, 120] }); }
  private passengers(T: number, mode: "calm" | "tilt", k = 0) {
    const calm = ["smile", "smile", "sleep", "laugh", "bliss", "smile", "sleep", "grin"], wild = ["scream", "shock", "scream", "laugh", "scream", "grit", "shock", "worry"], idx = [1, 2, 5, 6, 0, 3, 9, 10], who = [0, 3, 2, 6, 4, 5, 1, 7];
    who.forEach((w, i) => { const s = this.cabin.seats[idx[i]], tl = mode === "tilt", ph = i * 1.7, ln = tl ? -0.34 * k : 0, wob = Math.sin(T * (tl ? 17 : 1.6) + ph), sl = !tl && calm[i] === "sleep"; const up = tl && i % 2 === 0;
      this.act(this.pax[w], { root: V(s.x + (tl ? 0.06 * k : 0), 0, s.z), by: 0, sit: 1, hip: 0.56, side: ln + 0.02 * wob, hl: up ? [-0.4, 1.62 + 0.05 * wob, 0.1] : [-0.2, 0.86, 0.3], hr: up || (tl && i === 3) ? [0.4, 1.62 - 0.05 * wob, 0.1] : [0.2, 0.86, 0.3], yaw: sl ? 0.2 : 0.18 * Math.sin(T * 0.8 + ph), pitch: sl ? -0.25 + 0.05 * Math.sin(T * 1.5) : 0.02, tilt: sl ? 0.28 : -ln * 0.7 + 0.04 * wob, face: moods(tl ? [[0, wild[i]]] : i === 1 ? [[0, "smile"], [6.3, "grin"], [7.7, "laugh"]] : i === 0 ? [[0, "smile"], [7.0, "bliss"], [7.9, "smile"]] : [[0, calm[i]]], 70 + i)(T), t: T, wind: tl ? 0.5 : 0, props: !tl && i === 0 ? [{ at: "l", z: 1, f: book }] : !tl && i === 3 ? [{ at: "r", z: 1, f: cupProp }] : undefined }, 0.03); });
  }
  private fuelSet(t: number, mode: "truck" | "scale" | "gauge", tk1 = 9, tl = -1) {
    const F = this.fuel; this.show(F.R); F.R.position.set(0, 0, 0); F.truck.visible = true; F.truck.position.set(-4.4, 0, 15.5); F.truck.rotation.y = 0.55; F.scale.visible = mode === "scale"; F.gauge.visible = mode === "gauge";
    if (mode === "scale") {
      F.scale.position.set(0, 0, 21.2); const w = (x: number, t0: number, amp: number) => (x < t0 ? 0 : amp * (1 - Math.exp(-(x - t0) * 9) * Math.cos((x - t0) * 15))), a = w(tk1, 1.1, 0.27) - w(tl, 0.42, 0.05); F.beam.rotation.z = a;
      F.pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 0.65 * Math.cos(a), 1.0 + s * 0.65 * Math.sin(a) - 0.38, 0); }); const kd = clamp(tk1 / 1.1), ld = tl < 0 ? 0 : clamp(tl / 0.42);
      F.kg.position.set(F.pans[0].position.x, F.pans[0].position.y + 0.02 + (1 - kd * kd) * 1.9, 0); F.kg.rotation.z = (1 - kd) * 0.4; F.lb.visible = tl >= 0; F.lb.position.set(F.pans[1].position.x, F.pans[1].position.y + 0.02 + (1 - ld * ld) * 1.3, 0); F.lb.rotation.z = -(1 - ld) * 0.5;
    }
    if (mode === "gauge") { F.gauge.position.set(-0.56, 0, 20.5); const h = 0.95 * tk([[0, 0.72], [0.55, 1], [3, 1]])(t) + 0.006 * Math.sin(t * 7); F.fuel.scale.y = h; F.fuel.position.y = 0.19 + h / 2; F.top.position.y = 0.195 + h; F.arrow.position.x = 0.66 + 0.04 * Math.sin(t * 9); }
  }
  private kartAt(i: number, p: THREE.Vector3, T: number, mood: string, on: boolean, steer = 0) {
    if (!on) return; const k = this.karts[i]; this.show(k.G); k.G.position.copy(p); k.G.position.y = 0.012 * Math.sin(T * 41 + i); k.G.rotation.y = steer * 0.6; k.G.rotation.z = steer * 0.3; k.wheels.forEach((w) => (w.rotation.x = T * 60)); k.st.rotation.z = steer * 4;
    this.act(this.drv[i], { root: V(p.x, k.G.position.y - 0.18, p.z - 0.2), by: steer * 0.6, sit: 1, hip: 0.56, noLegs: true, lean: 0.1, side: -steer * 1.2, hl: [-0.15, 0.93 + steer, 0.5], hr: [0.15, 0.93 - steer, 0.5], yaw: 0.12 * Math.sin(T * 3 + i), pitch: 0.03, tilt: -steer, face: moods([[0, mood]], 60 + i)(T), t: T, wind: 1 }, 0.05);
    const m = this.shades.find((s) => !s.visible); if (m) { m.visible = true; m.position.set(p.x, 0.025, p.z); m.scale.set(2.1, 3.4, 1); }
  }
  private flock: { m: THREE.Mesh; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; pen: Pen }[] = [];
  private birds(t: number) {
    if (!this.flock.length) for (let i = 0; i < 2; i++) { const cv = document.createElement("canvas"); cv.width = cv.height = 384; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.03, fog: false })); m.layers.set(NOINK); this.scene.add(m); this.flock.push({ m, cv, tex, pen: new Pen(cv.getContext("2d")!) }); }
    this.flock.forEach((b, i) => {
      const p = b.pen, g = p.g, fl = Math.sin(t * 9 + i * 2) * (0.6 + 0.4 * Math.sin(t * 1.3 + i)); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 384, 384); g.setTransform(1, 0, 0, 1, 192, 200); p.ol = 9;
      for (const s of [-1, 1]) p.poly([[s * 30, -10], [s * 90, -40 - fl * 70], [s * 165, -10 - fl * 95], [s * 110, 10 - fl * 40], [s * 36, 26]], i ? "#ffffff" : "#fff6e6", 9);
      p.ell(0, 10, 52, 46, "#ffffff", 9); p.arc(-19, -2, 10, 10, 200, 340, 7); p.arc(19, -2, 10, 10, 200, 340, 7); p.poly([[-13, 14], [13, 14], [0, 34]], "#ffb52e", 7); b.tex.needsUpdate = true;
      b.m.visible = true; b.m.position.set(i ? 1.55 : -1.45, 1.55 + i * 0.5 + 0.12 * Math.sin(t * 2.2 + i * 2), i ? -0.9 : -0.2 + 0.2 * Math.sin(t)); b.m.quaternion.copy(this.cam.quaternion); b.m.scale.setScalar(i ? 0.55 : 0.62);
    });
  }

  render(T: number) {
    const s = this.shots.find((q) => T >= q.a && T < q.b) ?? this.shots[this.shots.length - 1], W = this.world;
    for (const o of [W.env, W.base, W.race, this.plane.G, this.puffs.g, this.smoke.g, this.clouds.I, this.pit.R, this.cabin.R, this.fuel.R, this.glider, this.bbq.R, this.a.mesh, this.a.proxy, this.b.mesh, this.b.proxy, this.hat, this.planeBlob, this.chunks, this.pop, this.sparks, this.streaks, ...this.blobs, ...this.shades, ...this.karts.map((k) => k.G), ...this.flock.map((b) => b.m), ...[...Object.values(this.cast), ...this.pax, ...this.drv].flatMap((a) => [a.mesh, a.proxy])]) o.visible = false;
    W.env.position.set(0, 0, 0); W.base.position.set(0, 0, 0); W.race.position.set(0, 0, 0); this.sepia.intensity = 0; W.hills.visible = true; this.pit.screens.forEach((m) => (m.material as THREE.MeshBasicMaterial).color.setScalar(1.15));
    s.f(Math.max(0, T - s.a), T);
    this.composer.render(1 / 60);
  }
}
