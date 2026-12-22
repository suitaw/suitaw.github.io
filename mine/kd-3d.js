/* 馈电开关 3D：程序建模，布局照厂家说明书的文字（上面接线腔、下面主腔、前门带显示、右侧手把和合分闸按钮），不是某一台的实测尺寸。
   createKD(host,{onPick}) → {set(state), look(name), at(key)}；state 由 m12.js 管 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createKD(host, opt){
  const rd = new THREE.WebGLRenderer({antialias:true});
  rd.setPixelRatio(Math.min(devicePixelRatio, 3)); rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.05;
  rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; host.append(rd.domElement);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xb9b4a6);
  const pm = new THREE.PMREMGenerator(rd); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .55;
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 30), oc = new OrbitControls(cam, rd.domElement);
  oc.enableDamping = true; oc.minDistance = 1.2; oc.maxDistance = 7; oc.maxPolarAngle = 1.75;
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.3); sun.position.set(-1.6, 3.4, 3); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera, {left:-1.8,right:1.8,top:2,bottom:-1.2}); sun.shadow.bias = -.0006; sun.shadow.normalBias = .01; sc.add(sun);

  const M = function(c, r, m, o){ return new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:r, metalness:m}, o)); };
  const paint = M(0x3f6f86,.5,.25), paint2 = M(0x35606f,.55,.25), steel = M(0x9a9da0,.35,.85), dark = M(0x26282b,.6,.2), white = M(0xeeeae0,.28,0), board = M(0x2f5a43,.6,.1),
    inner = M(0xb8b3a4,.7,.1), red = M(0xb3271e,.4,.1), green = M(0x2f7d3b,.4,.1), yellow = M(0xd9a514,.45,.1), coil = M(0x9a5a2c,.45,.5), rubber = M(0x1d1e20,.75,0);
  /* 三个带电区：进线侧 / 出线侧 / 控制电源。各用自己的材质，通电就发光 */
  /* 没电时是灰色（当作镀锡），不能用铜色：铜色和「有电发橙光」分不清 */
  const live = {in:M(0x85888a,.4,.8), out:M(0x85888a,.4,.8), ctl:M(0x85888a,.45,.7)};
  Object.values(live).forEach(function(m){ m.emissive.set(0xff5a00); m.emissiveIntensity = 0; });

  const root = new THREE.Group(); sc.add(root); const pick = [];
  function add(geo, mat, x, y, z, k, par){ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; if(k){ m.userData.k = k; pick.push(m); } (par||root).add(m); return m; }
  const box = function(w,h,d,r){ return r ? new RoundedBoxGeometry(w,h,d,3,r) : new THREE.BoxGeometry(w,h,d); };
  const cyl = function(r,h,n){ return new THREE.CylinderGeometry(r,r,h,n||28); };
  function tube(pts, r, mat, k){ const c = new THREE.CatmullRomCurve3(pts.map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); }), false, 'catmullrom', .15); return add(new THREE.TubeGeometry(c, 40, r, 10), mat, 0,0,0, k); }
  function label(text, w, h, x, y, z, par, o){ o = o||{}; const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512*h/w); const g = c.getContext('2d');
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({map:t, transparent:true, toneMapped:false})); m.position.set(x,y,z); (par||root).add(m);
    m.userData.draw = function(s){ g.clearRect(0,0,c.width,c.height); if(o.bg){ g.fillStyle = o.bg; g.fillRect(0,0,c.width,c.height); } g.fillStyle = o.fg||'#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const L = s.split('\n'); let f = Math.min(c.height/L.length*.72, 200); g.font = '700 '+f+'px system-ui,sans-serif'; const mw = Math.max.apply(0,L.map(function(l){ return g.measureText(l).width; })); if(mw > 480){ f *= 480/mw; g.font = '700 '+f+'px system-ui,sans-serif'; }
      L.forEach(function(l,i){ g.fillText(l, 256, c.height*(i+.5)/L.length); }); t.needsUpdate = true; };
    m.userData.draw(text); return m; }

  /* 地面、底撬 */
  const fl = add(new THREE.CircleGeometry(3.2,48), M(0x8d8676,.95,0), 0,-.12,0); fl.rotation.x = -Math.PI/2;
  [-.42,.42].forEach(function(x){ add(box(.09,.1,.95,.02), dark, x,-.07,0); });
  /* 主腔：五块板围成，前面开口 */
  add(box(1.2,1,.04), paint, 0,.5,-.4,'box'); add(box(.04,1,.78), paint, -.58,.5,-.01,'box'); add(box(.04,1,.78), paint, .58,.5,-.01,'box'); add(box(1.2,.04,.78), paint, 0,.0,-.01,'box'); add(box(1.2,.04,.78), paint, 0,.98,-.01,'box');
  add(box(1.1,.92,.01), inner, 0,.5,-.37,'box');
  /* 接线腔 */
  add(box(1.1,.32,.03), paint, 0,1.16,-.3,'jb'); [-1,1].forEach(function(s){ add(box(.03,.32,.52), paint, s*.55,1.16,-.05,'jb'); }); add(box(1.13,.03,.55), paint, 0,1.33,-.05,'jb');
  const lid = new THREE.Group(); root.add(lid); add(box(1.13,.33,.03,.01), paint2, 0,1.16,.225,'jb',lid);
  for(let i=0;i<6;i++) [1.03,1.29].forEach(function(y){ const b = add(cyl(.018,.02,6), steel, -.5+i*.2,y,.247,'jb',lid); b.rotation.x = Math.PI/2; });
  label('严禁带电开盖',.46,.1,0,1.16,.243,lid,{fg:'#ffd23c'});
  /* 进出线：左进右出，三相各一根 */
  [-1,1].forEach(function(s){ const m = s<0?live.in:live.out, k = s<0?'in':'out';
    const g = add(new THREE.CylinderGeometry(.085,.06,.14,28), steel, s*.62,1.16,-.05,k); g.rotation.z = s*Math.PI/2*-1;
    tube([[s*.66,1.16,-.05],[s*.9,1.14,-.05],[s*1.12,.8,-.02],[s*1.2,.2,.02],[s*1.35,-.06,.1],[s*1.9,-.07,.2]], .048, rubber, k);
    for(let i=0;i<3;i++){ const x = s*(.16+i*.13);
      add(cyl(.036,.11,24), white, x,1.07,-.05,k); add(cyl(.016,.09,12), m, x,1.15,-.05,k);
      const hy = 1.285-i*.03, hz = -.05+(i-1)*.05; tube([[s*.6,1.16+(1-i)*.03,hz],[s*.5,hy,hz],[x+s*.03,hy,hz],[x,hy-.03,-.05+(i-1)*.02],[x,1.18,-.05]], .011, m, k); } });
  /* 真空断路器：三只白瓷管，上端接进线、下端接出线 */
  add(box(.82,.46,.05,.01), dark, -.08,.72,-.2,'qf');
  const rods = [];
  for(let i=0;i<3;i++){ const x = -.34+i*.26;
    add(cyl(.062,.2,32), white, x,.74,-.1,'qf'); [.655,.825].forEach(function(y){ add(cyl(.066,.02,32), steel, x,y,-.1,'qf'); });
    add(box(.05,.09,.03), live.in, x,.88,-.1,'top'); add(box(.05,.07,.03), live.out, x,.6,-.1,'qf');
    const bx = -.42+i*.13, tz = -.1+(i-1)*.055; tube([[bx,1.02,-.05],[bx,.965,tz],[x,.945,tz],[x,.9,-.1]], .012, live.in, 'top');
    tube([[x,.58,-.1],[x,.55,-.15-(2-i)*.05],[.38+(2-i)*.055,.5+i*.035,-.15-(2-i)*.05],[.4+(2-i)*.055,.88,-.15-(2-i)*.05],[.42-i*.13,.955,-.12+i*.04],[.42-i*.13,1.02,-.05]], .011, live.out, 'out');
    rods.push(add(cyl(.014,.05,12), steel, x,.535,-.1,'qf')); }
  const bar = add(box(.7,.025,.04), yellow, -.08,.505,-.1,'qf');
  /* 控制部分 */
  add(box(.2,.17,.15,.008), dark, -.38,.13,-.16,'tc'); [-.43,-.33].forEach(function(x){ add(cyl(.045,.13), coil, x,.13,-.08,'tc'); });
  add(box(.09,.012,.012), live.ctl, -.38,.225,-.08,'tc');
  add(box(.42,.27,.02), board, .0,.24,-.12,'pcb'); for(let i=0;i<4;i++) add(box(.065,.075,.05,.005), i<2?M(0xd8d2c0,.5,0):dark, -.14+i*.093,.3,-.09,'pcb'); for(let i=0;i<8;i++) add(box(.03,.03,.03), green, -.15+i*.043,.15,-.1,'pcb');
  for(let i=0;i<3;i++){ add(cyl(.021,.1,20), white, .33+i*.065,.2,-.1,'fu'); [.145,.255].forEach(function(y){ add(cyl(.024,.018,20), live.ctl, .33+i*.065,y,-.1,'fu'); }); }
  tube([[-.38,.23,-.08],[-.3,.42,-.05],[.2,.43,-.05],[.39,.38,-.06],[.39,.26,-.1]], .008, live.ctl, 'fu');
  /* 右侧：手把、闭锁杆、合分闸按钮 */
  const plate = add(cyl(.085,.02), steel, .61,.62,-.1,'sa'); plate.rotation.z = Math.PI/2;
  const hd = new THREE.Group(); hd.position.set(.635,.62,-.1); root.add(hd); add(cyl(.03,.05), dark, 0,0,0,'sa',hd).rotation.z = Math.PI/2; add(box(.03,.24,.045,.012), red, .02,.09,0,'sa',hd);
  const rod = add(cyl(.017,.14,16), yellow, .66,.62,.09,'rod'); rod.rotation.z = Math.PI/2;
  add(box(.03,.24,.12,.01), dark, .612,.28,.05,'on');
  const on = add(cyl(.032,.035), green, .64,.34,.05,'on'), off = add(cyl(.032,.035), red, .64,.23,.05,'off'); on.rotation.z = off.rotation.z = Math.PI/2;
  /* 前门：左边铰链 */
  const door = new THREE.Group(); door.position.set(-.58,.5,.4); root.add(door);
  add(box(1.18,1,.05,.02), paint2, .59,0,0,'door',door); add(box(1.0,.82,.02,.01), paint, .59,0,.03,'door',door);
  [-.36,.36].forEach(function(y){ add(cyl(.03,.12), steel, -.01,y,0,'door',door); });
  add(box(.5,.24,.02,.008), dark, .59,.2,.045,'lcd',door);
  const lcd = label('无显示',.44,.18,.59,.2,.057,door,{bg:'#1c2a1f',fg:'#9dff8a'}); lcd.userData.k = 'lcd'; pick.push(lcd);
  [['rst',yellow,.4,'复位'],['trip',dark,.59,'过流试验'],['leak',red,.78,'漏电试验']].forEach(function(b){ const c = add(cyl(.036,.04), b[1], b[2],-.05,.055,b[0],door); c.rotation.x = Math.PI/2; label(b[3],.17,.045,b[2],-.125,.043,door); });
  label('馈 电 开 关',.5,.1,.59,-.27,.043,door);
  const PE = add(cyl(.022,.03,6), steel, -.5,.04,.43,'pe'); PE.rotation.x = Math.PI/2; tube([[-.5,.04,.44],[-.55,-.04,.52],[-.8,-.1,.6],[-1.1,-.11,.6]], .013, green, 'pe');

  const VIEW = {front:[[1.15,1.45,3.55],[0,.55,0]], inside:[[.45,.95,2.75],[0,.62,-.1]], side:[[3.0,1.15,1.6],[.2,.55,0]], top:[[-.35,1.95,2.0],[0,1.05,-.05]]};
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let tgt = null, S = {}, dA = 0, hA = 0, rX = 0, need = 30, sel = null, down = null;
  function look(n){ const v = VIEW[n], k = Math.max(1, .82/cam.aspect); tgt = {p:new THREE.Vector3(v[0][0]-v[1][0],v[0][1]-v[1][1],v[0][2]-v[1][2]).multiplyScalar(k).add(new THREE.Vector3(v[1][0],v[1][1],v[1][2])), t:new THREE.Vector3(v[1][0],v[1][1],v[1][2])}; need = 60; }
  function size(){ const w = host.clientWidth, h = host.clientHeight; if(!w||!h) return; rd.setSize(w,h); cam.aspect = w/h; cam.updateProjectionMatrix(); need = 10; }
  new ResizeObserver(size).observe(host); size(); look('front'); cam.position.copy(tgt.p); oc.target.copy(tgt.t); tgt = null;
  oc.addEventListener('change', function(){ need = Math.max(need,3); }); oc.addEventListener('start', function(){ tgt = null; });
  const el = rd.domElement;
  el.addEventListener('pointerdown', function(e){ down = [e.clientX,e.clientY,performance.now()]; });
  el.addEventListener('pointerup', function(e){ if(!down || Math.hypot(e.clientX-down[0],e.clientY-down[1])>9 || performance.now()-down[2]>600) return;
    const r = el.getBoundingClientRect(); v2.set((e.clientX-r.left)/r.width*2-1, 1-(e.clientY-r.top)/r.height*2); ray.setFromCamera(v2,cam);
    const h = ray.intersectObjects(pick.filter(function(m){ return !(S.open && lid.children.indexOf(m)>=0); }), false)[0]; if(h) opt.onPick(h.object.userData.k); });
  const hot = new THREE.Box3Helper(new THREE.Box3(), 0xffd23c); hot.visible = false; sc.add(hot);
  function mark(k){ sel = k; need = 6; }
  function ease(a,b){ return Math.abs(b-a)<.002 ? b : a+(b-a)*.16; }
  rd.setAnimationLoop(function(){
    const d0 = dA, h0 = hA, r0 = rX; dA = ease(dA, S.open?-1.95:0); hA = ease(hA, S.sa?0:.95); rX = ease(rX, S.rod?0:.05);
    if(d0!==dA||h0!==hA||r0!==rX) need = Math.max(need,3);
    if(tgt){ cam.position.lerp(tgt.p,.13); oc.target.lerp(tgt.t,.13); if(cam.position.distanceTo(tgt.p)<.01) tgt = null; need = Math.max(need,3); }
    oc.update(); if(need<=0) return; need--;
    door.rotation.y = dA; hd.rotation.x = hA; rod.position.x = .645+rX; lid.visible = !S.open;
    const c = S.qf ? .018 : 0; bar.position.y = .505+c; rods.forEach(function(r){ r.position.y = .535+c; });
    live.in.emissiveIntensity = S.up?1.1:0; live.out.emissiveIntensity = S.up&&S.qf?1.1:0; live.ctl.emissiveIntensity = S.up&&S.sa?1.1:0;
    hot.visible = false; if(sel){ const b = new THREE.Box3(); pick.forEach(function(m){ if(m.userData.k===sel && !(sel==='jb'&&S.open)){ b.expandByObject(m); } }); if(!b.isEmpty() && sel!=='in' && sel!=='out' && sel!=='pe'){ hot.box.copy(b.expandByScalar(.01)); hot.visible = true; } }
    rd.render(sc,cam); });
  return { look:look, mark:mark,
    set:function(s){ S = s; lcd.userData.draw(s.lcd); need = Math.max(need,20); },
    at:function(k){ root.updateMatrixWorld(true); const m = pick.filter(function(p){ return p.userData.k===k; }).pop(), p = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()).project(cam), r = el.getBoundingClientRect(); return {x:r.left+(p.x+1)/2*r.width, y:r.top+(1-p.y)/2*r.height}; } };
}
