import {bundle} from "@remotion/bundler"; import {renderStill,selectComposition,openBrowser} from "@remotion/renderer"; import path from "node:path";
const o={browserExecutable:process.env.CHROME,chromiumOptions:{gl:"swangle"},timeoutInMilliseconds:50000};
const serveUrl=await bundle({entryPoint:path.resolve("src/style/index.tsx"),publicDir:path.resolve("public")});
await Promise.all(["kid","pilots"].map(async shot=>{const inputProps={shot};const composition=await selectComposition({serveUrl,id:"Style",inputProps,...o});const t=Date.now();
await renderStill({composition,serveUrl,inputProps,frame:Number(process.argv[2]||40),output:`preview/${shot}.jpg`,imageFormat:"jpeg",jpegQuality:92,onBrowserLog:l=>l.type==="error"&&console.log(l.text.slice(0,500)),...o});console.log(shot,(Date.now()-t)/1000)}));process.exit();
