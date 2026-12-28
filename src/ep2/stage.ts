import * as THREE from "three";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass } from "../lib/ink"; import { LensBlur } from "../lib/lensblur"; import { GradeEffect, GradeParams } from "../lib/grade"; import { untone } from "../lib/shade";
import { KEY, Lamp, NIGHT, setLamps, syncLamps } from "./light";
export const GRADE_NIGHT: GradeParams = { ky: [0, 0.085, 0.235, 0.52, 0.79, 0.93, 1], sat: [1.05, 1.08, 1.05], tintS: [0.016, -0.004], tintM: [0.004, 0], tintH: [-0.008, 0.004], vig: [0.42, 0.34] };
/** renderer + post chain shared by every episode-2 shot */
export class Stage {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(35, 16 / 9, 0.08, 2000); composer: EffectComposer; ink: InkPass; lens: LensBlur; key = new THREE.DirectionalLight(0xffffff, 1);
  constructor(public canvas: HTMLCanvasElement, w: number, h: number) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.renderer.toneMapping = THREE.NoToneMapping; this.renderer.localClippingEnabled = true; this.cam.aspect = w / h;
    const k = this.key; k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.00012; k.shadow.normalBias = 0.018; this.scene.add(k, k.target);
    // line widths are specified per 1920 px of height; a landscape frame is 1080 high, so ask for wider lines
    this.ink = new InkPass(this.scene, this.cam, { color: "#07060f", widthNear: 5.6, widthFar: 3.6, farOpacity: 0.9 }); this.lens = new LensBlur({ maxCoC: 26, nearScale: 1.15 });
    this.composer = new EffectComposer(this.renderer, { multisampling: 4, frameBufferType: THREE.HalfFloatType, stencilBuffer: false });
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.85, luminanceThreshold: 0.92, luminanceSmoothing: 0.3, mipmapBlur: true, levels: 7, radius: 0.72 });
    this.composer.addPass(new RenderPass(this.scene, this.cam)); this.composer.addPass(this.ink); this.composer.addPass(new EffectPass(this.cam, this.lens.pre)); this.composer.addPass(new EffectPass(this.cam, this.lens.main));
    this.composer.addPass(new EffectPass(this.cam, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), new GradeEffect(GRADE_NIGHT, 1))); this.composer.setSize(w, h, false);
  }
  light(o: { dir: number[]; at?: number[]; size?: number; key: number[]; amb: number[]; sky?: number[]; lamps?: Lamp[]; fog?: [string, number, number] }) {
    KEY.set(o.dir[0], o.dir[1], o.dir[2]).normalize(); const at = o.at ?? [0, 0, 0], k = this.key, s = o.size ?? 6; k.target.position.set(at[0], at[1], at[2]); k.position.copy(KEY).multiplyScalar(60).add(k.target.position);
    const c = k.shadow.camera as THREE.OrthographicCamera; c.left = c.bottom = -s; c.right = c.top = s; c.near = 1; c.far = 160; c.updateProjectionMatrix(); NIGHT.uKey.value.set(o.key[0], o.key[1], o.key[2]); NIGHT.uAmb.value.set(o.amb[0], o.amb[1], o.amb[2]); const q = o.sky ?? [0.03, 0.04, 0.08]; NIGHT.uSkyL.value.set(q[0], q[1], q[2]); setLamps(o.lamps ?? []);
    this.scene.fog = new THREE.Fog(untone(o.fog?.[0] ?? "#0b1026"), o.fog?.[1] ?? 200, o.fog?.[2] ?? 900);
  }
  look(p: number[], l: number[], fov: number, roll = 0) { const c = this.cam; c.position.set(p[0], p[1], p[2]); c.up.set(0, 1, 0); c.lookAt(l[0], l[1], l[2]); c.rotateZ((roll * Math.PI) / 180); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); syncLamps(c); }
  focus(p: number[], blur: number) { const d = new THREE.Vector3(); this.cam.getWorldDirection(d); this.lens.focus = Math.max(0.2, new THREE.Vector3(p[0], p[1], p[2]).sub(this.cam.position).dot(d)); this.lens.cInf = blur; }
  /** something to draw before the frame itself */ pre: (() => void) | null = null;
  render() { this.pre?.(); for (const p of this.composer.passes) { const m = (p as any).fullscreenMaterial; if (p instanceof EffectPass && m?.copyCameraSettings) m.copyCameraSettings(this.cam); } this.composer.render(1 / 30); }
}
