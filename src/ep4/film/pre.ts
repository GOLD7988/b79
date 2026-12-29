// Pictures that have to exist before the frame itself: what the dark glasses mirror.
import type { Ep4 } from "../ep4";
export type Pre = { a: number; b: number; c: HTMLCanvasElement; f: (e: Ep4, v: number) => void };
export const PRE: Pre[] = [];
export const mirrorOf = (a: number, b: number, f: Pre["f"]) => { const c = document.createElement("canvas"); c.width = c.height = 8; PRE.push({ a, b, c, f }); return c; };
