/* QBZ-80 磁力启动器 3D 实物（第 8 课用，ES module）。外形照实物照片建，内部零件位置是示意。
   1 单位 = 100mm；x 右、y 上、z 朝人。外部接口见文件末尾 return。 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createQBZ(host, opt){
const T = THREE, V = (x,y,z)=>new T.Vector3(x,y,z);
const R = new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio||1, 3));
R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .82;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
host.appendChild(R.domElement);
const scene = new T.Scene(); scene.background = new T.Color(0x9b978c);
function env(){ const p = new T.PMREMGenerator(R); scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); }
env(); scene.environmentIntensity = 0.55;
const cam = new T.PerspectiveCamera(30, 1, 0.1, 80);
const sun = new T.DirectionalLight(0xfff4e2, 2.4); sun.position.set(4, 9, 8); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, {left:-5, right:5, top:6, bottom:-5, near:1, far:26}); scene.add(sun);
const back = new T.DirectionalLight(0xdfe8ff, 1.3); back.position.set(-4, 5, -8); scene.add(back);

/* ── 贴图、材质 ── */
function canvasTex(w, h, fn, srgb){ const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if(srgb!==false) t.colorSpace = T.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; }
let seed = 7; const rnd = ()=>(seed = (seed*16807)%2147483647)/2147483647;
const noise = canvasTex(256, 256, (g,w,h)=>{ const d = g.createImageData(w,h); for(let i=0;i<w*h;i++){ const v = 118+rnd()*24; d.data.set([v,v,v,255], i*4); } g.putImageData(d,0,0);
  g.globalAlpha = .3; for(let i=0;i<70;i++){ g.fillStyle = rnd()>.5?'#999':'#666'; g.beginPath(); g.arc(rnd()*w, rnd()*h, 2+rnd()*9, 0, 7); g.fill(); } }, false);
