/* 第 10 课 避灾与急救 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };

/* ── 10.1 戴自救器 ── 顺序照厂家说明：化学氧 ZH30D、压缩氧 ZYX45 */
const Z = {
 h:{n:'化学氧', s:[['band','扳断锁口带','左手托住底，右手扳锁口带扳手，封条断开就扔掉。'],['lid','拔掉上外壳','用力往上拔，扔掉，不要了。'],['strap','挎带套上脖子','先挂住，等会手才腾得开。'],['pin','拔启动针','<b>气囊鼓起来了，</b>开始有氧气。'],['plug','拔口具塞','要快。'],['mouth','口具放进嘴里','胶片塞在嘴唇和牙中间，咬住牙垫，嘴闭紧。'],['nose','夹上鼻夹','从现在起<b>只用嘴呼吸</b>。'],['go','撤','匀着走，别猛跑。']]},
 y:{n:'压缩氧', s:[['band','撕开封印条','先把它转到身子前面。'],['lid','取掉上盖','里面的气囊露出来了。'],['valve','打开氧气瓶','逆时针拧，<b>气囊鼓起来了</b>。'],['plug','拔口具塞','要快。'],['mouth','口具放进嘴里','胶片塞在嘴唇和牙中间，咬住牙垫。'],['nose','夹上鼻夹','从现在起<b>只用嘴呼吸</b>。'],['strap','调背带','调到不扯嘴，也不窝住软管。'],['go','撤','慢慢地、深深地吸和呼。']]}
};
let zk = 'h', zi = 0, zt0 = 0, zerr = 0, zend = 0; const best = {};
function has(k){ const i = Z[zk].s.findIndex(function(x){ return x[0]===k; }); return i>=0 && i<zi; }
function zdraw(){ const lid = has('lid'), air = has('pin')||has('valve'), mo = has('mouth'), no = has('nose'), st = has('strap');
 const hs = function(k,x,y,w,h,inner){ return '<g class="hot" data-k="'+k+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="transparent"/>'+inner+'</g>'; }, tx = function(x,y,t){ return '<text x="'+x+'" y="'+y+'" font-size="13" font-weight="700" text-anchor="middle">'+t+'</text>'; };
 let s = '<path d="M30 250C30 190 60 172 96 172S162 190 162 250V330H30Z" fill="#d9a514" stroke="#1c1c1a" stroke-width="2"/><rect x="80" y="136" width="32" height="44" fill="#e2b48a"/><ellipse cx="96" cy="96" rx="46" ry="54" fill="#e2b48a" stroke="#1c1c1a" stroke-width="2"/><path d="M44 80a52 48 0 0 1 104 0z" fill="#c0392b" stroke="#1c1c1a" stroke-width="2"/><rect x="84" y="36" width="24" height="18" rx="4" fill="#ffe28a" stroke="#1c1c1a"/><circle cx="78" cy="92" r="4"/><circle cx="114" cy="92" r="4"/>';
 if(st) s += '<path d="M70 176C80 210 150 232 '+(lid?240:236)+' 200M122 176C150 190 200 186 250 184" fill="none" stroke="#3d4a2e" stroke-width="6"/>';
 s += '<rect x="236" y="180" width="92" height="76" rx="8" fill="#55606a" stroke="#1c1c1a" stroke-width="2"/><text x="282" y="224" font-size="13" fill="#fff" text-anchor="middle">自救器</text>';
 if(!lid){ s += hs('lid',236,104,92,64,'<rect x="236" y="110" width="92" height="62" rx="8" fill="#6d7a86" stroke="#1c1c1a" stroke-width="2"/><text x="282" y="144" font-size="13" fill="#fff" text-anchor="middle">上盖</text>'); if(!has('band')) s += hs('band',228,162,108,30,'<rect x="232" y="168" width="100" height="16" rx="3" fill="#d9480f" stroke="#1c1c1a"/><text x="282" y="180" font-size="11" fill="#fff" text-anchor="middle">'+(zk==='h'?'锁口带':'封印条')+'</text>'); }
 else { s += '<ellipse cx="288" cy="'+(air?128:164)+'" rx="'+(air?46:34)+'" ry="'+(air?50:14)+'" fill="#e8d9b0" stroke="#1c1c1a" stroke-width="2"/>'+tx(288,air?132:168,'气囊');
  s += '<path d="'+(mo?'M240 186C200 176 150 150 104 126':'M240 188C222 180 214 160 206 130')+'" fill="none" stroke="#2c2c2e" stroke-width="10"/>';
  if(!mo) s += '<rect x="190" y="106" width="32" height="24" rx="6" fill="#2c2c2e"/>'+(has('plug')?'':hs('plug',178,70,56,48,'<rect x="196" y="88" width="20" height="20" rx="4" fill="#c0392b" stroke="#1c1c1a"/>'+tx(206,82,'口具塞')));
  if(!air) s += zk==='h' ? hs('pin',326,184,34,64,'<path d="M328 214h12" stroke="#1c1c1a" stroke-width="4"/><circle cx="346" cy="214" r="8" fill="none" stroke="#c0392b" stroke-width="4"/>')+tx(324,274,'启动针') : hs('valve',318,184,42,64,'<circle cx="340" cy="214" r="14" fill="#2257c9" stroke="#1c1c1a" stroke-width="2"/><path d="M332 214h16M340 206v16" stroke="#fff" stroke-width="3"/>')+tx(322,274,'氧气瓶'); }
 if(!st && lid) s += hs('strap',196,262,90,56,'<path d="M206 300c0 -34 62 -34 62 0s-62 26 -62 0" fill="none" stroke="#3d4a2e" stroke-width="7"/>')+tx(238,304,zk==='h'?'挎带':'背带');
 s += hs('nose',72,98,48,22,no?'<path d="M86 100l6 14M106 100l-6 14" stroke="#c0392b" stroke-width="6"/>':'<path d="M96 96v14l-6 2" fill="none" stroke="#7a5230" stroke-width="3"/>')+hs('mouth',68,120,56,28,mo?'<rect x="78" y="120" width="36" height="16" rx="5" fill="#2c2c2e"/>':'<path d="M82 128q14 9 28 0" fill="none" stroke="#7a3020" stroke-width="4"/>');
 if(!no) s += '<text x="26" y="112" font-size="12" text-anchor="middle">鼻子</text><path d="M40 108h42" stroke="#1c1c1a"/>'; if(!mo) s += '<text x="26" y="142" font-size="12" text-anchor="middle">嘴</text><path d="M36 138L78 130" stroke="#1c1c1a"/>';
 s += hs('go',16,276,130,46,'<rect x="22" y="282" width="118" height="36" rx="18" fill="#1c1c1a"/><text x="81" y="305" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">开始撤 →</text>');
 $('zj').innerHTML = s; $('zjc').textContent = Z[zk].n+'自救器 · 做了 '+zi+' / '+Z[zk].s.length+' 步'+(zerr?' · 错了 '+zerr+' 次':''); [].forEach.call($('zt').children,function(b){ b.classList.toggle('on',b.dataset.z===zk); }); }
function zre(){ zi = 0; zt0 = 0; zerr = 0; say($('zjs'),'','闻到烟味了！<b>第一步动哪里？</b>点第一下开始计时。'); zdraw(); }
const ZW = {go:'<b>还没戴好就跑，</b>几口毒气人就倒了。先戴好。',nose:'先别夹鼻子，氧气还没来，会憋着。',mouth:'嘴里还没东西可咬，前面的还没做完。',plug:'还没有氧气，先别拔。',strap:'先别管带子。',lid:'封着呢，打不开。',pin:'挎带还没套上脖子，等会腾不出手。',valve:'先把前面的做完。',band:''};
$('zj').onclick = function(e){ const g = e.target.closest('[data-k]'); if(!g||zi>=Z[zk].s.length) return; const s = Z[zk].s, k = g.dataset.k; if(!zt0) zt0 = Date.now(); if(has(k)) return;
 if(k!==s[zi][0]){ zerr++; say($('zjs'),'bad',(ZW[k]||'还不到这步。')+'<br><b>该做：</b>'+(zerr>2?s[zi][1]:'再想想。')); zdraw(); return; }
 const o = s[zi]; zi++; if(zi===s.length){ const t = (Date.now()-zt0)/1000; const b = best[zk]; if(!zerr&&(!b||t<b)) best[zk] = t; say($('zjs'),'ok','<b>✓ 戴好了，用了 '+t.toFixed(1)+' 秒，错 '+zerr+' 次。</b>'+(best[zk]?'没错的最快一次 '+best[zk].toFixed(1)+' 秒。':'再来一遍，争取一次不错。')+'<br>真戴比点屏幕慢得多，<b>去矿上要求拿训练用的亲手练</b>。'); } else say($('zjs'),'ok','<b>✓ '+o[1]+'。</b>'+o[2]+' 下一步？'); zdraw(); };
$('zt').onclick = function(e){ const b = e.target.closest('[data-z]'); if(b){ zk = b.dataset.z; zre(); } }; $('zjr').onclick = zre; zre();

/* ── 10.2 往哪跑 ── */
const MP = [
 {q:'前面（下风那边）着火了，烟往回风井飘。你在中间。', me:160, fire:262, smoke:[272,316], ok:'in', r:{in:'<b>✓ 对，迎着风走。</b>烟被风吹走，你越走越新鲜。边走边喊人。',out:'<b>那是往火和烟里跑！</b>',dead:'<b>死胡同，</b>烟进来就没处去了。',up:'上去的口子离火太近，烟会往上窜。',room:'能走出去就别躲。前面有新鲜风，直接走。'}},
 {q:'来风那边着火了，烟正朝你吹过来。上面一个中段是另外一路风。', me:172, fire:92, smoke:[100,300], ok:'up', r:{up:'<b>✓ 对。先戴好自救器，</b>从最近的口子换到有新鲜风的巷道。',in:'<b>要从火里穿过去，</b>过不去。',out:'顺着风跑，烟比你快，一路都是毒气。没有别的路时才这样走。',dead:'<b>死胡同，</b>烟进来就没处去了。',room:'有近路能换到新鲜风，就先走。'}},
 {q:'掘进面打穿了，水猛涨过来，脚下已经有水。', me:172, water:1, ok:'up', r:{up:'<b>✓ 对，水来了往高处走。</b>抓稳，避开水头。',in:'平着跑，水会追上来，井底是最低的地方。',out:'平着跑，水会追上来。',dead:'<b>那就是出水的地方！</b>',room:'硐室在低处，会被淹。'}},
 {q:'两头都塌了，出不去。这会儿烟不大。', me:140, fall:[86,176], ok:'room', r:{room:'<b>✓ 对。</b>进避灾硐室，关好门，<b>敲铁管、打电话报位置</b>。几个人只开一盏灯，少动，等救援。',in:'塌的地方还会再掉，自己扒会被埋。',out:'塌的地方还会再掉，自己扒会被埋。',up:'口子在塌方那边，过不去。',dead:'过不去，那边也没有风。'}}
];
let mi = 0, mok = false, mp = '';
function mdraw(){ const m = MP[mi], tg = {in:[40,150,'进风井'],out:[320,150,'回风井'],up:[204,36,'上面中段'],dead:[250,262,'掘进面'],room:[122,238,'避灾硐室']};
 let s = '<rect width="360" height="300" fill="#8d8371"/><g fill="none" stroke="#d6cfbd" stroke-linecap="round"><path d="M40 150H320" stroke-width="44"/><path d="M204 150V40M250 150V258M122 150V232" stroke-width="32"/></g>'; [66,132,226,284].forEach(function(x){ s += '<path d="M'+x+' 140h22m-8 -6l9 6 -9 6" stroke="#2a86c8" stroke-width="3.5" fill="none"/>'; });
 if(m.water) s += '<g opacity=".75"><path d="M250 262V150M150 154H300" stroke="#3a8fc8" stroke-width="26" stroke-linecap="round"/></g>';
 if(m.smoke) for(let x=m.smoke[0],i=0;x<m.smoke[1];x+=15,i++) s += '<circle cx="'+x+'" cy="'+(150+(i%2?9:-9))+'" r="'+(12+i%3*2)+'" fill="#4a463e" opacity=".5"/>';
 if(m.fire) s += '<path d="M'+(m.fire-13)+' 166c-6 -18 8 -20 6 -38c12 8 10 16 14 20c2 -4 2 -6 2 -9c9 9 9 27 -2 27z" fill="#e8501a" stroke="#1c1c1a"/>';
 (m.fall||[]).forEach(function(x){ for(let i=0;i<8;i++) s += '<rect x="'+(x-14+i%3*10)+'" y="'+(130+Math.floor(i/3)*14)+'" width="13" height="13" fill="#5b5346" stroke="#1c1c1a" transform="rotate('+i*23+' '+(x-8+i%3*10)+' '+(136+Math.floor(i/3)*14)+')"/>'; });
 Object.keys(tg).forEach(function(k){ const t = tg[k], on = mp===k; s += '<g class="hot" data-t="'+k+'"><rect x="'+(t[0]-40)+'" y="'+(t[1]-28)+'" width="80" height="56" fill="transparent"/><rect x="'+Math.max(4,Math.min(280,t[0]-38))+'" y="'+(t[1]-15)+'" width="76" height="30" rx="15" fill="'+(on?(k===m.ok?'#3f7f3b':'#c0392b'):'#fff')+'" stroke="#1c1c1a" stroke-width="2"/><text x="'+(Math.max(4,Math.min(280,t[0]-38))+38)+'" y="'+(t[1]+5)+'" font-size="13" font-weight="700" text-anchor="middle" fill="'+(on?'#fff':'#0a0a0a')+'">'+t[2]+'</text></g>'; });
 s += '<circle cx="'+m.me+'" cy="152" r="9" fill="#ff8a1f" stroke="#1c1c1a" stroke-width="2"/><text x="'+m.me+'" y="180" font-size="13" font-weight="700" text-anchor="middle">你</text><path d="M184 84l20 -12 20 12" fill="none" stroke="#7a705c" stroke-width="3"/><text x="232" y="86" font-size="12" fill="#fff">往上走</text>'; $('map').innerHTML = s; }
function mset(){ mok = false; mp = ''; $('m-no').textContent = '第 '+(mi+1)+' 种，共 '+MP.length+' 种'; $('m-q').textContent = MP[mi].q; say($('ms'),'','点图上你要去的地方。'); mdraw(); }
$('map').onclick = function(e){ const g = e.target.closest('[data-t]'); if(!g||mok) return; mp = g.dataset.t; mok = mp===MP[mi].ok; say($('ms'),mok?'ok':'bad',MP[mi].r[mp]); mdraw(); };
$('mn').onclick = function(){ mi = (mi+1)%MP.length; mset(); }; mset();

/* ── 10.3 救触电 ── [选项, 对不对, 说法]；st：画面 0 带电 1 断电 2 按压 3 AED 4 侧躺 */
const RS = [
 {q:'他手抓着电缆，叫不应。开关在 5 米外。', st:0, o:[['冲上去把他拉开',0,'<b>你也会触电，</b>一下倒两个。'],['跑去把开关拉了',1,'断电最快、最保险。顺手挂上牌，别让人再合。'],['先打电话',0,'他还在过电，每多一秒都更危险。先断电。']]},
 {q:'要是开关离得太远，来不及呢？（380V、660V 这类低压）', st:0, o:[['拿干燥的木棍把电缆挑开',1,'站在干的地方，单手挑。<b>高压不行，</b>只能停电。'],['拿撬棍挑',0,'<b>铁的，导电！</b>'],['戴着湿手套拽他',0,'<b>湿的，导电！</b>']]},
 {q:'电断了，他躺在地上。', st:1, o:[['先把他扛到井口',0,'路上十几分钟没人按压，人就没了。'],['看看周围有没有水、烟、落石，安全就地救',1,'原地最快。不安全才挪开一点。']]},
 {q:'怎么看他还有没有心跳呼吸？', st:1, o:[['掐人中',0,'没用，还耽误时间。'],['拍肩膀大声喊，看胸口动不动，不超过 10 秒',1,'没反应、不喘气，或者一口一口倒气，都按<b>心跳停了</b>算。'],['泼凉水',0,'没用，地上有水还更危险。']]},
 {q:'没反应，也不喘气。', st:1, o:[['让人报调度、叫救护、拿 AED，自己马上按压',1,'<b>一个人喊、一个人按，同时来。</b>只有你自己，先大声喊再按。'],['跑出去找医生',0,'等你回来就晚了。'],['等等看，说不定能缓过来',0,'脑子缺氧几分钟就救不回来了。']]},
 {q:'按了一会儿，有人拿来了 AED。', st:2, o:[['不会用，放一边',0,'它会说话，一步步教你。'],['打开，跟着语音贴片、照做',1,'它说「不要碰病人」时，<b>所有人都离开</b>。电完马上接着按。'],['等医生来了再用',0,'越早用，活下来的机会越大。']]},
 {q:'他醒了，说没事，想接着干活。', st:3, o:[['没事就让他歇会接着干',0,'<b>电流过了心脏，过后还可能突然乱跳。</b>'],['让他躺着，有人守着，送医院查',1,'看着没事也得去。没医生接手以前，要是又不喘气了，马上接着按。']]}
];
let ri = 0, rok = false, ropt = [];
function rdraw(){ const s0 = ri>=RS.length?4:RS[ri].st, el = s0===0; $('rs').innerHTML = '<rect width="360" height="190" fill="#c9c3b2"/><rect y="150" width="360" height="40" fill="#8d8371"/><rect x="16" y="44" width="58" height="76" rx="4" fill="'+(el?'#2f7d3b':'#7a7d82')+'" stroke="#1c1c1a" stroke-width="2"/><text x="45" y="78" font-size="13" fill="#fff" text-anchor="middle">开关</text><text x="45" y="100" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">'+(el?'有电':'已断电')+'</text><path d="M74 100C110 104 116 140 158 142'+(el?'H190':'')+'" fill="none" stroke="#1d1e20" stroke-width="6"/>'+(el?'<path d="M184 122l8 12 -8 2 10 14M206 118l-6 12 8 2 -8 12" fill="none" stroke="#ffb300" stroke-width="4"/>':'')+
 '<g stroke="#1c1c1a" stroke-width="2"><circle cx="302" cy="136" r="15" fill="#e2b48a"/><path d="M300 121a15 15 0 0 1 17 15" fill="#c0392b"/><rect x="226" y="126" width="62" height="24" rx="8" fill="#d9a514"/><rect x="150" y="130" width="78" height="18" rx="8" fill="#3d5a80"/>'+(el?'<path d="M250 130L194 140" stroke="#d9a514" stroke-width="10"/>':'<path d="M244 128L222 118" stroke="#d9a514" stroke-width="10"/>')+'</g>'+
 (s0===2||s0===3?'<g stroke="#1c1c1a" stroke-width="2"><circle cx="246" cy="42" r="14" fill="#e2b48a"/><path d="M232 40a14 14 0 0 1 28 0z" fill="#c0392b"/><path d="M234 58h24l10 40h-34z" fill="#e0662a"/><path d="M256 64L262 122" stroke="#e0662a" stroke-width="10"/><path d="M240 98l-24 50" stroke="#3d5a80" stroke-width="12"/></g>':'')+(s0>=3?'<rect x="312" y="60" width="40" height="34" rx="4" fill="#3f9a4c" stroke="#1c1c1a" stroke-width="2"/><text x="332" y="82" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">AED</text>':'')+(s0===4?'<text x="180" y="30" font-size="15" font-weight="700" text-anchor="middle">送医院，路上一直有人看着</text>':''); }
function rset(){ rok = false; $('rn').style.display = 'none'; if(ri>=RS.length){ $('r-no').textContent = '做完了'; $('r-q').textContent = '断电 → 看安全 → 判断 → 喊人加按压 → AED → 送医院。'; $('ro').innerHTML = ''; say($('rr'),'ok','<b>✓ 这一套顺序背下来。</b>没有医生接手以前，不要停。'); rdraw(); return; }
 const q = RS[ri]; $('r-no').textContent = '第 '+(ri+1)+' 步，共 '+RS.length+' 步'; $('r-q').textContent = q.q; ropt = q.o.map(function(_,i){ return i; }); $('ro').innerHTML = q.o.map(function(o,i){ return '<button class="btn" data-i="'+i+'">'+o[0]+'</button>'; }).join(''); say($('rr'),'','你怎么做？'); rdraw(); }
$('ro').onclick = function(e){ const b = e.target.closest('[data-i]'); if(!b||rok) return; const o = RS[ri].o[+b.dataset.i]; if(!o[1]){ b.disabled = true; say($('rr'),'bad','<b>✗ </b>'+o[2]); return; } rok = true; b.style.cssText = 'background:var(--tx);color:var(--bg)'; say($('rr'),'ok','<b>✓ 对。</b>'+o[2]); $('rn').style.display = ''; };
$('rn').onclick = function(){ if(rok){ ri++; rset(); } }; $('r0').onclick = function(){ ri = 0; rset(); }; rset();

/* ── 10.4 按压节拍 ── */
const BT = $('beat'); let tp = [], cnt = 0, rounds = 0, br = 0, ac = null, tm = 0;
function bshow(){ if(br){ return; } let r = 0; const n = tp.length; if(n>3){ const k = Math.min(8,n-1); r = Math.round(60000*k/(tp[n-1]-tp[n-1-k])); }
 BT.innerHTML = cnt ? '第 '+cnt+' 下'+(r?'<br>每分钟 '+r+' 下':'') : (rounds?'接着按！':'点这里开始按'); if(r) say($('bs'),r>=100&&r<=120?'ok':'bad', r<100?'<b>太慢了，</b>快一点。':r>120?'<b>太快了，</b>按不深，也来不及弹回来。':'<b>✓ 正好，稳住。</b>'); return r; }
BT.addEventListener('pointerdown',function(e){ e.preventDefault(); if(br) return; const t = performance.now(); if(tp.length&&t-tp[tp.length-1]>2500){ tp = []; say($('bs'),'bad','<b>停太久了！</b>一停，血就不流了。'); } tp.push(t); cnt++; BT.classList.add('hit'); setTimeout(function(){ BT.classList.remove('hit'); },90); const r = bshow();
 if(cnt>=30){ rounds++; const k = tp.length-1, a = Math.round(60000*k/(tp[k]-tp[0])); br = 1; BT.classList.add('br'); BT.innerHTML = '仰头，捏鼻子<br>吹第 1 口'; say($('bs'),a>=100&&a<=120?'ok':'bad','这 30 下平均<b>每分钟 '+a+' 下</b>'+(a<100?'，慢了。':a>120?'，快了。':'，正好！')+'做完 '+rounds+' 轮。'); setTimeout(function(){ if(br) BT.innerHTML = '吹第 2 口<br>看胸口鼓起来'; },2000); setTimeout(function(){ if(!br) return; br = 0; cnt = 0; tp = []; BT.classList.remove('br'); BT.innerHTML = '接着按！'; },4000); } });
$('b0').onclick = function(){ tp = []; cnt = rounds = br = 0; BT.classList.remove('br'); BT.innerHTML = '点这里开始按'; say($('bs'),'','深浅这里量不出来，只练快慢。'); }; $('b0').onclick();
function tickOff(){ clearInterval(tm); tm = 0; $('tick').classList.remove('on'); $('tick').textContent = '开节拍声（每分钟 110）'; }
$('tick').onclick = function(){ if(tm){ tickOff(); return; } ac = ac||new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); this.classList.add('on'); this.textContent = '关节拍声'; tm = setInterval(function(){ const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25,ac.currentTime); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.07); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime+.08); },60000/110); };
document.addEventListener('visibilitychange',function(){ if(document.hidden&&tm) tickOff(); });

