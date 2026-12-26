// Own cast: squircle heads, tall oval eyes, cream "sticker" edge around every character.
export const INK = "#1d2140", CREAM = "#fff6e3", CORAL = "#ff6b4a", TEAL = "#1fa6a0", SUN = "#ffc145";
type G = CanvasRenderingContext2D;
export const W = 800, H = 1100;
const sq = (g: G, cx: number, cy: number, a: number, b: number, n = 3.1, rot = 0) => {
  g.beginPath();
  for (let i = 0; i <= 90; i++) {
    const t = (i / 90) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const x = a * Math.sign(c) * Math.abs(c) ** (2 / n), y = b * Math.sign(s) * Math.abs(s) ** (2 / n);
    g.lineTo(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot));
  }
  g.closePath();
};
const fs = (g: G, fill: string, w = 13) => { g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); } };
const ln = (g: G, p: number[][], w: number, c = INK) => {
  g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  if (p.length === 3) g.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]); else for (const q of p.slice(1)) g.lineTo(q[0], q[1]);
  g.lineWidth = w; g.strokeStyle = c; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
};
const limb = (g: G, p: number[][], c: string, w = 30) => { ln(g, p, w + 22); ln(g, p, w, c); };
const head = (g: G, cx: number, cy: number, r: number, skin: string, mood: "shock" | "calm" | "sweat", look = 0) => {
  sq(g, cx, cy, r, r * 0.94, 3.1); fs(g, skin);
  g.save(); sq(g, cx, cy, r - 6, r * 0.94 - 6, 3.1); g.clip();
  g.fillStyle = "rgba(196,72,70,.24)"; sq(g, cx - r * 0.24, cy - r * 0.14, r * 1.02, r * 0.98, 3.1); g.rect(cx + r * 2, cy - r * 2, -r * 4, r * 4); g.fill("evenodd"); g.restore();
  const ex = r * 0.36, ey = cy + r * 0.02, big = mood === "shock";
  for (const s of [-1, 1]) {
    const x = cx + s * ex + look * r * 0.1;
    if (big) { sq(g, x, ey, r * 0.25, r * 0.33, 2.2); fs(g, "#fff", 9); sq(g, x + look * r * 0.06, ey + r * 0.03, r * 0.075, r * 0.11, 2); fs(g, INK, 0); }
    else { sq(g, x, ey, r * 0.09, r * 0.17, 2); fs(g, INK, 0); }
    ln(g, big ? [[x - r * 0.2, ey - r * 0.5], [x, ey - r * 0.62], [x + r * 0.2, ey - r * 0.5]]
      : [[x - r * 0.18, ey - r * (mood === "sweat" ? 0.36 + s * 0.07  : 0.3)], [x + r * 0.18, ey - r * (mood === "sweat" ? 0.36 - s * 0.07 : 0.3)]], 12);
  }
  if (big) { sq(g, cx + look * r * 0.1, cy + r * 0.62, r * 0.15, r * 0.2, 2.2); fs(g, "#7a2036", 9); }
  else ln(g, mood === "calm" ? [[cx - r * 0.2, cy + r * 0.5], [cx, cy + r * 0.58], [cx + r * 0.24, cy + r * 0.44]] : [[cx - r * 0.2, cy + r * 0.56], [cx, cy + r * 0.44], [cx + r * 0.2, cy + r * 0.56]], 11);
  if (mood === "sweat") { g.beginPath(); g.moveTo(cx + r * 0.8, cy - r * 0.62); g.quadraticCurveTo(cx + r * 1.02, cy - r * 0.2, cx + r * 0.8, cy - r * 0.2); g.quadraticCurveTo(cx + r * 0.6, cy - r * 0.2, cx + r * 0.8, cy - r * 0.62); fs(g, "#8fe0f5", 8); }
};
/** pilot standing, soles at y = 1040 */
export const pilot = (cap: boolean, skin: string, mood: "calm" | "sweat" | "shock") => (g: G) => {
  for (const s of [-1, 1]) { limb(g, [[400 + s * 42, 760], [400 + s * 46, 1005]], "#2b3563", 34); sq(g, 400 + s * 58, 1022, 48, 22, 2.6); fs(g, INK, 6); }
  limb(g, [[290, 560], [225, 660], [262, 770]], CREAM, 28); limb(g, [[510, 560], [600, 640], [528, 716]], CREAM, 28);
  for (const [x, y] of [[262, 780], [522, 722]]) { sq(g, x, y, 24, 24, 2.2); fs(g, skin, 10); }
  sq(g, 400, 650, 128, 148, 3.4); fs(g, CREAM);
  g.save(); sq(g, 400, 650, 121, 141, 3.4); g.clip(); g.fillStyle = "rgba(70,84,170,.22)"; g.fillRect(445, 480, 120, 340); g.fillStyle = "#2b3563"; g.fillRect(260, 752, 300, 60); g.fillStyle = SUN; g.fillRect(380, 756, 40, 32); g.restore();
  g.beginPath(); g.moveTo(400, 508); g.lineTo(424, 540); g.lineTo(416, 690); g.lineTo(400, 714); g.lineTo(384, 690); g.lineTo(376, 540); g.closePath(); fs(g, CORAL, 9);
  for (const s of [-1, 1]) { g.save(); g.translate(400 + s * 104, 536); g.rotate(s * 0.5); g.beginPath(); g.rect(-36, -15, 72, 30); fs(g, "#2b3563", 8); g.fillStyle = SUN; for (const k of cap ? [-20, -4, 12] : [-14, 4]) g.fillRect(k, -11, 8, 22); g.restore(); }
  head(g, 400, 340, 172, skin, mood);
  if (cap) {
    ln(g, [[322, 412], [360, 392], [400, 412]], 24, "#6b3d2c"); ln(g, [[400, 412], [440, 392], [478, 412]], 24, "#6b3d2c");
    g.beginPath(); g.moveTo(212, 214); g.quadraticCurveTo(190, 110, 400, 92); g.quadraticCurveTo(610, 110, 588, 214); g.closePath(); fs(g, "#2b3563");
    g.beginPath(); g.moveTo(236, 200); g.lineTo(564, 200); g.lineTo(560, 248); g.lineTo(240, 248); g.closePath(); fs(g, SUN, 11);
    g.beginPath(); g.moveTo(236, 248); g.quadraticCurveTo(400, 312, 564, 248); g.closePath(); fs(g, INK, 11);
    sq(g, 400, 160, 26, 26, 2); fs(g, CORAL, 9);
  } else { g.beginPath(); g.moveTo(228, 300); g.quadraticCurveTo(196, 130, 380, 132); g.quadraticCurveTo(600, 110, 574, 300); g.quadraticCurveTo(540, 222, 440, 232); g.quadraticCurveTo(320, 246, 228, 300); fs(g, "#5b2f2a"); }
};
/** kid riding toward the viewer, wheels at y = 1060 */
export const kid = (shirt: string, capC: string, look = 0) => (g: G) => {
  sq(g, 400, 930, 34, 132, 2.6); fs(g, "#39406b"); sq(g, 400, 930, 12, 92, 2.2); fs(g, "#a9b3d6", 0);
  limb(g, [[340, 760], [262, 830], [318, 940]], "#3c63b8", 34); limb(g, [[460, 760], [538, 800], [486, 880]], "#3c63b8", 34);
  for (const [x, y] of [[318, 958], [486, 898]]) { sq(g, x, y, 40, 24, 2.6); fs(g, CREAM, 10); }
  sq(g, 400, 680, 108, 118, 3.2); fs(g, shirt);
  g.save(); sq(g, 400, 680, 101, 111, 3.2); g.clip(); g.fillStyle = "rgba(90,20,80,.22)"; g.fillRect(436, 540, 100, 260); g.fillStyle = CREAM; g.fillRect(280, 668, 240, 26); g.restore();
  ln(g, [[400, 800], [400, 850]], 44); ln(g, [[400, 800], [400, 850]], 24, CORAL);
  ln(g, [[236, 772], [400, 806], [564, 772]], 40); ln(g, [[236, 772], [400, 806], [564, 772]], 20, "#c7d0ee");
  limb(g, [[306, 630], [214, 690], [244, 766]], shirt, 26); limb(g, [[494, 630], [586, 690], [556, 766]], shirt, 26);
  for (const x of [244, 556]) { sq(g, x, 772, 25, 25, 2.2); fs(g, "#ffd2a6", 10); }
  head(g, 400, 370, 188, "#ffd2a6", "shock", look);
  g.beginPath(); g.moveTo(206, 262); g.quadraticCurveTo(212, 118, 400, 118); g.quadraticCurveTo(588, 118, 594, 262); g.closePath(); fs(g, capC);
  g.beginPath(); g.moveTo(196, 262); g.quadraticCurveTo(400, 196, 604, 262); g.quadraticCurveTo(400, 300, 196, 262); fs(g, INK, 8);
};
/** canvas with the cream sticker edge under the drawing */
export const sticker = (fn: (g: G) => void, edge = 20) => {
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
  const a = mk(); fn(a.getContext("2d")!);
  const m = mk(), mg = m.getContext("2d")!; mg.drawImage(a, 0, 0); mg.globalCompositeOperation = "source-in"; mg.fillStyle = CREAM; mg.fillRect(0, 0, W, H);
  const o = mk(), g = o.getContext("2d")!;
  for (let i = 0; i < 40; i++) g.drawImage(m, Math.cos((i / 40) * 6.2832) * edge, Math.sin((i / 40) * 6.2832) * edge);
  g.drawImage(a, 0, 0); return o;
};
