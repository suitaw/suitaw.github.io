/* 第 14 课 照明变压器和综保 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };
const HOT = '#d9480f', OFF = '#222';

/* ── 14.1 选电压 ── */
const V = [
 ['掘进工作面，台车旁边拉一盏灯。',36,'掘进面人多、潮、线容易破，不超过 36V。'],
 ['主运输巷道顶上，固定装一排灯。',220,'运输巷道、井底车场的照明不超过 220V。127V 也行，更低更安全。'],
 ['修水泵，手里拿着照的行灯。',36,'行灯攥在手里，不超过 36V。'],
 ['天井里，从天井到采场这段路。',36,'天井和天井到回采面之间，不超过 36V。'],
 ['井底车场，等罐笼的地方。',220,'井底车场不超过 220V。'],
 ['矿车拉矿的出矿巷道。',36,'听着像运输巷道，其实不是：<b>出矿巷道</b>归在 36V 这一类。']
];
let vi = 0, vok = false;
function vset(){ vok = false; $('v-no').textContent = '第 '+(vi+1)+' 处，共 '+V.length+' 处'; $('v-q').textContent = V[vi][0]; [].forEach.call($('v-o').children,function(b){ b.disabled = false; b.classList.remove('on'); }); say($('v-s'),'','选一个。'); }
$('v-o').onclick = function(e){ const b = e.target.closest('[data-v]'); if(!b||vok) return; const v = +b.dataset.v, w = V[vi];
 if(v===w[1]){ vok = true; b.classList.add('on'); say($('v-s'),'ok','<b>✓ 对。</b>'+w[2]+' '+MB.src('GB 16423-2020 6.7.1.4')); }
 else { b.disabled = true; say($('v-s'),'bad', v>w[1] ? '<b>太高了，不许用。</b>想想这里潮不潮、人碰不碰得到。' : '用它不违规，但问的是<b>最高</b>能到几伏。再选。'); } };
$('v-n').onclick = function(){ vi = (vi+1)%V.length; vset(); }; vset();

/* ── 14.2 3D 变压器（电工站的模型，进线固定 220V 举例）── */
let rev = false, TF3 = null;
function tfs(){ $('tfa').classList.toggle('on',!rev); $('tfb').classList.toggle('on',rev);
 say($('tfs'), rev?'bad':'', rev ? '<b>电进错了边，灯那头变成 1300 多伏！</b>灯炸，线也会击穿。380V 的变压器接反，能到 4000 伏。' : '进 220V，出 36V。右边线圈绕得少，电压就低。两边不相连，<b>高压那边的电窜不到灯上</b>。'); }
$('tfa').onclick = function(){ rev = false; tfs(); }; $('tfb').onclick = function(){ rev = true; tfs(); }; tfs();
$('tfload').onclick = function(){ const box = $('tf3'); box.classList.add('on','k3d-v');   /* k3d-v 必须加，不然高度会一直涨 */
 if(!window.E3D){ box.textContent = '3D 没加载出来（要联网）。'; return; }
 $('tf3c').innerHTML = E3D.controlsHTML(null,[['oblique','斜着看'],['front','正面']]); $('tf3c').querySelector('[data-k=cut]').remove();   /* 变压器没外壳可剖 */
 E3D.transformer(box,{state:function(){ return rev?{n1:164,n2:1000}:{n1:1000,n2:164}; }, onInfo:function(p){ if(p) say($('tfs'),'','<b>'+p[0]+'</b>：'+p[1]); }}).then(function(a){ TF3 = a; });
 E3D.bindControls($('tf3c'),function(){ return TF3; }); };

