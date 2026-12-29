import type { Ep4 } from "../ep4"; import type { Cap } from "../kit"; import { E, S, W } from "../kit"; import { ch1 } from "./ch1"; import { ch2 } from "./ch2"; import { ch3 } from "./ch3"; import { ch4 } from "./ch4"; import { ch5 } from "./ch5"; import { ch7 } from "./ch7"; import { ch8 } from "./ch8"; import { ch9 } from "./ch9";
export const CAPS: Cap[] = [
  [E("n04") - 1.2, S("n05") - 0.3, "D. B. COOPER", "A TRUE STORY  ·  NOVEMBER 1971", "title"],
  [S("n05") + 0.1, W("n05", "at") - 0.1, "NOVEMBER 24, 1971", "THE DAY BEFORE THANKSGIVING"],
  [W("n05", "at") + 0.2, W("n05", "pays") - 0.1, "PORTLAND, OREGON", "2:50 PM  ·  FLIGHT 305"],
  [W("n07", "seat") - 0.1, W("n07", "a") + 0.3, "SEAT 18E", ""],
  [S("d1a") - 0.1, S("d1a") + 3.0, "Dialogue shortened. Voices are synthetic", "", "note"],
  [W("n10", "tina") - 0.15, W("n10", "she") - 0.1, "TINA MUCKLOW", "FLIGHT ATTENDANT, 22"],
  [S("n16") - 0.2, W("n16", "the", 2) - 0.3, "5:46 PM", "SEATTLE–TACOMA AIRPORT"],
  [S("n30") - 2.1, S("n30") + 0.1, "11:02 PM", "RENO, NEVADA"],
  [W("n37", "the") - 0.1, W("n37", "all") - 0.2, "1972", "FIVE MORE HIJACKINGS WITH PARACHUTES"],
  [W("n39", "february") + 0.7, W("n39", "their") - 0.1, "FEBRUARY 10, 1980", "TENA BAR, COLUMBIA RIVER"],
  [W("n47", "2020") - 0.2, W("n47", "under") - 0.3, "2020", "A SINGLE $20 BILL"],
  [W("n50", "2016") - 0.2, W("n50", "suspects") + 0.4, "2016", "45 YEARS LATER"],
  [E("n53") + 1.9, E("n53") + 8.6, "DOOMFLIO", "TRUE STORIES. OPEN ENDINGS.", "end"],
]; void W;
export const chapters = (e: Ep4) => { ch1(e); ch2(e); ch3(e); ch4(e); ch5(e); ch7(e); ch8(e); ch9(e); };