noise.wrapS = noise.wrapT = T.RepeatWrapping; noise.repeat.set(4,4);
const mat = (c,o)=>new T.MeshStandardMaterial(Object.assign({color:c, roughness:.55}, o||{}));
const M = {
  paint: new T.MeshPhysicalMaterial({color:0xe04a10, roughness:.42, clearcoat:.5, clearcoatRoughness:.3, bumpMap:noise, bumpScale:.5, side:T.DoubleSide}),
  inner: mat(0x6d3a26, {roughness:.75, side:T.DoubleSide}),
  machined: mat(0x8d8f90, {metalness:.85, roughness:.35}),
  iron: mat(0x1b1b1c, {roughness:.5, metalness:.3, bumpMap:noise, bumpScale:.6, side:T.DoubleSide}),
  zinc: mat(0xc9c6b4, {metalness:.9, roughness:.32}), brass: mat(0xc9a24a, {metalness:.95, roughness:.28}), copper: mat(0xb86a3c, {metalness:.95, roughness:.3}),
  plate: mat(0xb9b487, {metalness:.7, roughness:.42, bumpMap:noise, bumpScale:.3}),
  dmc: mat(0xb5522a, {roughness:.6}), white: mat(0xf1efe8, {roughness:.25}), cream: mat(0xe6e2d2, {roughness:.45}),
  yellow: mat(0xf0a21c, {roughness:.35}), black: mat(0x202123, {roughness:.5}), grey: mat(0xb9bec2, {roughness:.5}), blue: mat(0x1c5a94, {roughness:.5}),
  red: mat(0xb01f22, {roughness:.5}), sleeveB: mat(0x1f64b8, {roughness:.55}), rubber: mat(0x17181a, {roughness:.85}),
  wood: mat(0x9a7a50, {roughness:.85}), steel: mat(0x77797c, {metalness:.8, roughness:.45}), glass: mat(0xd8e4dc, {roughness:.15, transparent:true, opacity:.75}),
  w1: mat(0xd9d6cc,{roughness:.6}), w2: mat(0x9b1f22,{roughness:.6}), w3: mat(0x25272b,{roughness:.6})
};
const led = mat(0x331111, {emissive:0x000000, roughness:.3});
const root = new T.Group(); scene.add(root);
const shell = new T.Group(), core = new T.Group(), jbox = new T.Group(), bench = new T.Group(), cables = new T.Group();
root.add(shell, core, jbox, bench, cables);
function add(p, geo, m, x, y, z, part){ const o = new T.Mesh(geo, m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; if(part) o.userData.part = part; p.add(o); return o; }
const box = (p,w,h,d,x,y,z,m,part,r)=>add(p, r===0 ? new T.BoxGeometry(w,h,d) : new RoundedBoxGeometry(w,h,d,2,Math.min(r||.02, w/2.1, h/2.1, d/2.1)), m, x,y,z, part);
function cyl(p,r,l,x,y,z,ax,m,part,r2,seg){ const g = new T.CylinderGeometry(r2===undefined?r:r2, r, l, seg||28); if(ax==='x') g.rotateZ(-Math.PI/2); if(ax==='z') g.rotateX(Math.PI/2); return add(p,g,m,x,y,z,part); }
const tube = (p,pts,r,m,part)=>add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts), Math.max(20,pts.length*10), r, 10), m, 0,0,0, part);
const hex = (p,r,l,x,y,z,ax,m,part)=>cyl(p,r,l,x,y,z,ax,m,part,undefined,6);
function label(p, txt, w, h, x, y, z, o){ o = o||{}; const k = 420;
  const t = canvasTex(Math.round(w*k), Math.round(h*k), (g,W,H)=>{ if(o.bg){ g.fillStyle = o.bg; g.fillRect(0,0,W,H); } g.fillStyle = o.fg||'#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = txt.split('\n'); L.forEach((s,i)=>{ g.font = '700 '+(o.fs?o.fs*k:H/L.length*.72)+'px system-ui,sans-serif'; g.fillText(s, W/2, H*(i+.5)/L.length, W*.94); }); });
  const m = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshStandardMaterial({map:t, transparent:!o.bg, roughness:.5, polygonOffset:true, polygonOffsetFactor:-2})); m.position.set(x,y,z); if(o.part) m.userData.part = o.part; p.add(m); return m; }

/* ── 外壳：圆桶 ── */
const lathe = (pts,m,p,part)=>{ const g = new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])), 96); g.rotateX(Math.PI/2); return add(p,g,m,0,0,0,part); };
lathe([[0,-1.62],[1.7,-1.6],[2.1,-1.5],[2.3,-1.3],[2.3,1.0],[2.48,1.02],[2.5,1.06],[2.5,1.34],[2.46,1.37],[2.3,1.37]], M.paint, shell, 'DRUM');
lathe([[2.3,1.37],[2.16,1.37],[2.16,1.1]], M.machined, shell, 'FACE');
lathe([[2.16,1.1],[2.14,-1.3],[2.0,-1.44],[0,-1.46]], M.inner, shell);
for(let i=0;i<4;i++){ const a = i*Math.PI/2+.5; const b = box(shell,.5,.09,.12, Math.cos(a)*2.1, Math.sin(a)*2.1, 1.28, M.machined); b.rotation.z = a+Math.PI/2; }
/* 门：绕左边铰链甩开 */
const hinge = new T.Group(); hinge.position.set(-2.62, 0, 1.4); shell.add(hinge);
const door = new T.Group(); door.position.set(2.62, 0, 0); hinge.add(door);
lathe([[2.5,.0],[2.52,.04],[2.5,.16],[2.3,.27],[1.8,.41],[1.2,.5],[.6,.55],[.001,.56]], M.paint, door, 'DOOR');
lathe([[2.5,0],[2.12,0],[2.1,-.14],[2.0,-.14],[1.7,.2],[.001,.36]], M.inner, door);
label(door, 'Exd I', 1.1, .5, -.35, -.1, .585, {fg:'#a01410', fs:.42, part:'DOOR'});
[[-2.0,.9,.42],[1.45,-1.45,-.55]].forEach(h=>{ const g = new T.Group(); g.position.set(h[0],h[1],.3); g.rotation.z = h[2]; door.add(g); tube(g,[V(0,.42,-.06),V(0,.42,.24),V(0,.3,.32),V(0,-.3,.32),V(0,-.42,.24),V(0,-.42,-.06)],.05,M.paint,'DOOR'); });
box(shell,.2,.5,.3,-2.62,0,1.22,M.paint); cyl(shell,.07,.62,-2.66,0,1.42,'y',M.zinc);
/* 右侧：隔离手把、按钮、铭牌 */
const side = new T.Group(); shell.add(side);
cyl(side,.3,.3,2.38,-.35,-.1,'x',M.paint,'QS'); cyl(side,.17,.42,2.55,-.35,-.1,'x',M.steel,'QS');
const lever = new T.Group(); lever.position.set(2.72,-.35,-.1); side.add(lever);
box(lever,.14,.46,.3,0,.1,0,M.paint,'QS',.05); tube(lever,[V(0,.2,0),V(.08,.55,0),V(.2,.95,0),V(.22,1.25,0)],.085,M.paint,'QS');
box(side,.3,.86,.4,2.36,.62,.62,M.paint,'SB1',.05);
const btn1 = cyl(side,.1,.24,2.6,.82,.62,'x',mat(0x2f8f3c,{roughness:.4}),'SB1'), btn2 = cyl(side,.1,.24,2.6,.42,.62,'x',mat(0xc2221c,{roughness:.4}),'SB2');
cyl(side,.14,.08,2.52,.82,.62,'x',M.zinc,'SB1'); cyl(side,.14,.08,2.52,.42,.62,'x',M.zinc,'SB2');
[['起动',.82],['停止',.42]].forEach(a=>{ const l = label(side,a[0],.34,.17,2.52,a[1]+.2,.62,{bg:'#e9e6da'}); l.rotation.y = Math.PI/2; });
const np = label(shell,'矿用真空电磁起动器\n型号 QBZ-80（示意）\n额定电压 660/380V\n额定电流 80A',1.0,.66,0,0,0,{bg:'#23282b',fg:'#e8e4d2',part:'NAME'}); { const a = .62; np.position.set(Math.cos(a)*2.32, Math.sin(a)*2.32, .35); np.lookAt(np.position.x*2, np.position.y*2, .35); np.rotateZ(0); }
/* 底座：两根翘头撬 */
[1.15,-1.15].forEach(z=>{ const s = new T.Shape(); s.moveTo(-2.5,.42); s.lineTo(-2.05,0); s.lineTo(2.05,0); s.lineTo(2.5,.42); s.lineTo(2.36,.52); s.lineTo(1.95,.3); s.lineTo(-1.95,.3); s.lineTo(-2.36,.52); s.closePath();
  const g = new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:2}); add(shell,g,M.paint,0,-3.0,z-.03,'SKID'); box(shell,4.1,.05,.34,0,-2.98,z-Math.sign(z)*.16,M.paint,'SKID'); });
