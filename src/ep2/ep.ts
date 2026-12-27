// Episode engine: sets are built once and shown per shot; shots are listed in narration time (seconds of voice/vo.wav).
import * as THREE from "three"; import { Uniform } from "three"; import { Effect, EffectPass, BlendFunction } from "postprocessing";
import { Stage } from "./stage"; import { Actor, ALook, APose } from "../film/rig"; import { moods, Mood } from "../film/face"; import { NOINK } from "../lib/ink"; import { lightAt, Lamp } from "./light"; import { clamp, lerp, ss, track, hash } from "../film/util"; import { mist, nightSky } from "./sets"; import { FILL, LIVE } from "./fill";
export { clamp, lerp, ss, track, hash }; export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const LEAD = 1.2;
/** blend two hex colours (in 1/48 steps so the colour cache stays small) */
export const mix = (a: string, b: string, k: number) => { const q = Math.round(clamp(k) * 48) / 48, h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return "#" + [0, 1, 2].map((i) => Math.round(lerp(h(a, i), h(b, i), q)).toString(16).padStart(2, "0")).join(""); };
export type Cam = [number, number, number, number, number, number, number, number?]; // pos, look, fov, roll
export type Shot = { a: number; b: number; f: (t: number, v: number, d: number) => void; tag: string };
class Fade extends Effect { constructor() { super("Fade", "uniform float k,g; uniform vec3 tint; float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } void mainImage(const in vec4 c, const in vec2 uv, out vec4 o){ float n=hs(gl_FragCoord.xy+g*vec2(37.,17.))+hs(gl_FragCoord.xy+g*vec2(11.,53.)+91.)-1.; vec3 q=pow(max(c.rgb*tint*k,0.),vec3(.4545))+n*.0042*min(k*4.,1.); o=vec4(pow(max(q,0.),vec3(2.2)),c.a); }", { blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, Uniform>([["k", new Uniform(1)], ["g", new Uniform(0)], ["tint", new Uniform(new THREE.Vector3(1, 1, 1))]]) }); } }
type SkyO = { top?: string; mid?: string; hor?: string; stars?: number; band?: number; dir?: number[]; low?: number; space?: number; rot?: number };
export class Ep {
  st: Stage; sets: Record<string, any> = {}; roots: THREE.Object3D[] = []; acts: Record<string, Actor> = {}; used = new Set<string>(); shots: Shot[] = []; fadeFx = new Fade(); skyM = nightSky(); mists: THREE.Mesh[] = []; mi = 0; v = 0;
  constructor(canvas: HTMLCanvasElement, w: number, h: number, public builders: Record<string, (e: Ep) => any>, public looks: Record<string, ALook>) { this.st = new Stage(canvas, w, h); this.st.composer.addPass(new EffectPass(this.st.cam, this.fadeFx)); this.st.scene.add(this.skyM); for (let i = 0; i < 14; i++) { const m = mist(i % 4, "#9fbbe0", 0.4); this.mists.push(m); this.st.scene.add(m); } }
  /** consecutive shots: each one runs until the next begins */
  add(tag: string, list: [number, (t: number, v: number, d: number) => void][], end: number) { list.forEach(([a, f], i) => this.shots.push({ a, b: list[i + 1]?.[0] ?? end, f, tag: `${tag}${i + 1}` })); }
  home: Record<string, (() => void)[]> = {}; fresh = new Set<string>();
  /** a set always starts the frame in the state it was built in, so no shot can leave anything behind for another */
  set<T = any>(n: string): T {
    let s = this.sets[n];
    if (!s) { s = this.sets[n] = this.builders[n](this); FILL[n]?.(s, this); if (s.phones) s.phones.visible = false; if (s.reset) s.reset(); const h: (() => void)[] = (this.home[n] = []), seen = new Set<THREE.Material>(); s.R.traverse((o: THREE.Object3D) => { const v = o.visible, p = o.position.clone(), q = o.quaternion.clone(), k = o.scale.clone(); h.push(() => { o.visible = v; o.position.copy(p); o.quaternion.copy(q); o.scale.copy(k); }); const m = (o as THREE.Mesh).material as any; if (m && !Array.isArray(m) && !seen.has(m) && !m.isMeshLambertMaterial) { seen.add(m); if (m.color) { const c = m.color.clone(), op = m.opacity; h.push(() => { m.color.copy(c); m.opacity = op; }); } if (m.uniforms?.k) { const u = m.uniforms.k.value; h.push(() => (m.uniforms.k.value = u)); } } }); this.st.scene.add(s.R); this.roots.push(s.R); }
    if (!this.fresh.has(n)) { this.fresh.add(n); for (const f of this.home[n]) f(); if (LIVE[n]) this.late.push(() => LIVE[n](s, this)); } s.R.visible = true; return s; }
  late: (() => void)[] = [];
  cam(a: Cam, b: Cam, k: number, shake = 0) { const q = a.map((x, i) => lerp(x ?? 0, (b[i] ?? 0) as number, k)), s = shake * Math.sin(this.v * 57), s2 = shake * Math.sin(this.v * 71 + 1); this.st.look([q[0] + s, q[1] + s2, q[2]], [q[3], q[4] + s2 * 0.4, q[5]], q[6], lerp(a[7] ?? 0, b[7] ?? 0, k)); const c = this.st.cam; c.near = clamp(Math.hypot(q[0] - q[3], q[1] - q[4], q[2] - q[5]) * 0.03, 0.006, 0.7); c.updateProjectionMatrix(); }
  light(o: Parameters<Stage["light"]>[0]) { this.st.light(o); }
  focus(p: number[], blur: number) { this.st.focus(p, blur); }
  sky(o: SkyO = {}) { const m = this.skyM, u = (m.material as THREE.ShaderMaterial).uniforms, ref = nightSkyRef; m.visible = true; const c = (n: string, h: string) => { const q = ref(h); (u[n].value as THREE.Vector3).copy(q); }; c("a", o.top ?? "#050a1f"); c("b", o.mid ?? "#0d1c42"); c("h", o.hor ?? "#27406f"); u.s.value = o.stars ?? 1; u.k.value = o.band ?? 1; const d = o.dir ?? [0.45, 0.35, -0.82]; (u.n.value as THREE.Vector3).set(d[0], d[1], d[2]).normalize(); u.lo.value = o.low ?? 0.2; u.sp.value = o.space ?? 0; m.rotation.y = o.rot ?? 0; m.position.copy(this.st.cam.position); }
  fog(x: number, y: number, z: number, w: number, h: number, op: number, col?: string, ry = 0) { const m = this.mists[this.mi++ % this.mists.length]; m.visible = true; m.position.set(x, y, z); m.scale.set(w, h, 1); m.rotation.y = ry; const q = m.material as THREE.MeshBasicMaterial; q.opacity = op; if (col) q.color.copy(nightCol(col)); else q.color.copy(nightCol("#9fbbe0")); }
  /** characters are drawn after the shot has placed its camera, because their cards face the lens */
  act(n: string, look: string, P: APose, o: { off?: number; vis?: number; boost?: number; tint?: number[] } = {}) { this.late.push(() => this.actNow(n, look, P, o)); }
  private actNow(n: string, look: string, P: APose, o: { off?: number; vis?: number; boost?: number; tint?: number[] }) { let a = this.acts[n]; if (!a) { a = this.acts[n] = new Actor(this.looks[look], 1100); a.mesh.layers.set(NOINK); a.proxy.traverse((q) => q.layers.set(NOINK)); this.st.scene.add(a.mesh, a.proxy); } a.mesh.visible = a.proxy.visible = true; const k = lightAt(P.root.clone().add(V(0, 1.1, 0)), o.vis ?? 1), b = o.boost ?? 1, c = [0, 1, 2].map((i) => Math.min(1.12, (k.amb[i] * 1.2 + k.main.c[i] * 0.8 + k.rim.c[i] * 0.3) * b * (o.tint?.[i] ?? 1))); a.mat.color.setRGB(c[0], c[1], c[2]); a.draw(P, this.st.cam, k.main.d, o.off ?? 0.12); }
  fade(k: number, tint?: number[]) { this.fadeFx.uniforms.get("k")!.value = k; const t = this.fadeFx.uniforms.get("tint")!.value as THREE.Vector3; if (tint) t.set(tint[0], tint[1], tint[2]); else t.set(1, 1, 1); }
  render(v: number) {
    this.v = v; this.fadeFx.uniforms.get("g")!.value = Math.round(v * 30) % 61; const s = this.shots.find((q) => v >= q.a && v < q.b) ?? this.shots[this.shots.length - 1]; for (const r of this.roots) r.visible = false; for (const a of Object.values(this.acts)) { a.mesh.visible = a.proxy.visible = false; if (a.front) a.front.mesh.visible = false; } this.skyM.visible = false; this.mists.forEach((m) => (m.visible = false)); this.mi = 0; this.fade(1); this.st.scene.background = null; this.st.focus([0, 0, -1000], 0);
    this.late = []; this.fresh.clear(); s.f(v - s.a, v, s.b - s.a); for (const q of this.late) q(); this.skyM.position.copy(this.st.cam.position); this.st.render(); return s.tag;
  }
}
import { untone } from "../lib/shade";
const cache = new Map<string, THREE.Color>(); const nightCol = (h: string) => { let c = cache.get(h); if (!c) { c = untone(h); cache.set(h, c); } return c; };
const vc = new Map<string, THREE.Vector3>(); const nightSkyRef = (h: string) => { let q = vc.get(h); if (!q) { const c = nightCol(h); q = new THREE.Vector3(c.r, c.g, c.b); vc.set(h, q); } return q; };
export const face = (k: Mood[], seed = 1, o: object = {}) => { const m = moods(k, seed, 0.3); return (t: number, x: object = {}) => ({ ...m(t), ...o, ...x }); };
export type { Lamp };
