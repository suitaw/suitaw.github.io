/* 局扇 3D：一条掘进巷道剖开，左边是新鲜风，右边是掘进面；炮烟浓淡跟着局扇走。示意，不是实测尺寸。
   createFan(host,{onPick}) → {set({run,rev,torn,cut}), look(name), at(key), smoke()} */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function createFan(host, opt){
  const rd = new THREE.WebGLRenderer({antialias:true}); rd.setPixelRatio(Math.min(devicePixelRatio,3)); rd.toneMapping = THREE.ACESFilmicToneMapping; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; host.append(rd.domElement);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x8f897b); const pm = new THREE.PMREMGenerator(rd); sc.environment = pm.fromScene(new RoomEnvironment(),.04).texture; sc.environmentIntensity = .5;
  const cam = new THREE.PerspectiveCamera(36,1,.1,40), oc = new OrbitControls(cam,rd.domElement); oc.enableDamping = true; oc.minDistance = 1.3; oc.maxDistance = 14; oc.maxPolarAngle = 1.6;
  const sun = new THREE.DirectionalLight(0xfff0d8,2.2); sun.position.set(-1.5,4.5,5); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-4,right:4,top:3,bottom:-2}); sun.shadow.normalBias = .015; sc.add(sun);
  const M = function(c,r,m,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o)); };
  const yel = M(0xd9a514,.5,.25), steel = M(0xa9adb0,.35,.85), dark = M(0x2a2c2f,.6,.3), blade = M(0x3f6f86,.4,.5), motor = M(0x4d6b52,.5,.3), rub = M(0x1d1e20,.8,0), duct = M(0xe0662a,.75,0,{transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false});
  const root = new THREE.Group(), pick = []; sc.add(root);
  function add(g,m,x,y,z,k,p){ const o = new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; if(k){ o.userData.k = k; pick.push(o); } (p||root).add(o); return o; }
  const cx = function(r1,r2,h,n,open){ const g = new THREE.CylinderGeometry(r1,r2,h,n||32,1,!!open); g.rotateZ(Math.PI/2); return g; };   /* 轴沿 x */
  /* 巷道：后半边拱壁 + 地面 + 掘进面，表面加起伏 */
  function rough(g,a){ const p = g.attributes.position, v = new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const n = Math.sin(v.x*7.1+v.y*3.3)*Math.sin(v.y*8.7+v.z*5.1)+.6*Math.sin(v.x*17+v.z*13)*Math.sin(v.y*19); p.setXYZ(i,v.x+n*a*.4,v.y+n*a,v.z+n*a); } g.computeVertexNormals(); return g; }
  const rock = M(0x7a7264,.95,0,{side:THREE.DoubleSide,flatShading:true}), sh = new THREE.PlaneGeometry(6,2.9,90,34), sp = sh.attributes.position;
  for(let i=0;i<sp.count;i++){ const x = sp.getX(i), u = sp.getY(i)/2.9+.5; let y, z; if(u<.38){ y = u/.38*1.15; z = -1.15; } else { const a = (u-.38)/.62*2.0; y = 1.15+Math.sin(a)*1.0; z = -Math.cos(a)*1.15; } sp.setXYZ(i,x,y,z); } rough(sh,.045); add(sh,rock,0,0,0,'wall').castShadow = false;
  const fl = rough(new THREE.PlaneGeometry(6,2.5,70,24).rotateX(-Math.PI/2),.018); add(fl,M(0x6a6152,1,0,{flatShading:true}),0,0,.1,'wall');
  const fg = new THREE.CircleGeometry(1.2,40,0,Math.PI*2); fg.scale(1,.95,1); fg.rotateY(-Math.PI/2); add(rough(fg,.06),M(0x5d564a,.95,0,{side:THREE.DoubleSide,flatShading:true}),2.98,1.08,.05,'face');
  for(let i=0;i<26;i++){ const s = .05+((i*37)%10)/80; add(new THREE.DodecahedronGeometry(s),rock,2.35+((i*53)%60)/100,s*.6,-.8+((i*71)%170)/100,'face').rotation.set(i,i*2,i*3); }
  /* 风机：外壳（可剖）、电机、叶轮、进风喇叭口 */
  const F = new THREE.Group(); F.position.set(-1.75,1.28,-.25); root.add(F); const spin = new THREE.Group(); spin.position.x = -.14; F.add(spin);
  function tubeS(ri,ro,h,full){ const s = new THREE.Shape(), a = full?0:.95, b = full?Math.PI*2:Math.PI*2-.55; s.absarc(0,0,ro,a,b,false); if(full){ const q = new THREE.Path(); q.absarc(0,0,ri,0,Math.PI*2,true); s.holes.push(q); } else { s.lineTo(Math.cos(b)*ri,Math.sin(b)*ri); s.absarc(0,0,ri,b,a,true); s.closePath(); } const g = new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:48}); g.rotateY(-Math.PI/2); g.translate(h/2,0,0); return g; }
  const cs = [add(tubeS(.29,.315,.85),yel,0,0,0,'case',F),add(tubeS(.29,.315,.85,true),yel,0,0,0,'case',F)];
  [-.42,.42].forEach(function(x){ add(new THREE.TorusGeometry(.318,.022,12,48).rotateY(Math.PI/2),yel,x,0,0,'case',F); });
  add(cx(.31,.42,.16,40,true),M(0xd9a514,.5,.25,{side:THREE.DoubleSide}),-.5,0,0,'inlet',F).rotation.y = Math.PI; for(let i=-4;i<=4;i++){ const h = Math.sqrt(.4*.4-Math.pow(i*.085,2)); add(new THREE.CylinderGeometry(.005,.005,h*2,6),steel,-.58,0,i*.085,'inlet',F); add(new THREE.CylinderGeometry(.005,.005,h*2,6).rotateX(Math.PI/2),steel,-.585,i*.085,0,'inlet',F); }
  add(cx(.13,.13,.4),motor,.14,0,0,'motor',F); for(let i=0;i<14;i++){ const a = i/14*Math.PI*2, b = add(new THREE.BoxGeometry(.36,.012,.03),motor,.14,Math.cos(a)*.14,Math.sin(a)*.14,'motor',F); b.rotation.x = a; } for(let i=0;i<3;i++){ const a = i/3*Math.PI*2+.4, b = add(new THREE.BoxGeometry(.26,.16,.014),steel,.16,Math.cos(a)*.215,Math.sin(a)*.215,'motor',F); b.rotation.x = a; }
  add(cx(.1,.1,.12),steel,0,0,0,'imp',spin); add(new THREE.SphereGeometry(.1,24,16,0,Math.PI*2,0,Math.PI/2).rotateZ(Math.PI/2),steel,-.06,0,0,'imp',spin);
  for(let i=0;i<8;i++){ const g = new THREE.BoxGeometry(.012,.18,.11,1,6,1), p = g.attributes.position; for(let j=0;j<p.count;j++){ const y = p.getY(j), t = .95-(y+.09)*2.2, x = p.getX(j), z = p.getZ(j); p.setXYZ(j,x*Math.cos(t)-z*Math.sin(t),y,x*Math.sin(t)+z*Math.cos(t)); } g.computeVertexNormals(); g.translate(0,.185,0); g.rotateX(i/8*Math.PI*2); add(g,blade,0,0,0,'imp',spin); }
  add(new THREE.BoxGeometry(.02,.05,.14),M(0xc0392b,.4,0),0,.33,.06,'case',F); [-.3,.3].forEach(function(x){ [-.24,.24].forEach(function(z){ add(new THREE.CylinderGeometry(.022,.022,.98,10),steel,x,-.78,z,'leg',F); }); add(new THREE.BoxGeometry(.06,.06,.6),steel,x,-.31,0,'leg',F); });
  /* 开关和电缆 */
  add(new THREE.BoxGeometry(.3,.38,.2),blade,-2.65,.36,-.75,'sw'); add(new THREE.BoxGeometry(.05,.05,.02),M(0x2f7d3b,.4,0),-2.6,.42,-.64,'sw'); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-2.5,.35,-.75],[-2.2,.7,-.9],[-1.9,1.35,-.8],[-1.65,1.6,-.45]].map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); })),40,.022,10),rub,0,0,0,'sw');
  /* 风筒 */
  const dl = 3.0, dx = -1.32+dl/2; add(cx(.27,.27,dl,40,true),duct,dx,1.28,-.25,'duct').castShadow = false; for(let i=0;i<=8;i++){ add(new THREE.TorusGeometry(.272,.011,8,40).rotateY(Math.PI/2),M(0xa8481a,.7,0),-1.32+i*dl/8,1.28,-.25,'duct'); if(i%2===1) add(new THREE.CylinderGeometry(.006,.006,.5,6),steel,-1.32+i*dl/8,1.8,-.25,'duct'); }
  const hole = add(new THREE.CircleGeometry(.12,7),new THREE.MeshBasicMaterial({color:0x1a0d06,side:THREE.DoubleSide}),-.2,1.28,.03,'duct'); hole.castShadow = false;
  /* 气流小球：新鲜风（蓝） */
  const am = new THREE.MeshBasicMaterial({color:0x6cc4ff}), air = []; for(let i=0;i<70;i++){ const d = new THREE.Mesh(new THREE.SphereGeometry(.027,8,6),am); d.userData.o = [Math.sin(i*12.9)*.16,Math.sin(i*78.2)*.16,i/70]; root.add(d); air.push(d); }
  const P = function(a){ return new THREE.CatmullRomCurve3(a.map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); })); };
  const pOK = P([[-3.1,1.0,.6],[-2.6,1.25,0],[-1.8,1.28,-.25],[0,1.28,-.25],[1.68,1.28,-.25],[2.75,1.15,-.1],[2.6,.5,.4],[1.2,.45,.5],[-.6,.4,.6],[-3.1,.4,.8]]), pTR = P([[-3.1,1.0,.6],[-2.6,1.25,0],[-1.8,1.28,-.25],[-.5,1.28,-.25],[-.2,1.2,.2],[-.5,.8,.6],[-1.6,.5,.7],[-3.1,.4,.8]]), pRV = P([[1.75,1.2,-.1],[1.6,1.28,-.25],[0,1.28,-.25],[-1.8,1.28,-.25],[-2.7,1.2,0],[-3.1,.9,.3]]);
  /* 炮烟：软边圆片 */
  const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), gr = g2.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(255,255,255,.9)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0,0,64,64); const tx = new THREE.CanvasTexture(c), smk = [];
  for(let i=0;i<90;i++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({map:tx,color:0xd8cdb4,transparent:true,opacity:0,depthWrite:false})); s.userData.b = [.9+((i*61)%200)/100,.2+((i*37)%160)/100,-.75+((i*83)%150)/100,i*1.7]; s.scale.setScalar(.55+((i*29)%40)/80); root.add(s); smk.push(s); }
  const V = {all:[[-4.6,2.7,4.9],[.25,1.0,-.1]],fan:[[-2.7,1.9,2.6],[-1.7,1.2,-.2]],face:[[.6,1.9,3.6],[1.9,1.05,-.1]],duct:[[-.4,2.0,3.4],[.1,1.2,-.2]]};
  let tgt = null, S = {run:false,rev:false,torn:false,cut:true}, w = 0, ph = 0, dens = 1, down = null, lt = performance.now(); const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), q = new THREE.Vector3();
  function look(n){ const v = V[n], k = Math.max(1,1.05/cam.aspect), t = new THREE.Vector3().fromArray(v[1]); tgt = {t:t,p:new THREE.Vector3().fromArray(v[0]).sub(t).multiplyScalar(k).add(t)}; }
  function size(){ const W = host.clientWidth, H = host.clientHeight; if(!W||!H) return; rd.setSize(W,H); cam.aspect = W/H; cam.updateProjectionMatrix(); } new ResizeObserver(size).observe(host); size(); look('all'); cam.position.copy(tgt.p); oc.target.copy(tgt.t); tgt = null; oc.addEventListener('start',function(){ tgt = null; });
  const E = rd.domElement; E.addEventListener('pointerdown',function(e){ down = [e.clientX,e.clientY,performance.now()]; });
  E.addEventListener('pointerup',function(e){ if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>9||performance.now()-down[2]>600) return; const r = E.getBoundingClientRect(); v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); ray.setFromCamera(v2,cam); const h = ray.intersectObjects(pick.filter(function(m){ return m.visible; }),false)[0]; if(h) opt.onPick(h.object.userData.k); });
  function apply(){ cs[0].visible = S.cut; cs[1].visible = !S.cut; hole.visible = S.torn; } apply();
  let vis = true; new IntersectionObserver(function(e){ vis = e[e.length-1].isIntersecting; }).observe(host);   /* 滚出屏幕就不画，省电 */
  rd.setAnimationLoop(function(t){ const dt = Math.min(.05,(t-lt)/1000); lt = t; if(!vis) return; w += ((S.run?(S.rev?-16:16):0)-w)*Math.min(1,dt*1.6); spin.rotation.x += w*dt; const on = Math.abs(w)>5;
    const goal = !on?1:S.rev?.75:S.torn?.6:0; dens += (goal-dens)*Math.min(1,dt*(goal<dens?.42:.3));
    if(tgt){ cam.position.lerp(tgt.p,.12); oc.target.lerp(tgt.t,.12); if(cam.position.distanceTo(tgt.p)<.01) tgt = null; } oc.update();
    const pa = S.rev?pRV:S.torn?pTR:pOK; ph += dt*Math.abs(w)*(S.rev?.006:.0085); const n = S.rev?26:70; air.forEach(function(d,i){ d.visible = on&&i<n; if(!d.visible) return; pa.getPoint((ph+i/n)%1,q); d.position.set(q.x,q.y+d.userData.o[0],q.z+d.userData.o[1]); });
    smk.forEach(function(s,i){ const b = s.userData.b, dr = (1-dens)*2.4; s.position.set(b[0]-dr*(b[1]<1?1.2:.5)+Math.sin(t*.0004+b[3])*.08,b[1]+Math.sin(t*.0006+b[3]*2)*.05,b[2]); s.material.opacity = Math.max(0,dens-.03)*.5*(i%3?1:.7); s.visible = s.material.opacity>.004; });
    rd.render(sc,cam); });
  return { look:look, smoke:function(){ return dens; }, set:function(s){ S = s; apply(); }, at:function(k){ const m = pick.filter(function(p){ return p.userData.k===k&&p.visible; })[0], p = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()).project(cam), r = E.getBoundingClientRect(); return {x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height}; } };
}
