// Everybody in the film besides the people already in look.ts. Drawn stand-ins, never likenesses.
import { LOOKS, type Look } from "../look";
const n = { hatKind: "none" as const, neat: true, hat: "" }, A = LOOKS as Record<string, Look>;
const man = (o: any): Look => ({ ...n, skin: "#e9bd94", hair: "#4a3430", outfit: "suit", shirt: "#6b5a52", shirtSh: "#3b3038", pants: "#4a4048", shoe: "#2a2430", seed: 5, ...o });
Object.assign(A, {
  // the first attendant: the one who got the note
  flo: { ...A.crew, skin: "#e9bd94", hair: "#2f2430", seed: 29, lips: "#c23b45" },
  // the flight deck
  copilot: { ...A.captain, hatKind: "none", hair: "#6a4630", hairCut: "short", skin: "#f0c49c", fat: 1.0, seed: 51 },
  engineer: { ...A.captain, hatKind: "none", hair: "#33262c", hairCut: "slick", skin: "#d9a27a", glasses: true, fat: 1.02, seed: 57 },
  chief: { ...A.captain, hatKind: "none", hairCut: "short" },
  // Portland counter
  clerk: man({ outfit: "sweater", shirt: "#c9503f", shirtSh: "#7a2f3c", under: "#fff3dc", accent: "#2f3f6c", hair: "#b06a32", hairCut: "short", pants: "#33457a", seed: 13 }),
  // passengers of the day before Thanksgiving, 1971
  p1: man({ outfit: "coat", shirt: "#a8763e", shirtSh: "#6a4538", under: "#fff3dc", hatKind: "beanie", hat: "#7a4a3e", seed: 3 }),
  p2: man({ long: true, lash: true, lips: "#c8443a", hair: "#c98a3f", outfit: "sweater", shirt: "#6f8a5a", shirtSh: "#3f5440", accent: "#f0c25a", pants: "#e0b48c", seed: 7, k: 0.95 }),
  p3: man({ skin: "#8a5a3f", hair: "#2a2026", moustache: "#2a2026", shirt: "#b0793a", shirtSh: "#6a4530", tie: "#5a2f3a", seed: 11 }),
  p4: man({ hair: "#d8d4d0", glasses: true, outfit: "sweater", shirt: "#7a5a7a", shirtSh: "#43304a", accent: "#e8d6a0", seed: 15, fat: 1.08 }),
  p5: man({ long: true, lash: true, lips: "#b5433f", skin: "#6f4634", hair: "#1f1822", outfit: "coat", shirt: "#c98f4a", shirtSh: "#7a5238", under: "#e9e3d6", pants: "#5a3a30", seed: 19, k: 0.95 }),
  p6: man({ outfit: "stripes", neat: false, shirt: "#b5523f", shirtSh: "#6a2f34", accent: "#f0d9a8", hair: "#8a4f2c", pants: "#3f4a63", seed: 25 }),
  p7: man({ bald: true, beard: "#8a7468", shirt: "#4f6a63", shirtSh: "#2c4042", tie: "#c9a35a", seed: 31, fat: 1.12 }),
  p8: man({ outfit: "kid", k: 0.72, neat: false, hair: "#5a3426", shirt: "#c9a03f", shirtSh: "#7f5f30", accent: "#fff3dc", seed: 37 }),
  p9: man({ bun: true, lash: true, lips: "#a8443f", hair: "#b9bcc7", outfit: "plain", shirt: "#5f7f96", shirtSh: "#34485c", accent: "#fff3dc", k: 0.93, seed: 41 }),
  p10: man({ hair: "#a8562c", hairCut: "slick", shirt: "#39508c", shirtSh: "#232f5c", tie: "#c9503f", seed: 53 }),
  // the bank, the ground, the search
  teller: man({ hair: "#6a4630", glasses: true, outfit: "shirt", shirt: "#dfe3e6", shirtSh: "#8d97a8", tie: "#2f4f4a", seed: 65 }),
  soldier: man({ hatKind: "helmet", hat: "#5f6b46", outfit: "plain", shirt: "#6b7a4e", shirtSh: "#3c4834", accent: "#7f8d5e", pants: "#56623f", shoe: "#2a2826", seed: 71 }),
  soldier2: man({ hatKind: "helmet", hat: "#56623f", skin: "#8a5a3f", outfit: "plain", shirt: "#647349", shirtSh: "#384432", accent: "#7f8d5e", pants: "#56623f", shoe: "#2a2826", seed: 73 }),
  airman: man({ hatKind: "cap", hat: "#5f6b46", outfit: "plain", shirt: "#77845a", shirtSh: "#434d38", accent: "#8c9a6a", pants: "#626d48", seed: 77 }),
  lead: man({ hair: "#8d8a92", hairCut: "slick", outfit: "coat", shirt: "#7d8090", shirtSh: "#454860", under: "#fff3dc", pants: "#3b3d52", seed: 79 }),
  fbi: man({ hair: "#33262c", hairCut: "slick", shirt: "#4f5a78", shirtSh: "#2b3150", tie: "#a8443f", pants: "#3a4060", seed: 83 }),
  // five more jumps in 1972
  h1: man({ shirt: "#8a4f3a", shirtSh: "#4f2f30", tie: "", chute: true, hair: "#c98a3f", seed: 87 }),
  h2: man({ shirt: "#5f7f6a", shirtSh: "#34483f", tie: "", chute: true, skin: "#c98f62", hair: "#2a2026", moustache: "#2a2026", seed: 89 }),
  h3: man({ shirt: "#a88a4a", shirtSh: "#66522f", tie: "", chute: true, neat: false, hair: "#6a4630", seed: 91 }),
  h4: man({ shirt: "#6a5a8a", shirtSh: "#3b3154", tie: "", chute: true, glasses: true, hair: "#4a3430", seed: 93 }),
  h5: man({ shirt: "#8d97a8", shirtSh: "#4f5870", tie: "", chute: true, bald: true, beard: "#6a4630", seed: 97 }),
  // the family at the river
  dad: man({ outfit: "plain", shirt: "#b5523f", shirtSh: "#6a2f34", accent: "#e9c9a0", hair: "#8a5a2c", neat: false, beard: "#8a5a2c", pants: "#4a5f86", shoe: "#7a4a30", seed: 101 }),
  mom: man({ long: true, lash: true, lips: "#c8443a", hair: "#a8562c", outfit: "sweater", shirt: "#e0c27a", shirtSh: "#96784c", accent: "#3f7f96", pants: "#4a5f86", shoe: "#c9503f", k: 0.94, seed: 103 }),
  // people with instruments
  geo: man({ hatKind: "cap", hat: "#c9a35a", outfit: "plain", shirt: "#8a9a6a", shirtSh: "#4f5a44", accent: "#e9e3d6", pants: "#7a684e", glasses: true, hair: "#8d8a92", seed: 107 }),
  sci: man({ outfit: "coat", shirt: "#e9ecf0", shirtSh: "#98a2b8", under: "#5f8a9a", hair: "#33262c", glasses: true, seed: 109 }),
} satisfies Record<string, Look>);
/** the same man in the last light above the trees: shoes and trousers a little lighter so the drawing reads */
A.jumperLit = { ...A.jumper, pants: "#484872", shoe: "#5c4240" };
export { LOOKS };
