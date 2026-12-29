// Episode-4 engine: the episode engine of the earlier films with the new figures in it.
import * as THREE from "three"; import { Ep } from "../ep2/ep"; import { Puppet, type Pose } from "./puppet"; import { LOOKS } from "./look";
export class Ep4 extends Ep {
  pups: Record<string, Puppet> = {};
  constructor(c: HTMLCanvasElement, w: number, h: number, b: Record<string, (e: any) => any>) { super(c, w, h, b, {}); this.st.key.layers.enableAll(); }
  /** figure n in look l; drawn once the camera stands */
  put(n: string, l: string, p: Pose, o: { boost?: number; res?: number; vis?: number; tint?: number[]; floor?: boolean; cheat?: number; ink?: number; /** we look through the eyes of this one */ noHead?: boolean; /** runs when the figure stands in its pose: hang things on it */ then?: (a: Puppet) => void } = {}) { this.late.push(() => { let a = this.pups[n]; if (!a) { a = this.pups[n] = new Puppet(LOOKS[l], o.res ?? 1024); this.st.scene.add(a.root); } a.draw(p, this.st.cam, { H: this.st.canvas.height, ...o }); a.headG.visible = !o.noHead; o.then?.(a); }); }
  /** where the head of a figure will be, before the camera is placed: [matrix of the head in the world] */
  headOf(n: string, l: string, p: Pose, res = 1024) { let a = this.pups[n]; if (!a) { a = this.pups[n] = new Puppet(LOOKS[l], res); this.st.scene.add(a.root); } a.draw(p, this.st.cam, { H: this.st.canvas.height, cheat: 0 }); a.headG.updateWorldMatrix(true, false); return a.headG.matrixWorld.clone(); }
  render(v: number) { for (const a of Object.values(this.pups)) a.root.visible = false; if (this.st.cam.view?.enabled) this.st.cam.clearViewOffset(); return super.render(v); }
}
export { THREE };
