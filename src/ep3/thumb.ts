// Thumbnails for episode 3, drawn with the film's own sets and cast. window.thumb(name) -> png data URL (3840x2160)
import { Ep, V, face } from "../ep2/ep"; import { eye } from "./sets"; import { LOOKS } from "./cast"; import { P } from "./kit"; import { eyeL } from "./ch4"; import a4 from "./fonts/anton-latin-400-normal.woff2";
(window as any).thumb = async (name: string, w = 3840, h = 2160) => {
  const ff = new FontFace("Anton", `url(${a4})`); await ff.load(); (document.fonts as any).add(ff);
  const c = document.createElement("canvas"); document.body.append(c); const e = new Ep(c, w, h, { eye }, LOOKS), man = name !== "rig", C = man ? [84, 27, 110, 28, 9, 20, 44, 0] : [92, 26, 112, 30, 7, 24, 42, 0];
  e.add("t", [[0, () => { eyeL(e, [30, 0, 20], 130, 1.12); const s = e.set("eye"); s.w.uniforms.t.value = 178; s.B[4].visible = false; s.J.forEach((G: any, i: number) => { if (i >= 81) s.at(G, 96 + 9 * (i - 81), 2.6 + 0.42 * (i - 81)); }); const A = 0.62, r = 54; s.rig.position.set(Math.cos(A) * r, -13, Math.sin(A) * r); s.rig.rotation.set(0.16, -A + 0.3, 0.5, "XYZ"); s.at(s.B[1], 98, 1.62); s.at(s.B[0], 78, 2.5); s.at(s.B[2], 120, -0.35);
    if (man) { const f = V(C[3] - C[0], C[4] - C[1], C[5] - C[2]).normalize(), rt = V(-f.z, 0, f.x).normalize(), p = V(C[0], C[1], C[2]).addScaledVector(f, 1.95).addScaledVector(rt, -0.86); p.y -= 1.42; e.act("fi", "fisherman", P({ root: p, by: Math.atan2(-f.x, -f.z) + 0.16, t: 1, pitch: 0.02, face: face([[0, "shock"]], 6)(3, { sweat: 1 }), hl: [-0.46, 1.36, 0.3], hr: [0.46, 1.38, 0.3] }), { boost: 1.25 }); }
    e.cam(C as any, C as any, 0); }]], 10); e.render(3);
  const o = document.createElement("canvas"); o.width = w; o.height = h; const g = o.getContext("2d")!; g.filter = "brightness(1.16) contrast(1.06) saturate(1.22)"; g.drawImage(c, 0, 0); g.filter = "none"; g.scale(w / 1920, h / 1080);
  const say = (s: string, x: number, y: number, size: number, col: string, al: CanvasTextAlign = "left") => { g.font = `400 ${size}px Anton`; g.textAlign = al; g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,4,16,.75)"; g.shadowBlur = 40; g.shadowOffsetY = 12; g.strokeStyle = "#071018"; g.lineWidth = size * 0.11; g.strokeText(s, x, y); g.restore(); g.fillStyle = col; g.fillText(s, x, y); };
  if (man) say("10 FEET DEEP", 1736, 1020, 200, "#ffd23c", "right"); else say("10 FEET DEEP", 930, 1020, 262, "#ffd23c", "center");
  return o.toDataURL("image/png");
};