/* ── 14.3 接线 ── */
const N = {L1:[52,86],L2:[52,150],P1:[136,86],P2:[136,150],S1:[224,86],S2:[224,150],A:[306,86],B:[306,150],PE:[180,204],E:[180,290]};
let W = [], pickd = null, live = false, res = '';
function key(a,b){ return [a,b].sort().join('-'); }
function wdraw(){ const lit = res==='ok';
 let s = '<rect x="8" y="54" width="62" height="130" rx="4" fill="#3f6f86" stroke="#1c1c1a"/><text x="39" y="44" font-size="13" font-weight="700" text-anchor="middle">380V 来电</text>'+
 '<rect x="112" y="46" width="136" height="158" rx="6" fill="#b9b4a4" stroke="#1c1c1a"/><rect x="154" y="74" width="52" height="88" fill="#6d7276" stroke="#1c1c1a"/><path d="M166 82q-14 6 0 12q-14 6 0 12q-14 6 0 12q-14 6 0 12q-14 6 0 12q-14 6 0 12" fill="none" stroke="#d08a4e" stroke-width="4"/><path d="M194 94q14 8 0 16q14 8 0 16q14 8 0 16" fill="none" stroke="#d08a4e" stroke-width="4"/><text x="136" y="66" font-size="13" font-weight="700" text-anchor="middle">380</text><text x="224" y="66" font-size="13" font-weight="700" text-anchor="middle">36</text><text x="180" y="66" font-size="12" text-anchor="middle">变压器</text><text x="152" y="194" font-size="12" text-anchor="middle">外壳</text>'+
 '<rect x="290" y="54" width="62" height="130" rx="4" fill="'+(lit?'#fff0b8':'#e3e1d5')+'" stroke="#1c1c1a"/><circle cx="334" cy="118" r="13" fill="'+(lit?'#ffc83a':'#f7f5ec')+'" stroke="#1c1c1a"/><path d="M325 109l18 18M343 109l-18 18" stroke="#1c1c1a"/><text x="321" y="44" font-size="13" font-weight="700" text-anchor="middle">灯线</text>'+
 '<path d="M150 306H210M160 313H200M170 320H190" stroke="#2f7d3b" stroke-width="3"/><text x="222" y="300" font-size="12">接地网</text>';
 W.forEach(function(k){ const p = k.split('-'), a = N[p[0]], b = N[p[1]], g = p.indexOf('E')>=0; const flat = a[1]===b[1], sag = Math.abs(a[0]-b[0])>100 ? 70 : 0;
  s += '<path d="M'+a+' Q'+[(a[0]+b[0])/2+(a[0]===b[0]&&!g?26:0),(a[1]+b[1])/2+sag]+' '+b+'" fill="none" stroke="'+(g?'#2f7d3b':live&&res!=='off'?HOT:'#2257c9')+'" stroke-width="5" stroke-linecap="round"/>'; });
 Object.keys(N).forEach(function(k){ const p = N[k]; s += '<g class="tm" data-n="'+k+'"><rect x="'+(p[0]-24)+'" y="'+(p[1]-24)+'" width="48" height="48" fill="transparent"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="11" fill="'+(pickd===k?'#f0b400':'#dcdcd8')+'" stroke="#1c1c1a" stroke-width="2"/></g>'; });
 $('wr').innerHTML = s; $('wrc').textContent = '接了 '+W.length+' 根，一共要 5 根。'; $('won').textContent = live?'停电':'送电'; $('won').classList.toggle('on',live); }
$('wr').onclick = function(e){ const g = e.target.closest('[data-n]'); if(!g) return; if(live){ say($('ws'),'bad','<b>还带着电！</b>先停电，再动线。'); return; } const k = g.dataset.n;
 if(!pickd) pickd = k; else if(pickd===k) pickd = null; else { const w = key(pickd,k), i = W.indexOf(w); if(i>=0) W.splice(i,1); else W.push(w); pickd = null; } wdraw(); };
