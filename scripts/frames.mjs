// node scripts/frames.mjs <outDir> <w> <h> <t,t,...|fps:start:step>   renders frames of the film in headless Chromium
import { build } from "esbuild"; import { createRequire } from "node:module"; import fs from "node:fs";
let pw; try { pw = createRequire(import.meta.url)("playwright"); } catch { pw = createRequire("/")("playwright"); }
const [dir, w, h, spec] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const js = (await build({ entryPoints: ["src/film/shot.ts"], bundle: true, write: false, format: "iife", minify: true })).outputFiles[0].text;
const b = await pw.chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage();
p.on("console", (m) => ["error"].includes(m.type()) && console.log("[page]", m.text().slice(0, 600))); p.on("pageerror", (e) => console.log("[err]", e.message.slice(0, 600)));
await p.setContent("<body></body>"); await p.addScriptTag({ content: js }); let t0 = Date.now(); await p.evaluate(([w, h]) => window.boot(w, h), [+w, +h]);
const D = await p.evaluate(() => window.DUR); let L;
if (spec.includes(":")) { const [fps, s, n] = spec.split(":").map(Number); L = []; for (let i = s; i < Math.round(D * fps); i += n) L.push([String(i).padStart(5, "0"), i / fps]); } else L = spec.split(",").map((t) => [t, +t]);
for (const [n, t] of L) { if (fs.existsSync(`${dir}/${n}.jpg`) && spec.includes(":")) continue; const u = await p.evaluate((t) => window.grab(t), t); fs.writeFileSync(`${dir}/${n}.tmp`, Buffer.from(u.split(",")[1], "base64")); fs.renameSync(`${dir}/${n}.tmp`, `${dir}/${n}.jpg`); if (!spec.includes(":")) console.log(n, Date.now() - t0); t0 = Date.now(); }
await b.close();
