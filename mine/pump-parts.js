/* 潜水泵零件库（第 16 课用）：材质、铸件、绕组、轴承、密封、损坏。按 BQS 说明书的文字画，不是实测尺寸。
   buildPump({inner,cut}) → {g, spin, pick, setCut, setFault} */
import * as THREE from 'three';
const V = (x,y,z)=>new THREE.Vector3(x,y,z), PI = Math.PI, D = PI/180;
/* ── 贴图：全部现场画，不下载图片 ── */
function rng(s){ return ()=>{ s = (s*16807)%2147483647; return s/2147483647; }; }
function noiseGrid(n,seed){ const r = rng(seed), a = new Float32Array(n*n); for(let i=0;i<a.length;i++) a[i] = r(); return (u,v)=>{ const x = u*n, y = v*n, i = Math.floor(x), j = Math.floor(y); let f = x-i, g = y-j; f = f*f*(3-2*f); g = g*g*(3-2*g); const i0 = i%n, i1 = (i+1)%n, j0 = (j%n)*n, j1 = ((j+1)%n)*n; return (a[j0+i0]*(1-f)+a[j0+i1]*f)*(1-g)+(a[j1+i0]*(1-f)+a[j1+i1]*f)*g; }; }
function fbm(base,oct,seed){ const L = []; for(let i=0;i<oct;i++) L.push(noiseGrid(base<<i,seed+i*31)); return (u,v)=>{ let s = 0, a = .5, t = 0; for(const f of L){ s += f(u,v)*a; t += a; a *= .55; } return s/t; }; }
function canvas(w,h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function toTex(c,srgb,rep){ const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = rep===false?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping; t.anisotropy = 8; if(srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
/* f(u,v) 返回 [r,g,b,粗糙,高低]，颜色 0~255，后两个 0~1 */
function bake(n,f){ const C = canvas(n,n), R = canvas(n,n), B = canvas(n,n), x = [C,R,B].map(c=>c.getContext('2d')), d = x.map(c=>c.createImageData(n,n)); let k = 0;
  for(let j=0;j<n;j++) for(let i=0;i<n;i++,k+=4){ const p = f(i/n,j/n), r = p[3]*255, b = p[4]*255; d[0].data[k] = p[0]; d[0].data[k+1] = p[1]; d[0].data[k+2] = p[2]; d[1].data[k] = d[1].data[k+1] = d[1].data[k+2] = r; d[2].data[k] = d[2].data[k+1] = d[2].data[k+2] = b; d[0].data[k+3] = d[1].data[k+3] = d[2].data[k+3] = 255; }
  x.forEach((c,i)=>c.putImageData(d[i],0,0)); return {map:toTex(C,true),roughnessMap:toTex(R),bumpMap:toTex(B)}; }
const mix = (a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t], st = (a,b,x)=>{ x = Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); };
let TX = null;
export function textures(){ if(TX) return TX; const g = fbm(64,3,7), m = fbm(4,5,19), q = fbm(8,5,53), w = fbm(3,7,91), wm = fbm(3,4,133); TX = {};
  /* 漆面：橘皮纹 + 掉漆露锈 + 脏 */
  TX.paint = bake(512,(u,v)=>{ const a = g(u,v), b = m(u,v), c = q(u,v), chip = st(.70,.715,c*.8+a*.2), edge = st(.675,.7,c*.8+a*.2)*(1-chip), dirt = st(.45,.75,b)*.5; let p = mix([48,98,122],[62,116,138],a); p = mix(p,[74,66,52],dirt); p = mix(p,[120,140,146],edge*.6); p = mix(p,mix([92,48,26],[140,78,38],a),chip); return [...p,.42+dirt*.4+chip*.4+a*.08,.62+a*.16-chip*.4]; });
  TX.cast = bake(512,(u,v)=>{ const a = g(u,v), b = m(u,v); return [...mix(mix([88,90,92],[118,120,121],a),[104,78,58],st(.52,.75,b)*.55),.6+b*.25,a]; });
  /* 机加工的断面 */
  TX.cutf = bake(256,(u,v)=>{ const a = g(u,v*.12), b = m(u,v); return [...mix([168,172,175],[196,199,200],a*.6+b*.4),.36+a*.2,.5+a*.1]; });
  TX.steel = bake(256,(u,v)=>{ const a = g(u*.1,v); return [...mix([176,180,184],[214,217,220],a),.2+a*.18,.5+a*.08]; });
  TX.lam = bake(256,(u,v)=>{ const a = g(u,v), l = Math.abs(((v*40)%1)-.5)*2, k = st(.0,.35,l); return [...mix([58,62,66],[142,147,151],k*(.75+a*.25)),.42+a*.15,k]; });
  TX.bronze = bake(256,(u,v)=>{ const a = g(u,v), b = m(u,v); return [...mix(mix([168,112,52],[202,146,76],a),[104,84,56],st(.5,.8,b)*.6),.36+b*.25,a]; });
  TX.mud = bake(512,(u,v)=>{ const a = q(u,v), b = g(u,v); return [...mix([64,52,36],[112,93,66],a*.7+b*.3),.35+a*.5,a*.75+b*.25]; });
  TX.rock = bake(1024,(u,v)=>{ const a = w(u,v), b = q(u,v), c = g(u,v), cr = 1-st(.0,.035,Math.abs(a-.5)); let p = mix([44,42,40],[104,100,94],a*.6+c*.4); p = mix(p,[96,78,58],st(.55,.8,b)*.4); p = mix(p,[34,32,30],cr*.3); const gr = st(.56,.7,c*.75+b*.25); p = mix(p,[128,122,112],gr*.28); return [...p,.8+c*.2,a*.6+c*.25+b*.15]; });
  /* 编织水带：经纬线 + 磨白 + 泥 */
  TX.hose = bake(512,(u,v)=>{ const x = u*40, y = v*28, o = (Math.floor(x)+Math.floor(y))%2, fx = Math.abs((x%1)-.5)*2, fy = Math.abs((y%1)-.5)*2, h = o?(1-fx*fx)*(1-fy*fy*.35):(1-fy*fy)*(1-fx*fx*.35), a = g(u,v), d = st(.5,.78,wm(u,v)); let p = mix([24,42,54],[62,92,110],h*.85+a*.15); p = mix(p,[150,160,160],st(.62,.8,q(u,v))*.3*h); p = mix(p,[104,88,62],d*.7); if(Math.abs(v-.5)<.035) p = mix(p,[196,170,70],.6*(1-d)); return [...p,.72+d*.2,h*.8+a*.2]; });
  TX.rub = bake(128,(u,v)=>{ const a = g(u,v); return [30+a*16,30+a*16,32+a*15,.7+a*.2,a]; });
  for(const k in TX) for(const t in TX[k]) TX[k][t].repeat.setScalar(k==='rock'?.62:k==='hose'?1.5:1.6); return TX; }
export function mats(){ const T = textures(), M = (t,o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:1,bumpScale:1.2},t,o)), P = (c,r,m,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o)); return {
  paint:M(T.paint,{metalness:.12,bumpScale:1.5}), cast:M(T.cast,{metalness:.55,bumpScale:2}), cutf:M(T.cutf,{metalness:.75,side:THREE.DoubleSide}), steel:M(T.steel,{metalness:.95}), lam:M(T.lam,{metalness:.7,side:THREE.DoubleSide}), bronze:M(T.bronze,{metalness:.8}), mud:M(T.mud,{metalness:0,bumpScale:5}), rock:M(T.rock,{metalness:0,bumpScale:7}), rub:M(T.rub,{metalness:0}), hose:M(T.hose,{metalness:0,bumpScale:2.2}),
  bolt:P(0xb9b4a8,.34,.9), chrome:P(0xe4e6e8,.12,1), cu:P(0xb5622c,.28,.85), al:P(0xc4c8cb,.38,.85), cord:P(0xe6dcc0,.85,0), wedge:P(0x9a7b4c,.6,0), red:P(0xb3261c,.42,.05), sic:P(0x2a2c30,.18,.2), brass:P(0xc9a24a,.3,.9), white:P(0xf1efe6,.5,0),
  oil:new THREE.MeshPhysicalMaterial({color:0xdc9a1c,roughness:.08,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}) }; }