/* ── 10.5 着火 ── */
const J = [
 {q:'开关箱冒火，先把它上一级的电断了，再灭。', a:1, e:'断了电，灭火的人不会触电，也不再接着打火。'},{q:'开关箱着火，旁边有水管，直接拿水冲。', a:0, e:'水导电，人会触电。用干粉或二氧化碳灭火器。'},
 {q:'火刚起来，身后是出去的路，离火 2～3 米，拿干粉对着火根扫。', a:1, e:'背后要留退路。教材写的就是离火 2～3 米。'},{q:'一瓶喷完没灭，烟越来越大，再去找一瓶接着灭。', a:0, e:'烟里有毒，几口就倒。戴自救器，撤，报调度。'},
 {q:'橡套电缆烧起来一点点，没多少烟，不用戴自救器。', a:0, e:'烧橡胶的烟很毒，看着不大也要戴、要撤到上风。'}
]; const js = {};
function jd(){ $('judge').innerHTML = J.map(function(x,i){ const p = js[i]; return '<div class="judge'+(p===undefined?'':p===x.a?' ok':' bad')+'"><div>'+(i+1)+'. '+x.q+'</div>'+(p===undefined?'<div class="row"><button class="btn" data-i="'+i+'" data-v="1">能</button><button class="btn" data-i="'+i+'" data-v="0">不能</button></div>':'<div class="ans">'+(p===x.a?'✓ 判断对了。':'✗ 判断错了。')+x.e+'</div>')+'</div>'; }).join(''); }
$('judge').onclick = function(e){ const b = e.target.closest('button[data-i]'); if(b){ js[b.dataset.i] = +b.dataset.v; jd(); } }; jd();

