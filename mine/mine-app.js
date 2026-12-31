/* 手机版外壳：把一课的长页面拆成一屏一屏。放在 mine-book.js 后面、本课脚本前面。
   只搬动原来的元素（id 不变），所以各课自己的脚本不用改。
   每节自动分成：提示 / 题目 / 图（固定）/ 按钮（能滑）/ 结果（钉在底部）。 */
(function(){
'use strict';
const wrap = document.querySelector('.wrap'); if(!wrap) return;
const ID = (location.pathname.split('/').pop()||'').replace('.html',''), KEY = 'mine_app', el = (t,c,h)=>{ const e = document.createElement(t); if(c) e.className = c; if(h!==undefined) e.innerHTML = h; return e; };
let ST = {}; try{ ST = JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){} ST.at = ST.at||{}; ST.seen = ST.seen||{}; ST.n = ST.n||{}; const seen = ST.seen[ID] = ST.seen[ID]||{};
/* 存的时候先读最新的，只改本课的，别把别的页面刚存的进度、字号冲掉 */
const save = ()=>{ try{ let c = {}; try{ c = JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){} ['at','n','fin'].forEach(k=>{ if(ST[k]&&ID in ST[k]) (c[k] = c[k]||{})[ID] = ST[k][ID]; }); c.seen = c.seen||{}; c.seen[ID] = Object.assign(c.seen[ID]||{},seen); if(ST.last) c.last = ST.last; localStorage.setItem(KEY,JSON.stringify(c)); }catch(e){} };
document.documentElement.classList.add('app'); if(ST.fs) document.documentElement.style.setProperty('--fs',ST.fs+'px');
const vp = document.querySelector('meta[name=viewport]'); if(vp) vp.content = 'width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content';
const IC = {bk:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',q:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1.8-1.1 1.8M12 16.8v.2"/></svg>'};
const ap = el('div','',''); ap.id = 'ap'; ap.innerHTML = '<div class="hd"><a href="index.html" aria-label="回课表">'+IC.bk+'</a><span class="t"></span><button class="ml">目录</button><button class="qb" aria-label="怎么玩">'+IC.q+'</button></div><button class="pg" aria-label="目录"></button><div class="mn"></div><div class="ft"><button class="pv">上一步</button><button class="nx"></button></div>';
const mn = ap.querySelector('.mn'), steps = []; const mu = el('div','','<div></div>'); mu.id = 'mu';
const add = (t,cls,short)=>{ const s = el('section','stp '+(cls||'')); mn.append(s); steps.push({t,s,short:short||t.split(/[，：]/)[0]}); return s; };

/* ── 拆页 ── */
const kids = [...wrap.children], secs = []; let head = []; kids.forEach(k=>{ if(k.tagName==='H2') secs.push([k]); else if(secs.length) secs[secs.length-1].push(k); else head.push(k); });
const h1 = wrap.querySelector('h1').textContent, lead = wrap.querySelector('h1+.sub'), must = wrap.querySelector('.must');
const intro = add('开始','intro'), ib = el('div','st-body'); intro.append(ib);
if(must){ const s = add('必记','mst'), sw = el('div','sw'), li = [...must.querySelectorAll('ol>li')]; li.forEach((x,i)=>sw.append(el('div','','<i>必记 '+(i+1)+' / '+li.length+'</i><span>'+x.innerHTML+'</span>'))); s.append(sw,dots(sw)); }
/* 第一个小标题前面的动手内容（第 8 课：标签、3D、各个面板），单独一屏 */
const rest = head.filter(x=>x!==lead&&!x.matches('.kick,h1,.must,.dev')); if(rest.length){ const s = add('动手练','free'), b = el('div','st-body'); rest.forEach(x=>(x.matches('.tabs,#slot-top')?s:b).append(x)); s.append(b); }
let ref = null;
secs.forEach(sec=>{ const h = sec.shift(), no = h.querySelector('.no'); if(no) no.remove(); const title = h.textContent.trim().replace(/^动手：/,''); if(title==='资料'){ ref = sec.filter(x=>x.id!=='pager'); return; }
  if(sec.some(x=>x.id==='quiz')){ const s = add('自测','quiz'), b = el('div','st-body'); b.append(...sec); s.append(b); return; }
  const dock = sec.find(x=>x.matches('.card.info')), fig = sec.find(x=>x.matches('.fig,#stage,.box3')), s = add(title,dock||fig?'':'txt',h.dataset.s);
  if(!dock&&!fig){ const b = el('div','st-body'); h.textContent = title; b.append(h,...sec); s.append(b); return; }
  const F = el('div','st-fig'), B1 = el('div','st-body'), B2 = el('div','st-body'), DK = el('div','st-dock'), more = el('details','st-more','<summary>多看一点</summary>'); let hint = null, sym = null, cur = B1, tab = false, after = false;
  sec.forEach((x,i)=>{ if(x.matches('.how')){ hint = el('div','st-hint',x.dataset.s||x.innerHTML); return; } if(x.matches('.sym')&&!sym){ sym = x; return; }
    if(x===fig||(x.matches('.four')&&sec[i-1]===fig)){ F.append(x); return; } if(x===dock){ DK.append(x); after = true; return; }
    if(x.matches('.row')&&/^下一/.test(x.textContent.trim())){ DK.append(x); return; } if(x.matches('.sub,.warn')||(after&&!x.matches('.row,.two,.three,.mode,.tools,.steps,.ops'))){ more.append(x); return; }
    if(x.matches('p')&&/你判断/.test(x.textContent)){ tab = true; cur = B2; return; } if(x.matches('.sl')&&sec[i+1]&&sec[i+1].dataset.g){ const p = el('div','pair'); p.append(x); cur.append(p); return; } if(x.dataset.g&&cur.lastElementChild&&cur.lastElementChild.matches('.pair')){ cur.lastElementChild.append(x); return; }
    cur.append(x); });
  const v3 = !!fig&&fig.classList.contains('st3'); if(v3) s.classList.add('v3'); if(fig&&(v3||fig.id==='stage')) big(fig); if(fig&&fig.id==='stage') s.classList.add('has3d'); if(sym) s.append(sym); if(F.children.length) s.append(F);
  const grid = tab&&v3&&B1.querySelector('.four4'); if(grid){ /* 3D 练习：判断放在检查按钮旁边，省一行标签 */ const j = el('button','btn go jd','下判断'), k = el('button','btn bk2','‹ 再查查'); grid.append(j); B2.prepend(k); s.append(B1,B2); B2.hidden = true; const set = x=>{ B1.hidden = x; B2.hidden = !x; }; j.onclick = ()=>set(true); k.onclick = ()=>set(false); s.addEventListener('tocheck',()=>set(false)); } else if(tab){ const tb = el('div','st-tab','<button class="on">① 去检查</button><button>② 下判断</button>'); s.append(tb,B1,B2); B2.hidden = true; const set = j=>{ B1.hidden = !!j; B2.hidden = !j; [...tb.children].forEach((b,q)=>b.classList.toggle('on',q===j)); }; [...tb.children].forEach((b,j)=>b.onclick = ()=>set(j)); DK.addEventListener('click',e=>{ if(/^下一/.test(e.target.textContent)) set(0); }); } else s.append(B1);
  if(more.children.length>1) (tab?B2:B1).append(more);
  if(hint){ if(dock) DK.prepend(hint); else s.prepend(hint); }
  if(dock){ (v3?fig:s).append(DK); if(sym) s.classList.add('lab'); const sync = ()=>{ DK.classList.toggle('ok',dock.classList.contains('ok')); DK.classList.toggle('bad',dock.classList.contains('bad')); DK.scrollTop = 0; if(nxt&&dock.classList.contains('ok')&&/^✓ 对/.test(dock.textContent.trim())) s.classList.add('won'); };
    /* 判对了才露「下一台」（中途「停好了」也是绿的，不算）；点了下一台再收回去，回到检查那面 */
    const nxt = v3&&[...DK.querySelectorAll('.row .btn')].find(b=>/^下一/.test(b.textContent)); if(nxt) DK.addEventListener('click',e=>{ if(e.target.closest('.btn')===nxt){ s.classList.remove('won'); DK.dispatchEvent(new Event('tocheck',{bubbles:true})); } });
    new MutationObserver(sync).observe(dock,{attributes:true,childList:true}); sync(); /* 没有「答对」这种状态的，下一个按钮一直露着 */ if(!sym) DK.querySelectorAll('.row').forEach(r=>r.style.display = 'flex'); }
  if(hint) s.addEventListener('click',e=>{ if(!e.target.closest('.st-hint')) s.classList.add('hid'); });
});
/* 排顺序：剩的太多一屏放不下，只露正确的那个加 3 个干扰的（data-i 最小的就是下一步） */
ap.querySelectorAll('.stp .ord')   /* 这时还没挂到页面上，只能从 ap 里找 */
.forEach(o=>{ const cut = ()=>{ const b = [...o.querySelectorAll('.btn[data-i]')]; if(b.length<5) return; const m = Math.min(...b.map(x=>+x.dataset.i)); let left = 3; b.forEach(x=>{ const keep = +x.dataset.i===m||left-->0; if(x.classList.contains('no')===keep) x.classList.toggle('no',!keep); }); }; new MutationObserver(cut).observe(o,{childList:true}); cut(); });
/* 自测一次一题 */
const qz = ap.querySelector('#quiz'); let qi = 0;
if(qz){ const show = ()=>{ const q = [...qz.querySelectorAll('.q')]; q.forEach((x,i)=>x.classList.toggle('on',i===qi)); foot(); }; new MutationObserver(show).observe(qz,{childList:true}); qz.addEventListener('click',e=>{ if(e.target.id==='qreset') qi = 0; },true); qz.show = show; }
/* 最后一页：翻卡 + 出处 */
const fin = add('背一背','fin'), CK = typeof CARDS!=='undefined'?CARDS.filter(c=>c.id.startsWith(ID+'-')||c.id.startsWith(ID+'b-')):[], N = (typeof BOOK!=='undefined'?BOOK:[]).filter(b=>b.f), me = N.findIndex(b=>b.f===ID+'.html');
if(CK.length){ const sw = el('div','sw'); CK.forEach((c,i)=>{ const d = el('div','cd','<i>'+(i+1)+' / '+CK.length+'</i><div class="q1">'+c.q+'</div><div class="a"><ul>'+c.pts.map(p=>'<li>'+p+'</li>').join('')+'</ul>'+(c.note?'<p class="sub">'+c.note+'</p>':'')+'</div><div class="tp">先自己说一遍，再点开看</div>'); d.onclick = ()=>d.classList.toggle('f'); sw.append(d); }); fin.append(sw,dots(sw)); }
if(ref){ const d = el('details','st-more','<summary>这课的资料出处</summary>'); d.append(...ref); d.style.margin = '0 22px'; d.style.maxHeight = '40%'; d.style.overflow = 'auto'; fin.append(d); }

/* 放大：整屏练习铺满，按钮都带着。只铺满网页，不进系统全屏（浏览器每次进出都弹提示，他嫌烦）；返回键能退 */
function big(f){ const b = el('button','bigb','放大'), on = ()=>f.closest('.stp').classList.contains('big'), set = v=>{ f.closest('.stp').classList.toggle('big',v); b.textContent = v?'缩小':'放大'; };
  b.onclick = ()=>{ if(on()){ history.back(); return; } set(true); history.pushState({big:1},'',location.href); };
  addEventListener('popstate',()=>{ if(on()) set(false); }); f.append(b); }
function dots(sw){ const d = el('div','dots',[...sw.children].map((_,i)=>'<i'+(i?'':' class="on"')+'></i>').join('')); sw.addEventListener('scroll',()=>{ const k = Math.round(sw.scrollLeft/Math.max(1,sw.firstElementChild.offsetWidth+12)); [...d.children].forEach((x,i)=>x.classList.toggle('on',i===k)); },{passive:true}); return d; }
/* ── 翻页 ── */
let at = 0; const nx = ap.querySelector('.nx'), pv = ap.querySelector('.pv'), pg = ap.querySelector('.pg'), qb = ap.querySelector('.hd .qb'), ml = ap.querySelector('.ml');
function foot(){ const s = steps[at]; if(!s) return; pv.style.display = at?'':'none'; const qs = qz?qz.querySelectorAll('.q'):[], inq = s.s.classList.contains('quiz'), ans = inq&&qs[qi]&&qs[qi].querySelector('.qe'); s.qmore = inq&&qi<qs.length-1; nx.textContent = at===0?(ST.at[ID]>0?'接着学':'开始学'):s.qmore?(ans?'下一题':'跳过这题'):at===steps.length-1?(N[me+1]?'学完了，下一课':'学完了，回课表'):'下一步：'+steps[at+1].short; }
function go(i,push){ const o = steps[at]; if(o) o.s.classList.remove('on'); at = Math.max(0,Math.min(steps.length-1,i)); const s = steps[at]; s.s.classList.add('on'); ap.querySelector('.t').textContent = at?s.t:''; qb.style.visibility = s.s.querySelector('.st-hint')?'':'hidden'; if(at){ ST.at[ID] = at; seen[at] = 1; } ST.last = ID; ST.n[ID] = steps.length-1; save(); pg.innerHTML = steps.slice(1).map((_,k)=>'<i class="'+(k+1===at?'on':seen[k+1]?'y':'')+'"></i>').join(''); pg.style.display = at?'':'none'; ml.style.display = at?'':'none'; if(qz&&s.s.classList.contains('quiz')) qz.show(); foot(); history.replaceState(null,'','#'+at); const l3 = s.s.querySelector('.box3 [data-load],.box3 #tfload'); if(l3) setTimeout(()=>{ if(s.s.classList.contains('on')&&l3.isConnected&&!l3.disabled) l3.click(); },250); }
nx.onclick = ()=>{ if(at===0){ go(ST.at[ID]>0&&ST.at[ID]<steps.length-1?ST.at[ID]:1); return; } if(steps[at].qmore){ qi++; qz.show(); return; } if(at===steps.length-1){ ST.at[ID] = 0; ST.fin = ST.fin||{}; ST.fin[ID] = 1; save(); location.href = N[me+1]?N[me+1].f:'index.html'; return; } go(at+1); };
pv.onclick = ()=>{ if(steps[at].s.classList.contains('quiz')&&qi>0){ qi--; qz.show(); return; } go(at-1); };
qb.onclick = ()=>steps[at].s.classList.toggle('hid');
const list = ()=>steps.slice(1).map((s,i)=>'<button data-i="'+(i+1)+'"'+(i+1===at?' class="on"':'')+'><i>'+(i+1)+'</i>'+s.t+(seen[i+1]?'<span class="y">✓</span>':'')+'</button>').join('');
ml.onclick = pg.onclick = ()=>{ mu.firstChild.innerHTML = '<b>'+h1+'</b>'+list(); mu.classList.add('on'); }; mu.onclick = e=>{ const b = e.target.closest('[data-i]'); if(b) go(+b.dataset.i); if(b||e.target===mu) mu.classList.remove('on'); };
ib.innerHTML = '<h1>'+h1+'</h1><p>'+(lead?lead.dataset.s||lead.innerHTML:'')+'</p><ol>'+steps.slice(1).map((s,i)=>'<li><button data-i="'+(i+1)+'"><i>'+(i+1)+'</i>'+s.t+(seen[i+1]?'<span class="y">✓</span>':'')+'</button></li>').join('')+'</ol>'; ib.onclick = e=>{ const b = e.target.closest('[data-i]'); if(b) go(+b.dataset.i); };
document.body.append(ap,mu); const hs = parseInt(location.hash.slice(1)); go(hs>0?hs:0); window.AP = {go,steps,at:()=>at};
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