/* ── 造型 ── */
const K = 1/.6;
/* 封闭轮廓（逆时针，x=半径 y=高）倒圆角 */
export function round(p,r){ const o = [], n = p.length; for(let i=0;i<n;i++){ const a = p[(i+n-1)%n], b = p[i], c = p[(i+1)%n]; if(b[0]<.002){ o.push(new THREE.Vector2(0,b[1])); continue; } const l1 = Math.hypot(a[0]-b[0],a[1]-b[1]), l2 = Math.hypot(c[0]-b[0],c[1]-b[1]), d1 = Math.min(r,l1*.4)/l1, d2 = Math.min(r,l2*.4)/l2, s = [b[0]+(a[0]-b[0])*d1,b[1]+(a[1]-b[1])*d1], e = [b[0]+(c[0]-b[0])*d2,b[1]+(c[1]-b[1])*d2];
    for(let k=0;k<4;k++){ const t = k/3, u = 1-t; o.push(new THREE.Vector2(u*u*s[0]+2*u*t*b[0]+t*t*e[0],u*u*s[1]+2*u*t*b[1]+t*t*e[1])); } } return o; }
const PH = 70*D, PL = 250*D;   /* 切口 110°，朝镜头 */
export function lath(p,cut,seg){ const q = p.concat([p[0]]), g = new THREE.LatheGeometry(q,seg||(cut?72:96),cut?PH:PI,cut?PL:PI*2), L = [0]; for(let i=1;i<q.length;i++) L.push(L[i-1]+q[i].distanceTo(q[i-1])); let R = 0; q.forEach(v=>R = Math.max(R,v.x)); const uv = g.attributes.uv, n = q.length; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*(cut?PL*R*K:Math.max(1,Math.round(PI*2*R*K*1.6))/1.6),L[i%n]*K); return g; }
function caps(p){ const s = new THREE.Shape(p), g = new THREE.ShapeGeometry(s), uv = g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*K,uv.getY(i)*K); return [PH,PH+PL].map(a=>{ const h = g.clone(); h.rotateY(a-PI/2); return h; }); }
export function merge(list){ let n = 0; list = list.map(g=>g.index?g.toNonIndexed():g); list.forEach(g=>n += g.attributes.position.count); const o = new THREE.BufferGeometry(); [['position',3],['normal',3],['uv',2]].forEach(([k,s])=>{ const a = new Float32Array(n*s); let i = 0; list.forEach(g=>{ a.set(g.attributes[k].array,i); i += g.attributes[k].array.length; }); o.setAttribute(k,new THREE.BufferAttribute(a,s)); }); return o; }
export const cyl = (r,h,n,r2)=>new THREE.CylinderGeometry(r2===undefined?r:r2,r,h,n||32);
export const at = (g,x,y,z,rx,ry,rz)=>{ g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),V(1,1,1))); return g; };
export const tube = (pts,r,n,m)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),n||24,r,m||8);
/* 六角螺栓：垫圈 + 头 + 圆顶 */
export function bolt(s){ return merge([at(cyl(s*1.45,s*.28,20),0,s*.14,0),at(cyl(s*1.08,s*.85,6),0,s*.7,0),at(cyl(s*.95,s*.12,20,s*.8),0,s*1.18,0)]); }
/* 起伏的一坨（泥、石头） */
export function lump(r,seed,am,det,cut){ const g = new THREE.IcosahedronGeometry(r,det===undefined?4:det), p = g.attributes.position, f = [rng(seed+3)()*9,rng(seed+5)()*9,rng(seed+9)()*9]; for(let i=0;i<p.count;i++){ const x = p.getX(i)/r, y = p.getY(i)/r, z = p.getZ(i)/r, k = 1+am*(Math.sin(x*2.3+f[0])*Math.sin(y*2.9+f[1])+Math.sin(z*3.1+f[2])*.7+Math.sin(x*6+y*5+f[1])*.28+Math.sin(z*8-y*7+f[0])*.2); p.setXYZ(i,x*r*k,y*r*k,z*r*k); }
  if(cut){ /* 劈几刀，像炸下来的石头 */ const q = rng(seed*7+11), v = V(0,0,0); for(let j=0;j<cut;j++){ const n = V(q()-.5,q()-.5,q()-.5).normalize(), h = r*(.52+q()*.34); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const d = v.dot(n)-h; if(d>0){ v.addScaledVector(n,-d*.96); p.setXYZ(i,v.x,v.y,v.z); } } } }
  g.computeVertexNormals(); /* 同一点的法线合起来，不然一面一面像折纸 */ const nn = g.attributes.normal, H = new Map(), key = i=>Math.round(p.getX(i)*2e4)+','+Math.round(p.getY(i)*2e4)+','+Math.round(p.getZ(i)*2e4); for(let i=0;i<p.count;i++){ const k = key(i), a = H.get(k); if(a){ a[0] += nn.getX(i); a[1] += nn.getY(i); a[2] += nn.getZ(i); } else H.set(k,[nn.getX(i),nn.getY(i),nn.getZ(i)]); } for(let i=0;i<p.count;i++){ const a = H.get(key(i)), l = Math.hypot(...a)||1; nn.setXYZ(i,a[0]/l,a[1]/l,a[2]/l); } return g; }
