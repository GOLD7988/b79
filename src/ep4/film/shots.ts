import type { Ep4 } from "../ep4"; import type { Cap } from "../kit"; import { E, S, W } from "../kit"; import { ch1 } from "./ch1"; import { ch2 } from "./ch2"; import { ch3 } from "./ch3"; import { ch4 } from "./ch4"; import { ch5 } from "./ch5";
export const CAPS: Cap[] = [
  [E("n04") - 1.2, S("n05") - 0.3, "D. B. COOPER", "A TRUE STORY  ·  NOVEMBER 1971", "title"],
  [S("n05") + 0.1, W("n05", "at") - 0.1, "NOVEMBER 24, 1971", "THE DAY BEFORE THANKSGIVING"],
  [W("n05", "at") + 0.2, W("n05", "pays") - 0.1, "PORTLAND, OREGON", "2:50 PM  ·  FLIGHT 305"],
  [W("n07", "seat") - 0.1, W("n07", "a") + 0.3, "SEAT 18E", ""],
  [S("d1a") - 0.1, S("d1a") + 3.0, "Dialogue shortened and voiced by actors", "", "note"],
  [W("n10", "tina") - 0.15, W("n10", "she") - 0.1, "TINA MUCKLOW", "FLIGHT ATTENDANT, 22"],
  [S("n16") - 0.2, W("n16", "the", 2) - 0.3, "5:46 PM", "SEATTLE–TACOMA AIRPORT"],
  [S("n30") - 2.1, S("n30") + 0.1, "11:02 PM", "RENO, NEVADA"],
]; void W;
export const chapters = (e: Ep4) => { ch1(e); ch2(e); ch3(e); ch4(e); ch5(e); };
