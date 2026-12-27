// Vertical (9:16) version of film shots: same sets, same acting, every camera reframed for a phone. Used for Shorts.
import { Ep } from "./ep"; import { syncLamps } from "./light"; import { BUILD1 } from "./builders"; import { LOOKS } from "./cast"; import { ch1 } from "./ch1"; import { BUILD2 } from "./builders2"; import { ch2 } from "./ch2"; import { ch3 } from "./ch3"; import { BUILD3 } from "./builders3"; import { ch4 } from "./ch4"; import { ch5 } from "./ch5";
/** [share of the wide frame's width that must stay visible, its centre across (0..1), where the wide frame's middle sits on the phone from the top (0..1)]; a second triple = value at the end of the shot */
type R = [number, number, number]; const T = (x: number) => Math.tan((x * Math.PI) / 360), A = Math.atan;
const FRAME: Record<string, R | [R, R]> = {
  work2: [0.6, 0.47, 0.42], work3: [0.36, 0.5, 0.5], work4: [0.46, 0.5, 0.42], work5: [0.42, 0.5, 0.45], work6: [0.5, 0.46, 0.44], work7: [0.46, 0.44, 0.42], page1: [0.52, 0.56, 0.42], page2: [0.42, 0.46, 0.45], page3: [0.62, 0.43, 0.42], page4: [0.46, 0.5, 0.42], page5: [0.58, 0.46, 0.42],
  code1: [0.74, 0.5, 0.42], code2: [0.74, 0.48, 0.4], code3: [0.76, 0.52, 0.42], code4: [0.66, 0.5, 0.45],
};
(window as any).boot = (w: number, h: number) => {
  const c = document.createElement("canvas"); document.body.append(c); const e = new Ep(c, w, h, { ...BUILD1, ...BUILD2, ...BUILD3 }, LOOKS); ch1(e); ch2(e); ch3(e); ch4(e); ch5(e); (window as any).SHOTS = e.shots.map((s) => [s.tag, s.a, s.b]); const wide = e.cam.bind(e);
  e.cam = (a, b, k, sh = 0) => { wide(a, b, k, sh); const s = e.shots.find((q) => e.v >= q.a && e.v < q.b)!, f = FRAME[s.tag] ?? [0.36, 0.5, 0.45], u = (e.v - s.a) / (s.b - s.a), g = (Array.isArray(f[0]) ? (f[0] as R).map((x, i) => x + ((f as [R, R])[1][i] - x) * u) : f) as R, q = e.st.cam, t = T(q.fov), tv = (g[0] * t * (16 / 9)) / (w / h); q.rotateY(-A((g[1] - 0.5) * 2 * t * (16 / 9))); q.rotateX(-A((0.5 - g[2]) * 2 * tv)); q.fov = (A(tv) * 360) / Math.PI; q.updateProjectionMatrix(); q.updateMatrixWorld(); syncLamps(q); };
  (window as any).grab = (v: number, q = 0.93) => { const t = e.render(v); return [t, c.toDataURL("image/jpeg", q)]; };
};