[-.95,.95].forEach(x=>{ box(shell,.34,.06,2.4,x,-2.66,0,M.paint,'SKID'); const l = box(shell,.07,.75,2.2,x*1.12,-2.35,0,M.paint,'SKID'); l.rotation.z = -Math.sign(x)*.2; });
[-2.28,2.28].forEach(x=>cyl(shell,.055,2.4,x,-2.66,0,'z',M.paint,'SKID'));

/* ── 顶上接线盒 ── */
const JY = 2.95;
box(jbox,3.1,.08,2.2,0,JY-.55,0,M.paint,'JB'); box(jbox,3.1,1.15,.1,0,JY,1.05,M.paint,'JB'); box(jbox,3.1,1.15,.1,0,JY,-1.05,M.paint,'JB');
box(jbox,.1,1.15,2.2,-1.5,JY,0,M.paint,'JB'); box(jbox,.1,1.15,2.2,1.5,JY,0,M.paint,'JB'); box(jbox,2.9,.02,2.0,0,JY-.5,0,M.inner);
const lid = new T.Group(); jbox.add(lid); box(lid,3.6,.12,2.7,0,JY+.66,0,M.paint,'JB',.03); box(lid,3.45,.06,2.55,0,JY+.57,0,M.paint,'JB');
[-1.6,-.8,0,.8,1.6].forEach(x=>[-1.2,1.2].forEach(z=>{ cyl(lid,.1,.03,x,JY+.735,z,'y',M.zinc); hex(lid,.075,.12,x,JY+.79,z,'y',M.brass); }));
label(jbox,'MA',.52,.3,0,JY+.12,1.105,{bg:'#d9d6c8',part:'NAME'});
[-.95,.95].forEach(x=>{ cyl(jbox,.2,.4,x,JY+.1,1.25,'z',M.paint,'NIP'); hex(jbox,.19,.18,x,JY+.1,1.48,'z',M.paint,'NIP'); cyl(jbox,.09,.02,x,JY+.1,1.58,'z',M.rubber); });
function bell(sx, z, part){ const s = sx, g = new T.Group(); g.position.set(s*1.55,JY+.02,z); g.rotation.y = s>0?0:Math.PI; jbox.add(g);
  cyl(g,.36,.34,.16,0,0,'x',M.paint,part); box(g,.1,.95,.5,.36,0,0,M.iron,part,.04); [.38,-.38].forEach(y=>hex(g,.07,.3,.42,y,0,'x',M.brass,part));
  const gg = new T.LatheGeometry([[.27,0],[.3,.25],[.29,.45],[.36,.62],[.42,.68],[.38,.7],[.25,.45],[.22,0]].map(a=>new T.Vector2(a[0],a[1])),40); gg.rotateZ(-Math.PI/2); add(g,gg,M.iron,.4,0,0,part);
  box(g,.12,.1,.62,.78,.33,0,M.zinc,part,.02); box(g,.12,.1,.62,.78,-.33,0,M.zinc,part,.02); }
bell(-1,-.45,'IN'); bell(1,-.5,'LOAD'); bell(1,.5,'SPARE');
tube(cables,[V(-1.2,JY,-.45),V(-2.4,JY,-.45),V(-3.0,JY-.25,-.45),V(-3.35,1.2,-.4),V(-3.3,-1.5,-.2),V(-3.6,-2.8,.2),V(-5.5,-2.88,.8)],.19,M.rubber,'IN');
const loadCable = tube(cables,[V(1.2,JY,-.5),V(2.4,JY,-.5),V(3.2,JY-.25,-.7),V(3.8,1.2,-1.5),V(3.9,-1.5,-2.0),V(4.4,-2.8,-2.0),V(6.5,-2.88,-1.6)],.19,M.rubber,'LOAD');
/* 接线盒里：三进三出接线柱、控制端子、地线 */
const TP = {};      /* 测点/端子：name → {node, p, g(视图)} */
function stud(x,z,txt,part,mt){ cyl(jbox,.17,.16,x,JY-.4,z,'y',M.dmc,part); cyl(jbox,.055,.42,x,JY-.2,z,'y',M.brass,part,undefined,16); hex(jbox,.11,.08,x,JY-.2,z,'y',M.brass,part);
  if(txt){ const l = label(jbox,txt,.32,.2,x,JY-.48,z+.29,{bg:'#f0ede0'}); l.rotation.x = -Math.PI/2; } }
