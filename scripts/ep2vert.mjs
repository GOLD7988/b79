// vertical shots for Shorts, same arguments as ep2.mjs: node scripts/ep2vert.mjs <outDir> <w> <h> v,v,v | shots:a:b:pos,pos | range:startFrame:endFrame   (voice seconds; frames at 30 fps from -1.2 s)
import { build } from "esbuild"; import { createRequire } from "node:module"; import fs from "node:fs";
let pw; try { pw = createRequire(import.meta.url)("playwright"); } catch { pw = createRequire("/")("playwright"); }
const [dir, w, h, spec, part = "0/1"] = process.argv.slice(2), [pi, pn] = part.split("/").map(Number); fs.mkdirSync(dir, { recursive: true });
const js = (await build({ entryPoints: ["src/ep2/vert.ts"], bundle: true, write: false, format: "iife", minify: true })).outputFiles[0].text;
const b = await pw.chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage(); p.on("console", (m) => m.type() === "error" && console.log("[page]", m.text().slice(0, 500))); p.on("pageerror", (e) => console.log("[err]", e.message.slice(0, 500)));
await p.setContent("<body></body>"); await p.addScriptTag({ content: js }); await p.evaluate(([w, h]) => window.boot(w, h), [+w, +h]); const S = await p.evaluate(() => window.SHOTS); let L;
if (spec.startsWith("shots")) { const [, a, z, pos] = spec.split(":"); L = S.filter((s) => s[1] >= +a && s[1] < +z).flatMap(([t, x, y]) => pos.split(",").map((k) => [`${String(Math.round((x + 2) * 100)).padStart(6, "0")}_${t}_${k}`, x + (y - x) * +k])); } else if (spec.startsWith("range")) { const [, a, z] = spec.split(":").map(Number); L = []; for (let i = a; i < z; i++) L.push([String(i).padStart(6, "0"), i / 30 - 1.2]); } else L = spec.split(",").map((v) => [v, +v]);
if (spec.startsWith("range")) { const n = L.length, q = Math.ceil(n / pn); L = L.slice(pi * q, (pi + 1) * q); } else L = L.filter((_, i) => i % pn === pi);
for (const [n, v] of L) { const f = `${dir}/${n}.jpg`; if (fs.existsSync(f)) continue; const [t, u] = await p.evaluate((v) => window.grab(v, 0.95), v); void t; fs.writeFileSync(f + ".tmp", Buffer.from(u.split(",")[1], "base64")); fs.renameSync(f + ".tmp", f); }
await b.close();
