// "Silent landing" test scene: one unbroken camera move, everything posed from the exact time t (any frame rate).
import * as THREE from "three";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK } from "../lib/ink";
import { LensBlur } from "../lib/lensblur";
import { GradeEffect, GRADES } from "../lib/grade";
import { untone } from "../lib/shade";
import { Cyclist, Crowd, Face, Pose } from "./rig";
import { makePlane, makeWorld, Puffs, SUN, windU } from "./world";
import { blink, clamp, hash, lerp, ss, track } from "./util";

export const DUR = 10;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- timeline ----------
const speed = track([[0, 5.2], [3.4, 5.2], [5.0, 6.4], [6.3, 7.2], [7.0, 5.5], [8.3, 0], [10, 0]]);
const STEP = 1 / 240, dist: number[] = [0], crankA: number[] = [0];
const cad = track([[0, 7.2], [3.6, 7.2], [5.0, 13], [6.4, 15], [6.9, 5], [7.4, 0], [10, 0]]);
for (let i = 1; i <= DUR / STEP + 2; i++) { dist.push(dist[i - 1] + speed(i * STEP) * STEP); crankA.push(crankA[i - 1] + cad(i * STEP) * STEP); }
const samp = (a: number[], t: number) => { const x = clamp(t / STEP, 0, a.length - 1.001), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i); };
const zK = (t: number) => samp(dist, t);

