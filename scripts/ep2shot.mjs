// node scripts/ep2shot.mjs <outDir> <w> <h> <name...>
import { build } from "esbuild"; import { createRequire } from "node:module"; import fs from "node:fs";
let pw; try { pw = createRequire(import.meta.url)("playwright"); } catch { pw = createRequire("/")("playwright"); }
const [dir, w, h, ...names] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const js = (await build({ entryPoints: ["src/ep2/shot.ts"], bundle: true, write: false, format: "iife", minify: true })).outputFiles[0].text;
const b = await pw.chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
await Promise.all(names.map(async (n) => { const p = await b.newPage(); p.on("console", (m) => m.type() === "error" && console.log(n, m.text().slice(0, 500))); p.on("pageerror", (e) => console.log(n, "ERR", e.message.slice(0, 400))); await p.setContent("<body></body>"); await p.addScriptTag({ content: js }); const t = Date.now(), u = await p.evaluate(([n, w, h]) => window.shot(n, w, h), [n, +w, +h]); fs.writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(",")[1], "base64")); console.log(n, Date.now() - t); })); await b.close();
