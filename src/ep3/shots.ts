import { Ep } from "../ep2/ep"; import type { Cap } from "./kit"; import { E, S, W } from "./kit"; import { ch1 } from "./ch1"; import { ch2 } from "./ch2";
export const CAPS: Cap[] = [
  [E("n03") + 0.5, S("n04") - 0.45, "LAKE PEIGNEUR", "LOUISIANA  ·  NOVEMBER 20, 1980", "title"],
  [S("d1a") + 0.1, S("d1a") + 4.6, "Dialogue dramatized", "", "note"],
  [S("n10") - 0.1, S("n10") + 3.2, "4:40 AM", "DRILLING RIG  ·  WELL P-20"],
  [S("n15") - 0.1, S("n15") + 2.9, "7:25 AM", ""],
];
void W;
export const chapters = (e: Ep) => { ch1(e); ch2(e); };