[-.35,-.8,-1.25].forEach((x,i)=>{ stud(x,-.55,'L'+(i+1),'IN'); tube(jbox,[V(x,JY-.14,-.55),V(x-.12,JY-.02,-.54),V(-1.35,JY,-.46)],.05,M.red,'IN'); });
const loadW = new T.Group(); jbox.add(loadW);
[.35,.8,1.25].forEach((x,i)=>{ stud(x,-.35,'UVW'[i],'LOAD'); tube(loadW,[V(x,JY-.14,-.35),V(x+.05,JY-.02,-.42),V(1.4,JY,-.47)],.05,M.red,'LOAD'); });
stud(0,-.5,'PE','PE'); tube(jbox,[V(0,JY-.14,-.5),V(.25,JY-.06,-.78),V(1.1,JY-.06,-.8),V(1.42,JY-.06,-.53)],.045,mat(0x5f8f2a),'PE');
box(jbox,1.5,.12,.34,-.45,JY-.42,.62,M.black,'CT'); const CT = [['1',-.95],['2',-.45],['9',.05]];
CT.forEach(a=>{ cyl(jbox,.05,.3,a[1],JY-.25,.62,'y',M.brass,'CT'); hex(jbox,.1,.07,a[1],JY-.22,.62,'y',M.brass,'CT'); const l = label(jbox,a[0],.24,.2,a[1],JY-.478,.33,{bg:'#f0ede0'}); l.rotation.x = -Math.PI/2; TP['T'+a[0]] = {node:a[0], p:V(a[1],JY-.12,.62), v:'jb'}; });
const link = tube(jbox,[V(-.45,JY-.15,.62),V(-.3,JY-.02,.66),V(-.1,JY-.02,.66),V(.05,JY-.15,.62)],.035,M.copper,'LINK');

/* ── 芯子：底板正面 ── */
box(core,3.0,2.96,.06,0,0,-.1,M.plate,'PLATE',.03);
[[-1.35,1.3],[1.35,1.3],[-1.35,-1.3],[1.35,-1.3]].forEach(a=>hex(core,.07,.06,a[0]*.98,a[1]*.98,-.04,'z',M.zinc));
/* 真空接触器 */
const KX = .08, KY = .42;
box(core,1.72,1.42,.12,KX,KY,0,M.dmc,'KM'); [-.86,-.29,.29,.86].forEach(x=>box(core,.05,1.42,.62,KX+x,KY,.32,M.dmc,'KM',.01));
box(core,1.76,.12,.5,KX,KY+.72,.28,M.dmc,'KM');
const arm = new T.Group(); core.add(arm); box(arm,1.6,.1,.16,KX,KY+.6,.5,M.dmc,'KM');
[-.575,0,.575].forEach((x,i)=>{ const X = KX+x; cyl(core,.215,.17,X,KY-.27,.34,'y',M.yellow,'KM'); cyl(core,.205,.32,X,KY-.03,.34,'y',M.white,'KM'); cyl(core,.2,.1,X,KY+.18,.34,'y',M.yellow,'KM',.15);
  cyl(core,.05,.5,X,KY-.5,.34,'y',M.zinc,'KM'); hex(core,.11,.1,X,KY-.48,.34,'y',M.brass,'KM'); cyl(arm,.045,.5,X,KY+.45,.34,'y',M.zinc,'KM'); box(arm,.34,.09,.1,X,KY+.3,.4,M.zinc,'KM');
  const pts = []; for(let k=0;k<=60;k++){ const a = k/60*Math.PI*2*4.5; pts.push(V(X+Math.cos(a)*.095, KY+.38+k/60*.17, .34+Math.sin(a)*.095)); } add(core,new T.TubeGeometry(new T.CatmullRomCurve3(pts),120,.016,6),M.brass,0,0,0,'KM');
  [-.1,.1].forEach(d=>cyl(arm,.032,.03,X+d,KY+.3,.46,'z',M.brass,'KM'));
  for(let b=0;b<4;b++) tube(core,[V(X+.17,KY+.3,.34+b*.02),V(X+.25,KY+.38+b*.02,.26),V(X+.2,KY+.6,.12),V(X+.05,KY+.74,.1)],.014,M.w1,'KM');
  label(core,'真空管',.3,.12,X,KY-.02,.547,{fg:'#444',part:'KM'});
  tube(core,[V(X,KY+.74,.12),V(X,KY+.95,.24),V(X*.9,KY+1.06,.1),V(X*.8,KY+1.02,-.3)],.06,M.red,'KM'); cyl(core,.08,.2,X,KY+.84,.18,'y',i===1?M.red:M.sleeveB,'KM');
  tube(core,[V(X,KY-.72,.34),V(X,KY-.86,.36),V(X*.92,KY-.98,.26),V(X*.9,KY-1.06,.18)],.06,M.red,'KM'); cyl(core,.08,.18,X,KY-.76,.34,'y',i===1?M.red:M.sleeveB,'KM'); });
