// Thumbnails of episode 4, drawn with the film's own sets and cast. window.thumb(name) -> png data URL
import "./main"; import type { Ep4 } from "../ep4"; import type { Cam } from "../../ep2/ep"; import { V, clearOver } from "../kit"; import { boltAt, night, rainAt } from "./light4"; import { MOODS } from "../face"; import { stand } from "../motion";
const Q = window as any;
const DRAW: Record<string, (e: Ep4) => void> = {
  // he has let go: the jet and its open stairs above him, his face right in front of us
  fall: (e) => {
    const C: Cam = [-6.2, -2.7, -11.6, 0.6, -0.6, -3.0, 40]; const { s } = night(e, { deck: -30, top: "#050a24", mid: "#12275f", hor: "#4468bd", dir: [-0.75, 0.35, -0.6], key: [0.8, 0.9, 1.35], amb: [0.2, 0.25, 0.5], sky: [0.08, 0.1, 0.22], lamps: [{ p: V(2.0, 2.05, -0.3), c: [3.4, 2.0, 0.9], r: 5.6 }, { p: V(2.0, 1.05, -2.0), c: [1.7, 1.0, 0.5], r: 4.5 }, { p: V(20, -14, 40), c: [4, 5, 8], r: 70 }] }); s.R.position.set(2.0, 0.75, 1.2); s.lit.visible = true; s.litM.color.setRGB(2.6, 1.7, 0.8);
    e.cam(C, C, 0); boltAt(e, 0, [-1, 22, 70], 1, 1.5); rainAt(e, 1.3, [-3, -1.6, -6]);
    const f = V(C[3] - C[0], C[4] - C[1], C[5] - C[2]).normalize(), rt = V(-f.z, 0, f.x).normalize(), p = V(C[0], C[1], C[2]).addScaledVector(f, 1.95).addScaledVector(rt, -0.55); p.y -= 1.26;
    e.put("coo", "jumper", { ...stand(1, 3), root: [p.x, p.y, p.z], by: Math.atan2(-f.x, -f.z) + 0.18, spin: [0.12, 0.05, 0.2], t: 1, lean: -0.05, pitch: 0.04, hip: 0.85, face: { ...MOODS.cold, px: 0, py: 0 }, hl: [-0.46, 1.34, 0.16], hr: [0.5, 1.36, 0.12], fl: { p: [-0.24, 0.2, -0.3], yaw: -0.2 }, fr: { p: [0.2, 0.1, -0.1], yaw: 0.2 } } as any, { res: 4096, floor: false, boost: 1.25, then: (a: any) => e.set("gear").wear(a, -1, [0.26, 0.02, 0.06], 1.75) } as any);
  },
};
Q.thumb = (name: string, words: [string, number, number, number, string, CanvasTextAlign][] = []) => {
  const e = Q.e as Ep4, w = e.st.canvas.width, h = e.st.canvas.height; if (DRAW[name]) { clearOver(); const keep = e.shots; e.shots = [{ a: -99, b: 9999, tag: "thumb", f: () => DRAW[name](e) }] as any; e.render(3); e.shots = keep; } else Q.grab(+name);   // a number: that moment of the film itself
  const o = document.createElement("canvas"); o.width = w; o.height = h; const g = o.getContext("2d")!; g.filter = "brightness(1.12) contrast(1.06) saturate(1.2)"; g.drawImage(e.st.canvas, 0, 0); g.filter = "none"; g.scale(w / 1920, h / 1080);
  for (const [s, x, y, size, col, al] of words) { g.font = `400 ${size}px Anton`; g.textAlign = al; g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,4,16,.75)"; g.shadowBlur = 40; g.shadowOffsetY = 12; g.strokeStyle = "#071018"; g.lineWidth = size * 0.11; g.strokeText(s, x, y); g.restore(); g.fillStyle = col; g.fillText(s, x, y); }
  return o.toDataURL("image/png");
};
