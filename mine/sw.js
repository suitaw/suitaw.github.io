/* 离线：网页先走网络（3 秒没回来就用存的），保证更新及时。
   网页和它用的脚本（带 ?v=号）是一套：新网页要等这套脚本都存好才换上，差一个就整套用旧的，不会一半新一半旧 */
const C = 'mine-v1';
const ALL = ["./","fan-3d.js","index.html","kd-3d.js","m0.html","m1.html","m10.html","m10.js","m11.html","m12.html","m12.js","m13.html","m13.js","m14.html","m14.js","m15.html","m15.js","m16.html","m16.js","m17.html","m17.js","m18.html","m18.js","m19.html","m19.js","m2.html","m2.js","m3.html","m4.html","m4.js","m5.html","m5.js","m6.html","m7.html","m7.js","m8.html","m8.js","mine-ai.js","mine-book.js","mine-cards.js","mine-kit.js","mine-qbz.js","mine.css","pump-3d.js","pump-parts.js","pump-site.js","pump-snd.js","pump-water.js","mine-3d.js","mine-cut.js","mine-veh.js","g-mine.js","lib/addons/controls/OrbitControls.js","lib/addons/environments/RoomEnvironment.js","lib/addons/geometries/RoundedBoxGeometry.js","lib/addons/libs/meshopt_decoder.module.js","lib/addons/loaders/GLTFLoader.js","lib/addons/loaders/HDRLoader.js","lib/addons/utils/BufferGeometryUtils.js","lib/addons/utils/SkeletonUtils.js","lib/three.core.js","lib/three.module.min.js","g-sub.js","g-bench.js","g-gnd.js","g-lane.js","g-men.js","g-site.js","mine-app.js","mine-app.css","qbz-3d.js","qbz-parts.js","qbz-sch.js","qbz-snd.js","qbz-syms.js","recite.html","app-icon-192.png","elec-3d.js","contactor-3d.html","models/contactor.glb","models/studio.hdr","img/contactor-3d-fallback.webp"];  // 装上就全存一份，井下没信号也能看；加新课往这里补
const V = /["'](?:\.\/)?([\w-]+\.(?:js|css)\?v=\w+)["']/g;
const isPage = u=>u.origin===location.origin&&/(\/|\.html)$/.test(u.pathname);
const get = u=>fetch(u,{cache:'no-cache'});
const refs = (t,base)=>[...new Set([...t.matchAll(V)].map(m=>new URL(m[1],base).href))];
/* 存一个网页：先把它要的脚本补齐，再存网页本身；补不齐就不存 */
let busy = 0;   /* 有网页正在存的时候不清理，免得删掉它刚存的脚本 */
async function keep(c,key,res){ busy++; try{ await keep1(c,key,res); } finally { busy--; } }
async function keep1(c,key,res){ const t = await res.clone().text(); await Promise.all(refs(t,key).map(async u=>{ if(await c.match(u)) return; const x = await get(u); if(x.status!==200) throw new Error('没拿到 '+u); await c.put(u,x); })); await c.put(key,res.clone()); }
/* 没有网页再用的旧号脚本，删掉 */
async function tidy(c){ if(busy) return; const ks = await c.keys(), use = new Set(); for(const k of ks) if(isPage(new URL(k.url))){ const r = await c.match(k); if(r) refs(await r.text(),k.url).forEach(u=>use.add(u)); } if(busy) return; await Promise.all(ks.filter(k=>{ const u = new URL(k.url); return u.origin===location.origin&&u.searchParams.has('v')&&!use.has(k.url); }).map(k=>c.delete(k))); }
const wait = (ms,v)=>new Promise(q=>setTimeout(()=>q(v),ms));
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(async c=>{ const abs = f=>new URL(f,location.href).href, pg = ALL.filter(f=>isPage(new URL(abs(f))));
  for(const f of pg){ try{ const r = await get(abs(f)); if(r.status===200) await keep(c,abs(f),r); }catch(x){} }
  await Promise.allSettled(ALL.filter(f=>!pg.includes(f)).map(async f=>{ const vs = (await c.keys()).some(k=>{ const u = new URL(k.url); return u.searchParams.has('v')&&u.origin+u.pathname===abs(f); }); if(!vs) await c.add(new Request(abs(f),{cache:'no-cache'})); })); })); });
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{ const r = e.request, u = new URL(r.url); if(r.method!=='GET') return; const cdn = u.host==='cdn.jsdelivr.net'; if(!cdn&&u.origin!==location.origin) return;
  let done; e.waitUntil(new Promise(q=>done = q));   /* 先把旧的给他看，后台接着存新的，别让浏览器中途掐掉 */
  e.respondWith((async()=>{ const c = await caches.open(C);
    if(cdn){ const o = await c.match(r); if(o){ done(); return o; } }
    if(isPage(u)){ const key = u.origin+u.pathname, old = await c.match(key,{ignoreSearch:true});
      const net = get(key).then(async x=>{ if(x.status!==200) return old||x; if(!old){ keep(c,key,x.clone()).catch(()=>{}).then(done); return x; } await keep(c,key,x.clone()); tidy(c).catch(()=>{}).then(done); return x; });
      net.then(x=>{ if(x===old||x.status!==200) done(); },done); if(!old) return net; return Promise.race([net.catch(()=>old),wait(3000,old)]); }
    /* 带号的：同一个号直接用存的；没有才去拿，8 秒还没来就先用别的号的，总比一片空白强 */
    const ver = !cdn&&u.searchParams.has('v'), same = ver&&await c.match(r); if(same){ done(); return same; }
    const old = cdn?null:await c.match(r,{ignoreSearch:true});
    const net = (cdn?fetch(r):get(r.url)).then(async x=>{ if(x.status===200) await c.put(r,x.clone()); return x; }); net.then(done,done);
    if(!old) return net; return Promise.race([net.then(x=>x.status===200?x:old,()=>old),wait(ver?8000:3000,old)]); })().catch(x=>{ done(); throw x; })); });
