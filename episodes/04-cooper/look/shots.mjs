// the two iconic shots as stills: node scripts/ep4look.mjs episodes/04-cooper/look/shots.mjs <outDir> 1920 1080
const pre = `const {THREE,V,lerp,face,stand,step,hull,seatZ,nmat,rb,adder,bill,NOINK,hash}=K, PI=Math.PI;`;
const night = `const s=e.set("jet"), sea=e.set("sea"), fx=e.set("fx"), G=e.set("gear"); fx.b.forEach(b=>b.visible=false); fx.r1.m.visible=fx.r2.m.visible=false;
 const sky=(o={})=>e.sky({top:"#04060f",mid:"#0a1330",hor:"#22386e",stars:.9,band:.55,dir:[.3,.4,.85],low:.1,...o});
 const deck=(y)=>{sea.R.position.set(0,y,0);};
 const rn=(c,t=0)=>{fx.r1.m.visible=true; fx.r1.at(V(...c),e.st.cam.position,t);};
 const li=(o={})=>e.light({dir:o.dir??[-.5,.7,-.6],at:[0,-1,-3],size:9,key:o.key??[.3,.4,.72],amb:o.amb??[.12,.15,.3],sky:[.05,.07,.15],lamps:o.lamps??[{p:V(0,1.3,-1.5),c:[3.4,2.1,1.0],r:5.6},{p:V(0,.3,-3.2),c:[1.6,1.0,.5],r:4.5},{p:V(0,-1.4,5),c:[1.6,.2,.15],r:7}],fog:o.fog??["#101c44",80,300]});
 const last=step(10); const M=(o={})=>({...stand(1),root:[0,last[1],last[2]-.02],by:PI,face:face("cold"),hat:false,...o}); const wear=(sd,h,t)=>(a)=>G.wear(a,sd,h,t);`;
const lit=`li({dir:[-.7,.55,-.5],key:[.75,.85,1.25],amb:[.16,.2,.4]});`;
const cab = `const c=e.set("cabin"), fx=e.set("fx"), sea=e.set("sea"), G=e.set("gear"); fx.b.forEach(b=>b.visible=false); fx.r1.m.visible=fx.r2.m.visible=false; const wear=(sd,h,t)=>(a)=>G.wear(a,sd,h,t);
 const win=(h,k=1)=>c.wins.forEach(w=>w.material.color.set(h).multiplyScalar(k));
 const dark=()=>{e.sky({top:"#03040a",mid:"#070c20",hor:"#0c1532",stars:.3,band:0}); e.light({dir:[0,.35,-1],at:[0,1,2],size:7,key:[.03,.04,.08],amb:[.02,.025,.05],sky:[.01,.012,.03],lamps:[{p:V(0,1.95,.9),c:[.5,.12,.06],r:2.4}],fog:["#04060f",20,60]}); win("#0a1024"); sea.R.position.set(0,-40,-150);};
 const flash=(k=1,o={})=>{e.sky({top:"#3a4a86",mid:"#7f95d6",hor:"#dfe8ff",stars:0,band:0}); e.light({dir:o.dir??[.12,.36,-1],at:[0,1,2],size:7,key:[1.5*k,1.7*k,2.2*k],amb:[.035,.05,.11],sky:[.012,.018,.05],lamps:[{p:V(0,1.5,-.6),c:[.9,1.1,1.7],r:3.4},...(o.lamps??[])],fog:["#8ea2dd",20,190]}); win("#cfdcff",1.25); sea.R.position.set(0,-34,-150);};`;
