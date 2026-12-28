// node scripts/ep3queue.mjs <outDir> <from> <to> : one worker; several of them share the work in 30-frame blocks (claimed with a lock folder)
import fs from "node:fs"; import { bundle, open } from "./ep3.mjs";
const [dir, A, Z] = [process.argv[2], +process.argv[3], +process.argv[4]], N = 30, L = dir + "/.lock"; fs.mkdirSync(L, { recursive: true });
const js = await bundle(); let { b, p } = await open(js, 1920, 1080), done = 0;
for (let s = A; s < Z; s += N) { try { fs.mkdirSync(`${L}/${s}`); } catch { continue; } for (let i = s; i < Math.min(Z, s + N); i++) { const f = `${dir}/${String(i).padStart(6, "0")}.jpg`; if (fs.existsSync(f)) continue; const [, u] = await p.evaluate((v) => window.grab(v, 0.95), i / 30 - 1.2); fs.writeFileSync(f + ".tmp", Buffer.from(u.split(",")[1], "base64")); fs.renameSync(f + ".tmp", f); } if (++done % 24 === 0) { await b.close(); ({ b, p } = await open(js, 1920, 1080)); } }
await b.close();
