// node scripts/ep2queue.mjs <outDir> <from> <to> : one worker; several of them share the work in 60-frame blocks (claimed with a lock folder)
import { build } from "esbuild"; import { createRequire } from "node:module"; import fs from "node:fs";
const pw = createRequire("/")("playwright"), [dir, A, Z] = [process.argv[2], +process.argv[3], +process.argv[4]], N = 60, L = dir + "/.lock"; fs.mkdirSync(L, { recursive: true });
const js = (await build({ entryPoints: ["src/ep2/main.ts"], bundle: true, write: false, format: "iife", minify: true })).outputFiles[0].text;
let b, p; const open = async () => { b = await pw.chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); p = await b.newPage(); p.on("pageerror", (e) => console.log("[err]", e.message.slice(0, 300))); await p.setContent("<body></body>"); await p.addScriptTag({ content: js }); await p.evaluate(() => window.boot(1920, 1080)); };
await open(); let done = 0;
for (let s = A; s < Z; s += N) { try { fs.mkdirSync(`${L}/${s}`); } catch { continue; } for (let i = s; i < Math.min(Z, s + N); i++) { const f = `${dir}/${String(i).padStart(6, "0")}.jpg`; if (fs.existsSync(f)) continue; const [, u] = await p.evaluate((v) => window.grab(v, 0.95), i / 30 - 1.2); fs.writeFileSync(f + ".tmp", Buffer.from(u.split(",")[1], "base64")); fs.renameSync(f + ".tmp", f); } if (++done % 12 === 0) { await b.close(); await open(); } }
await b.close();