const PASS = 6.2, TOUCH = 7.55;
const nose = (() => { // plane nose z
  const v = track([[0, 40], [TOUCH, 38], [8.2, 27], [9.2, 11], [10, 4]]), a: number[] = [0];
  for (let i = 1; i <= DUR / STEP + 2; i++) a.push(a[i - 1] + v(i * STEP) * STEP);
  const off = zK(PASS) + 1 - samp(a, PASS); return (t: number) => samp(a, t) + off;
})();
const planeY = track([[0, 72], [2.6, 54], [3.4, 43], [4.0, 34.5], [4.6, 26], [5.2, 18], [5.75, 13], [6.2, 10.9], [6.85, 9.0], [7.2, 7.0], [TOUCH, 5.06], [10, 5.06]]);
const planeX = track([[0, 34], [3, 20], [3.8, 13], [5.2, 3.4], [5.8, 0.9], [6.4, 0.3], [TOUCH, 0.4], [10, 2.6]]);
const planeRoll = track([[0, 0.42], [4.4, 0.42], [5.8, 0.06], [6.5, -0.03], [7.4, 0], [10, 0]]);
const planeYaw = track([[0, 0.3], [4.4, 0.27], [5.9, 0], [7.8, 0], [9.6, 0.3], [10, 0.31]]);
const planePitch = track([[0, 0.16], [4.8, 0.14], [6.0, 0.03], [7.0, -0.07], [TOUCH, -0.075], [8.0, -0.02], [8.45, 0.075], [10, 0.075]]);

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
type Act = { yaw: (t: number) => number; pitch: (t: number) => number; eye: (t: number) => number; brow: (t: number) => number; tilt: (t: number) => number; open: (t: number) => number; w: (t: number) => number; curve: (t: number) => number; lean: (t: number) => number; point: (t: number) => number; px: (t: number) => number };
const A: Act = {
  yaw: track([[0, -0.75], [0.7, -0.8], [1.25, -1.5], [2.0, -1.45], [2.5, -0.5], [3.3, 0], [4.1, 0.05], [4.45, -1.5], [4.95, -1.6], [5.25, 0.1], [6.0, 0.15], [6.5, -0.4], [7.2, 0], [8.8, 0], [9.25, 2.35], [10, 2.5]]),
  pitch: track([[0, 0], [2.4, 0.05], [3.6, 0.02], [4.5, 0.32], [4.95, 0.42], [5.3, -0.02], [6.0, -0.12], [6.35, 0.5], [7.0, 0.25], [8.6, 0.12], [9.3, 0], [10, 0]]),
  eye: track([[0, 0], [4.85, 0], [5.02, 1], [6.9, 1], [8.2, 0.8], [9.3, 1], [10, 1]]),
  brow: track([[0, 0.2], [1.2, 0.5], [3.9, 0.2], [4.9, 0.4], [5.05, 1], [10, 0.9]]), tilt: track([[0, 0], [4.8, 0], [5.1, 0.9], [10, 0.5]]),
  open: track([[0, 0.1], [0.5, 0.65], [0.85, 0.3], [1.15, 0.8], [1.5, 0.4], [1.8, 0.75], [2.3, 0.3], [3, 0.25], [3.9, 0.05], [4.85, 0.05], [5.08, 1.05], [5.6, 0.85], [6.3, 1.1], [7.4, 0.6], [8.6, 0.25], [9.4, 0.02], [10, 0.02]]),
  w: track([[0, 0.9], [3.6, 0.9], [4.2, 0.5], [5.05, 0.75], [6.3, 0.95], [8, 0.6], [9.4, 0.7], [10, 0.7]]), curve: track([[0, 1], [3.4, 1], [4.1, 0], [5.1, -0.2], [9, -0.1], [10, 0]]),
  lean: track([[0, 0.35], [3.6, 0.4], [5.2, 0.95], [6.4, 1.1], [7.2, 0.3], [8.4, 0.05], [10, 0.05]]), point: track([[0, 0], [10, 0]]), px: track([[0, 0], [5.2, 0], [5.6, 0.4], [6, -0.3], [9.4, 0], [10, 0]]),
};
const Bt: Act = {
  yaw: track([[0, -0.2], [0.9, -0.35], [1.7, -0.6], [2.6, -0.2], [3.35, 0], [3.7, 0.2], [4.05, 1.55], [4.6, 1.7], [4.95, 0.1], [6.0, 0], [6.5, 0.3], [7.2, 0], [9.05, 0], [9.5, -1.95], [10, -2.0]]),
  pitch: track([[0, 0], [2, 0.12], [3.4, 0], [4.1, 0.3], [4.6, 0.45], [5.0, 0.05], [6, -0.18], [6.4, 0.45], [7.2, 0.25], [8.4, 0.12], [10, 0.1]]),
  eye: track([[0, 0], [4.35, 0], [4.55, 1], [10, 1]]), brow: track([[0, 0.3], [4.2, 0.3], [4.55, 1], [10, 1]]), tilt: track([[0, 0], [4.4, 0], [4.7, 1], [10, 0.7]]),
  open: track([[0, 0.3], [0.6, 0.2], [1.3, 0.55], [1.7, 0.9], [2.1, 0.5], [2.5, 0.8], [3.2, 0.3], [4.3, 0.2], [4.6, 0.95], [6.3, 1.1], [7.5, 0.7], [10, 0.6]]),
  w: track([[0, 0.8], [4, 0.9], [4.6, 0.7], [6.3, 0.95], [10, 0.6]]), curve: track([[0, 1], [3.6, 1], [4.5, -0.1], [10, -0.1]]),
  lean: track([[0, 0.15], [2, 0.3], [4.8, 0.5], [5.3, 1], [6.4, 1.15], [7.3, 0.3], [8.5, 0], [10, 0]]), point: track([[0, 0], [0.35, 0], [0.8, 1], [1.75, 1], [2.25, 0], [10, 0]]), px: track([[0, 0], [10, 0]]),
};
const HATOFF = 6.42;
const pose = (a: Act, t: number, k: number): Pose => {
  const c = samp(crankA, t) * (k ? 0.94 : 1) + k * 1.9, eff = clamp(cad(t) / 15), v = speed(t) / 7;
  const stop = ss(7.9, 8.5, t), swing = Math.sin(c);
  const lid = Math.max(blink(t, 3 + k * 5), t > 9.45 && t < 9.95 && !k ? clamp(1.3 - Math.abs(t - 9.62) / 0.08) : 0);
  const face: Face = { lid, eye: a.eye(t), px: a.px(t), py: 0, brow: a.brow(t), tilt: a.tilt(t), open: clamp(a.open(t) + 0.05 * Math.sin(t * 19 + k) * (a.open(t) > 0.2 ? 1 : 0), 0, 1.15), w: a.w(t), curve: a.curve(t) };
  const wob = Math.sin(t * 2.1 + k * 2) * 0.03;
  return { crank: c, wheel: -zK(t) / 0.31, steer: Math.sin(t * 2.1 + k * 2 + 0.6) * 0.09 * (1 - stop) + swing * 0.1 * eff ** 2, roll: (wob - swing * 0.11 * eff ** 2) * (1 - stop) + (k ? -0.07 : 0.1) * stop,
    lean: a.lean(t), sway: swing * 0.028 * (0.4 + eff) * (1 - stop), bob: Math.abs(Math.cos(c)) * 0.03 * (0.4 + eff) + 0.006 * Math.sin(t * 2.5 + k) * stop - 0.1 * Math.exp(-(((t - 6.45) / 0.22) ** 2)), wheelie: 0,
    yaw: a.yaw(t), pitch: a.pitch(t) - 0.05 * Math.cos(2 * c) * eff, tilt: -swing * 0.05 * eff + 0.05 * Math.sin(t * 1.7 + k * 3), face, hatOn: !(k && t > HATOFF), wind: clamp(v * 0.95 + 0.6 * Math.exp(-(((t - 6.7) / 0.35) ** 2)), 0, 1.2), t: t + k * 0.37, foot: ss(8.0, 8.4, t), point: a.point(t) };
};