/* 按连通关系判：短路 → 接反 → 380 直接上灯 → 没接全 → 没接地 → 对 */
function judge(){ const f = {}; Object.keys(N).forEach(function(k){ f[k] = k; }); const r = function(k){ return f[k]===k?k:r(f[k]); }; W.forEach(function(w){ const p = w.split('-'); f[r(p[0])] = r(p[1]); });
 const same = function(a,b){ return r(a)===r(b); }, pair = function(a,b,c,d){ return (same(a,c)&&same(b,d))||(same(a,d)&&same(b,c)); };
 const gd = function(k){ return same(k,'E')||same(k,'PE'); };
 if(!['L1','L2','P1','P2'].some(gd) && ['S1','S2','A','B'].some(gd)) return ['off','你把灯线这边也接了地。<b>36V 这边要不要一头接地，各处规定不一样</b>，这一题先不接，只接外壳。'+MB.chk('你们矿 36V 侧接不接地')];
 if(['L1','L2','P1','P2'].some(gd)) return ['bad','<b>带电的线接到外壳或接地上了，</b>跳闸，外壳也可能带电。接地只接外壳那颗螺丝。'];
 if(same('L1','L2')||same('P1','P2')||same('S1','S2')||same('A','B')) return ['bad','<b>「啪！」短路了，</b>有一对线直接连在一起。拆了重接。'];
 if(pair('L1','L2','A','B')) return ['bad','<b>380V 直接上灯了！</b>灯炸了，人碰到就触电。要从变压器过。'];
 if(pair('L1','L2','S1','S2')) return ['bad','<b>接反了！</b>380V 进了 36V 那边，另一头变成约 <b>4000 伏</b>。认准 380 那边进电。'];
 if(!pair('L1','L2','P1','P2')) return ['off','变压器没声音，<b>进线没接全</b>。'];
 if(!pair('S1','S2','A','B')) return ['off','变压器嗡嗡响，灯不亮，<b>灯线没接全</b>。'];
 if(!same('PE','E')) return ['off','灯会亮，但<b>外壳没接地，不许送电</b>。里面一漏电，摸到外壳就触电。'];
 return ['ok','<b>✓ 接对了，灯亮了。</b>实际接线，进线和灯线上还各要有保险，照明要用单独一路电。'+MB.src('GB 16423-2020 6.7.5.4、6.7.6.1')]; }
$('won').onclick = function(){ if(live){ live = false; res = ''; say($('ws'),'','停电了，可以动线。'); wdraw(); return; } pickd = null; const j = judge(); if(j[0]==='ok'){ live = true; res = 'ok'; } say($('ws'),j[0]==='ok'?'ok':'bad',j[1]); wdraw(); };
$('wre').onclick = function(){ W = []; live = false; res = ''; pickd = null; say($('ws'),'','拆完了，重新接。'); wdraw(); };
wdraw();

/* ── 14.4 综保试验 ── */
const Z = {h:false, run:false, f:'', ds:false, dl:false};
function zdraw(){ const lp = function(x,on,c,t){ return '<circle cx="'+x+'" cy="72" r="11" fill="'+(on?c:'#55585c')+'" stroke="#1c1c1a"/><text x="'+x+'" y="102" font-size="12" fill="#fff" text-anchor="middle">'+t+'</text>'; }, bt = function(k,x,y,c,t){ return '<g class="hot" data-z="'+k+'"><rect x="'+(x-34)+'" y="'+(y-24)+'" width="68" height="66" fill="transparent"/><circle cx="'+x+'" cy="'+y+'" r="18" fill="'+c+'" stroke="#1c1c1a" stroke-width="2"/><text x="'+x+'" y="'+(y+36)+'" font-size="12" fill="#fff" text-anchor="middle">'+t+'</text></g>'; };
 $('zb').innerHTML = '<rect x="14" y="26" width="236" height="246" rx="8" fill="#3f6f86" stroke="#1c1c1a" stroke-width="2"/><rect x="30" y="42" width="204" height="70" rx="4" fill="#2c4d5c"/>'+lp(64,Z.h&&!Z.f,'#4fa3ff','电源')+lp(132,Z.f==='s','#ffd23c','短路')+lp(200,Z.f==='l','#ff4b3a','漏电')+
 bt('on',80,148,'#2f7d3b','启动')+bt('off',184,148,'#c0392b','停止')+bt('ts',80,218,'#d9a514','短路试验')+bt('tl',184,218,'#d9a514','漏电试验')+
 '<g class="hot" data-z="h"><rect x="252" y="40" width="70" height="120" fill="transparent"/><rect x="250" y="88" width="14" height="24" fill="#26282b"/><rect x="262" y="'+(Z.h?44:92)+'" width="20" height="62" rx="6" fill="#c0392b" stroke="#1c1c1a"/><text x="304" y="82" font-size="13" text-anchor="middle">手把</text><text x="304" y="102" font-size="14" font-weight="700" text-anchor="middle">'+(Z.h?'合':'断')+'</text></g>'+
 '<path d="M250 206H300V230" fill="none" stroke="'+(Z.run?HOT:OFF)+'" stroke-width="4"/><circle cx="300" cy="248" r="18" fill="'+(Z.run?'#ffc83a':'#e3e1d5')+'" stroke="#1c1c1a" stroke-width="2"/><text x="300" y="286" font-size="12" text-anchor="middle">'+(Z.run?'灯亮':'灯灭')+'</text>';
 $('zbc').textContent = (Z.ds?'✓':'○')+' 短路试过　'+(Z.dl?'✓':'○')+' 漏电试过　'+(Z.ds&&Z.dl&&Z.run?'✓':'○')+' 灯送上了'; }
