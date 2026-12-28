// Two kinds of water: the calm lake (tone-stepped, lets a mirrored copy of the set show through) and the whirlpool.
import * as THREE from "three"; import { untone } from "../lib/shade"; import { NOINK } from "../lib/ink"; import { lerp } from "../film/util";
const col = (h: string) => { const c = untone(h); return new THREE.Vector3(c.r, c.g, c.b); };
const NOISE = `float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`;
export const calm = (o: { near: string; far: string; line: string; glint: string; op?: number; fog?: [string, number, number] }) => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { t: { value: 0 }, a: { value: col(o.near) }, b: { value: col(o.far) }, l: { value: col(o.line) }, g: { value: col(o.glint) }, op: { value: o.op ?? 0.74 }, fc: { value: col(o.fog?.[0] ?? "#8a93b0") }, f0: { value: o.fog?.[1] ?? 1e5 }, f1: { value: o.fog?.[2] ?? 2e5 } },
  vertexShader: "varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }",
  fragmentShader: `uniform vec3 a,b,l,g,fc; uniform float t,op,f0,f1; varying vec3 w; ${NOISE}
    void main(){ vec3 e=cameraPosition-w; float d=length(e), gr=abs(e.y)/d; float s=clamp(d*.012,.35,6.); vec2 p=w.xz/s; float n=ns(vec2(p.x*.32,p.y*1.5)+vec2(t*.12,t*.05))*.6+ns(vec2(p.x*.7+9.,p.y*3.1)-vec2(t*.1,0.))*.4;
      float f=pow(1.-gr,3.5); vec3 c=mix(a,b,smoothstep(.15,.95,f+(n-.5)*.22)); float k=smoothstep(.655,.675,n), q=smoothstep(.735,.75,n)*smoothstep(.3,.9,f); c=mix(c,l,k*.55); c=mix(c,g,q*.8); float o=mix(op,.97,max(k*.7,q)); float m=smoothstep(f0,f1,d); gl_FragColor=vec4(mix(c,fc,m),mix(o,1.,m)); }` });
const cc = new Map<string, THREE.Vector3>(), cq = (h: string) => { let c = cc.get(h); if (!c) { c = col(h); cc.set(h, c); } return c; };
/** other time of day for a calm sheet */
export const tone = (m: THREE.ShaderMaterial, near: string, far: string, line: string, glint: string, fog: string, op = 0.5) => { const u = m.uniforms; u.a.value.copy(cq(near)); u.b.value.copy(cq(far)); u.l.value.copy(cq(line)); u.g.value.copy(cq(glint)); u.fc.value.copy(cq(fog)); u.op.value = op; };
/** falling water: three flat tones that run down the sheet; uv.y = 1 at the lip */
export const flowMat = (a: string, b: string, c: string) => new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: col(a) }, b: { value: col(b) }, c: { value: col(c) }, k: { value: 1 } }, vertexShader: "varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `uniform float t,k; uniform vec3 a,b,c; varying vec2 q; ${NOISE}
    void main(){ float y=1.-q.y, v=pow(y,.62)*5.-t*2.4; float n=ns(vec2(q.x*26.,v*1.3))*.55+ns(vec2(q.x*61.+4.,v*2.7))*.45; vec3 o=mix(a,b,smoothstep(.40,.43,n)); o=mix(o,c,smoothstep(.56,.59,n+y*.1)); float e=min(q.x,1.-q.x)*14.+ns(vec2(q.x*30.,v*2.))*1.4-.8; float al=smoothstep(0.,.25,e)*k; gl_FragColor=vec4(o,al*.97); }` });
/** height of the sucked-in surface at distance r from the eye */
export const dip = (r: number, D = 74, a = 21) => -D / (1 + (r / a) ** 2) ** 0.82;
export const slope = (r: number) => Math.atan((dip(r + 0.5) - dip(r - 0.5)) / 1);
export const whirl = (R1 = 700) => {
  const nr = 190, na = 260, p: number[] = [], ix: number[] = [], rad = (i: number) => 1.2 + (R1 - 1.2) * (i / nr) ** 2.6; for (let i = 0; i <= nr; i++) for (let k = 0; k <= na; k++) { const r = rad(i), q = (k / na) * Math.PI * 2; p.push(Math.cos(q) * r, dip(r) + 0.9 * Math.sin(q * 3 + Math.log(r) * 9) * Math.min(1, r / 40) * Math.min(1, 160 / r), Math.sin(q) * r); if (i < nr && k < na) { const a = i * (na + 1) + k, b = a + na + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, eye: { value: col("#03060c") }, dk: { value: col("#0e2b36") }, md: { value: col("#27565c") }, lt: { value: col("#4f8581") }, fo: { value: col("#eef0e2") }, wm: { value: col("#b99a72") }, kd: { value: new THREE.Vector3(-0.7, 0.45, -0.55).normalize() }, fc: { value: col("#7f86a0") } },
    vertexShader: "varying vec3 w,n; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; n=normalize(normal); gl_Position=projectionMatrix*viewMatrix*q; }",
    fragmentShader: `uniform vec3 eye,dk,md,lt,fo,wm,kd,fc; uniform float t; varying vec3 w,n; ${NOISE}
      float pn(float a,float y,float k){ float x=fract(a/6.28318)*k, i=floor(x), f=fract(x); f=f*f*(3.-2.*f); float j=floor(y),v=fract(y); v=v*v*(3.-2.*v); float i1=mod(i+1.,k); return mix(mix(h2(vec2(i,j)),h2(vec2(i1,j)),f),mix(h2(vec2(i,j+1.)),h2(vec2(i1,j+1.)),f),v); }
      void main(){ float r=length(w.xz), a=atan(w.z,w.x), L=log(r+2.); float A=a+L*3.1+t*(18./(r+14.)); float n1=pn(A,L*7.,7.), n2=pn(A*1.,L*16.+3.,17.), n3=pn(A,L*34.+9.,41.); n3=mix(.5,n3,smoothstep(16.,74.,r)); n2=mix(.5,n2,smoothstep(5.,30.,r)); float s=n1*.48+n2*.32+n3*.2;
        float df=clamp(dot(normalize(n),kd),0.,1.); float dep=smoothstep(4.,150.,r); float v=s*.62+dep*.33+df*.34-.1; vec3 c=mix(dk,md,smoothstep(.40,.425,v)); c=mix(c,lt,smoothstep(.66,.685,v)); float lit=smoothstep(.50,.56,df)*smoothstep(12.,60.,r)*smoothstep(420.,160.,r); c=mix(c,wm,lit*smoothstep(.52,.55,s)*.5);
        float th=mix(.60,.79,smoothstep(26.,190.,r)); float f=smoothstep(th,th+.018,n2*.55+n3*.45); f*=smoothstep(7.,20.,r); f=max(f,smoothstep(.70,.72,s)*smoothstep(300.,60.,r)*smoothstep(8.,24.,r)*.85); c=mix(c,fo,f*mix(.95,.6,smoothstep(80.,400.,r))); c=mix(c,c*vec3(.34,.42,.52),smoothstep(46.,14.,r)*.9); c=mix(c,eye,smoothstep(19.,8.5,r)); c=mix(c,fc,smoothstep(260.,900.,length(w-cameraPosition))*.8); gl_FragColor=vec4(c,1.); }` });
  const o = new THREE.Mesh(g, m); o.layers.set(NOINK); return o;
};
void lerp;