/* ── 10.6 清单 ── */
const AK = [['发的自救器是哪种，亲手戴过一次没有','没戴过就要求练'],['我干活的地方，两条能出去的路','白天跟师傅走一遍，别只看图'],['避灾指示牌在哪，箭头指哪','岔口都该有'],['避灾硐室在哪',''],['最近的电话在哪，调度号码多少','背下来'],['警报是什么声音',''],['AED、急救箱、担架在哪','没有 AED 也要知道'],['灭火器在哪','看压力表是不是在绿的那格']];
let ak = {}; try{ ak = JSON.parse(localStorage.getItem('mine_m10_ask')||'{}'); }catch(e){}
$('ask').innerHTML = AK.map(function(x,i){ return '<li><label><input type="checkbox" data-i="'+i+'"'+(ak[i]?' checked':'')+'><span>'+x[0]+(x[1]?'<div class="d">'+x[1]+'</div>':'')+'</span></label></li>'; }).join('');
$('ask').onchange = function(e){ ak[e.target.dataset.i] = e.target.checked?1:0; localStorage.setItem('mine_m10_ask',JSON.stringify(ak)); };

MB.quiz($('quiz'), [
 {q:'戴着自救器往外走，觉得吸进来的气又热又有点咸，怎么办？', o:['坏了，摘下来','正常的，接着戴','摘下来喘两口再戴'], a:1, e:'这说明它在工作。摘了吸进毒气，几口就倒。'},
 {q:'烟从来风那边吹过来，第一件事干什么？', o:['拔腿就跑','戴好自救器','打电话'], a:1, e:'先保住能喘气，再跑、再报告。'},
 {q:'工友抓着漏电的电缆倒了，你先做什么？', o:['拉他','断电','泼水'], a:1, e:'不断电就碰他，你也会倒。'},
 {q:'心肺复苏，按压多快、多深？', o:['每分钟 60～80 下，3 厘米','每分钟 100～120 下，5～6 厘米','越快越好'], a:1, e:'按 30 下，吹 2 口气，反复做。'},
 {q:'触电的人醒了，说没事，怎么办？', o:['让他回宿舍睡一觉','送医院检查，路上有人看着','歇半小时接着干'], a:1, e:'电流经过心脏，过后还可能出问题。'}
], 'mine_m10_quiz');
MB.pager($('pager'), 10);