export class Film {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(45, 9 / 16, 0.15, 1600);
  composer: EffectComposer; ink: InkPass; lens: LensBlur; world; plane; puffs = new Puffs(); crowd = new Crowd();
  a: Cyclist; b: Cyclist; hat: THREE.Mesh; blobs: THREE.Mesh[] = []; sparks: THREE.InstancedMesh; streaks: THREE.InstancedMesh; planeBlob: THREE.Mesh;
  constructor(canvas: HTMLCanvasElement, w = 1080, h = 1920) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.renderer.toneMapping = THREE.NoToneMapping;
    this.scene.fog = new THREE.Fog(untone("#e9c3ae"), 90, 900);
    this.world = makeWorld((i) => this.crowd.geo(i), this.crowd.tex); this.scene.add(this.world.R, this.puffs.g);
    this.plane = makePlane(); this.plane.G.rotation.order = "YXZ"; this.scene.add(this.plane.G);
    this.a = new Cyclist({ shirt: "#ffc23a", shirtSh: "#e8742c", stripe: "#fff3dc", shoe: "#ff5a3c", bike: "#ff5a3c", skin: "#fff1e2", hat: "#e8432f", hatKind: "helmet", hair: "#4a2f28", scarf: "#35a7a0", seed: 5 });
    this.b = new Cyclist({ shirt: "#4f86ea", shirtSh: "#3a3f9e", stripe: "#ffb52e", shoe: "#fff3dc", bike: "#35a7a0", skin: "#ffe0bd", hat: "#35a7a0", hatKind: "cap", hair: "#5a332a", flag: "#ff5a3c", seed: 11 });
    for (const c of [this.a, this.b]) { c.mesh.layers.set(NOINK); c.proxy.traverse((o) => o.layers.set(NOINK)); this.scene.add(c.mesh, c.proxy); }
    const bc = document.createElement("canvas"); bc.width = bc.height = 128; const bg = bc.getContext("2d")!, q = bg.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, "rgba(28,20,60,.75)"); q.addColorStop(0.5, "rgba(28,20,60,.4)"); q.addColorStop(1, "rgba(28,20,60,0)"); bg.fillStyle = q; bg.fillRect(0, 0, 128, 128);
    const bt = new THREE.CanvasTexture(bc), blob = (w2: number, l: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w2, l), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); m.renderOrder = 1; this.scene.add(m); return m; };
    this.blobs = [blob(0.6, 1.6), blob(0.6, 1.6)]; this.planeBlob = blob(16, 60);
    // the cap that flies off
    const hc = document.createElement("canvas"); hc.width = hc.height = 256; const hg = hc.getContext("2d")!; hg.lineWidth = 13; hg.strokeStyle = "#241726"; hg.lineJoin = "round"; hg.fillStyle = "#1f7f7a"; hg.beginPath(); hg.ellipse(182, 158, 62, 17, 0.1, 0, 7); hg.fill(); hg.stroke(); hg.fillStyle = "#35a7a0"; hg.beginPath(); hg.moveTo(44, 160); hg.bezierCurveTo(40, 40, 180, 40, 184, 156); hg.quadraticCurveTo(110, 176, 44, 160); hg.fill(); hg.stroke();
    const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace; this.hat = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: ht, transparent: true, alphaTest: 0.05 })); this.hat.layers.set(NOINK); this.scene.add(this.hat);
    const im = (n: number, col: THREE.Color, op: number) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: false, fog: false }), n); m.frustumCulled = false; m.layers.set(NOINK); this.scene.add(m); return m; };
    this.sparks = im(90, new THREE.Color(5, 2.3, 0.6), 1); this.streaks = im(46, new THREE.Color(1.1, 1.05, 1), 0.5);
    // puffs: tyre smoke at touchdown (two bursts), nose smoke, dust behind the riders
    const mainZ = (t: number) => nose(t) - 22;
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const t0 = TOUCH + i * 0.035; this.puffs.add(t0, V(0.4 + s * 3 + (hash(i) - 0.5), 0.6 + hash(i * 3) * 0.6, mainZ(t0) - 0.5), V(s * (1 + hash(i * 7) * 2.5), 1.2 + hash(i * 5) * 2, 6 + hash(i) * 6), 2.4 + hash(i * 9) * 2.6, 1.1 + hash(i * 4) * 0.7); }
    for (let i = 0; i < 34; i++) { const t0 = 8.42 + i * 0.045; this.puffs.add(t0, V(0.4 + (hash(i * 2) - 0.5) * 2.4, 0.6, nose(t0) - 3), V((hash(i) - 0.5) * 6, 1 + hash(i * 3) * 2, 3), 2 + hash(i * 6) * 2.2, 1 + hash(i) * 0.7); }
    for (let i = 0; i < 30; i++) { const t0 = 6.35 + i * 0.03, s = (i % 2 ? 1 : -1) * (2.6 + hash(i * 3) * 3.6) + 0.5; this.puffs.add(t0, V(s, 0.12, zK(t0) - 2.5 + hash(i) * 5), V(s * 0.4, 0.5, 6), 0.35 + hash(i * 5) * 0.5, 0.6 + hash(i * 8) * 0.5); }
    for (let i = 0; i < 12; i++) { const t0 = 7.35 + i * 0.07; this.puffs.add(t0, V((i % 2) * 1.05, 0.1, zK(t0) - 0.5), V((hash(i) - 0.5) * 0.8, 0.4, 1), 0.25 + hash(i) * 0.2, 0.5); }
    this.composer = new EffectComposer(this.renderer, { multisampling: 4, frameBufferType: THREE.HalfFloatType, stencilBuffer: false });
    this.ink = new InkPass(this.scene, this.cam, { color: "#150d1e", widthNear: 4.4, widthFar: 2.6, farOpacity: 0.85 }); this.lens = new LensBlur({ maxCoC: 22, nearScale: 1.1 });
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.65 });
    this.composer.addPass(new RenderPass(this.scene, this.cam)); this.composer.addPass(this.ink);
    this.composer.addPass(new EffectPass(this.cam, this.lens.pre)); this.composer.addPass(new EffectPass(this.cam, this.lens.main));
    this.composer.addPass(new EffectPass(this.cam, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), new GradeEffect(GRADES.day, 1)));
    this.composer.setSize(w, h, false);
  }
  resize(w: number, h: number) { this.renderer.setSize(w, h, false); this.composer.setSize(w, h, false); }
  render(t: number) {
    const z = zK(t), c = this.cam, d = new THREE.Object3D();
    // camera
    const hit = (t0: number, amp: number, life: number) => (t > t0 ? amp * Math.exp(-(t - t0) / life) : 0), rumble = 0.05 * Math.exp(-(((t - 6.5) / 0.35) ** 2)) + hit(TOUCH, 0.03, 0.12) + hit(8.44, 0.045, 0.14);
    c.position.set(cam.x(t) + rumble * Math.sin(t * 61), cam.y(t) + rumble * Math.sin(t * 73 + 1), z + cam.z(t));
    const yw = cam.yaw(t), pt = cam.pit(t) + rumble * 0.25 * Math.sin(t * 67); c.up.set(0, 1, 0);
    c.lookAt(c.position.x + Math.sin(yw) * Math.cos(pt), c.position.y + Math.sin(pt), c.position.z + Math.cos(yw) * Math.cos(pt)); c.rotateZ(cam.roll(t)); c.fov = cam.fov(t); c.updateProjectionMatrix(); c.updateMatrixWorld();
    // riders
    const gap = track([[0, -1.05], [2, -0.85], [5, -0.7], [8.4, -0.45], [10, -0.45]])(t), pa = V(-0.05, 0, z), pb = V(1.08, 0, z + gap);
    this.a.draw(pa, pose(A, t, 0), c, SUN); this.b.draw(pb, pose(Bt, t, 1), c, SUN);
    const shade = Math.exp(-(((t - 6.62) / 0.42) ** 4)), tint = (m: THREE.MeshBasicMaterial) => m.color.setRGB(lerp(1.02, 0.6, shade), lerp(0.96, 0.58, shade), lerp(0.88, 0.78, shade)); tint(this.a.mat); tint(this.b.mat);
    this.blobs.forEach((m, i) => { const q = i ? pb : pa; m.position.set(q.x, 0.03, q.z); });
    // flying cap
    const h = t - HATOFF; this.hat.visible = h > 0 && h < 3.4; if (h > 0) { const e = Math.min(h, 1.72); this.hat.position.set(1.15 + 0.5 * e, 1.85 + 3.4 * e - 2.53 * e * e + (h > 1.72 ? 0 : 0.1 * Math.sin(h * 9) * (1 - h / 1.72)), zK(HATOFF) - 0.3 + 6.4 * e); this.hat.quaternion.copy(c.quaternion); this.hat.rotateZ(-e * 7.3); this.hat.visible = h > 0; }
    // plane
    const P = this.plane.G; P.position.set(planeX(t) + 0.25 * Math.sin(t * 1.3), planeY(t) + 0.12 * Math.sin(t * 2.3) * (t < 7 ? 1 : 0), nose(t));
    const settle = t > TOUCH ? 0.012 * Math.exp(-(t - TOUCH) * 3) * Math.sin((t - TOUCH) * 26) : 0, jolt = t > 8.45 ? 0.006 * Math.sin(t * 70) * Math.exp(-(t - 8.45) * 1.2) : 0;
    P.rotation.set(planePitch(t) + settle + jolt, planeYaw(t), planeRoll(t) + 0.02 * Math.sin(t * 1.9)); if (t > 8) P.position.y -= 1.9 * ss(8, 8.45, t);
    this.plane.fans.forEach((f, i) => (f.rotation.z = t * 2.1 + i)); this.planeBlob.position.set(P.position.x, 0.025, P.position.z - 23); (this.planeBlob.material as THREE.MeshBasicMaterial).opacity = clamp(1.25 - P.position.y / 14);
    // air
    const gust = Math.exp(-(((t - 6.75) / 0.4) ** 2)); windU.uT.value = t; windU.uGust.value = gust * 0.9;
    this.world.flags.forEach((f, i) => { f.rotation.y = Math.PI / 2 + 0.35 * Math.sin(t * 4 + i * 0.9); f.rotation.x = 0.25 + 0.3 * Math.sin(t * 5.3 + i * 0.7) + gust * (0.7 + 0.25 * Math.sin(t * 30 + i)); });
    this.world.clouds.forEach((m, i) => m.translateX(0) && (m.position.y += 0 * i));
    this.puffs.update(t, c);
    const near = this.world.people.filter((m) => { const s = V(0, 0, 0).subVectors(m.position, c.position); m.quaternion.copy(c.quaternion); m.rotation.set(0, Math.atan2(-s.x, -s.z), 0); return s.length() < 70; }); if (near.length) this.crowd.draw(t, ss(4.2, 5.4, t), t < 6.5 ? -0.8 : 0.9);
    for (let i = 0; i < 46; i++) { const u0 = hash(i), life = 0.38, st = 6.15 + hash(i * 3) * 0.75, k = (t - st) / life, on = k > 0 && k < 1; d.position.set((hash(i * 7) - 0.5) * 11, 0.6 + hash(i * 5) * 5, zK(st) - 9 + 22 * k + u0 * 6); d.rotation.set(0, 0, 0); d.scale.set(on ? 0.018 : 0, on ? 0.018 : 0, on ? 2.6 * Math.sin(k * Math.PI) : 0); d.updateMatrix(); this.streaks.setMatrixAt(i, d.matrix); } this.streaks.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 90; i++) { const life = 0.35 + hash(i) * 0.4, tt = t - 8.45 - hash(i * 3) * life, n = Math.floor(tt / life), k = tt - n * life, on = tt > 0 && t < 9.9, st = t - k, sd = i * 13 + n * 7, vx = (hash(sd) - 0.5) * 13, vy = 2 + hash(sd + 1) * 6, vz = nose(st) > 0 ? 2 + hash(sd + 2) * 7 : 0; const v = V(vx, vy - 12 * k, -vz); d.position.set(0.4 + (hash(sd + 5) - 0.5) * 1.4 + vx * k, Math.max(0.05, 0.2 + vy * k - 6 * k * k), nose(st) - 3 - vz * k); d.lookAt(d.position.clone().add(v)); const fade = on ? 1 - k / life : 0; d.scale.set(0.07 * fade, 0.07 * fade, 0.9 * fade); d.updateMatrix(); this.sparks.setMatrixAt(i, d.matrix); } this.sparks.instanceMatrix.needsUpdate = true;
    // light follows the action
    const S = this.world.sun, tz = t < 6 ? z + 2 : lerp(z + 2, z + 20, ss(6, 8, t)); S.target.position.set(0, 0, tz); S.position.copy(SUN).multiplyScalar(80).add(S.target.position);
    this.lens.focus = cam.f(t); this.lens.cInf = cam.c(t);
    this.composer.render(1 / 60);
  }
}
