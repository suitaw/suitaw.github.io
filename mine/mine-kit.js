/* 后几课共用的练习：排顺序、一步步选、判断题、排故。页面里放好对应 id 的空容器就行 */
const KIT = {
  $(i){ return document.getElementById(i); },
  say(el, c, h){ if(typeof el==='string') el = KIT.$(el); el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; },
  /* 排顺序：容器 p-done p-ord p-res p-re。O=[[步骤, 点早了的后果]] */
  order(p, O, end){ let step, mix; const $ = KIT.$;
    function draw(){ $(p+'-done').innerHTML = O.slice(0,step).map(o=>'<li>'+o[0]+'</li>').join(''); $(p+'-ord').innerHTML = mix.filter(i=>i>=step).map(i=>'<button class="btn" data-i="'+i+'">'+O[i][0]+'</button>').join(''); }
    function re(){ step = 0; mix = O.map((_,i)=>i).sort(()=>Math.random()-.5); KIT.say(p+'-res','','第一步先干什么？'); draw(); }
    $(p+'-ord').onclick = e=>{ const b = e.target.closest('[data-i]'); if(!b) return; const i = +b.dataset.i; if(i!==step){ KIT.say(p+'-res','bad','还不到这步。'+O[i][1]); return; } step++; KIT.say(p+'-res','ok',step===O.length?'✓ 全对。'+(end||''):'✓ 对，下一步呢？'); draw(); };
    $(p+'-re').onclick = re; re(); },
  /* 一步步选：容器 p-no p-q p-o p-res p-n。L=[{q, o:[[选项,对不对,说法]], pic}]；onShow(i) 用来换图 */
  steps(p, L, onShow){ let i = 0, ok = false; const $ = KIT.$;
    function set(){ ok = false; const q = L[i]; $(p+'-no').textContent = '第 '+(i+1)+' 个，共 '+L.length+' 个'; $(p+'-q').innerHTML = q.q; $(p+'-o').innerHTML = q.o.map((o,j)=>'<button class="btn" data-i="'+j+'">'+o[0]+'</button>').join(''); KIT.say(p+'-res','','选一个。'); if(onShow) onShow(i,false); }
    $(p+'-o').onclick = e=>{ const b = e.target.closest('[data-i]'); if(!b||ok) return; const o = L[i].o[+b.dataset.i]; if(!o[1]){ b.disabled = true; KIT.say(p+'-res','bad','<b>✗ </b>'+o[2]); return; } ok = true; b.style.cssText = 'background:var(--tx);color:var(--bg)'; KIT.say(p+'-res','ok','<b>✓ 对。</b>'+o[2]); if(onShow) onShow(i,true); };
    $(p+'-n').onclick = ()=>{ i = (i+1)%L.length; set(); }; set(); },
  judge(id, J, yes, no){ const st = {}, el = KIT.$(id);
    function draw(){ el.innerHTML = J.map((x,i)=>{ const p = st[i]; return '<div class="judge'+(p===undefined?'':p===x.a?' ok':' bad')+'"><div>'+(i+1)+'. '+x.q+'</div>'+(p===undefined?'<div class="row"><button class="btn" data-i="'+i+'" data-v="1">'+(yes||'能')+'</button><button class="btn" data-i="'+i+'" data-v="0">'+(no||'不能')+'</button></div>':'<div class="ans">'+(p===x.a?'✓ 判断对了。':'✗ 判断错了。')+x.e+'</div>')+'</div>'; }).join(''); }
    el.onclick = e=>{ const b = e.target.closest('button[data-i]'); if(b){ st[b.dataset.i] = +b.dataset.v; draw(); } }; draw(); },
  /* 清单，勾选记在本机 */
  asks(id, L, key){ let s = {}; try{ s = JSON.parse(localStorage.getItem(key)||'{}'); }catch(e){} const el = KIT.$(id);
    el.innerHTML = L.map((x,i)=>'<li><label><input type="checkbox" data-i="'+i+'"'+(s[i]?' checked':'')+'><span>'+x[0]+(x[1]?'<div class="d">'+x[1]+'</div>':'')+'</span></label></li>').join(''); el.onchange = e=>{ s[e.target.dataset.i] = e.target.checked?1:0; localStorage.setItem(key,JSON.stringify(s)); }; },
  /* 排故：容器 q-no q-say site pw chk qlog qpick qres qnext。
     o={cases:[{k,say,trip,r,need,why,fix}], checks:[[k,名字,'off'|'on'|'']], normal:{k:说法}, picks, draw(q,{on,trip,seen}), offWarn, w:[停电字,送电字]} */
  lab(o){ const $ = KIT.$; let i = 0, S, done; const CK = {}; o.checks.forEach(c=>CK[c[0]] = c); const W = o.w||['停电、验电、上锁挂牌','撤牌送电'];
    $('chk').innerHTML = o.checks.map(c=>'<button class="btn" data-k="'+c[0]+'">'+c[1]+'</button>').join('');
    function draw(){ $('site').innerHTML = o.draw(o.cases[i],S); $('pw').textContent = S.on||S.trip?W[0]:W[1]; }
    function set(){ const q = o.cases[i]; S = {on:!q.trip,trip:!!q.trip,seen:{}}; done = false; $('qlog').textContent = ''; $('q-no').textContent = '第 '+(i+1)+' 个，共 '+o.cases.length+' 个 · 现场的说法'; $('q-say').textContent = q.say; $('qpick').innerHTML = o.picks.map(p=>'<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>').join(''); KIT.say('qres','',o.hint||'先看，再决定停不停电。'); draw(); KIT.labState = ()=>({i,k:q.k,need:q.need,S}); }
    $('pw').onclick = ()=>{ const q = o.cases[i]; if(S.on||S.trip){ S.on = S.trip = false; KIT.say('qres','ok','停好了，验过没电。'); } else if(q.trip){ S.trip = true; KIT.say('qres','bad','一合就跳：'+q.trip+'。别再合了，停电查。'); } else { S.on = true; KIT.say('qres','','送上电了。'); } draw(); };
    $('chk').onclick = e=>{ const b = e.target.closest('[data-k]'); if(!b) return; const k = b.dataset.k, q = o.cases[i], m = CK[k][2]; if(m==='off'&&(S.on||S.trip)){ KIT.say('qres','bad','<b>还没停电！</b>'+(o.offWarn||'先停电、验电、上锁挂牌。')); return; } if(m==='on'&&!S.on&&!S.trip){ KIT.say('qres','','停着看不出来，要送上电。'); return; }
      S.seen[k] = 1; const t = q.r[k]||o.normal[k], L = $('qlog'), x = b.textContent+'：'+t; if(!(L.firstChild&&L.firstChild.dataset.t===x)){ const li = document.createElement('li'); li.dataset.t = x; li.innerHTML = x; L.prepend(li); while(L.children.length>7) L.lastChild.remove(); } KIT.say('qres','',t); draw(); };
    $('qpick').onclick = e=>{ const b = e.target.closest('[data-k]'); if(!b||done) return; const q = o.cases[i]; if(b.dataset.k!==q.k){ b.disabled = true; KIT.say('qres','bad','<b>不是这个。</b>再查查别的。'); return; } const m = q.need.filter(n=>!S.seen[n])[0]; if(m){ KIT.say('qres','','<b>先别急着下结论。</b>还没做：'+CK[m][1]+'。'); return; } done = true; b.classList.add('on'); KIT.say('qres','ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix); };
    $('qnext').onclick = ()=>{ i = (i+1)%o.cases.length; set(); }; set(); }
};
