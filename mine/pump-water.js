/* 会动的水（第 16 课两个 3D 共用）：水面波纹、水流纹、水里的泥沙、气泡、水底光斑 */
import * as THREE from 'three';
import { canvas, toTex, rng } from './pump-parts.js';
/* U：t 时间，a 浪高，v 吸涡深，c 泵在哪，d 渗水落点；同一份给水面、边线、切面用，浪才对得上 */
export const waves = ()=>({uT:{value:0},uA:{value:.004},uV:{value:0},uC:{value:new THREE.Vector2(0,0)},uD:{value:new THREE.Vector2(99,99)},uB:{value:0}});
const GL = `uniform float uT,uA,uV,uB;uniform vec2 uC,uD;
float wv(vec2 p){float r=length(p-uC),q=length(p-uD);
return uA*(.45*sin(p.x*4.7+uT*1.9)*sin(p.y*4.1-uT*1.5)+.3*sin(p.x*9.+p.y*6.5-uT*3.1)+.16*sin(p.x*17.-p.y*13.+uT*4.7)+1.1*sin(r*17.-uT*10.)*exp(-r*1.5))+.005*sin(q*30.-uT*11.)*exp(-q*2.6)-uV*exp(-r*r*5.)+uB*sin(r*46.-uT*38.)*exp(-r*.9);}`;
/* kind：top 整个面起伏（法线也跟着变），edge 细边线，front 只动最上面一排点 */
export function wavy(m,U,kind){ m.onBeforeCompile = s=>{ Object.assign(s.uniforms,U); s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\n'+GL).replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 wq=(modelMatrix*vec4(position,1.)).xyz;transformed.y+=${kind==='front'?'step(.49,position.y)*wv(wq.xz)/length(modelMatrix[1].xyz)':'wv(wq.xz)'};`);
  if(kind==='top') s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>',`vec2 wn=(modelMatrix*vec4(position,1.)).xz;float w0=wv(wn);vec3 objectNormal=normalize(vec3((w0-wv(wn+vec2(.02,0.)))/.02*1.5,1.,(w0-wv(wn+vec2(0.,.02)))/.02*1.5));`); }; m.customProgramCacheKey = ()=>'wv'+kind; return m; }
/* 坑里的东西都要过这一道：隔着越厚的水越浑；岩壁水线下发黑发亮、留一圈泥印；泵身下半截挂泥。
   W：uL 水面高，uP 泵底高，uG 泥水往下淌的多少，uS 时间；kind：rock / pump / 其他只管浑 */
export const murk = ()=>({uL:{value:1.9},uP:{value:.5},uG:{value:0},uS:{value:0}});
export function sunk(m,W,kind){ if(!m.isMeshStandardMaterial||m.userData.sunk||m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile) return m; m.userData.sunk = 1; kind = kind||'x';
  m.onBeforeCompile = s=>{ Object.assign(s.uniforms,W);
    s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <project_vertex>',`#include <project_vertex>
vec4 qq=vec4(transformed,1.);
#ifdef USE_INSTANCING
qq=instanceMatrix*qq;
#endif
vQ=(modelMatrix*qq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vQ;uniform float uL,uP,uG,uS;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
`+(kind==='rock'?`{float n=n3(vQ*7.)*.6+n3(vQ*19.)*.4,in1=smoothstep(1.98,1.8,abs(vQ.x))*smoothstep(-1.75,-1.5,vQ.z)*smoothstep(.93,.88,vQ.z);
float st=in1*smoothstep(2.2,2.06,vQ.y+(n-.5)*.22),ring=in1*smoothstep(.13,.0,abs(vQ.y-2.1+(n-.5)*.2));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.085,.05)*(.6+n*.8),st*.5+ring*.4);
float sp=smoothstep(.42,.12,abs(vQ.x+.9+(n-.5)*.25))*step(vQ.z,-1.)*step(vQ.y,2.9);
float w=max(in1*smoothstep(uL+.26,uL+.05,vQ.y+(n-.5)*.16),sp);
diffuseColor.rgb*=1.-.52*w;roughnessFactor=mix(roughnessFactor,.4+.25*n,w*smoothstep(uL-.05,uL+.02,vQ.y));}`:kind==='pump'?`{float y=vQ.y-uP,a=atan(vQ.x,vQ.z),n=n3(vQ*vec3(9.,9.,9.)-vec3(0.,uP*9.,0.))*.6+n3(vec3(vQ.x,y,vQ.z)*27.)*.4;
float d=smoothstep(.95,.2,y+(n-.5)*.9)*smoothstep(.34,.62,n);
float r=n3(vec3(a*13.,y*2.2+uS*.9,3.))*n3(vec3(a*31.,y*1.1+uS*1.3,9.));
d=max(d*.85,uG*smoothstep(.2,.42,r)*.75*smoothstep(1.75,1.2,y));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.125,.07)*(.65+n*.7),d);roughnessFactor=mix(roughnessFactor,mix(.85,.28,uG),d);}`:''))
    .replace('#include <opaque_fragment>',`if(vQ.y<uL&&abs(vQ.x)<2.&&vQ.z<.94){vec3 rd=vQ-cameraPosition;float k=0.;if(cameraPosition.z>.945)k=max(k,(.945-cameraPosition.z)/min(rd.z,-1e-3));if(cameraPosition.y>uL)k=max(k,(uL-cameraPosition.y)/min(rd.y,-1e-3));
float pa=(1.-clamp(k,0.,1.))*length(rd);outgoingLight=mix(outgoingLight,vec3(.050,.062,.043),1.-exp(-max(0.,pa-.25)*.62));}
#include <opaque_fragment>`); };
  m.customProgramCacheKey = ()=>'sk'+kind; return m; }