/* 辅助触点（自保 KM2） */
box(core,.24,.62,.36,KX+1.02,KY-.1,.14,M.black,'KM2'); [-.3,.1].forEach(y=>[-.05,.06].forEach(x=>cyl(core,.034,.03,KX+1.02+x,KY+y,.33,'z',M.brass,'KM2'))); box(arm,.3,.06,.08,KX+1.0,KY+.28,.3,M.white,'KM2');
/* 线圈接线端 + 整流桥 */
box(core,.44,.22,.12,1.2,1.02,0,M.black,'KM'); [['+',1.1],['-',1.32]].forEach(a=>{ cyl(core,.05,.06,a[1],1.02,.09,'z',M.brass,'KM'); TP['C'+a[0]] = {node:a[0], p:V(a[1],1.02,.13), v:'in'}; });
label(core,'＋  −',.44,.12,1.21,1.2,-.05,{bg:'#f0ede0'}); box(core,.26,.26,.1,.8,1.24,.0,M.black,'BR'); label(core,'整流桥',.24,.1,.8,1.24,.055,{fg:'#ddd',part:'BR'});
/* 中间继电器 */
const zj = new T.Group(); core.add(zj); box(zj,.5,.66,.46,-1.17,.66,.16,M.grey,'ZJ',.03); box(zj,.5,.4,.12,-1.17,.66,.44,M.white,'ZJ',.03);
const zjPush = box(zj,.12,.14,.06,-1.17,.66,.51,M.black,'ZJ'); [.93,.39].forEach(y=>[-.18,-.06,.06,.18].forEach(x=>{ cyl(zj,.035,.03,-1.17+x,y,.4,'z',M.zinc,'ZJ'); })); label(zj,'中间继电器',.44,.1,-1.17,.8,.502,{fg:'#2a5d9a',part:'ZJ'});
/* 熔断器两只（管子能拔，FT[0]、FT[1]） */
const FT = [];
[['1',-1.3],['2',-1.02]].forEach(a=>{ const x = a[1]; box(core,.22,.6,.14,x,-.2,.0,M.black,'FU'+a[0]); const fg = new T.Group(); core.add(fg); FT.push(fg); cyl(fg,.062,.3,x,-.2,.13,'y',M.glass,'FU'+a[0]); cyl(fg,.012,.3,x,-.2,.13,'y',M.zinc,'FU'+a[0]); [-.0,-.4].forEach(y=>cyl(fg,.068,.07,x,y,.13,'y',M.brass,'FU'+a[0])); [.18,-.58].forEach(d=>{ box(core,.12,.1,.12,x,d+0,.12,M.brass,'FU'+a[0]); cyl(core,.035,.04,x,d,.2,'z',M.zinc,'FU'+a[0]); });
  TP['a'+a[0]] = {node:'a'+a[0], p:V(x,.18,.22), v:'in'}; TP['x'+a[0]] = {node:'x'+a[0], p:V(x,-.58,.22), v:'in'}; });
/* 综合保护器 JDB */
box(core,1.5,.5,.4,.1,-.78,.12,M.cream,'JDB',.05); cyl(core,.12,.1,-.4,-.78,.36,'z',M.black,'JDB'); box(core,.02,.1,.03,-.4,-.72,.42,M.white,'JDB');
for(let i=0;i<9;i++){ const a = -.7+i*.57; box(core,.012,.03,.005,-.4+Math.sin(a)*.17,-.78+Math.cos(a)*.17,.322,M.blue); }
label(core,'电机综合保护器 JDB',.9,.14,.3,-.68,.323,{fg:'#1c3f73',part:'JDB'}); const ledM = cyl(core,.045,.04,.72,-.86,.33,'z',led,'JDB'); label(core,'漏电/故障',.3,.09,.5,-.86,.323,{fg:'#555'});
/* 远近控小开关 K */
box(core,.2,.24,.1,1.3,-.3,.0,M.black,'K'); const kNub = new T.Group(); kNub.position.set(1.3,-.28,.05); kNub.rotation.y = -.5; core.add(kNub); cyl(kNub,.032,.2,0,0,.09,'z',M.zinc,'K'); { const h = box(core,.36,.42,.02,1.3,-.33,.3,new T.MeshBasicMaterial({transparent:true, opacity:0, depthWrite:false}),'K',0); h.castShadow = h.receiveShadow = false; } label(core,'近 | 远',.24,.1,1.3,-.48,-.06,{bg:'#f0ede0'});
/* 蓝色端子排 */
box(core,2.5,.17,.16,0,-1.26,.02,M.blue,'XT'); ['1','2','3','4','5','6','7','9'].forEach((n,i)=>{ const x = -1.085+i*.31; cyl(core,.055,.03,x,-1.26,.11,'z',M.zinc,'XT'); box(core,.07,.014,.01,x,-1.26,.13,M.black); TP['x_'+n] = {node:n, p:V(x,-1.26,.14), v:'in'}; label(core,n,.2,.15,x,-1.45,.0,{bg:'#f7f4e6'}); });
/* 控制线束 */
const WM = [M.w1,M.w2,M.w3];
[[-1.085,-1.35,.33],[-.775,-1.24,.33],[-.465,-1.1,.33],[-.155,-.98,.33]].forEach((a,i)=>tube(core,[V(a[0],-1.18,.08),V(a[0]-.05,-1.1,.1),V(-1.42+i*.03,-.95,.02+i*.02),V(-1.46+i*.025,-.2,0+i*.02),V(-1.46+i*.025,.2,.06),V(a[1],a[2],.4)],.017,WM[i%3]));
[[.155,1.1,1.0],[.465,1.32,1.0],[.775,KX+1.02,KY-.42],[1.085,1.3,-.42]].forEach((a,i)=>tube(core,[V(a[0],-1.18,.08),V(a[0]+.05,-1.09,.08),V(1.3+i*.03,-.9,.02),V(1.42+i*.015,-.3,.02),V(1.42,.5+i*.04-(i>1?.8:0),.04),V(a[1],a[2],.1)],.017,WM[(i+1)%3]));
/* 背面：隔离开关、变压器、阻容 */
const bz = -.13; box(core,1.7,.8,.62,.2,.72,bz-.33,M.black,'QS2',.04); [-.5,0,.5].forEach(x=>{ box(core,.07,.84,.66,.2+x+.25,.72,bz-.33,M.dmc,'QS2'); [1.06,.38].forEach(y=>{ box(core,.16,.2,.06,.2+x,y,bz-.67,M.copper,'QS2'); hex(core,.06,.06,.2+x,y,bz-.72,'z',M.brass,'QS2'); }); }); cyl(core,.07,1.1,1.4,.72,bz-.33,'x',M.steel,'QS2');
label(core,'隔离换向开关',.9,.17,.2,.72,bz-.668,{bg:'#e9e6da',part:'QS2'}).rotation.y = Math.PI;
for(let i=0;i<12;i++) box(core,.9,.78,.032,-.75,-.72,bz-.14-i*.036,M.steel,'TC',0); box(core,.52,.5,.72,-.75,-.72,bz-.34,M.yellow,'TC',.06); label(core,'控制变压器\n660/380 → 36V',.5,.26,-.75,-.72,bz-.705,{bg:'#f7f0d2',part:'TC'}).rotation.y = Math.PI;
box(core,1.1,.7,.34,.65,-.75,bz-.18,M.cream,'RC',.04); [-.3,0,.3].forEach(x=>cyl(core,.09,.6,.65+x,-.75,bz-.42,'y',mat(0x6d7f55),'RC')); label(core,'阻容吸收',.6,.14,.65,-.48,bz-.525,{bg:'#e9e6da',part:'RC'}).rotation.y = Math.PI;
[-.3,.2,.7].forEach((x,i)=>tube(core,[V(x,.34,bz-.7),V(x,.05,bz-.75),V(x*.8+.1,-.1,bz-.3),V(x*.8+.1,-.12,bz)],.055,M.red,'QS2'));

