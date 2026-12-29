// Things every chapter of episode 4 needs: line times, talking faces, camera moves, things in hands, light recipes, captions.
import * as THREE from "three"; import { V, clamp, hash, lerp, ss, Cam } from "../ep2/ep"; import type { Ep4 } from "./ep4"; import type { Face } from "./face"; import { speak } from "./face"; import type { Pose, Puppet, V3 } from "./puppet"; import { act, mixPose, sit, stand } from "./motion";
import LINES from "../../episodes/04-cooper/voice/lines.json"; import MOUTH from "../../episodes/04-cooper/voice/mouth.json";
export { V, clamp, hash, lerp, ss, act }; export const PI = Math.PI;
const L = LINES as unknown as Record<string, [number, number, string | null, [string, number, number][]]>, M = MOUTH as unknown as Record<string, number[]>;
/** start / end of a line, and the start of its n-th word that begins with w */
export const S = (id: string) => L[id][0], E = (id: string) => L[id][1];
export const W = (id: string, w: string, n = 1) => { for (const [t, a] of L[id][3]) if (t.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(w) && --n === 0) return a; throw new Error(`no word ${w} in ${id}`); };
const mouth = (id: string, v: number) => { const m = M[id]; if (!m) return 0; const q = (v - L[id][0]) * 30, i = Math.floor(q); if (i < 0 || i >= m.length - 1) return 0; return lerp(m[i], m[i + 1], q - i); };
/** the mouth follows the loudness of the recording */
export const talk = (id: string | string[], f: Face, v: number): Face => { let o = 0; for (const q of [id].flat()) o = Math.max(o, 0.5 * mouth(q, v) + 0.3 * mouth(q, v - 0.03) + 0.2 * mouth(q, v + 0.03)); return o < 0.03 ? f : speak(f, Math.min(1, o), 0.5 + 0.5 * Math.sin(v * 9)); };
// ---------------------------------------------------------------- camera
export const go = (e: Ep4, a: Cam, b: Cam, t: number, d: number, shake = 0, eased = false) => e.cam(a, b, eased ? ss(0, d, t) : clamp(t / d), shake);
/** one flight through many views without a stop: [second, view] ...; smooth in position and speed */
export const flyAt = (v: number, K: [number, Cam][]): Cam => { const n = K.length; let i = 0; while (i < n - 2 && v > K[i + 1][0]) i++; const [t0, A] = K[i], [t1, B] = K[i + 1], h = t1 - t0, u = clamp((v - t0) / h), T = (j: number, q: number) => { if (j <= 0 || j >= n - 1) return 0; const d0 = ((K[j][1][q] ?? 0) - (K[j - 1][1][q] ?? 0)) / (K[j][0] - K[j - 1][0]), d1 = ((K[j + 1][1][q] ?? 0) - (K[j][1][q] ?? 0)) / (K[j + 1][0] - K[j][0]); return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); }; return [0, 1, 2, 3, 4, 5, 6, 7].map((q) => { const a = A[q] ?? 0, b = B[q] ?? 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * T(i, q) + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * T(i + 1, q); }) as any as Cam; };
export const fly = (e: Ep4, v: number, K: [number, Cam][], shake = 0) => { const c = flyAt(v, K); e.cam(c, c, 0, shake); };
/** view of a head: person of height k stands (or sits, top = height of the head) facing by; the lens stands at angle ang from the nose, dist away; side moves the head off centre */
export const cu = (p: number[], by: number, ang: number, dist: number, fov = 34, o: { h?: number; up?: number; side?: number; ly?: number } = {}): Cam => { const a = by + ang, s = Math.sin(a), c = Math.cos(a), h = p[1] + (o.h ?? 1.6), d = o.side ?? 0; return [p[0] + s * dist, h + (o.up ?? 0), p[2] + c * dist, p[0] + c * d, h + (o.ly ?? 0), p[2] - s * d, fov]; };
// ---------------------------------------------------------------- people
/** hands (and anything else) of pose p move to those of o by k */
export const hands = (p: any, o: any, k: number) => (k <= 0 ? p : { ...p, ...mixPose(Object.fromEntries(Object.keys(o).map((q) => [q, p[q] ?? (q[0] === "g" ? { open: 0, point: 0, up: 0 } : 0)])), o, clamp(k, 0, 1.2)) });
export const STANDING = (t: number, seed: number, root: V3, by: number, o: any = {}): Pose => ({ ...stand(t, seed), root, by, t, ...o }) as Pose;
export const SEATED = (t: number, seed: number, root: V3, by: number, o: any = {}, h = 0.47): Pose => ({ ...sit(t, h, seed), root, by, t, ...o }) as Pose;
/** centre of a hand in the world, after the figure was drawn */
export const handAt = (a: Puppet, s: "l" | "r") => { a.root.updateMatrixWorld(true); const h = a.J[s === "l" ? "hl" : "hr"]; return a.root.localToWorld(V(h[0], h[1], h[2])); };
/** put a thing into a hand: offset and turn in the space of the figure */
export const hold = (a: Puppet, s: "l" | "r", o: THREE.Object3D, off = [0, 0, 0], r = [0, 0, 0], k = 1) => { const p = handAt(a, s), q = a.root.getWorldQuaternion(new THREE.Quaternion()); o.visible = true; o.position.copy(p.add(V(off[0], off[1], off[2]).applyQuaternion(q))); o.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], "YXZ"))); o.scale.setScalar(k); };
/** on the head: offset in head space */
export const wearHead = (a: Puppet, o: THREE.Object3D) => { a.root.updateMatrixWorld(true); o.visible = true; a.headG.matrixWorld.decompose(o.position, o.quaternion, o.scale); };
// ---------------------------------------------------------------- captions, drawn over the finished frame
export type Cap = [number, number, string, string?, ("low" | "place" | "title" | "note" | "end")?];
export const VEIL = { c: "#000000", k: 0 }; export const veil = (c: string, k: number) => { VEIL.c = c; VEIL.k = clamp(k); };
/** another picture laid over the frame: [canvas, x, y, w, h (parts of the frame), strength] */
export const OVER: { l: [HTMLCanvasElement, number, number, number, number, number][] } = { l: [] };
/** what a shot wants drawn over the finished frame */
export const PEN: ((g: CanvasRenderingContext2D, w: number, h: number) => void)[] = [];
export const captions = (g: CanvasRenderingContext2D, w: number, h: number, v: number, list: Cap[]) => {
  for (const [c, x, y, a, b, k] of OVER.l) if (k > 0) { g.save(); g.globalAlpha = k; g.drawImage(c, x * w, y * h, a * w, b * h); g.restore(); }
  for (const f of PEN) { g.save(); f(g, w, h); g.restore(); }
  if (VEIL.k > 0) { g.save(); g.globalAlpha = VEIL.k; g.fillStyle = VEIL.c; g.fillRect(0, 0, w, h); g.restore(); }
  for (const [a, b, s, s2, kind = "place"] of list) { if (v < a || v > b) continue; const k = ss(0, 1, clamp((v - a) / 0.5) * clamp((b - v) / 0.5)), u = h / 1080; g.save(); g.globalAlpha = k; g.textBaseline = "alphabetic"; const spaced = (t: string, x: number, y: number, sp: number, al: CanvasTextAlign = "left") => { (g as any).letterSpacing = sp + "px"; g.textAlign = al; g.fillText(t, x + (al === "center" ? sp / 2 : 0), y); (g as any).letterSpacing = "0px"; };
    g.shadowColor = "rgba(5,6,16,.85)"; g.shadowBlur = 14 * u; g.shadowOffsetY = 2 * u;
    if (kind === "title" || kind === "end") { const z = lerp(0.965, 1.02, clamp((v - a) / (b - a))); g.translate(w / 2, h / 2); g.scale(z, z); g.fillStyle = "#f4ecdc"; g.font = `400 ${(kind === "end" ? 150 : 176) * u}px 'Anton','Barlow Condensed',sans-serif`; spaced(s, 0, 20 * u, lerp(10, 17, clamp((v - a) / (b - a))) * u, "center"); g.fillStyle = "#e58a5a"; g.fillRect(-150 * u * k, 66 * u, 300 * u * k, 4 * u); g.fillStyle = "#d6deea"; g.font = `600 ${42 * u}px 'Barlow Condensed',sans-serif`; if (s2) spaced(s2, 0, 128 * u, 9 * u, "center"); }
    else if (kind === "note") { g.fillStyle = "rgba(244,236,220,.82)"; g.font = `500 ${36 * u}px 'Barlow Condensed',sans-serif`; spaced(s, 88 * u, h - 74 * u, 2 * u); }
    else if (kind === "low") { g.fillStyle = "#f4ecdc"; g.font = `600 ${50 * u}px 'Barlow Condensed',sans-serif`; spaced(s, 88 * u, h - 122 * u, 2 * u); g.fillStyle = "rgba(201,211,226,.9)"; g.font = `500 ${32 * u}px 'Barlow Condensed',sans-serif`; if (s2) spaced(s2, 88 * u, h - 74 * u, 1.5 * u); }
    else { const q = ss(0, 0.7, v - a); g.fillStyle = "#e58a5a"; g.fillRect(88 * u, h - 176 * u, 5 * u, (s2 ? 104 : 62) * u * q); g.fillStyle = "#f4ecdc"; g.font = `600 ${62 * u}px 'Barlow Condensed',sans-serif`; spaced(s, 116 * u, h - 124 * u, 3 * u); g.fillStyle = "rgba(201,211,226,.92)"; g.font = `500 ${34 * u}px 'Barlow Condensed',sans-serif`; if (s2) spaced(s2, 116 * u, h - 78 * u, 3 * u); }
    g.restore(); } };
export const clearOver = () => { VEIL.k = 0; OVER.l = []; PEN.length = 0; };
