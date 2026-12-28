// Everybody in episode 3. Cartoon stand-ins, not likenesses.
import type { ALook } from "../film/rig"; import { LOOKS0, MINER, MINER2 } from "./sets";
const none = { hatKind: "none" as const, neat: true }, plain = { outfit: "plain" as const, accent: "#fff3dc", shoe: "#2a2430" };
const L = (o: object) => ({ ...none, ...plain, ...o }) as any as ALook;
export const LOOKS: Record<string, ALook> = {
  ...LOOKS0,
  // on the rig
  driller: L({ skin: "#e3a982", hair: "#6b5648", beard: "#6b5648", hat: "#c9503f", hatKind: "helmet", shirt: "#5a6f63", shirtSh: "#2f4148", pants: "#3a4358", fat: 1.12, seed: 61 }),
  hand: L({ skin: "#c98f63", hair: "#2a2026", hat: "#e9e3d6", hatKind: "helmet", shirt: "#d8803a", shirtSh: "#8a3f3a", outfit: "hivis", pants: "#3f4a63", seed: 45 }),
  foreman: L({ skin: "#f0c4a0", hair: "#8a8d99", beard: "#8a8d99", hat: "#f0b429", hatKind: "helmet", shirt: "#4a66a0", shirtSh: "#2b3568", outfit: "coat", under: "#d9d2c2", pants: "#4a4a55", fat: 1.1, seed: 31 }),
  hand2: L({ skin: "#8a5a3f", hair: "#1f1a22", hat: "#e0a436", hatKind: "helmet", shirt: "#6d7f9c", shirtSh: "#39456a", pants: "#4a4238", seed: 23 }),
  // in the mine
  oldminer: L({ skin: "#e9bd94", hair: "#b9bcc7", beard: "#b9bcc7", hat: "#f0b429", hatKind: "helmet", shirt: "#4d6f9c", shirtSh: "#2b3d68", pants: "#3f4a63", seed: 47 }),
  youngminer: L({ skin: "#d9a074", hair: "#3a2a26", hat: "#e9e3d6", hatKind: "helmet", shirt: "#3f7f86", shirtSh: "#24505c", outfit: "stripes", accent: "#e9e3d6", pants: "#4a5f8f", seed: 45 }),
  visitor: L({ skin: "#f3cba6", hair: "#6b3f2a", long: true, hat: "#ffffff", hatKind: "helmet", shirt: "#8c5a78", shirtSh: "#53355a", outfit: "coat", under: "#f3eddc", pants: "#4a4258", seed: 23 }),
  visitor2: L({ skin: "#8a5a3f", hair: "#1f1a22", hat: "#ffffff", hatKind: "helmet", glasses: true, shirt: "#a98a62", shirtSh: "#66503f", outfit: "sweater", under: "#f3eddc", accent: "#3f7f86", pants: "#4a4a55", seed: 61 }),
  gaddison: L({ skin: "#7a4d36", hair: "#1f1a22", hat: "#5b7bb8", hatKind: "helmet", shirt: "#c7a04a", shirtSh: "#7d5a35", pants: "#3a4154", seed: 51 }),
  cageman: L({ skin: "#d99a78", hair: "#5a3b2a", beard: "#5a3b2a", hat: "#c9503f", hatKind: "helmet", shirt: "#6b5f78", shirtSh: "#3c3452", outfit: "hivis", pants: "#3a3f55", fat: 1.15, seed: 31 }),
  lasalle: L({ skin: "#e3a982", hair: "#4a3328", hat: "#f0b429", hatKind: "helmet", shirt: "#7c8f6a", shirtSh: "#45583f", pants: "#4a4238", seed: 23 }),
  m3: { ...MINER, skin: "#c98f63", hat: "#e9e3d6", shirt: "#a8543f", shirtSh: "#6a3040", seed: 61 } as any, m4: { ...MINER2, skin: "#f0c4a0", hat: "#f0b429", shirt: "#7c8f6a", shirtSh: "#45583f", seed: 23 } as any,
  m5: { ...MINER, skin: "#7a4d36", hat: "#f0b429", shirt: "#8a8f9c", shirtSh: "#4a5068", seed: 31 } as any, m6: { ...MINER2, skin: "#e9bd94", hat: "#c9503f", shirt: "#5b7bb8", shirtSh: "#35407a", beard: "#6b5648", seed: 47 } as any,
  // on and around the water
  fisherman: L({ skin: "#d99a78", hair: "#8a8d99", beard: "#8a8d99", hat: "#5b6a52", hatKind: "cap", shirt: "#c25a45", shirtSh: "#7a3340", outfit: "stripes", accent: "#5a2f3a", pants: "#5b6a72", seed: 31 }),
  nephew: L({ skin: "#e3a982", hair: "#4a3328", hat: "#c9503f", hatKind: "cap", shirt: "#5b7bb8", shirtSh: "#35407a", outfit: "tee", pants: "#4a4a55", seed: 45 }),
  captain: L({ skin: "#e3a982", hair: "#d5d3dc", beard: "#d5d3dc", hat: "#263056", hatKind: "cap", shirt: "#39456a", shirtSh: "#20284a", outfit: "coat", under: "#e9e3d6", pants: "#2f3442", fat: 1.1, seed: 47 }),
  deckhand: L({ skin: "#c98f63", hair: "#2a2026", hat: "#dfa63d", hatKind: "beanie", shirt: "#dfa63d", shirtSh: "#8c5a35", outfit: "hivis", pants: "#3f4a63", seed: 23 }),
  reporter: L({ skin: "#f0c4a0", hair: "#4a3328", shirt: "#e9e3d6", shirtSh: "#a39a94", outfit: "coat", under: "#7aa7b8", glasses: true, pants: "#4a4a55", seed: 45 }),
  // the investigators and the two companies
  inv1: L({ skin: "#f0c4a0", hair: "#5a3b2a", shirt: "#6d7f8c", shirtSh: "#3d4a5e", outfit: "coat", under: "#f3eddc", glasses: true, pants: "#3a3f55", seed: 23 }),
  inv2: L({ skin: "#8a5a3f", hair: "#2a2430", shirt: "#e9e3d6", shirtSh: "#a39a94", outfit: "sweater", accent: "#a8543f", under: "#c9d3dc", pants: "#4a4238", seed: 61 }),
  oil: L({ skin: "#ffdcc0", hair: "#a9adba", shirt: "#39456a", shirtSh: "#20284a", outfit: "coat", under: "#f3eddc", pants: "#2f3442", fat: 1.1, seed: 47 }),
  salt: L({ skin: "#d99a78", hair: "#3a2a26", shirt: "#7d6a5a", shirtSh: "#4a3a3a", outfit: "coat", under: "#f3eddc", pants: "#4a4238", seed: 31 }),
};