function zact(k){ const S = $('zs');
 if(k==='h'){ if(Z.h){ if(Z.run) return say(S,'bad','<b>扳不动。</b>灯还亮着，先按「停止」。手把不能带着负荷拉。'); Z.h = false; Z.f = ''; return say(S,'','手把断开，锁住的故障也清掉了。<b>进线那头还有电。</b>'); } Z.h = true; return say(S,'','手把合上，蓝灯亮，变压器有电了。先做试验，再送灯。'); }
 if(!Z.h) return say(S,'bad','没反应，手把还没合。'); if(k==='off'){ if(Z.run){ Z.run = false; return say(S,'','灯灭了。'); } return say(S,'','本来就没送。'); }
 if(Z.f) return say(S,'bad','它锁住了，按什么都没用。<b>手把断一下再合上</b>，才能解锁。');
 if(k==='on'){ Z.run = true; return Z.ds&&Z.dl ? say(S,'ok','<b>✓ 试验做完，灯送上了。</b>两样保护都是好的。') : say(S,'','灯亮了。不过'+(Z.ds?'漏电':Z.dl?'短路':'两样保护')+'还没试，先停下来试。'); }
 const sh = k==='ts'; Z.run = false; Z.f = sh?'s':'l'; if(sh) Z.ds = true; else Z.dl = true; say(S,'ok','<b>跳了，'+(sh?'黄灯亮，短路':'红灯亮，漏电')+'保护是好的。</b>它现在锁住了，手把断一下再合上才能接着用。要是<b>灯不亮、不跳，这台不能用</b>。'); }
$('zb').onclick = function(e){ const g = e.target.closest('[data-z]'); if(g){ zact(g.dataset.z); zdraw(); } };
say($('zs'),'','先把手把合上。'); zdraw();

