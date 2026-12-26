// Same cast style as episode 1: round heads, simple limbs, big readable faces. Cartoon stand-ins, not likenesses.
import * as THREE from "three"; import { Actor, ALook, APose } from "../film/rig"; import { NOINK } from "../lib/ink"; import { lightAt } from "./light"; import type { Stage } from "./stage";
const none = { hat: "#000000", hatKind: "none" as const, neat: true };
export const EHMAN: ALook = { ...none, skin: "#ffe3c9", hair: "#5a3b2a", shirt: "#5f9a86", shirtSh: "#2f5a66", outfit: "sweater", accent: "#c8443a", glasses: true, pants: "#5b4a3f", shoe: "#3a2a26", seed: 23 };
export const GRAY: ALook = { ...none, skin: "#ffdcc0", hair: "#a9adba", beard: "#a9adba", shirt: "#4a66a0", shirtSh: "#2b3568", outfit: "coat", pants: "#3a3f55", shoe: "#26222e", seed: 31 };
export const DIRECTOR: ALook = { ...none, skin: "#fff1e2", hair: "#d5d3dc", shirt: "#6b5f78", shirtSh: "#3c3452", outfit: "coat", pants: "#4a4258", shoe: "#26222e", seed: 47 };
export const STUDENT: ALook = { ...none, skin: "#c98f63", hair: "#2a2026", long: true, shirt: "#d8803a", shirtSh: "#8a3f3a", outfit: "plain", pants: "#4a5f8f", shoe: "#fff3dc", seed: 45 };
export const make = (s: Stage, l: ALook, res = 1100) => { const a = new Actor(l, res); a.mesh.layers.set(NOINK); a.proxy.traverse((o) => o.layers.set(NOINK)); s.scene.add(a.mesh, a.proxy); return a; };
/** pose + paint with whatever light reaches the figure */
export const put = (s: Stage, a: Actor, P: APose, off = 0.12, keyVis = 1, boost = 1) => { const k = lightAt(P.root.clone().add(new THREE.Vector3(0, 1.15, 0)), keyVis), c = [0, 1, 2].map((i) => (k.amb[i] * 1.2 + k.main.c[i] * 0.8 + k.rim.c[i] * 0.3) * boost); a.mat.color.setRGB(Math.min(1.15, c[0]), Math.min(1.15, c[1]), Math.min(1.15, c[2])); a.draw(P, s.cam, k.main.d, off); };
