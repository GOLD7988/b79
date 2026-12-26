import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK } from "../lib/ink";
import { twoTone, untone, TONE } from "../lib/shade";
import { sticker, pilot, kid, W, H, CORAL, TEAL, SUN, CREAM } from "./draw";

const mat = (c: string, map?: THREE.Texture) => twoTone(new THREE.MeshLambertMaterial({ color: c, map: map ?? null, side: THREE.DoubleSide }));
const tex = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const plane = () => {
  const G = new THREE.Group(), add = (g: THREE.BufferGeometry, m: THREE.Material, p = [0, 0, 0], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(p[0], p[1], p[2]); o.rotation.set(r[0], r[1], r[2]); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const cream = mat("#f3ead6"), coral = mat(CORAL), teal = mat(TEAL), dark = mat("#232a4d"), steel = mat("#aeb7cf");
  const prof: [number, number][] = [...Array.from({ length: 25 }, (_, i) => { const z = 6 * (1 - Math.cos((i / 24) * Math.PI / 2)); return [Math.max(0.001, 2.5 * Math.sqrt(1 - (1 - z / 6) ** 2) ** 0.9), z] as [number, number]; }), [2.5, 33], [2, 39], [1.1, 44], [0.3, 47]];
  add(new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, -z)), 64), cream, [0, 0, 0], [Math.PI / 2, 0, 0]).receiveShadow = false;
  const skin = (z: number) => 2.5 * Math.sqrt(1 - (1 - Math.min(z, 6) / 6) ** 2) ** 0.9 + 0.035;
  const patch = (z0: number, z1: number, c: number, w: number, m: THREE.Material) => { add(new THREE.LatheGeometry(Array.from({ length: 9 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / 8; return new THREE.Vector2(skin(z), -z); }), 10, c - w / 2, w), m, [0, 0, 0], [Math.PI / 2, 0, 0]).receiveShadow = false; };
  const glass = mat("#27477c");
  for (const s of [-1, 1]) { patch(1.0, 2.0, Math.PI + s * 0.3, 0.52, glass); patch(1.15, 2.2, Math.PI + s * 0.88, 0.52, glass); patch(3, 33, Math.PI + s * 1.72, 0.2, coral);
    for (let i = 0; i < 24; i++) patch(5 + i * 1.15, 5.5 + i * 1.15, Math.PI + s * 1.4, 0.2, glass); }

  for (const s of [-1, 1]) {
    const w = new THREE.Shape(); w.moveTo(0, 0); w.lineTo(22, -11); w.lineTo(22, -13.6); w.lineTo(7, -9.5); w.lineTo(0, -9.5); w.closePath();
    const wg = new THREE.ExtrudeGeometry(w, { depth: 0.5, bevelEnabled: false }); wg.rotateX(-Math.PI / 2); wg.scale(s, 1, -1);
    add(wg, teal, [s * 1.8, -1.1, -14], [0, 0, s * 0.1]);
    const t = new THREE.Shape(); t.moveTo(0, 0); t.lineTo(8, -4); t.lineTo(8, -6); t.lineTo(0, -5); t.closePath();
    const tg = new THREE.ExtrudeGeometry(t, { depth: 0.3, bevelEnabled: false }); tg.rotateX(-Math.PI / 2); tg.scale(s, 1, -1); add(tg, teal, [s * 0.8, 0.8, -40], [0, 0, s * 0.1]);
    const e: [number, number][] = [[1.05, 0], [1.45, 0.25], [1.55, 1.6], [1.3, 4], [0.7, 5]];
    add(new THREE.LatheGeometry(e.map(([r, z]) => new THREE.Vector2(r, -z)), 28), coral, [s * 7.6, -2.5, -14.5], [Math.PI / 2, 0, 0]);
    add(new THREE.CircleGeometry(1.1, 28), dark, [s * 7.6, -2.5, -14.9]);
    for (let k = 0; k < 6; k++) add(new THREE.BoxGeometry(0.13, 2.1, 0.05), steel, [s * 7.6, -2.5, -14.8], [0, 0, (k * Math.PI) / 6 + 0.2]);
    add(new THREE.ConeGeometry(0.32, 0.6, 16), mat(CREAM), [s * 7.6, -2.5, -14.6], [Math.PI / 2, 0, 0]);
    add(new THREE.CylinderGeometry(0.2, 0.2, 2.6, 10), steel, [s * 3, -3, -22]);
    for (const q of [-0.5, 0.5]) add(new THREE.CylinderGeometry(0.75, 0.75, 0.45, 20), dark, [s * 3 + q, -4.3, -22], [0, 0, Math.PI / 2]);
  }
  const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(-9, 0); f.lineTo(-11, 9); f.lineTo(-7.5, 9); f.closePath();
  const fg = new THREE.ExtrudeGeometry(f, { depth: 0.4, bevelEnabled: false }); fg.rotateY(-Math.PI / 2); add(fg, coral, [0.2, 1.8, -36]);
  return G;
};
export type P = { shot: "kid" | "pilots" };
const build = (shot: P["shot"]) => {
  const R = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, p: number[], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(p[0], p[1], p[2]); o.rotation.set(r[0], r[1], r[2]); o.castShadow = o.receiveShadow = true; R.add(o); return o; };
  // sky
  const c = (h: string) => untone(h);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: c("#1b7f95") }, b: { value: c("#7cc9bd") }, d: { value: c("#ffd693") } },
    vertexShader: "varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 a,b,d; varying vec3 v; void main(){ float h=max(v.y,0.); vec3 k=mix(d,b,smoothstep(.0,.2,h)); k=mix(k,a,smoothstep(.16,.6,h)); gl_FragColor=vec4(k,1.); }" }));
  sky.layers.set(NOINK); sky.renderOrder = -1; R.add(sky);
  const cloud = tex(512, 256, (g) => { const b = [[120, 170, 60], [200, 120, 84], [300, 136, 74], [380, 176, 54]]; for (const [col, dy] of [["#fff6e3", 0], ["#ffd9ab", 26]] as const) { g.save(); if (dy) { g.globalCompositeOperation = "source-atop"; } g.beginPath(); g.rect(0, 0, 512, 228); g.clip(); g.fillStyle = col; for (const [x, y, r] of b) { g.beginPath(); g.arc(x, y + dy * 2.4, r, 0, 7); g.fill(); } g.fillRect(120, 170 + dy, 260, 60); g.restore(); } });
  for (const [x, y, z, s] of [[-95, 95, -330, 90], [100, 150, -360, 120], [-60, 205, -380, 90], [70, 62, -390, 70]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), new THREE.MeshBasicMaterial({ map: cloud, transparent: true, depthWrite: false })); m.position.set(x, y, z); m.layers.set(NOINK); R.add(m); }
  // ground
  const road = tex(1024, 2048, (g) => { g.fillStyle = "#6f7391"; g.fillRect(0, 0, 1024, 2048); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "#666a88" : "#7a7e9b"; g.beginPath(); g.ellipse(r() * 1024, r() * 2048, 20 + r() * 70, 5 + r() * 16, 0, 0, 7); g.fill(); } g.strokeStyle = "#4b4e6c"; g.lineWidth = 5; for (let i = 0; i < 9; i++) { let x = r() * 1024, y = r() * 2048; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo((x += (r() - 0.5) * 130), (y += r() * 60)); g.stroke(); }
    g.fillStyle = "#fff6e3"; for (let y = 60; y < 2048; y += 512) g.fillRect(488, y, 48, 270); g.fillStyle = "#ffc145"; g.fillRect(60, 0, 26, 2048); g.fillRect(938, 0, 26, 2048); });
  road.wrapT = THREE.RepeatWrapping; road.repeat.set(1, 9);
  add(new THREE.PlaneGeometry(16, 300), mat("#ffffff", road), [0, 0.02, -120], [-Math.PI / 2, 0, 0]);
  add(new THREE.PlaneGeometry(1200, 900), mat("#7fb069"), [0, -0.03, -300], [-Math.PI / 2, 0, 0]);
  const cr = mat(CORAL), cm = mat(CREAM), ti = mat("#2a2f52");
  for (const s of [-1, 1]) for (let i = 0; i < 50; i++) add(new THREE.BoxGeometry(0.9, 0.16, 2), i % 2 ? cr : cm, [s * 8.4, 0.08, 6 - i * 2]);
  const tire = new THREE.TorusGeometry(0.42, 0.2, 10, 20);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) add(tire, k === 1 ? cm : ti, [s * 5.9 + (s < 0 ? 0 : 0.3), 0.2 + k * 0.38, -5 - i * 1.05], [Math.PI / 2, 0, 0]);
  const tents = [CORAL, TEAL, SUN, "#5d74c9"];
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = s * (13 + ((i * 7) % 5) * 2.4), z = -16 - i * 7; add(new THREE.ConeGeometry(3.1, 2.7, 4), mat(tents[i % 4]), [x, 1.35, z], [0, Math.PI / 4 + i * 0.2, 0]); }
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, h = 6 + ((i * 13) % 7); const x = s * (24 + ((i * 29) % 60)), z = -110 - ((i * 17) % 60); add(new THREE.ConeGeometry(2.6, h, 7), mat(i % 3 ? "#2f8f7a" : "#4aa36f"), [x, h / 2, z]); }
  const pl = plane();
  if (shot === "kid") { pl.position.set(0.9, 10.6, -24); pl.rotation.set(0.2, 0.06, -0.16); } else { pl.position.set(0.6, 5.2, -9); pl.rotation.set(0.02, -0.3, 0); }
  pl.name = "plane"; R.add(pl);
  // cards
  const card = (fn: (g: CanvasRenderingContext2D) => void, x: number, z: number, h: number, foot: number) => {
    const t = new THREE.CanvasTexture(sticker(fn)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry((h * W) / H, h), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(1.06, 1.02, 0.95) }));
    m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide });
    m.position.set(x, h / 2 - (h * (H - foot)) / H, z); m.castShadow = true; m.layers.set(NOINK); m.name = "card"; m.userData.y = m.position.y; R.add(m);
  };
  if (shot === "kid") { card(kid(SUN, CORAL, -0.4), -0.62, -0.9, 2.2, 1082); card(kid(TEAL, "#5d74c9", 0.7), 0.98, -2.6, 2.2, 1082); }
  else { card(pilot(true, "#f2bd94", "calm"), -0.58, -1.2, 2.45, 1064); card(pilot(false, "#ffd9b5", "sweat"), 0.72, -1.6, 2.45, 1064); }
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.set(-38, 46, 40); sun.castShadow = true; sun.target.position.set(0, 0, -22); sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 190 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.camera.layers.enable(NOINK);
  R.add(sun, sun.target);
  TONE.uLitCol.value.set(1.42, 1.2, 0.94); TONE.uShadeCol.value.set(0.42, 0.46, 0.72); TONE.uShadeLift.value.set(0.03, 0.03, 0.08); TONE.uSat.value = 1.08;
  return R;
};
const Inner: React.FC<P> = ({ shot }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree(); const cam = camera as THREE.PerspectiveCamera;
  const root = useMemo(() => build(shot), [shot]);
  const fx = useMemo(() => ({ ink: new InkPass(scene, cam, { color: "#1d2140", widthNear: 4.6, widthFar: 2.4 }), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }) }), [scene, cam]);
  scene.fog = new THREE.Fog(untone("#f3d8a0"), 60, 420);
  if (shot === "kid") { cam.position.set(0.1, 0.95, 4.3 - f * 0.008); cam.fov = 52; cam.lookAt(0.1, 2.55, -4); cam.rotateZ(0.05); } else { cam.position.set(0, 1.25, 4.4); cam.fov = 46; cam.lookAt(0.05, 1.75, -4); }
  const f2 = Math.floor(f / 2) * 2; // characters move on twos
  root.children.filter((o) => o.name === "card").forEach((o, i) => { const k = shot === "kid" ? 1 : 0.25; o.rotation.z = Math.sin(f2 * 0.42 + i * 2) * 0.045 * k; o.position.y = o.userData.y + Math.abs(Math.sin(f2 * 0.42 + i * 2)) * 0.05 * k; });
  if (shot === "kid") { const p = root.getObjectByName("plane")!; const t = f / 60; p.position.set(0.9 + Math.sin(f * 0.05) * 0.25, 10.6 + (1 - t) * 3.4 - 1.7, -24 - (1 - t) * 26 + 8); p.rotation.z = -0.16 + Math.sin(f * 0.07) * 0.03; }
  cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix();
  return <><primitive object={root} /><EffectComposer multisampling={4}><primitive object={fx.ink} dispose={null} /><primitive object={fx.tone} dispose={null} /></EffectComposer></>;
};
export const Style: React.FC<P> = ({ shot }) => <AbsoluteFill><ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false }}><Inner shot={shot} /></ThreeCanvas></AbsoluteFill>;