/* ── 14.5 灯不亮 ── lit：六盏的亮度；t：坏的地方 */
const Lp = [
 {q:'前三盏亮，后三盏全灭。', lit:[1,1,1,0,0,0], hum:1, t:'c4', why:'前三盏有电，后面都没有，就断在<b>第 3 盏和第 4 盏之间</b>。', fix:'停电，看这段有没有砸断、接头松。'},
 {q:'就第 2 盏不亮，别的都好。', lit:[1,0,1,1,1,1], hum:1, t:'l2', why:'它前后都亮，线是好的，就是<b>这盏灯</b>自己的事。', fix:'停电换灯泡，看灯座有没有锈、有没有进水。'},
 {q:'全灭。变压器一点声音都没有。', lit:[0,0,0,0,0,0], hum:0, t:'f1', why:'变压器不响，说明没进电。这一题是<b>进线保险</b>断了。', fix:'先查变压器有没有烧、有没有短路，再换一样的保险。上一级没电也会这样。'},
 {q:'全灭。变压器在嗡嗡响。', lit:[0,0,0,0,0,0], hum:1, t:'f2', why:'变压器响，说明进电是好的，断在出来这边：<b>灯线保险</b>。', fix:'保险断多半是灯线短路了。<b>先查灯线，再换保险。</b>'},
 {q:'前四盏亮，后两盏灭。', lit:[1,1,1,1,0,0], hum:1, t:'c5', why:'断在<b>第 4 盏和第 5 盏之间</b>。', fix:'停电，顺着这段看，刚过过车、放过炮的地方先看。'}
];
let li = 0, lok = false; const LX = [128,170,212,254,296,338];
function ldraw(){ const q = Lp[li]; const z = function(k,x,y,w,h,inner){ return '<g class="hot" data-l="'+k+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(lok&&q.t===k?'#f7c9b8':'transparent')+'"/>'+inner+'</g>'; };
 const fuse = function(x,y){ return '<rect x="'+(x-9)+'" y="'+(y-20)+'" width="18" height="40" fill="#fff" stroke="#1c1c1a" stroke-width="2"/><path d="M'+x+' '+(y-20)+'v40" stroke="#1c1c1a" stroke-width="2"/>'; };
 let s = '<path d="M46 20V230H70" fill="none" stroke="#222" stroke-width="4"/><text x="58" y="26" font-size="12">380V 来电</text>'+z('f1',16,60,60,62,fuse(46,90))+'<text x="80" y="95" font-size="12">进线保险</text>'+
 '<rect x="18" y="150" width="62" height="60" rx="4" fill="#b9b4a4" stroke="#1c1c1a" stroke-width="2"/><text x="49" y="177" font-size="13" font-weight="700" text-anchor="middle">变压器</text><text x="49" y="197" font-size="12" text-anchor="middle">'+(q.hum?'嗡嗡响':'没声音')+'</text>';
 s = s.replace('M46 20V230H70','M46 20V150M49 210V246H92');
 s += z('f2',62,218,42,56,'<rect x="66" y="237" width="34" height="18" fill="#fff" stroke="#1c1c1a" stroke-width="2"/><path d="M66 246h34" stroke="#1c1c1a" stroke-width="2"/>')+'<text x="83" y="288" font-size="12" text-anchor="middle">灯线保险</text>';
 LX.forEach(function(x,i){ const a = i?LX[i-1]:100; s += z('c'+(i+1),a+(i?4:2),226,x-a-(i?8:4),44,'<path d="M'+a+' 246H'+x+'" stroke="#222" stroke-width="6"/>');
  s += z('l'+(i+1),x-20,150,40,74,'<path d="M'+x+' 246V204" stroke="#222" stroke-width="3"/><circle cx="'+x+'" cy="186" r="16" fill="'+(q.lit[i]?'#ffc83a':'#8d8f92')+'" stroke="#1c1c1a" stroke-width="2"/>'+(q.lit[i]?'<circle cx="'+x+'" cy="186" r="22" fill="none" stroke="#ffc83a" stroke-width="3" stroke-dasharray="3 6"/>':''))+'<text x="'+x+'" y="140" font-size="14" font-weight="700" text-anchor="middle">'+(i+1)+'</text>'; });
 $('lm').innerHTML = s; $('lmc').textContent = '灯是并着接的，用一根粗线代表两根。黄色亮，灰色灭。'; }