/* ── 远方按钮盒（只在接远控时出现） ── */
box(bench,4.6,.08,2.6,0,JY-.62,2.85,M.wood); box(bench,2.4,.4,1.3,0,JY-.38,2.75,M.paint,'RB',.06); box(bench,2.2,.02,1.1,0,JY-.17,2.75,M.black);
[['S',-.75],['M',0],['P',.75]].forEach(a=>{ cyl(bench,.13,.1,a[1],JY-.13,2.55,'y',M.dmc,'RB'); cyl(bench,.05,.25,a[1],JY-.05,2.55,'y',M.brass,'RB'); hex(bench,.1,.07,a[1],JY-.03,2.55,'y',M.brass,'RB'); TP['R'+a[0]] = {node:a[0], p:V(a[1],JY+.08,2.55), v:'jb'}; });
const rs = cyl(bench,.17,.2,-.375,JY-.07,3.0,'y',mat(0x2f8f3c),'RB'), rp = cyl(bench,.17,.2,.375,JY-.07,3.0,'y',mat(0xc2221c),'RB');
[[ '起动（常开）',-.375],['停止（常闭）',.375]].forEach(a=>{ const l = label(bench,a[0],.7,.15,a[1],JY-.155,3.21,{bg:'#f0ede0'}); l.rotation.x = -Math.PI/2; });
[[-.75,-.45],[0,-.3],[0,.3],[.75,.45]].forEach(a=>tube(bench,[V(a[0],JY-.1,2.55),V((a[0]+a[1])/2,JY-.08,2.75),V(a[1],JY-.13,2.95)],.028,M.copper));
bench.visible = false; const userW = new T.Group(); bench.add(userW);

/* 地面 */
const conc = canvasTex(512,512,(g,w,h)=>{ g.fillStyle = '#8c887e'; g.fillRect(0,0,w,h); for(let i=0;i<9000;i++){ const v = 110+rnd()*55|0; g.fillStyle = 'rgba('+v+','+(v-3)+','+(v-10)+',.35)'; g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2); } for(let i=0;i<14;i++){ g.fillStyle = 'rgba(70,66,58,.12)'; g.beginPath(); g.ellipse(rnd()*w,rnd()*h,20+rnd()*60,10+rnd()*30,rnd()*3,0,7); g.fill(); } }); conc.wrapS = conc.wrapT = T.RepeatWrapping; conc.repeat.set(6,6);
const floor = new T.Mesh(new T.PlaneGeometry(60,60), new T.MeshStandardMaterial({map:conc, roughness:.95, bumpMap:noise, bumpScale:1})); floor.rotation.x = -Math.PI/2; floor.position.y = -3.06; floor.receiveShadow = true; scene.add(floor); scene.fog = new T.Fog(0x9b978c, 18, 40);

/* ── 视图、动画 ── */
const VIEWS = { out:{t:[.15,.1,0], d:[7.5,3.1,11.5], door:0, lid:0, shell:1}, in:{t:[0,-.32,0], d:[0,.2,7.3], door:1, lid:0, shell:1}, back:{t:[0,0,0], d:[1.5,1.0,-7.0], door:0, lid:0, shell:0}, jb:{t:[0,JY,1.05], d:[0,8.9,1.7], door:0, lid:1, shell:1}, ctl:{t:[2.5,.3,.1], d:[5.6,1.2,4.2], door:0, lid:0, shell:1} };
let zm = 1, ox = .5, oy = .5, pitch = 0, full = false, view = 'out', yaw = 0, W = 1, H = 1, dirty = true, anim = null, qs = 0, qsT = 0, kmP = 0, kmT = 0, zjT = 0, zjP = 0, slow = false, kP = 0, kT = 0; const fP = [0,0], fT = [0,0];
const cur = {t:V(0,0,0), d:V(1,1,1), door:0, lid:0};
function apply(){ const c = Math.cos(yaw), s = Math.sin(yaw), d = cur.d; const k = Math.max(1, .98/(W/H));
  cam.position.set(cur.t.x+(d.x*c+d.z*s)*k, cur.t.y+d.y*k, cur.t.z+(d.z*c-d.x*s)*k); cam.up.set(0, 1, view==='jb'?-.6:0); if(pitch){ const v = cam.position.clone().sub(cur.t), ax = V(v.z,0,-v.x).normalize(); v.applyAxisAngle(ax, pitch); cam.position.copy(cur.t).add(v); cam.position.y = Math.max(cam.position.y, -2.6); }
  cam.lookAt(cur.t); cam.updateMatrixWorld(); const hw = .5/zm; ox = Math.max(hw, Math.min(1-hw, ox)); oy = Math.max(hw, Math.min(1-hw, oy));
  if(zm>1) cam.setViewOffset(W, H, (ox-hw)*W, (oy-hw)*H, W/zm, H/zm); else cam.clearViewOffset();
  hinge.rotation.y = -cur.door*2.25; hinge.visible = cur.door<.97; lid.visible = cur.lid<.5; lid.position.y = cur.lid*3; lever.rotation.x = 1.35-qs*2.1; arm.position.y = -kmP*.05; zjPush.position.z = .51-zjP*.045; kNub.rotation.y = kP-.5; FT.forEach((g,i)=>{ g.position.z = fP[i]*1.1; g.visible = fP[i]<.97; }); }