const at=(p,l,f,r=0)=>`const CC=[${p},${l},${f},${r}]; const cam=()=>e.cam(CC,CC,0);`;
const glow=(x,y,z,k=1,r=70)=>`{p:V(${x},${y},${z}),c:[${3*k},${3.6*k},${5.4*k}],r:${r}}`;
const litw=(L)=>`li({dir:[-.7,.55,-.5],key:[.6,.7,1.1],amb:[.13,.17,.36],lamps:[{p:V(0,1.3,-1.5),c:[3.6,2.2,1.0],r:5.6},{p:V(0,.3,-3.2),c:[1.8,1.1,.5],r:4.5},${L}]});`;
const FC=at([0,1.56,6.3],[0,.93,0],22.5);
const tie=`c.tie.visible=true; c.tie.position.set(-1.19,1.215,seatZ(0)-.165); c.tie.rotation.set(-.12,0,.09);`;
const LP=`M({root:[-.02,-6.8,-6.4],by:PI,spin:[.75,0,.05],lean:-.1,pitch:.2,face:{...face("cold"),lens:K.W[LR]},hl:[-.5,1.28,.12],hr:[.5,1.24,.16],gl:{open:1},gr:{open:1}})`;
const lens=(LR,at0,look0,fov)=>pre+night+`const LR="${LR}"; const CC=[0,-6,-7.6,0,-5.6,-6.8,30,0]; const h=e.pups.mc?.headG; if(h){h.updateWorldMatrix(true,false); const a=h.localToWorld(V(${at0})), b=h.localToWorld(V(${look0})); [CC[0],CC[1],CC[2]]=a.toArray(); [CC[3],CC[4],CC[5]]=b.toArray(); CC[6]=${fov};} const cam=()=>e.cam(CC,CC,0);`+litw('')+`cam(); sky(); deck(-90); rn([0,-4,-5.4]); s.R.visible=false; e.put("mc","jumper",${LP},{res:4096,floor:false,ink:.6,then:wear(-1,[.24,.12,-.24])});`;
export default [
 ["p1", pre + night + at([-2.4,-4.3,-9.6],[-.1,-.75,-3.2],37)+litw('')+`cam(); sky(); deck(-60); rn([-1,-2,-6]); e.put("m","jumper",M({pitch:-.12,hl:[-.42,.93,.06],hr:[.42,.93,.06]}),{then:wear(-1,[.2,-.3,.12],1.75)});`],
 ["p2", pre + night + at([-6.8,-1.1,-11.2],[1.0,-1.9,-2.0],43)+litw(glow(26,-22,45))+`cam(); sky(); deck(-44); rn([-4,-1,-6]); fx.b[0].visible=true; fx.b[0].position.set(20,18,75); e.put("m","jumper",M({pitch:-.15,hl:[-.42,.93,.06],hr:[.42,.93,.06]}),{then:wear(1,[.2,-.3,.12])});`],
 ["fall", pre + night + at([-.6,-9.0,-8.4],[.05,-2.9,-4.4],50)+litw('')+`cam(); sky(); deck(-90); rn([-.4,-6,-6.5]); e.put("m","jumper",M({root:[-.1,-6.3,-6.75],by:PI,spin:[.95,.12,.14],hip:.85,lean:-.1,pitch:.35,hl:[-.5,1.28,.12],hr:[.5,1.24,.16],gl:{open:1},gr:{open:1},fl:{p:[-.24,.2,-.22],pitch:-.6},fr:{p:[.2,.14,-.1],pitch:-.5}}),{floor:false,then:wear(-1,[.24,.12,-.24])});`],
 ["refl", pre + night + at([-.5,-13,-9.5],[0,0,-2.0],40)+litw('')+`cam(); sky({top:"#0a1638",mid:"#13265c"}); deck(-90); rn([-.4,-8,-7]); G.R.visible=false; K.W.keep="R1";`],
 ["refl2", pre + night + at([-1,-150,-90],[0,0,4],24)+litw('')+`cam(); sky({top:"#04070f",mid:"#070d22",stars:.5}); deck(-290); rn([-1,-140,-85]); fx.r1.m.visible=false; G.R.visible=false; K.W.keep="R2";`],
 ["lens0", lens("R1","0,.05,1.0","0,.02,0",30)],
 ["lens1", lens("R1","0,-.12,.98","0,0,0",31)],
 ["lens2", lens("R2",".105,-.02,.56",".1,.0,0",22)],
 ["f1", pre + cab + FC+`flash(); cam(); const p=step(0); e.put("m","jumper",{...stand(1),root:[0,p[1],p[2]],by:PI,face:face("cold"),hat:false,hl:[-.46,.92,.05],hr:[.46,.92,.05]},{then:wear(1,[.16,-.34,-.02])});`],
 ["f2", pre + cab + FC+`flash(1,{dir:[-.25,.3,-1]}); cam(); const p=step(0); e.put("m","jumper",{...stand(1),root:[0,p[1],p[2]],by:PI-1.0,yaw:-1.8,twist:-.5,pitch:-.03,face:face("cold"),hat:false,hl:[-.44,.94,.08],hr:[.42,.93,-.05]},{then:wear(1,[.16,-.34,-.02])});`],
 ["f3", pre + cab + FC+`flash(1,{dir:[.05,.33,-1],lamps:[-1,1].map(q=>({p:V(q*1.2,1.8,3.1),c:[.75,.95,1.6],r:3.6}))}); cam(); G.R.visible=false; ${tie}`],
 ["sand", pre + at([.22,.5,1.16],[-.02,.27,-.2],40)+`const s=e.set("sand"); e.sky({top:"#6f8fc0",mid:"#a9bfdc",hor:"#f0dcc0",stars:0,band:0}); e.light({dir:[-.8,.5,.35],at:[0,0,-.2],size:1.6,key:[1.05,.95,.8],amb:[.3,.32,.44],sky:[.12,.13,.18],fog:["#c4cede",30,160]}); cam(); e.focus([0,.2,-.2],8); e.put("b","boy",{...stand(1),root:[-.05,-.02,-.42],by:.12,sit:1,hip:.2,lean:.55,pitch:-.35,face:face("calm",{lid:0,py:-.85,px:.1,eye:1.0,by:.7,ba:-.25,mw:.34,mc:-.1}),hr:[.06,.13,.5],hl:[-.27,.1,.36],gr:{open:1,dir:[-.1,-.35,1],thumb:[-1,0,.2]},gl:{open:1},fl:{p:[-.16,.04,-.3],pitch:-1,yaw:-.2},fr:{p:[.16,.04,-.3],pitch:-1,yaw:.2}},{ink:.85});`],
];