function lset(){ lok = false; $('l-no').textContent = '第 '+(li+1)+' 个，共 '+Lp.length+' 个'; $('l-q').textContent = Lp[li].q; say($('ls'),'','点图上坏的地方。'); ldraw(); }
const LN = function(k){ return k==='f1'?'进线保险':k==='f2'?'灯线保险':k[0]==='l'?'第 '+k[1]+' 盏灯':k==='c1'?'第 1 盏前面那段线':'第 '+(k[1]-1)+'、'+k[1]+' 盏之间的线'; };
$('lm').onclick = function(e){ const g = e.target.closest('[data-l]'); if(!g||lok) return; const q = Lp[li], k = g.dataset.l;
 if(k===q.t){ lok = true; say($('ls'),'ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix); ldraw(); return; }
 const n = +k[1]; let w = '再看看灯亮灭的规律。';
 if(k[0]==='l') w = q.lit[n-1] ? '这盏亮着，是好的。' : q.lit.filter(function(x){ return !x; }).length>1 ? '好几盏一起灭，不会是灯泡一起坏，往线上找。' : w;
 if(k[0]==='c') w = q.lit.slice(n-1).some(Boolean) ? '它后面还有灯亮着，这段线是通的。' : n>1&&!q.lit[n-2] ? '这段前面那盏就已经灭了，断点还在更前面。' : '一盏都不亮，先从头上查：听变压器响不响。';
 if(k==='f1'&&(q.hum)) w = '变压器在响，进电是好的。'; if(k==='f2'&&q.lit.some(Boolean)) w = '有灯亮着，保险是好的。'; if(k==='f2'&&!q.hum) w = '变压器都没响，还没轮到它，往前找。';
 say($('ls'),'bad','<b>不是'+LN(k)+'。</b>'+w); };
$('l-n').onclick = function(){ li = (li+1)%Lp.length; lset(); }; lset();

/* ── 14.6 压降 ── 恒阻灯：40W/36V → 32.4Ω；4mm² 铜线来回 2ρL/S，ρ=0.0175 */
function dd(){ const L = +$('di').value, n = +$('dj').value, r = 2*.0175*L/4, R = 32.4/n, u = 36*R/(R+r), p = Math.pow(u/36,2), low = u<36*.9; $('dl').textContent = L+' 米'; $('dn').textContent = n+' 盏';
 const x = 110+190*(L-20)/280, a = Math.max(.08,Math.min(1,(p-.2)/.8));
 $('dp').innerHTML = '<rect x="14" y="40" width="70" height="50" rx="4" fill="#b9b4a4" stroke="#1c1c1a" stroke-width="2"/><text x="49" y="70" font-size="15" font-weight="700" text-anchor="middle">36V</text><path d="M84 65H'+x+'" stroke="'+HOT+'" stroke-width="5"/><circle cx="'+x+'" cy="65" r="22" fill="#6a6b68" stroke="#1c1c1a" stroke-width="2"/><circle cx="'+x+'" cy="65" r="21" fill="#ffc83a" opacity="'+a.toFixed(2)+'"/><text x="'+x+'" y="112" font-size="16" font-weight="700" text-anchor="middle" fill="'+(low?'#c0392b':'#0a0a0a')+'">'+u.toFixed(1)+'V</text>';
 say($('ds'),low?'bad':'ok','电在路上丢了 <b>'+(36-u).toFixed(1)+' 伏</b>。'+(low?'灯明显发暗。<b>办法：</b>把变压器往前挪、换粗线、少接几盏。不许把电压调高来凑。':'灯还算亮。')); }
$('di').oninput = $('dj').oninput = dd; dd();

MB.quiz($('quiz'), [
 {q:'借来一台煤矿用的照明综保，出来 127V，能接到掘进面照明吗？', o:['能，它带保护','不能，掘进面不超过 36V'], a:1, e:'有保护也不行。电压超了就是违规。'},
 {q:'36V 变压器坏了，拿一台调压器调到 36V 顶上，行不行？', o:['行，量着就是 36V','不行，它两边是连着的'], a:1, e:'调压器是自耦的，只有一个线圈。里面一断线，高压会直接到灯上。'},
 {q:'灯全灭，变压器在嗡嗡响，先查哪里？', o:['进线保险','灯线那边的保险'], a:1, e:'响说明进电是好的，问题在出来这边。'},
 {q:'灯线保险换上就断，怎么办？', o:['换大一号','先查灯线哪里短路','用铜丝拧上'], a:1, e:'保险是在提醒你后面有短路。硬顶上去，线会着火。'},
 {q:'36V 是低电压，换灯泡用不用停电？', o:['不用，电不死人','要停电'], a:1, e:'井下潮湿，不能大意，而且会打火、短路。规程也不许带电检修。'}
], 'mine_m14_quiz');
MB.pager($('pager'), 14);