/* 顺着一个方向跑的水纹（贴在水柱、水流、渗水上），滚动 offset 就在流 */
export function streaks(seed,dens){ const c = canvas(256,256), x = c.getContext('2d'), r = rng(seed||5); x.fillStyle = 'rgba(210,228,232,.34)'; x.fillRect(0,0,256,256); for(let i=0;i<(dens||150);i++){ const px = r()*256, py = r()*256, l = 30+r()*110, w = 1+r()*5, a = .12+r()*.5; for(const o of [0,-256]){ const g = x.createLinearGradient(px+o,0,px+o+l,0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.5,'rgba('+(r()<.25?'120,140,140':'248,253,255')+','+a+')'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px+o,py,l,w); } } return toTex(c,true); }
export const flowMat = (tex,o)=>new THREE.MeshPhysicalMaterial(Object.assign({map:tex,color:0xc9d8d8,roughness:.08,transparent:true,opacity:.85,depthWrite:false,clearcoat:1,side:THREE.DoubleSide},o));
function dot(ring){ const c = canvas(64,64), x = c.getContext('2d'), g = x.createRadialGradient(32,32,0,32,32,31); if(ring){ g.addColorStop(0,'rgba(255,255,255,.12)'); g.addColorStop(.7,'rgba(255,255,255,.25)'); g.addColorStop(.86,'rgba(255,255,255,.95)'); g.addColorStop(1,'rgba(255,255,255,0)'); } else { g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(1,'rgba(255,255,255,0)'); } x.fillStyle = g; x.fillRect(0,0,64,64); if(ring){ x.fillStyle = '#fff'; x.beginPath(); x.arc(22,20,6,0,7); x.fill(); } return toTex(c,true,false); }
function cloud(n,size,color,ring,op){ const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)); const p = new THREE.Points(g,new THREE.PointsMaterial({size,color,map:dot(ring),transparent:true,opacity:op,depthWrite:false})); p.frustumCulled = false; p.renderOrder = 4; return p; }
/* 边上慢慢淡掉：round 圆的，不然是一条（两边淡） */
export function fade(round){ const c = canvas(128,128), x = c.getContext('2d'); if(round){ const g = x.createRadialGradient(64,64,10,64,64,63); g.addColorStop(0,'#fff'); g.addColorStop(.62,'#ddd'); g.addColorStop(1,'#000'); x.fillStyle = g; x.fillRect(0,0,128,128); } else { const g = x.createLinearGradient(0,0,0,128); g.addColorStop(0,'#000'); g.addColorStop(.35,'#fff'); g.addColorStop(.65,'#fff'); g.addColorStop(1,'#000'); x.fillStyle = g; x.fillRect(0,0,128,128); const h = x.createLinearGradient(0,0,128,0); h.addColorStop(0,'rgba(0,0,0,1)'); h.addColorStop(.3,'rgba(0,0,0,0)'); x.fillStyle = h; x.fillRect(0,0,128,128); } return toTex(c,false,false); }
/* 水里的泥沙：平时慢慢飘，开泵被吸向滤网 */
export function silt(n,rand){ const P = cloud(n,.085,0xe6d3a4,false,.85), a = P.geometry.attributes.position, v = new THREE.Vector3(), age = new Float32Array(n), put = i=>{ rand(v); a.setXYZ(i,v.x,v.y,v.z); age[i] = Math.random()*9; }; for(let i=0;i<n;i++) put(i);
  P.userData.step = (dt,t,c,suck,top)=>{ for(let i=0;i<n;i++){ let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const dx = c.x-x, dy = c.y-y, dz = c.z-z, d = Math.sqrt(dx*dx+dy*dy+dz*dz), k = suck*.62/(d*d+.28); x += (dx/d*k+Math.sin(t*.5+i)*.02)*dt; y += (dy/d*k+Math.cos(t*.4+i*2)*.014)*dt; z += (dz/d*k+Math.sin(t*.3+i*3)*.02)*dt; age[i] -= dt; if(d<.43||y>top||age[i]<0&&suck<.05&&d>3) put(i); else a.setXYZ(i,x,y,z); } a.needsUpdate = true; }; return P; }
