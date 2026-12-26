import { Film, DUR } from "./film";
(window as any).boot = (w: number, h: number) => { const c = document.createElement("canvas"); document.body.append(c); const f = new Film(c, w, h); (window as any).DUR = DUR; (window as any).grab = (t: number, q = 0.93) => { f.render(t); return c.toDataURL("image/jpeg", q); }; };
