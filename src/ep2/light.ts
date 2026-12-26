// Night lighting for flat-shaded sets: one shadowed key (moon / dawn) + up to 6 practical lamps, all stepped like ink-and-paint.
import * as THREE from "three";
import { LFB } from "../lib/shade";
const N = 6;
export const NIGHT = {
  uKey: { value: new THREE.Vector3(0.5, 0.62, 0.95) }, uAmb: { value: new THREE.Vector3(0.1, 0.12, 0.24) }, uSkyL: { value: new THREE.Vector3(0.05, 0.07, 0.14) },
  uLP: { value: Array.from({ length: N }, () => new THREE.Vector3()) }, uLC: { value: Array.from({ length: N }, () => new THREE.Vector3()) }, uLR: { value: new Array(N).fill(0) as number[] },
};
export type Lamp = { p: THREE.Vector3; c: number[]; r: number };
export let LAMPS: Lamp[] = []; export const KEY = new THREE.Vector3(0, 1, 0);
export const setLamps = (l: Lamp[]) => { LAMPS = l; };
/** call once per frame after the camera moved */
export const syncLamps = (cam: THREE.Camera) => { for (let i = 0; i < N; i++) { const l = LAMPS[i]; NIGHT.uLR.value[i] = l ? l.r : 0; if (l) { NIGHT.uLP.value[i].copy(l.p).applyMatrix4(cam.matrixWorldInverse); NIGHT.uLC.value[i].set(l.c[0], l.c[1], l.c[2]); } } };
const FR = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 kV = directionalLights[ 0 ].direction, uV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), pV = -vViewPosition;
  float nk = max( dot( geometryNormal, kV ), 0.0 );
  vec3 E = uAmb + uSkyL * ( 0.5 + 0.5 * dot( geometryNormal, uV ) ) + uKey * sunVis * smoothstep( 0.0, 0.14, nk ) * mix( 1.0, nk, 0.35 );
  for ( int i = 0; i < ${N}; i ++ ) { if ( uLR[ i ] <= 0.0 ) continue; vec3 d = uLP[ i ] - pV; float L = length( d ), a = clamp( 1.0 - L / uLR[ i ], 0.0, 1.0 ), n = dot( geometryNormal, d / max( L, 1e-3 ) ); E += uLC[ i ] * a * a * ( 0.12 + 0.88 * smoothstep( -0.04, 0.2, n ) * mix( 1.0, max( n, 0.0 ), 0.4 ) ); }
  reflectedLight.directDiffuse = diffuseColor.rgb * E; reflectedLight.indirectDiffuse = vec3( 0.0 );
}
#endif
`;
const M = new Map<string, THREE.MeshLambertMaterial>();
export const nmat = (c: string, map: THREE.Texture | null = null, side: THREE.Side = THREE.FrontSide) => {
  const k = c + (map?.uuid ?? "") + side; let m = M.get(k); if (m) return m;
  m = new THREE.MeshLambertMaterial({ color: c, map, side });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, NIGHT); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform vec3 uKey, uAmb, uSkyL; uniform vec3 uLP[ ${N} ]; uniform vec3 uLC[ ${N} ]; uniform float uLR[ ${N} ];`).replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB).replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + FR); };
  m.customProgramCacheKey = () => "night1"; M.set(k, m); return m;
};
/** light that reaches a figure: strongest source paints the lit side, the next one gives the rim */
export const lightAt = (p: THREE.Vector3, keyVis = 1) => {
  const src = LAMPS.map((l) => { const d = l.p.clone().sub(p), L = d.length(), a = Math.max(0, 1 - L / l.r) ** 2; return { d: d.normalize(), c: l.c.map((v) => v * a) }; });
  const k = NIGHT.uKey.value; src.push({ d: KEY.clone(), c: [k.x * keyVis, k.y * keyVis, k.z * keyVis] });
  const w = (c: number[]) => c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1; src.sort((a, b) => w(b.c) - w(a.c));
  const a = NIGHT.uAmb.value, s = NIGHT.uSkyL.value; return { main: src[0], rim: src[1] ?? { d: new THREE.Vector3(0, 1, 0), c: [0, 0, 0] }, amb: [a.x + s.x * 0.6, a.y + s.y * 0.6, a.z + s.z * 0.6] };
};
