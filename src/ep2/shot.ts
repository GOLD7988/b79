import * as THREE from "three"; import { Stage } from "./stage"; import { nmat } from "./light"; import { bigEar, machineRoom, mist, nightSky, outside, paperTex, study } from "./sets"; import { DIRECTOR, EHMAN, GRAY, STUDENT, make, put } from "./cast"; import { moods } from "../film/face"; import type { Pen } from "../lib/toon";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), F = (m: string, o = {}) => moods([[0, m]], 5)(100.45, { lid: undefined as never, ...o });
const fc = (m: string, o: object = {}) => { const f = moods([[0, m]], 5)(0.02); return { ...f, ...o }; }; void F;
const pen = (dx: number, dy: number) => (p: Pen, x: number, y: number) => { p.stroke([[x + dx * 0.85, y + dy * 0.85], [x - dx, y - dy]], 0.04); p.stroke([[x + dx * 0.85, y + dy * 0.85], [x - dx, y - dy]], 0.02, "#e23a30"); };
const frames: Record<string, (s: Stage) => void> = {
  cast: (s) => {
    s.light({ dir: [-0.6, 0.6, 0.7], key: [1.02, 0.98, 0.94], amb: [0.2, 0.22, 0.32], size: 6, fog: ["#33415f", 100, 400] }); s.scene.background = new THREE.Color("#6d86ad"); const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), nmat("#8ea4c4")); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.scene.add(g); s.look([0, 1.45, 10], [0, 1.02, 0], 24.5);
    const L: [typeof EHMAN, number, string][] = [[EHMAN, 0, "calm"], [EHMAN, 0.75, "notice"], [EHMAN, 1.57, "read"], [EHMAN, Math.PI, "calm"], [GRAY, -0.3, "serious"], [GRAY, 0.8, "sad"], [DIRECTOR, 0.1, "tired"], [STUDENT, -0.4, "awe"]]; L.forEach(([l, y, m], i) => put(s, make(s, l, 900), { root: V(-3.2 + i * 0.915, 0, 0), by: y, yaw: 0, pitch: 0, tilt: 0, face: fc(m), t: i }, 0.2));
  },
  room: (s) => {
    const p = paperTex("room", 15, 20, false, 24, 30, 12), m = machineRoom(p, 1 - 21.4 / 30); s.scene.add(m.R, nightSky({ band: 1, dir: [0.4, 0.12, -0.9], hor: "#1a2f5c", low: 0.04 }), outside());
    s.light({ dir: [0.32, 0.55, -0.8], at: [1, 0.6, 0], size: 9, key: [0.62, 0.86, 1.5], amb: [0.05, 0.065, 0.14], sky: [0.02, 0.03, 0.07], lamps: [{ p: V(-0.25, 1.75, 0.8), c: [1.7, 1.4, 0.95], r: 2.2 }, { p: V(-2.2, 1.15, -1.0), c: [1.1, 0.5, 0.2], r: 1.7 }, { p: V(0.35, 0.95, 0.7), c: [0.1, 0.55, 0.28], r: 0.9 }], fog: ["#0a1230", 30, 90] });
    s.look([0.95, 1.62, 2.55], [0.12, 1.3, -0.35], 40, 0); s.focus([0, 1.4, -0.15], 6);
  },
  ear: (s) => {
    const e = bigEar(); s.scene.add(e.R, nightSky({ band: 1.35, dir: [0.75, 0.42, 0.5], hor: "#2a4675" }));
    s.light({ dir: [-0.55, 0.42, 0.62], at: [0, 10, -45], size: 75, key: [0.5, 0.66, 1.08], amb: [0.07, 0.095, 0.2], sky: [0.03, 0.045, 0.1], lamps: [{ p: V(-0.9, 1.7, -41.5), c: [2.2, 1.35, 0.55], r: 13 }], fog: ["#1c3156", 60, 420] });
    for (let i = 0; i < 9; i++) { const m = mist(i % 4, "#9fbbe0", 0.42); m.position.set(-60 + i * 16, 2.6 + (i % 3) * 1.2, -62 + (i % 4) * 16); m.scale.set(60, 13, 1); s.scene.add(m); }
    s.look([21, 3.2, 9], [-3.5, 12.4, -60], 46, 0); s.focus([0, 2, -44], 0);
    put(s, make(s, EHMAN, 700), { root: V(7.5, 0.06, -9), by: Math.PI + 0.35, yaw: -0.1, pitch: 0.35, tilt: 0, face: fc("awe"), t: 1 }, 0.2, 1, 1.1);
  },
  desk: (s) => {
    const p = paperTex("desk", 9, 99, true, 20, 24, 9), d = study(p); s.scene.add(d.R, nightSky({ band: 1.1, dir: [-0.05, 0.12, -0.99], hor: "#1a2f5c", low: 0.04 })); d.sheet.rotation.z = Math.PI;
    s.light({ dir: [-0.42, 0.5, -0.75], at: [0, 1, 0], size: 6, key: [0.3, 0.45, 0.85], amb: [0.055, 0.065, 0.14], sky: [0.02, 0.03, 0.06], lamps: [{ p: V(-0.6, 1.16, 0.62), c: [2.5, 1.6, 0.75], r: 3.1 }], fog: ["#0a1230", 30, 90] });
    s.look([0.78, 1.52, 2.35], [0.02, 1.17, 0.05], 36, 0); s.focus([0.05, 1.3, 0], 6);
    put(s, make(s, EHMAN, 1400), { root: V(0.05, 0, -0.24), by: 0.08, sit: 1, hip: 0.5, lean: 0.16, noLegs: true, armsFront: true, hl: [-0.3, 0.83, 0.62], hr: [0.1, 0.83, 0.72], yaw: 0.14, pitch: -0.1, tilt: 0.04, face: fc("awe", { py: -0.75, open: 0.32, curve: -0.3, tilt: 0.15 }), t: 2, props: [{ at: "r", z: 1, f: pen(0.045, 0.115) }] }, 0.1, 0.2, 1);
  },
};
frames.faces = (s) => {
  s.light({ dir: [-0.5, 0.35, 0.75], key: [0.98, 0.86, 0.72], amb: [0.16, 0.19, 0.34], size: 6 }); s.scene.background = new THREE.Color("#22355e"); s.look([0, 1.33, 9], [0, 1.33, 0], 20.5);
  const M: [typeof EHMAN, string, number][] = [[EHMAN, "calm", 0], [EHMAN, "read", 0.25], [EHMAN, "notice", 0], [EHMAN, "awe", -0.25], [GRAY, "serious", 0.3], [GRAY, "tired", 0], [GRAY, "sad", -0.35], [STUDENT, "fear", 0.2]];
  M.forEach(([l, m, y], i) => { const a = make(s, l, 1000), row = i < 4 ? 0 : 1; put(s, a, { root: V(-1.95 + (i % 4) * 1.3, row ? -0.83 : 0.72, 0), by: y, yaw: 0, pitch: 0, tilt: i === 1 ? 0.08 : i === 6 ? -0.08 : 0, noLegs: true, face: fc(m), t: i }, 0.1); });
};
(window as any).shot = (name: string, w: number, h: number) => { const c = document.createElement("canvas"); document.body.append(c); const s = new Stage(c, w, h); s.focus([0, 1, 0], 0); frames[name](s); s.render(); return c.toDataURL("image/jpeg", 0.95); };
