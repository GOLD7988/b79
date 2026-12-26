import { build } from "esbuild"; import fs from "node:fs";
fs.mkdirSync("dist", { recursive: true }); fs.copyFileSync("src/page/index.html", "dist/index.html");
await build({ entryPoints: ["src/page/main.ts"], bundle: true, outfile: "dist/film.js", format: "iife", minify: true, target: "safari16.4", loader: { ".m4a": "base64" } });
console.log("dist/film.js", fs.statSync("dist/film.js").size);
