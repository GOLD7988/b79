// writes episodes/03-lake/shots.json: [tag, start, end] of every shot in narration seconds
import fs from "node:fs"; import { bundle, open } from "./ep3.mjs"; const { b, p } = await open(await bundle(), 320, 180); fs.writeFileSync("episodes/03-lake/shots.json", JSON.stringify((await p.evaluate(() => window.SHOTS)).map(([t, a, z]) => [t, +a.toFixed(3), +z.toFixed(3)]))); await b.close();
