import { Ep } from "../ep2/ep"; import type { Cap } from "./kit"; import { E, S, W } from "./kit"; import { ch1 } from "./ch1"; import { ch2 } from "./ch2"; import { ch3 } from "./ch3"; import { ch4 } from "./ch4";
export const CAPS: Cap[] = [
  [E("n03") + 0.5, S("n04") - 0.45, "LAKE PEIGNEUR", "LOUISIANA  ·  NOVEMBER 20, 1980", "title"],
  [S("d1a") + 0.1, S("d1a") + 4.6, "Dialogue dramatized", "", "note"],
  [S("n10") - 0.1, S("n10") + 3.2, "4:40 AM", "DRILLING RIG  ·  WELL P-20"],
  [S("n15") - 0.1, S("n15") + 2.9, "7:25 AM", ""],
  [S("n17") - 0.2, S("n17") + 3.3, "8:10 AM", "SALT MINE  ·  1,300-FOOT LEVEL"],
  [S("n22") - 0.1, S("n22") + 2.9, "1,500-FOOT LEVEL", ""],
  [W("n23", "randy") - 0.2, W("n23", "and", 2) - 0.2, "RANDY LASALLE", "MAINTENANCE FOREMAN"],
  [W("n26", "leonce") - 0.1, W("n26", "they") - 0.25, "LEONCE VIATOR", "FISHERMAN"],
  [S("d7a") - 0.1, E("d7a") + 0.9, "LEONCE VIATOR, TO UPI, 1980", "VOICED BY AN ACTOR", "low"],
  [S("n24") - 0.2, S("n24") + 2.5, "8:40 AM", ""],
];
void W;
export const chapters = (e: Ep) => { ch1(e); ch2(e); ch3(e); ch4(e); };