function setView(v, instant){ view = v; yaw = pitch = 0; zm = 1; ox = oy = .5; touch(); const a = VIEWS[v], sh = !!a.shell; shell.visible = jbox.visible = cables.visible = sh; if(v!=='jb') bench.visible = false;
  anim = {t0:performance.now(), f:{t:cur.t.clone(), d:cur.d.clone(), door:cur.door, lid:cur.lid}, a:a}; if(instant){ anim.t0 -= 5000; } dirty = true; }
function tick(now){ requestAnimationFrame(tick);
  if(anim){ let k = Math.min(1,(now-anim.t0)/750); const e = k*k*(3-2*k), f = anim.f, a = anim.a; cur.t.lerpVectors(f.t, V(...a.t), e); cur.d.lerpVectors(f.d, V(...a.d), e); cur.door = f.door+(a.door-f.door)*e; cur.lid = f.lid+(a.lid-f.lid)*e; if(k>=1) anim = null; dirty = true; }
  [[()=>qs,v=>qs=v,qsT],[()=>kmP,v=>kmP=v,kmT,1],[()=>zjP,v=>zjP=v,zjT,1],[()=>kP,v=>kP=v,kT],[()=>fP[0],v=>fP[0]=v,fT[0]],[()=>fP[1],v=>fP[1]=v,fT[1]]].forEach(q=>{ const d = q[2]-q[0](); if(Math.abs(d)>.001){ q[1](q[0]()+Math.sign(d)*Math.min(Math.abs(d), slow&&q[3]?.035:.14)); dirty = true; } });
  if(!dirty || !W) return; dirty = false; apply(); R.render(scene, cam); opt.onFrame && opt.onFrame(); }
function size(){ const r = host.getBoundingClientRect(); if(!r.width) return; W = r.width; H = r.height; R.setSize(W, H, false); cam.aspect = W/H; cam.updateProjectionMatrix(); dirty = true; }
new ResizeObserver(size).observe(host); size();
R.domElement.addEventListener('webglcontextrestored', ()=>{ env(); dirty = true; });
document.addEventListener('visibilitychange', ()=>{ dirty = true; });
/* 左右拖转一点；点＝选零件 */
const ray = new T.Raycaster(); let dn = null, pressF = null;
const el = R.domElement; el.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
function touch(){ el.style.touchAction = full||zm>1 ? 'none' : 'pan-y'; opt.onZoom && opt.onZoom(zm); }
/* 以屏幕上一点为中心缩放（fx,fy 是 0~1） */
function zoomAt(z, fx, fy){ z = Math.max(1, Math.min(5, z)); const px = ox+(fx-.5)/zm, py = oy+(fy-.5)/zm; zm = z; ox = px-(fx-.5)/z; oy = py-(fy-.5)/z; dirty = true; touch(); }
const ps = new Map(); let pin = null;
const two = ()=>{ const a = [...ps.values()], r = el.getBoundingClientRect(); return {d:Math.hypot(a[0].x-a[1].x, a[0].y-a[1].y)||1, x:((a[0].x+a[1].x)/2-r.left)/r.width, y:((a[0].y+a[1].y)/2-r.top)/r.height}; };
/* 上手按：按在手把、按钮上时不转视角，交给页面 onPress(零件, 按下/松开) */
function hitAt(e){ const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1, 1-(e.clientY-r.top)/r.height*2), cam); return ray.intersectObject(root, true).find(q=>vis(q.object)); }
function unpress(id){ if(!dn || !dn.press || dn.id!==id) return false; const k = dn.press; dn = null; opt.onPress && opt.onPress(k, false); return true; }
el.addEventListener('pointerdown', e=>{ if(dn && dn.press) return; ps.set(e.pointerId, {x:e.clientX, y:e.clientY}); try{ el.setPointerCapture(e.pointerId); }catch(_){} if(ps.size===2){ pin = two(); if(dn) dn.mv = 99; return; } dn = {x:e.clientX, y:e.clientY, yaw:yaw, pitch:pitch, ox:ox, oy:oy, mv:0, id:e.pointerId};
  if(pressF){ const h = hitAt(e); let k = h && h.object.userData.part; if(k==='SB1'||k==='SB2') k = h.point.y>.62?'SB1':'SB2'; if(k && pressF(k)){ dn.press = k; opt.onPress && opt.onPress(k, true); } } });
