/* 潜水泵 3D（剖开）：上电机、中间油室和机械密封、下面叶轮和滤网，按 BQS 说明书的文字画，不是实测尺寸。
   createPump(host,{onPick}) → {set({run,rev,cut}), look(name), at(key)} */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function createPump(host, opt){
  const rd = new THREE.WebGLRenderer({antialias:true}); rd.setPixelRatio(Math.min(devicePixelRatio,3)); rd.toneMapping = THREE.ACESFilmicToneMapping; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; host.append(rd.domElement);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xb9b4a6); const pm = new THREE.PMREMGenerator(rd); sc.environment = pm.fromScene(new RoomEnvironment(),.04).texture; sc.environmentIntensity = .6;
  const cam = new THREE.PerspectiveCamera(32,1,.1,30), oc = new OrbitControls(cam, rd.domElement); oc.enableDamping = true; oc.minDistance = 1.2; oc.maxDistance = 8;
  const sun = new THREE.DirectionalLight(0xfff1dc,2.4); sun.position.set(1.6,3.2,3.2); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-1.5,right:1.5,top:2,bottom:-1}); sun.shadow.normalBias = .012; sc.add(sun);
  const M = function(c,r,m,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o)); };
  const paint = M(0x3f6f86,.5,.3), iron = M(0x5b6166,.55,.6), steel = M(0xaeb2b5,.3,.9), cu = M(0xb8652c,.4,.7), lam = M(0x7d8388,.45,.7), rot = M(0x8f979d,.4,.8), brg = M(0xd6d9db,.2,1), oil = M(0xd9a514,.2,.1,{transparent:true,opacity:.55}), seal = M(0xc0392b,.4,.2), rub = M(0x1d1e20,.8,0), imp = M(0xd08a3a,.35,.75);
  const root = new THREE.Group(), spin = new THREE.Group(); sc.add(root); root.add(spin); const pick = [], shells = [];
  function add(g,m,x,y,z,k,p){ const o = new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; if(k){ o.userData.k = k; pick.push(o); } (p||root).add(o); return o; }
  /* 扇形圆筒：实心壁厚，切口朝镜头，切面能看见厚度 */
  const A0 = -20*Math.PI/180, AL = 250*Math.PI/180;
  function sector(ri,ro,h,full){ const s = new THREE.Shape(), a = full?0:A0, b = full?Math.PI*2:A0+AL; s.absarc(0,0,ro,a,b,false); if(full){ const q = new THREE.Path(); q.absarc(0,0,ri,0,Math.PI*2,true); s.holes.push(q); } else { s.lineTo(Math.cos(b)*ri,Math.sin(b)*ri); s.absarc(0,0,ri,b,a,true); s.closePath(); } const g = new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:48}); g.rotateX(-Math.PI/2); return g; }
  function shell(ri,ro,h,y,m,k){ const a = add(sector(ri,ro,h),m,0,y,0,k), f = add(sector(ri,ro,h,true),m,0,y,0,k); shells.push([a,f]); }
  const cyl = function(r,h,n){ return new THREE.CylinderGeometry(r,r,h,n||40); };
  add(new THREE.CircleGeometry(2.6,48),M(0x857d6c,.95,0),0,-.02,0).rotation.x = -Math.PI/2;
  /* 滤网 */
  add(cyl(.4,.03),iron,0,.015,0,'net'); for(let i=0;i<30;i++){ const a = i/30*Math.PI*2; add(cyl(.009,.2,8),steel,Math.cos(a)*.385,.13,Math.sin(a)*.385,'net'); }
  /* 蜗壳 + 出水管 */
  shell(.33,.42,.26,.23,paint,'vol'); shell(.12,.42,.03,.215,paint,'vol'); shell(.07,.42,.04,.48,paint,'vol');
  add(cyl(.085,.24),paint,-.47,.36,0,'out').rotation.z = Math.PI/2; const el = new THREE.CatmullRomCurve3([[-.56,.36,0],[-.7,.37,0],[-.76,.5,0],[-.76,.9,0],[-.76,2.05,0]].map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); })); add(new THREE.TubeGeometry(el,60,.075,20),M(0x2f4f6e,.6,0,{transparent:true,opacity:.42,depthWrite:false}),0,0,0,'out').castShadow = false;
  /* 叶轮 */
  add(cyl(.3,.025),imp,0,.43,0,'imp',spin); add(cyl(.075,.17),imp,0,.35,0,'imp',spin); for(let i=0;i<5;i++){ const c = new THREE.CatmullRomCurve3([0,1,2,3].map(function(j){ const a = i/5*Math.PI*2+j*.28, r = .08+j*.07; return new THREE.Vector3(Math.cos(a)*r,.345,Math.sin(a)*r); })), pts = c.getPoints(14); for(let j=0;j<13;j++){ const p = pts[j], q = pts[j+1], b = add(new THREE.BoxGeometry(p.distanceTo(q)*1.15,.15,.018),imp,(p.x+q.x)/2,.345,(p.z+q.z)/2,'imp',spin); b.rotation.y = -Math.atan2(q.z-p.z,q.x-p.x); } }
  /* 油室 + 机械密封 */
  shell(.26,.34,.26,.52,paint,'oilr'); shell(.07,.34,.035,.78,paint,'oilr'); add(sector(.09,.255,.15),oil,0,.525,0,'oil').castShadow = false;
  [[.54,.05],[.70,.05]].forEach(function(s){ add(cyl(.085,.028),seal,0,s[0],0,'seal',spin); add(cyl(.075,.02),steel,0,s[0]+.026,0,'seal'); }); for(let i=0;i<4;i++){ const t = add(new THREE.TorusGeometry(.066,.007,8,30),steel,0,.59+i*.026,0,'seal',spin); t.rotation.x = Math.PI/2; }
  /* 电机 */
  shell(.35,.4,.84,.8,paint,'mot'); shell(.075,.4,.03,.8,paint,'mot'); /* 上下轴承座，不然轴承是悬着的 */ add(sector(.12,.19,.09),iron,0,.82,0,'brg'); add(sector(.12,.19,.1),iron,0,1.545,0,'brg'); shell(0.001,.4,.05,1.64,paint,'mot'); shells[shells.length-1][0].geometry = sector(.001,.4,.05); add(sector(.205,.345,.42),lam,0,.99,0,'sta');
  [.93,1.45].forEach(function(y){ const t = add(new THREE.TorusGeometry(.275,.052,14,60,AL),cu,0,y,0,'coil'); t.rotation.set(-Math.PI/2,0,A0); });
  add(cyl(.19,.44),rot,0,1.2,0,'rot',spin); for(let i=0;i<14;i++){ const a = i/14*Math.PI*2; add(cyl(.013,.445,8),cu,Math.cos(a)*.186,1.2,Math.sin(a)*.186,'rot',spin); }
  add(cyl(.045,1.36),steel,0,.98,0,'sh',spin); [.86,1.58].forEach(function(y){ add(sector(.085,.12,.05),brg,0,y-.025,0,'brg'); add(cyl(.06,.05),brg,0,y,0,'brg',spin); for(let i=0;i<9;i++){ const a = i/9*Math.PI*2; add(new THREE.SphereGeometry(.0155,12,10),steel,Math.cos(a)*.0725,y,Math.sin(a)*.0725,'brg',spin); } });
  add(cyl(.02,.07,12),M(0xf2f0e3,.5,0),.12,1.4,.12,'rot',spin);
  /* 提环、电缆 */
  const ring = add(new THREE.TorusGeometry(.2,.022,14,40,Math.PI),steel,0,1.69,0,'ring'); [-.2,.2].forEach(function(x){ add(cyl(.024,.06),steel,x,1.7,0,'ring'); });
  add(cyl(.05,.09),iron,.0,1.72,-.24,'cab'); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,1.72,-.24],[.02,1.9,-.26],[.2,2.05,-.34],[.7,2.02,-.45],[1.3,1.5,-.6],[1.5,.05,-.6],[2.2,.03,-.4]].map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); })),70,.032,12),rub,0,0,0,'cab');
  /* 水滴：滤网进 → 叶轮 → 出水管 */
  const wp = new THREE.CatmullRomCurve3([[.75,.1,.35],[.4,.12,.2],[.1,.16,.05],[.05,.3,0],[-.2,.35,.12],[-.4,.36,.05],[-.6,.36,0],[-.74,.45,0],[-.76,.9,0],[-.76,2.05,0]].map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); })), wm = M(0x3a9be0,.15,0,{emissive:0x0d4f86,emissiveIntensity:.5}), wd = [];
  for(let i=0;i<46;i++){ const d = add(new THREE.SphereGeometry(.024,10,8),wm,0,0,0); d.castShadow = false; d.userData.o = [(Math.sin(i*12.9)*.5)*.09,(Math.sin(i*78.2)*.5)*.05,(Math.sin(i*37.7)*.5)*.09]; wd.push(d); }
  const V = {all:[[2.0,1.75,4.6],[0,.98,0]],motor:[[1.0,1.5,2.7],[0,1.22,0]],seal:[[.65,.95,1.75],[0,.66,0]],imp:[[.7,.62,2.0],[-.05,.34,0]]};
  let tgt = null, S = {run:false,rev:false,cut:true}, sp = 0, ph = 0, need = 40, down = null, lt = performance.now(); const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function look(n){ const v = V[n], k = Math.max(1,.85/cam.aspect); const t = new THREE.Vector3().fromArray(v[1]); tgt = {t:t,p:new THREE.Vector3().fromArray(v[0]).sub(t).multiplyScalar(k).add(t)}; need = 60; }
  function size(){ const w = host.clientWidth, h = host.clientHeight; if(!w||!h) return; rd.setSize(w,h); cam.aspect = w/h; cam.updateProjectionMatrix(); need = 10; } new ResizeObserver(size).observe(host); size(); look('all'); cam.position.copy(tgt.p); oc.target.copy(tgt.t); tgt = null;
  oc.addEventListener('change',function(){ need = Math.max(need,3); }); oc.addEventListener('start',function(){ tgt = null; });
  const E = rd.domElement; E.addEventListener('pointerdown',function(e){ down = [e.clientX,e.clientY,performance.now()]; });
  E.addEventListener('pointerup',function(e){ if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>9||performance.now()-down[2]>600) return; const r = E.getBoundingClientRect(); v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); ray.setFromCamera(v2,cam); const h = ray.intersectObjects(pick.filter(function(m){ return m.visible; }),false)[0]; if(h) opt.onPick(h.object.userData.k); });
  function apply(){ shells.forEach(function(s){ s[0].visible = S.cut; s[1].visible = !S.cut; }); need = Math.max(need,20); } apply();
  rd.setAnimationLoop(function(t){ const dt = Math.min(.05,(t-lt)/1000); lt = t; sp += ((S.run?(S.rev?-7:7):0)-sp)*Math.min(1,dt*2.2); if(Math.abs(sp)>.02) need = 3;
    if(tgt){ cam.position.lerp(tgt.p,.13); oc.target.lerp(tgt.t,.13); if(cam.position.distanceTo(tgt.p)<.01) tgt = null; need = Math.max(need,3); } oc.update(); if(need<=0) return; need--;
    spin.rotation.y -= sp*dt; const fl = S.rev?.22:1; ph += Math.abs(sp)*dt*.045*fl; const n = Math.abs(sp)<.4?0:S.rev?12:46;
    wd.forEach(function(d,i){ d.visible = i<n; if(!d.visible) return; let u = (ph+i/n)%1; if(S.rev) u *= .82; wp.getPoint(u,d.position); const o = d.userData.o; d.position.x += o[0]; d.position.y += u<.15||u>.75?o[1]:0; d.position.z += o[2]; }); rd.render(sc,cam); });
  return { look:look, set:function(s){ S = s; apply(); }, at:function(k){ const m = pick.filter(function(p){ return p.userData.k===k&&p.visible; }).pop(), p = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()).project(cam), r = E.getBoundingClientRect(); return {x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height}; } };
}
