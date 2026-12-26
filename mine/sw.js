/* 离线：自己的文件先走网络（3 秒没回来就用存的），保证更新及时；three.js 这种带版本号的先用存的 */
const C = 'mine-v1';
const ALL = ["./","fan-3d.js","index.html","kd-3d.js","m0.html","m1.html","m10.html","m10.js","m11.html","m12.html","m12.js","m13.html","m13.js","m14.html","m14.js","m15.html","m15.js","m16.html","m16.js","m17.html","m17.js","m18.html","m18.js","m19.html","m19.js","m2.html","m2.js","m3.html","m4.html","m4.js","m5.html","m5.js","m6.html","m7.html","m7.js","m8.html","m8.js","mine-ai.js","mine-book.js","mine-cards.js","mine-kit.js","mine-qbz.js","mine.css","pump-3d.js","qbz-3d.js","qbz-parts.js","qbz-sch.js","qbz-snd.js","qbz-syms.js","recite.html","app-icon-192.png","elec-3d.js","contactor-3d.html","models/contactor.glb","models/studio.hdr","img/contactor-3d-fallback.webp"];  // 装上就全存一份，井下没信号也能看；加新课往这里补
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>Promise.allSettled(ALL.map(f=>c.add(new Request(f,{cache:'no-cache'})))))); });
 self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{ const r = e.request, u = new URL(r.url); if(r.method!=='GET') return; const cdn = u.host==='cdn.jsdelivr.net'; if(!cdn&&u.origin!==location.origin) return;
  e.respondWith((async()=>{ const c = await caches.open(C), old = await c.match(r,{ignoreSearch:!cdn}); if(cdn&&old) return old;
    const net = fetch(r).then(x=>{ if(x.ok&&x.status===200) c.put(r,x.clone()); return x; }); if(!old) return net; net.catch(()=>{});
    return Promise.race([net.catch(()=>old),new Promise(q=>setTimeout(()=>q(old),3000))]); })()); });