el.addEventListener('pointermove', e=>{ if(ps.has(e.pointerId)) ps.set(e.pointerId, {x:e.clientX, y:e.clientY});
  if(ps.size===2 && pin){ const t = two(); ox -= (t.x-pin.x)/zm; oy -= (t.y-pin.y)/zm; zoomAt(zm*t.d/pin.d, t.x, t.y); pin = t; return; }
  if(!dn || pin || dn.press) return; const dx = e.clientX-dn.x, dy = e.clientY-dn.y; dn.mv = Math.max(dn.mv, Math.abs(dx), full||zm>1?Math.abs(dy):0);
  if(zm>1){ if(dn.mv>6){ ox = dn.ox-dx/W/zm; oy = dn.oy-dy/H/zm; dirty = true; } return; }
  if(dn.mv>6 && view!=='jb'){ if(full){ const P = view==='out'?.75:.4; pitch = Math.max(-P, Math.min(view==='out'?.3:P, dn.pitch-dy*.006)); } const L = view==='out'?3.1:.55; yaw = Math.max(-L, Math.min(L, dn.yaw-dx*.008)); dirty = true; } });
function vis(o){ while(o){ if(!o.visible) return false; o = o.parent; } return true; }
el.addEventListener('pointerup', e=>{ ps.delete(e.pointerId); if(unpress(e.pointerId)) return; if(dn && dn.press) return; if(pin){ if(!ps.size) pin = null; dn = null; return; } if(dn && dn.mv<=6 && Math.abs(e.clientY-dn.y)<8){ const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1, 1-(e.clientY-r.top)/r.height*2), cam);
  const h = ray.intersectObject(root, true).find(q=>vis(q.object)); if(h && h.object.userData.part) opt.onPick && opt.onPick(h.object.userData.part); } dn = null; });
el.addEventListener('pointercancel', e=>{ ps.delete(e.pointerId); if(unpress(e.pointerId)) return; if(dn && dn.press) return; if(!ps.size) pin = null; dn = null; });
/* 选中：零件发亮 */
let hiM = [], hiT = 0; function highlight(keys){ clearTimeout(hiT); hiM.forEach(a=>{ a[0].material = a[1]; }); hiM = []; keys = (keys||[]).filter(k=>k!=='DRUM'&&k!=='DOOR'&&k!=='PLATE'); if(keys.length) hiT = setTimeout(()=>highlight(), 1300); root.traverse(o=>{ if(o.isMesh && keys.includes(o.userData.part)){ hiM.push([o,o.material]); const m = o.material.clone(); m.emissive = new T.Color(0xffe070); m.emissiveIntensity = .5; if(m.map) m.emissiveMap = m.map; o.material = m; } }); dirty = true; }
function project(p){ const q = p.clone().project(cam); return {x:(q.x+1)/2*W, y:(1-q.y)/2*H}; }
requestAnimationFrame(tick); setView('out', true);
return {
  el:el, setPress:f=>{ pressF = f; }, setView:setView, view:()=>view, moving:()=>!!anim, highlight:highlight, resize:size, zoom:f=>zoomAt(zm*f, .5, .5), setFull:b=>{ full = b; if(!b){ zm = 1; pitch = 0; } touch(); size(); },
  points:()=>Object.keys(TP).filter(k=>TP[k].v===view && (!/^R/.test(k)||bench.visible)).map(k=>Object.assign({k:k, node:TP[k].node}, project(TP[k].p))),
  at:(x,y,z)=>project(V(x,y,z)),
  set(s){ if('slow' in s) slow = s.slow; if('far' in s) kT = s.far?1:0; if('fu' in s) s.fu.forEach((b,i)=>{ fT[i] = b?0:1; }); if('qs' in s) qsT = s.qs?1:0; if('km' in s) kmT = s.km?1:0; if('zj' in s) zjT = s.zj?1:0;
    if('led' in s){ led.color.set(s.led==='red'?0xff3020:s.led==='green'?0x30e060:0x331111); led.emissive.set(s.led==='red'?0xff2010:s.led==='green'?0x18c040:0); led.emissiveIntensity = 1.6; }
    if('sb1' in s) btn1.position.x = s.sb1?2.54:2.6; if('sb2' in s) btn2.position.x = s.sb2?2.54:2.6; if('rs' in s) rs.position.y = JY-(s.rs?.12:.07); if('rp' in s) rp.position.y = JY-(s.rp?.12:.07);
    if('link' in s) link.visible = s.link; if('linkLoose' in s){ link.position.y = s.linkLoose?.09:0; link.rotation.z = s.linkLoose?.05:0; } if('load' in s) loadW.visible = s.load; if('bench' in s) bench.visible = s.bench; dirty = true; },
  wire(list){ while(userW.children.length){ const c = userW.children[0]; c.geometry.dispose(); userW.remove(c); } list.forEach((w,i)=>{ const a = TP[w[0]].p, b = TP[w[1]].p, m = [M.red,M.sleeveB,M.w3][i%3]; tube(userW,[a.clone(),V(a.x,a.y+.1,a.z+.25),V((a.x+b.x)/2,JY+.45,(a.z+b.z)/2),V(b.x,b.y+.1,b.z-.25),b.clone()],.05,m); }); dirty = true; }
};
}
