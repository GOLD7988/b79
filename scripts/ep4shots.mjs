// writes episodes/04-cooper/shots.json: [tag, start, end] of every shot in narration seconds
import fs from "node:fs"; import { bundle, open } from "./ep4.mjs"; const { b, p } = await open(await bundle(), 320, 180); fs.writeFileSync("episodes/04-cooper/shots.json", JSON.stringify((await p.evaluate(() => window.SHOTS)).map(([t, a, z]) => [t, +a.toFixed(3), +z.toFixed(3)]))); await b.close();
