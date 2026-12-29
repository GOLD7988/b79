// Episode-4 engine: the episode engine of the earlier films with the new figures in it.
import * as THREE from "three"; import { Ep } from "../ep2/ep"; import { Puppet, type Pose } from "./puppet"; import { LOOKS } from "./look";
export class Ep4 extends Ep {
  /** the figure that now carries this name */ pups: Record<string, Puppet> = {}; /** one figure for each name and look */ all: Record<string, Puppet> = {};
  private fig(n: string, l: string, res: number) { const k = n + "|" + l; let a = this.all[k]; if (!a) { a = this.all[k] = new Puppet(LOOKS[l], res); this.st.scene.add(a.root); } this.pups[n] = a; return a; }
  constructor(c: HTMLCanvasElement, w: number, h: number, b: Record<string, (e: any) => any>) { super(c, w, h, b, {}); this.st.key.layers.enableAll(); }
  /** figure n in look l; drawn once the camera stands */
  put(n: string, l: string, p: Pose, o: { boost?: number; res?: number; vis?: number; tint?: number[]; floor?: boolean; cheat?: number; ink?: number; /** we look through the eyes of this one */ noHead?: boolean; /** runs when the figure stands in its pose: hang things on it */ then?: (a: Puppet) => void } = {}) { this.late.push(() => { const a = this.fig(n, l, o.res ?? 1024); a.draw(p, this.st.cam, { H: this.st.canvas.height, ...o }); a.headG.visible = !o.noHead; o.then?.(a); }); }
  /** where the head of a figure will be, before the camera is placed: [matrix of the head in the world] */
  headOf(n: string, l: string, p: Pose, res = 1024) { const a = this.fig(n, l, res); a.draw(p, this.st.cam, { H: this.st.canvas.height, cheat: 0 }); a.headG.updateWorldMatrix(true, false); return a.headG.matrixWorld.clone(); }
  /** close shots of a hand that holds something: no line of the thing shows through the fingers */
  grip() { this.st.ink.hands(true); }
  render(v: number) { this.st.ink.hands(false); for (const a of Object.values(this.all)) a.root.visible = false; if (this.st.cam.view?.enabled) this.st.cam.clearViewOffset(); return super.render(v); }
}
export { THREE };
