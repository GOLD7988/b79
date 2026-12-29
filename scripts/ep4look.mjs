// episode-4 look stills: node scripts/ep4look.mjs <jobs.mjs> <outDir> [w] [h] [only]   jobs: export default [[name, code], ...]; code gets e (engine) and K (tools)
import fs from "node:fs"; import path from "node:path"; import { bundle, open } from "./ep4still.mjs";
const [jobs, dir, w = 1280, h = 720, only] = process.argv.slice(2), J = (await import(path.resolve(jobs) + "?" + Date.now())).default.filter(([n]) => !only || only.split(",").includes(n)); fs.mkdirSync(dir, { recursive: true });
const { b, p } = await open(await bundle("src/ep4/look1.ts"), +w, +h);
for (const [n, code] of J) { const t = Date.now(), r = await p.evaluate((c) => { try { return window.still(c); } catch (e) { return ["ERR " + e.stack, ""]; } }, code); if (r[0].startsWith("ERR")) console.log(n, r[0].slice(0, 900)); else { fs.writeFileSync(`${dir}/${n}.jpg`, Buffer.from(r[0].split(",")[1], "base64")); console.log(n, Date.now() - t, "ms", r[1].slice(0, 400)); } } await b.close();