/* 气泡：从滤网边冒上来，到水面就没了；rate 0~1 */
export function bubbles(n){ const P = cloud(n,.05,0xe6f6fa,true,.9), a = P.geometry.attributes.position, s = Float32Array.from({length:n},()=>Math.random()); for(let i=0;i<n;i++) a.setXYZ(i,0,-9,0);
  P.userData.step = (dt,t,c,rate,top)=>{ let live = false; for(let i=0;i<n;i++){ let y = a.getY(i); if(y<-5){ if(Math.random()<rate*dt*1.6){ const g = Math.random()*6.283; a.setXYZ(i,c.x+Math.sin(g)*.44,c.y+Math.random()*.1,c.z+Math.cos(g)*.44); live = true; } continue; } live = true; y += dt*(.5+s[i]*.5); if(y>top) y = -9; a.setXYZ(i,a.getX(i)+Math.sin(t*7+i)*dt*.1,y,a.getZ(i)+Math.cos(t*6+i)*dt*.1); } a.needsUpdate = true; return live; }; return P; }
/* 灯光透过水面，在坑底晃的光斑 */
export function caustics(w,h,U){ const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:Object.assign({k:{value:.3}},U),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;varying vec2 e;void main(){u=(modelMatrix*vec4(position,1.)).xz;e=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT,k;varying vec2 u;varying vec2 e;void main(){vec2 p=u*5.5,i=p;float c=1.;for(int n=0;n<4;n++){float t=uT*.55*(1.-(3.5/float(n+3)));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.0055),p.y/(cos(i.y+t)/.0055)))*.2;}c/=4.;c=1.17-pow(c,1.4);float b=pow(abs(c),8.);vec2 q=smoothstep(0.,.12,e)*smoothstep(0.,.12,1.-e);gl_FragColor=vec4(vec3(.75,.9,.8)*min(b,1.)*k*q.x*q.y,1.);}'})); return m; }
/* 抛物线水珠：fn(随机数组, 生命 0~1, 位置, 速度) 填位置速度，返回大小 */
export function spray(n,r,color){ const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r,8,6),new THREE.MeshPhysicalMaterial({color:color||0xc4d8dc,roughness:.02,transparent:true,opacity:.5,clearcoat:1,envMapIntensity:2,depthWrite:false}),n), R = Array.from({length:n},()=>[Math.random(),Math.random()-.5,Math.random()-.5,Math.random()-.5,.5+Math.random()*.8]), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), v = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0,1,0); m.frustumCulled = false; m.visible = false;
  m.userData.step = (t,life,k,fn)=>{ m.visible = k>.01; if(!m.visible) return; for(let i=0;i<n;i++){ const j = R[i]; if(i/n>k){ M.makeScale(0,0,0); m.setMatrixAt(i,M); continue; } const a = (t/life+j[0])%1, z = fn(j,a*life,p,v)*j[4], l = v.length(); q.setFromUnitVectors(Y,l>1e-4?v.divideScalar(l):Y); s.set(z*.7,z*(1+l*.45),z*.7); m.setMatrixAt(i,M.compose(p,q,s)); } m.instanceMatrix.needsUpdate = true; }; return m; }