/* 贴在圆柱面上的一张画：中心角 a（0 朝镜头），宽 w 弧长、高 h */
function decal(cv,r,y,a,w,h,o){ const g = new THREE.CylinderGeometry(r,r,h,32,1,true,a-w/r/2,w/r); const m = new THREE.Mesh(g,new THREE.MeshStandardMaterial(Object.assign({map:toTex(cv,true,false),transparent:true,roughness:.55,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2},o))); m.position.y = y; m.receiveShadow = true; return m; }
function plate(){ const c = canvas(640,400), x = c.getContext('2d'), g = x.createLinearGradient(0,0,640,400); g.addColorStop(0,'#d9dcdd'); g.addColorStop(.5,'#b9bec0'); g.addColorStop(1,'#d2d5d6'); x.fillStyle = g; x.fillRect(0,0,640,400); x.strokeStyle = x.fillStyle = '#1b2a33'; x.lineWidth = 6; x.strokeRect(14,14,612,372); x.textAlign = 'center'; x.font = 'bold 42px sans-serif'; x.fillText('潜水排沙电泵（示例）',320,70); x.textAlign = 'left'; x.font = 'bold 35px sans-serif'; [['型号','BQS 系列'],['功率','4 kW'],['电压','380 V'],['电流','8.2 A'],['频率','50 Hz']].forEach((r,i)=>{ const y = 128+i*52; x.fillText(r[0],50,y); x.fillText(r[1],190,y); x.fillRect(50,y+12,540,2); }); [[30,30],[610,30],[30,370],[610,370]].forEach(p=>{ x.beginPath(); x.arc(p[0],p[1],9,0,7); x.fill(); }); return c; }
function arrow(){ const c = canvas(512,170), x = c.getContext('2d'); x.fillStyle = '#c9241a'; x.beginPath(); x.moveTo(12,36); x.lineTo(350,36); x.lineTo(350,6); x.lineTo(502,85); x.lineTo(350,164); x.lineTo(350,134); x.lineTo(12,134); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 78px sans-serif'; x.fillText('转 向',90,114); return c; }
/* 滤网：一圈冲孔板；tear 是被石头撞破的口子 */
function netTex(tear){ const c = canvas(2048,256), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,2048,256); x.fillStyle = '#000'; for(let j=0;j<5;j++) for(let i=0;i<54;i++){ x.beginPath(); x.arc((i+(j%2?.5:0))*2048/54+9,34+j*47,12.5,0,7); x.fill(); } if(tear){ const cx = 2048*(tear/360); x.beginPath(); [[-125,70],[-70,28],[-20,62],[40,22],[100,58],[136,120],[92,150],[110,205],[30,232],[-40,198],[-92,226],[-140,160],[-100,120]].forEach((p,i)=>x[i?'lineTo':'moveTo'](cx+p[0],p[1])); x.fill(); } return toTex(c); }
function crackTex(){ const c = canvas(512,768), x = c.getContext('2d'), r = rng(77); const seg = [], ln = (px,py,a,n,w)=>{ for(let i=0;i<n;i++){ const nx = px+Math.cos(a)*24+(r()-.5)*20, ny = py+Math.sin(a)*24+(r()-.5)*16; seg.push([px,py,nx,ny,w]); px = nx; py = ny; if(r()<.22&&w>5) ln(px,py,a+(r()<.5?-.95:.95),5+r()*5|0,w*.55); w *= .965; } }; x.fillStyle = 'rgba(24,18,14,.5)'; x.beginPath(); x.ellipse(250,250,90,66,.3,0,7); x.fill(); ln(250,250,1.25,21,24); ln(250,250,-1.9,10,20); ln(250,250,.1,8,16); ln(250,250,3.3,7,15); x.lineCap = 'round'; [['rgb(112,66,38)',2.1],['rgb(190,186,176)',1.45],['#060504',.9]].forEach(q=>{ x.strokeStyle = q[0]; seg.forEach(s=>{ x.lineWidth = s[4]*q[1]; x.beginPath(); x.moveTo(s[0],s[1]); x.lineTo(s[2],s[3]); x.stroke(); }); }); return c; }
function leakTex(){ const c = canvas(768,512), x = c.getContext('2d'), r = rng(31); for(let i=0;i<34;i++){ const px = 30+r()*700, l = 90+r()*380, w = 7+r()*22, g = x.createLinearGradient(0,0,0,l); g.addColorStop(0,'rgba(236,222,188,.95)'); g.addColorStop(.8,'rgba(228,212,174,.75)'); g.addColorStop(1,'rgba(228,212,174,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(px-w,0); x.quadraticCurveTo(px-w*.4,l*.6,px-w*.45,l); x.arc(px,l,w*.45,PI,0,true); x.quadraticCurveTo(px+w*.4,l*.6,px+w,0); x.fill(); } return c; }

export function buildPump(o){ const M = o.mats||mats(), root = new THREE.Group(), spin = new THREE.Group(), cutG = new THREE.Group(), fullG = new THREE.Group(), pick = []; root.add(spin,cutG,fullG);
  const add = (g,m,k,p)=>{ const e = new THREE.Mesh(g,m); e.castShadow = e.receiveShadow = true; if(k){ e.userData.k = k; pick.push(e); } (p||root).add(e); return e; };
  const rev = (prof,r,m,k,p,cap)=>{ const q = round(prof,r); add(lath(q,true),m,k,p); caps(q).forEach(c=>add(c,cap||M.cutf,k,p)); };
  const shell = (prof,r,m,k)=>{ if(o.inner) rev(prof,r,m,k,cutG); add(lath(round(prof,r)),m,k,fullG); };
  const ring = (n,r,y,s,k,m)=>{ const c = [], f = []; for(let i=0;i<n;i++){ const a = (i+.5)/n*PI*2, b = at(bolt(s),Math.sin(a)*r,y,Math.cos(a)*r), d = a/D; (d>72&&d<318?c:f).push(b); } add(merge(c),m||M.bolt,k); if(f.length) add(merge(f),m||M.bolt,k,fullG); };
  /* 外壳四段 */
  shell([[.24,.215],[.415,.215],[.43,.235],[.43,.45],[.462,.465],[.462,.503],[.07,.503],[.07,.475],[.345,.47],[.345,.25],[.24,.25]],.014,M.paint,'vol');
  shell([[.095,.507],[.462,.507],[.462,.543],[.375,.56],[.345,.6],[.345,.745],[.375,.77],[.43,.778],[.43,.813],[.07,.813],[.07,.782],[.275,.775],[.275,.54],[.095,.537]],.013,M.paint,'oilr');
  shell([[.075,.817],[.43,.817],[.43,.855],[.402,.872],[.402,1.6],[.43,1.615],[.43,1.65],[.35,1.65],[.35,.85],[.075,.85]],.01,M.paint,'mot');
  shell([[0,1.654],[.43,1.654],[.43,1.688],[.36,1.706],[.2,1.742],[0,1.752]],.012,M.paint,'mot');
  ring(12,.44,.543,.0115,'vol'); ring(10,.408,1.688,.0125,'mot');
  /* 散热筋 */ { const c = [], f = []; for(let i=0;i<30;i++){ const a = (i+.5)*12, g = at(new THREE.BoxGeometry(.012,.62,.026),Math.sin(a*D)*.411,1.24,Math.cos(a*D)*.411,0,a*D,0); if(a<45||a>300) continue; (a>74&&a<316?c:f).push(g); } add(merge(c),M.paint,'mot'); add(merge(f),M.paint,'mot',fullG); }
  const np = decal(plate(),.406,1.2,12*D,.42,.262,{metalness:.55,roughness:.38}); fullG.add(np); const ar = decal(arrow(),.4325,.345,8*D,.36,.12); fullG.add(ar);
  /* 底盘和滤网 */
  add(lath(round([[0,0],[.41,0],[.41,.034],[.37,.042],[0,.042]],.01)),M.cast,'net'); ring(3,.33,.04,.014,'net');
  const nets = [netTex(0),netTex(8)], nm = new THREE.MeshStandardMaterial({color:0xb4b8b8,roughness:.42,metalness:.85,alphaMap:nets[0],alphaTest:.5,side:THREE.DoubleSide}); add(at(new THREE.CylinderGeometry(.385,.385,.18,96,1,true),0,.128,0),nm,'net'); [.05,.208].forEach(y=>add(at(new THREE.TorusGeometry(.387,.011,10,80),0,y,0,PI/2),M.steel,'net'));
  /* 出水口：法兰、接头、卡箍 */
  const X = (g,x)=>at(g,x,.36,0,0,0,PI/2); add(X(cyl(.098,.2,40),-.47),M.paint,'out'); add(X(lath(round([[.06,-.016],[.155,-.016],[.155,.016],[.06,.016]],.006)),-.555),M.paint,'out'); add(X(lath(round([[.06,-.015],[.155,-.015],[.155,.015],[.06,.015]],.006)),-.59),M.cast,'out');
  { const b = []; for(let i=0;i<4;i++){ const a = (i+.5)*PI/2, y = .36+Math.sin(a)*.125, z = Math.cos(a)*.125; b.push(at(bolt(.0135),-.606,y,z,0,0,PI/2),at(bolt(.0135),-.538,y,z,0,0,-PI/2)); } add(merge(b),M.bolt,'out'); }
  add(X(cyl(.071,.16,32),-.68),M.cast,'out'); [-.675,-.735].forEach(x=>{ add(X(lath(round([[.085,-.012],[.094,-.012],[.094,.012],[.085,.012]],.003)),x),M.steel,'out'); add(at(bolt(.011),x,.462,0),M.bolt,'out'); });
  /* 叶轮 */
  add(lath(round([[0,.425],[.31,.425],[.31,.45],[.1,.462],[0,.462]],.008)),M.bronze,'imp',spin); add(lath(round([[0,.268],[.045,.27],[.078,.33],[.085,.43],[0,.43]],.012)),M.bronze,'imp',spin); add(at(bolt(.026),0,.27,0,PI),M.bolt,'imp',spin);
  { const L = []; for(let i=0;i<6;i++){ const s = new THREE.Shape(), n = 16, R = [], Q = []; for(let j=0;j<=n;j++){ const t = j/n, r = .066+t*.236, a = t*1.25, w = .0105-.003*t; R.push([Math.cos(a)*r-Math.sin(a)*w,Math.sin(a)*r+Math.cos(a)*w]); Q.push([Math.cos(a)*r+Math.sin(a)*w,Math.sin(a)*r-Math.cos(a)*w]); } R.concat(Q.reverse()).forEach((p,j)=>s[j?'lineTo':'moveTo'](p[0],p[1])); const g = new THREE.ExtrudeGeometry(s,{depth:.13,bevelThickness:.004,bevelSize:.004,bevelOffset:-.003,bevelSegments:2}); g.rotateX(PI/2); g.rotateY(i*PI/3); g.translate(0,.427,0); L.push(g); } add(merge(L),M.bronze,'imp',spin); }
  /* 提环、进线口 */
  add(tube([[-.21,1.7,.02],[-.21,1.8,.02],[-.17,1.92,.02],[0,1.98,.02],[.17,1.92,.02],[.21,1.8,.02],[.21,1.7,.02]],.021,60,16),M.steel,'ring'); [-.21,.21].forEach(x=>add(at(lath(round([[0,0],[.045,0],[.038,.02],[.026,.032],[0,.032]],.004)),x,1.722,.02),M.steel,'ring'));
  add(at(lath(round([[0,0],[.075,0],[.075,.03],[.052,.036],[.052,.07],[0,.07]],.006)),0,1.72,-.22),M.cast,'cab'); add(at(cyl(.062,.045,6),0,1.812,-.22),M.brass,'cab'); add(at(lath(round([[0,0],[.047,0],[.045,.05],[.034,.1],[0,.1]],.008)),0,1.835,-.22),M.rub,'cab');
  let oil = null;
  if(o.inner){
    /* 油和密封 */
    oil = add(lath(round([[.095,.542],[.27,.542],[.27,.7],[.095,.7]],.004),true),M.oil,'oil'); oil.castShadow = false; caps(round([[.095,.542],[.27,.542],[.27,.7],[.095,.7]],.004)).forEach(c=>{ add(c,M.oil,'oil').castShadow = false; });
    const seal = (y,s)=>{ add(at(lath(round([[.052,0],[.098,0],[.098,.03],[.052,.03]],.006)),0,y-.015,0),M.red,'seal',spin); add(at(lath(round([[.052,0],[.084,0],[.084,.018],[.052,.018]],.003)),0,y+(s>0?.016:-.034),0),M.sic,'seal',spin); add(at(lath(round([[.054,0],[.09,0],[.09,.02],[.054,.02]],.003)),0,y+(s>0?-.036:.018),0),M.chrome,'seal'); };
    seal(.572,1); seal(.735,-1); { const p = []; for(let i=0;i<=110;i++){ const a = i/110*PI*2*5.5; p.push([Math.cos(a)*.07,.607+i/110*.094,Math.sin(a)*.07]); } add(tube(p,.0062,240,8),M.chrome,'seal',spin); }
    /* 轴：分台阶 */
    add(lath(round([[0,.3],[.04,.3],[.04,.52],[.05,.525],[.05,.83],[.057,.835],[.057,.9],[.066,.905],[.066,1.53],[.055,1.535],[.055,1.62],[.048,1.625],[0,1.625]],.005)),M.steel,'sh',spin);
    /* 轴承：内外圈带沟道、保持架、滚珠 */
    [[.868],[1.578]].forEach(([y])=>{ rev([[.108,y-.032],[.128,y-.032],[.128,y+.032],[.108,y+.032],[.108,y+.014],[.113,y],[.108,y-.014]],.003,M.chrome,'brg',root); add(lath(round([[.057,y-.032],[.078,y-.032],[.078,y-.014],[.073,y],[.078,y+.014],[.078,y+.032],[.057,y+.032]],.003)),M.chrome,'brg',spin); const b = []; for(let i=0;i<9;i++){ const a = i/9*PI*2; b.push(new THREE.SphereGeometry(.0185,20,14).translate(Math.cos(a)*.093,y,Math.sin(a)*.093)); } add(merge(b),M.chrome,'brg',spin); add(at(new THREE.TorusGeometry(.093,.0048,8,48),0,y+.013,0,PI/2),M.brass,'brg',spin); });
    rev([[.129,.851],[.2,.851],[.18,.905],[.129,.905]],.006,M.cast,'brg',root); rev([[.129,1.542],[.175,1.542],[.21,1.62],[.348,1.628],[.348,1.65],[.129,1.65]],.006,M.cast,'brg',root);
    /* 定子：硅钢片 + 槽里的铜 + 两头的绕组 */
    rev([[.212,.99],[.348,.99],[.348,1.41],[.212,1.41]],.002,M.lam,'sta',root,M.lam);
    const cu = [], wd = [], cord = [], R1 = 24, inC = a=>a>78&&a<312; for(let i=0;i<R1;i++){ const a = (i+.5)*15; if(!inC(a)) continue; wd.push(at(new THREE.BoxGeometry(.021,.44,.01),Math.sin(a*D)*.211,1.2,Math.cos(a*D)*.211,0,a*D,0)); }
    for(let i=0;i<R1;i++){ const a0 = (i+.5)*15, a1 = a0+60; for(const [y0,s] of [[1.41,1],[.99,-1]]) for(let w=0;w<5;w++){ const r0 = .236+w*.013, pts = []; for(let j=0;j<=8;j++){ const t = j/8, a = (a0+60*t+(w%2)*1.6)*D, up = Math.sin(t*PI), r = r0+up*.024*(t<.5?1:.4)+(t>.5?.018:0); pts.push([a/D,Math.sin(a)*r,y0+s*(-.01+Math.pow(up,.55)*(.075+w*.006)),Math.cos(a)*r]); } const ok = pts.filter(p=>p[0]%360>73&&p[0]%360<317); if(ok.length>2) cu.push(tube(ok.map(p=>p.slice(1)),.0078,14,7)); } }
    add(merge(cu),M.cu,'coil'); add(merge(wd),M.wedge,'sta'); for(const y of [1.462,.938]) for(let a=80;a<=312;a+=14.5){ cord.push(at(new THREE.TorusGeometry(.049,.0045,6,20),Math.sin(a*D)*.274,y,Math.cos(a*D)*.274,0,(a+90)*D-PI/2+PI/2,0)); } add(merge(cord),M.cord,'coil');
    [[-.012,0xb3261c],[0,0xd6a400],[.012,0x2f7d3b]].forEach((c,i)=>add(tube([[-.2+i*.03,1.5,-.2],[-.12+i*.03,1.56,-.25],[-.03+i*.03,1.6,-.25],[-.02+i*.02,1.66,-.22]],.0085,20,8),new THREE.MeshStandardMaterial({color:c[1],roughness:.5}),'cab'));
    /* 转子：硅钢片、斜槽铝条、端环和风叶 */
    add(at(lath(round([[.06,-.21],[.2,-.21],[.2,.21],[.06,.21]],.003)),0,1.2,0),M.lam,'rot',spin); const al = []; for(let i=0;i<20;i++){ const a = i/20*PI*2, p = []; for(let j=0;j<=6;j++){ const b = a+j/6*.26; p.push([Math.cos(b)*.1965,.985+j/6*.43,Math.sin(b)*.1965]); } al.push(tube(p,.0085,10,6)); if(i%2) for(const y of [.955,1.445]) al.push(at(new THREE.BoxGeometry(.04,.045,.008),Math.cos(a)*.165,y,Math.sin(a)*.165,0,-a,0)); } for(const y of [.972,1.428]) al.push(at(lath(round([[.12,-.018],[.198,-.018],[.198,.018],[.12,.018]],.005)),0,y,0)); add(merge(al),M.al,'rot',spin);
    add(at(new THREE.BoxGeometry(.03,.09,.006),.2,1.2,0,0,PI/2,0),M.white,'rot',spin); }
  /* ── 损坏 ── */
  const fg = new THREE.Group(); root.add(fg); const F = (g,m,x,y,z,s)=>{ const e = new THREE.Mesh(g,m); e.position.set(x||0,y||0,z||0); if(s) e.scale.set(...s); e.castShadow = e.receiveShadow = true; fg.add(e); return e; }, grass = new THREE.MeshStandardMaterial({color:0x7b7440,roughness:.9});
  function setFault(k){ [...fg.children].forEach(c=>{ fg.remove(c); c.geometry.dispose(); }); nm.alphaMap = nets[k==='jam'?1:0]; const r = rng(913);
    if(k==='clog'){ for(let i=0;i<26;i++){ const a = i/26*PI*2+r()*.2; F(lump(.085+r()*.035,i+1,.22,3),M.mud,Math.sin(a)*.385,.07+r()*.11,Math.cos(a)*.385,[1,.8+r()*.4,.55]).rotation.y = a; } const L = []; for(let i=0;i<46;i++){ const a = r()*PI*2, h = .06+r()*.17, b = a+(r()-.5)*.8; L.push(tube([[Math.sin(a)*.42,h,Math.cos(a)*.42],[Math.sin((a+b)/2)*(.46+r()*.05),h+(r()-.4)*.12,Math.cos((a+b)/2)*(.46+r()*.05)],[Math.sin(b)*(.45+r()*.06),h-.05-r()*.16,Math.cos(b)*(.45+r()*.06)]],.0035+r()*.003,10,5)); } F(merge(L),grass); }
    if(k==='jam'){ F(lump(.085,5,.12,7,9),M.rock,.09,.215,.27,[1.15,.95,1]); F(lump(.045,8,.12,6,8),M.rock,-.06,.1,.34); F(lump(.035,12,.12,6,8),M.rock,.17,.08,.33); }
    if(k==='wet'){ fg.add(decal(leakTex(),.467,.39,6*D,.62,.3,{roughness:.25})); for(let i=0;i<9;i++) F(new THREE.SphereGeometry(.011+r()*.008,14,10),new THREE.MeshStandardMaterial({color:0xe9dcb8,roughness:.2}),Math.sin(-.7+i*.17)*.45,.21-r()*.03,Math.cos(-.7+i*.17)*.45,[1,1.5,1]); }
    if(k==='crack'){ const c = decal(crackTex(),.4085,1.17,-26*D,.42,.62,{roughness:.8}); fg.add(c); }
    if(oil) M.oil.color.set(k==='wet'?0xeadfbe:0xdc9a1c), M.oil.opacity = k==='wet'?.86:.5; }
  const setCut = b=>{ cutG.visible = b; fullG.visible = !b; }; setCut(!!o.cut); if(!o.inner) fullG.visible = true;
  return {g:root,spin,pick,setCut,setFault,mats:M}; }
export {V, D, rng, canvas, toTex};
