/* 第 15 课 修电机 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };

/* ── 3D：用电工站的电机、接线盒 ── */
const A3 = {}; let yd = false;
document.addEventListener('click', function(e){ const b = e.target.closest('[data-load]'); if(!b) return; const k = b.dataset.load, box = $(k+'3'), c = $(k+'3c');
 box.classList.add('on','k3d-v');   /* k3d-v 必须加，不然高度会一直涨 */
 if(!window.E3D){ box.textContent = '3D 没加载出来（要联网），下面照样能做。'; return; }
 c.innerHTML = E3D.controlsHTML(); const f = function(id){ return function(p){ if(p) say($(id),'','<b>'+p[0]+'</b>：'+p[1]); }; };
 (k==='mo' ? E3D.motor(box,{state:function(){ return {p:2,f:50}; }, onInfo:f('mosay')}) : E3D.termBox(box,{state:function(){ return {d:yd}; }, onInfo:f('y-s')})).then(function(a){ A3[k] = a; });
 E3D.bindControls(c,function(){ return A3[k]; }); });

/* ── 15.2 星形三角形 ── d：1＝三角形 */
const Y = [
 {q:'铭牌：380V，接法 △。来电 380V。', d:1, w:'铭牌只写一种，就照它接。', b:'该接 △ 接成了 Y：每组线圈只分到 220V，没劲，带着负荷会烫坏。'},
 {q:'铭牌：380V，接法 Y。来电 380V。小水泵常见。', d:0, w:'铭牌写 Y 就接 Y。', b:'该接 Y 接成了 △：线圈要扛 380V，本来只该 220V，<b>很快冒烟</b>。'},
 {q:'铭牌：380/660V，接法 △/Y。来电 660V。', d:0, w:'斜杠前后一一对应：380 对 △，660 对 Y。', b:'660V 接成 △，每组线圈多扛 1.7 倍电压，<b>一送电就烧</b>。'},
 {q:'还是那台：380/660V，△/Y。换到 380V 的地方用。', d:1, w:'来电变了，接法也要变：380 对 △。', b:'380V 接成 Y，没劲，带不动，会过热。'},
 {q:'铭牌：220/380V，接法 △/Y。来电 380V。', d:0, w:'380 排在后面，对应后面的 Y。', b:'380V 接成 △，线圈本来只能扛 220V，<b>会烧</b>。'}
];
let yi = 0, yok = false;
function yset(){ yok = false; $('y-no').textContent = '第 '+(yi+1)+' 台，共 '+Y.length+' 台'; $('y-q').textContent = Y[yi].q; [].forEach.call($('y-o').children,function(b){ b.classList.remove('on'); }); say($('y-s'),'','选接法。'); }
$('y-o').onclick = function(e){ const b = e.target.closest('[data-y]'); if(!b||yok) return; const d = +b.dataset.y, q = Y[yi]; yd = !!d; if(A3.tb && A3.tb.preset){ A3.tb.preset('front'); [].forEach.call($('tb3c').querySelectorAll('[data-v]'),function(x){ x.classList.toggle('on',x.dataset.v==='front'); }); }
 [].forEach.call($('y-o').children,function(x){ x.classList.toggle('on',x===b); });
 if(d===q.d){ yok = true; say($('y-s'),'ok','<b>✓ 对。</b>'+q.w); } else say($('y-s'),'bad','<b>错了。</b>'+q.b+'再选一次。'); };
$('y-n').onclick = function(){ yi = (yi+1)%Y.length; yset(); }; yset();

/* ── 15.3 测 6 台 ── 端子：上排 W2 U2 V2，下排 U1 V1 W1，再加外壳 */
const TT = [['W2',84,146],['U2',154,146],['V2',224,146],['U1',84,236],['V1',154,236],['W1',224,236],['外壳',306,266]];
const Q = [
 {k:'open', say:'嗡嗡响，不转。来电三相都有。', need:['oU','oV'], why:'V1-V2 是 OL，V 相线圈断了。电机少一相，转不起来。', fix:'先看接线柱、引出线是不是松了、断在外面，外面能接。断在里面的送修重绕。'},
 {k:'damp', say:'水淹过的水泵电机，刚拉上来。', need:['m2'], why:'三相对外壳都只有 0.2 MΩ，一起低，是整台受潮，不是哪一相坏了。', fix:'倒水、清泥、烘干，放凉再摇。看下面 15.4。'},
 {k:'turn', say:'能转，但是特别烫，三相电流不一样大。', need:['oU','oV','oW'], why:'W 相只有 1.6 欧，另两相 2.4。W 相里有些圈短在一起了（匝间短路）。', fix:'不能再用，送修重绕。'},
 {k:'gnd', say:'一送电就跳漏电。', need:['mU'], why:'U 相对外壳是 0，线圈碰到铁壳了。', fix:'先看是不是接线盒里的线破皮碰壳，那样包好就行。里面击穿的送修。'},
 {k:'bear', say:'转起来哗啦响，有一头烫手。', need:['spin','oU'], why:'线圈量着是好的，用手盘轴又沉又响，是轴承坏了。', fix:'换轴承。看下面 15.5。'},
 {k:'ok', say:'库房里放了一年多，师傅问能不能直接装。', need:['oU','oV','oW','mU','mV','mW','spin'], why:'三相一样，绝缘都够，盘着也顺。', fix:'能用。说明书要求放了一年以上的，<b>还要查轴承锈没锈，换新油脂</b>。'}
];
const PK = [['ok','电气、轴承都好'],['open','有一相断了'],['turn','有一相里面短路'],['gnd','有一相碰外壳'],['damp','整台受潮'],['bear','轴承坏了']];
let qi = 0, meg, tp, tpos, val, seen, done, ang = 0, shaftT = '';
const HM = [{x:110,y:340},{x:210,y:340}], CC = [['#c0392b',92],['#111',268]];
$('tb').innerHTML = '<g id="t-st"></g>'+CC.map(function(c,i){ const d = i?1:-1; return '<path id="tw'+i+'" fill="none" stroke="'+c[0]+'" stroke-width="2.5" opacity=".75" pointer-events="none"/><g class="pb" id="tp'+i+'" data-p="'+i+'"><circle r="24" fill="transparent"/><path d="M0 0l'+d*8+' 11" stroke="#777" stroke-width="3"/><path d="M'+d*8+' 11l'+d*9+' 13" stroke="'+c[0]+'" stroke-width="11" stroke-linecap="round"/><circle r="4" fill="'+c[0]+'" stroke="#fff"/></g>'; }).join('');
function meas(){ if(tp[0]===null||tp[1]===null) return null; const a = TT[tp[0]][0], b = TT[tp[1]][0], k = Q[qi].k; if(a===b) return 0;
 const sh = a==='外壳'||b==='外壳', ph = (a==='外壳'?b:a)[0];
 if(sh){ if(k==='gnd'&&ph==='U') return meg?0:.4; return meg ? (k==='damp'?.2:200) : Infinity; }
 if(a[0]===b[0]){ if(k==='open'&&a[0]==='V') return meg?200:Infinity; return meg ? 0 : (k==='turn'&&a[0]==='W'?1.6:2.4); }
 return meg ? (k==='damp'?.3:200) : Infinity; }
function rt(v){ return v===null?'----':meg?v+' MΩ':v===Infinity?'OL':v.toFixed(1)+' Ω'; }
function tdraw(){ const v = meg?val:meas();
 let h = '<rect x="78" y="8" width="204" height="54" rx="6" fill="'+(meg?'#4a4d52':'#d9a514')+'" stroke="#1c1c1a"/><rect x="90" y="16" width="180" height="38" fill="#c9d3bd" stroke="#1c1c1a"/><text x="98" y="40" font-size="12" fill="#4d4c46">'+(meg?'摇表':'万用表')+'</text><text id="trd" x="262" y="44" font-size="25" font-weight="700" text-anchor="end">'+rt(v)+'</text>'+
 '<rect x="40" y="96" width="228" height="196" rx="8" fill="#4f6f8f" stroke="#1c1c1a" stroke-width="2"/><rect x="54" y="110" width="200" height="168" rx="4" fill="#3a2e26"/><path d="M268 150h72v132h-72" fill="#7f94a6" stroke="#1c1c1a" stroke-width="2"/><g transform="rotate('+ang+' 306 194)"><circle cx="306" cy="194" r="22" fill="#c8c9c6" stroke="#1c1c1a" stroke-width="2"/><rect x="302" y="172" width="8" height="14" fill="#1c1c1a"/></g><text x="306" y="165" font-size="12" text-anchor="middle">轴</text><text x="306" y="240" font-size="12" font-weight="700" text-anchor="middle" fill="#8a2015">'+shaftT+'</text>';
 TT.forEach(function(t,i){ const s = i===6, up = t[2]<200; h += '<g class="tm" data-t="'+i+'"><rect x="'+(t[1]-24)+'" y="'+(t[2]-24)+'" width="48" height="48" fill="transparent"/><circle cx="'+t[1]+'" cy="'+t[2]+'" r="'+(s?9:13)+'" fill="'+(s?'#c8c9c6':'#d8b04a')+'" stroke="#1c1c1a" stroke-width="2"/><text x="'+t[1]+'" y="'+(s?t[2]+34:up?t[2]-20:t[2]+32)+'" font-size="14" font-weight="700" text-anchor="middle" fill="'+(s?'#0a0a0a':'#fff')+'">'+t[0]+'</text></g>'; });
 $('t-st').innerHTML = h;
 CC.forEach(function(c,i){ const p = tpos[i], d = i?1:-1, e = i?354:6; $('tw'+i).setAttribute('d','M'+c[1]+' 62 C'+c[1]+' 90 '+e+' 66 '+e+' 104 L'+e+' '+Math.max(104,Math.min(p.y,312))+' C'+e+' '+Math.min(p.y+46,366)+' '+(p.x+d*34)+' '+Math.min(p.y+46,368)+' '+(p.x+d*17)+' '+(p.y+24)); $('tp'+i).setAttribute('transform','translate('+p.x+' '+p.y+')'); });
 $('mode').textContent = meg?'② 摇表（点我换万用表）':'① 万用表（点我换摇表）'; $('shake').disabled = !meg; $('shake').style.opacity = meg?1:.4; }
function log(t){ const L = $('tlog'); if(L.firstChild&&L.firstChild.textContent===t) return; const li = document.createElement('li'); li.textContent = t; L.prepend(li); while(L.children.length>8) L.lastChild.remove(); }
function tnote(){ const v = meg?val:meas(); if(v===null||tp[0]===tp[1]) return; const a = TT[tp[0]][0], b = TT[tp[1]][0], sh = a==='外壳'||b==='外壳', ph = (a==='外壳'?b:a)[0];
 if(!meg&&a[0]===b[0]) seen['o'+ph] = 1; if(meg&&sh) seen['m'+ph] = 1; if(['U','V','W'].filter(function(x){ return seen['m'+x]; }).length>1) seen.m2 = 1;
 log(a+' 和 '+b+'（'+(meg?'摇表':'万用表')+'）：'+rt(v)); }
function tput(i,t){ tp[i] = t; val = null; tpos[i] = t===null?{x:HM[i].x,y:HM[i].y}:{x:TT[t][1],y:TT[t][2]}; }
function treset(){ meg = false; seen = {}; done = false; tp = []; tpos = []; shaftT = ''; tput(0,null); tput(1,null); $('tlog').textContent = ''; $('t-no').textContent = '第 '+(qi+1)+' 台，共 '+Q.length+' 台 · 现场的说法'; $('t-say').textContent = Q[qi].say;
 $('tpick').innerHTML = PK.map(function(p){ return '<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>'; }).join(''); say($('tres'),'','先量，再选。'); tdraw(); }
const TB = $('tb'); let dg = -1, tn = 0;
TB.addEventListener('touchstart', function(e){ if(e.target.closest('.pb')) e.preventDefault(); }, {passive:false});
TB.addEventListener('pointerdown', function(e){ const p = e.target.closest('.pb'), t = e.target.closest('.tm'); if(p){ dg = +p.dataset.p; val = null; TB.setPointerCapture(e.pointerId); } else if(t){ tn = tp[0]===null?0:tp[1]===null?1:tn; tput(tn,+t.dataset.t); tn = 1-tn; tdraw(); if(!meg) tnote(); } });
TB.addEventListener('pointermove', function(e){ if(dg<0) return; const q = new DOMPoint(e.clientX,e.clientY).matrixTransform(TB.getScreenCTM().inverse()); tp[dg] = null; tpos[dg] = {x:Math.max(12,Math.min(348,q.x)),y:Math.max(72,Math.min(344,q.y))}; tdraw(); });
function tdrop(){ if(dg<0) return; let b = null, d = 28; TT.forEach(function(t,i){ const h = Math.hypot(t[1]-tpos[dg].x,t[2]-tpos[dg].y); if(h<d){ d = h; b = i; } }); tput(dg,b); dg = -1; tdraw(); if(!meg) tnote(); }
TB.addEventListener('pointerup', tdrop); TB.addEventListener('pointercancel', tdrop);
$('mode').onclick = function(){ meg = !meg; val = null; tdraw(); if(!meg) tnote(); };
$('shake').onclick = function(){ if(tp[0]===null||tp[1]===null||tp[0]===tp[1]){ say($('tres'),'','先把两支表笔放好：一支放线圈，一支放外壳。'); return; } val = meas(); tdraw(); tnote(); };
$('clr').onclick = function(){ tput(0,null); tput(1,null); tdraw(); };
$('spin').onclick = function(){ const b = Q[qi].k==='bear'; seen.spin = 1; shaftT = b?'沉，哗啦响':'转得顺'; log('用手盘轴：'+(b?'又沉又响，一顿一顿的':'顺，没有响声')); let n = 0; (function f(){ ang += b?(n%8<3?5:0):7; tdraw(); if(++n<45) requestAnimationFrame(f); })(); };
const NEED = {oU:'用万用表量 U1 和 U2',oV:'用万用表量 V1 和 V2',oW:'用万用表量 W1 和 W2',mU:'用摇表摇 U 相和外壳',mV:'用摇表摇 V 相和外壳',mW:'用摇表摇 W 相和外壳',m2:'用摇表，至少摇两相对外壳',spin:'用手盘一下轴'};
$('tpick').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b||done) return; const q = Q[qi];
 if(b.dataset.k!==q.k){ b.disabled = true; say($('tres'),'bad','<b>不是这个。</b>三相电阻、对外壳绝缘、盘轴，三样都查一遍。'); return; }
 const m = q.need.filter(function(n){ return !seen[n]; })[0]; if(m){ say($('tres'),'','<b>先别急着下结论。</b>还没'+NEED[m]+'。'); return; }
 done = true; b.classList.add('on'); say($('tres'),'ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix); };
$('tnext').onclick = function(){ qi = (qi+1)%Q.length; treset(); }; treset();

/* ── 15.4 烘干 ── w 含水 1→0；绝缘随水分减少上升，随温度升高下降（示意） */
let D;
function rr(t){ return 200*Math.pow(10,-3*D.w)*Math.pow(2,-(t-20)/15); }
function fm(r){ return r<.01?'0.01':r<1?r.toFixed(2):r<10?r.toFixed(1):Math.round(r)+''; }
function ddraw(){ const X = function(h){ return 44+h*300/24; }, Yv = function(r){ return 170-(Math.log10(Math.max(.005,r))+2.3)*32; };
 let s = '<path d="M44 20V170H350" fill="none" stroke="#1c1c1a" stroke-width="2"/>'; [[.05,'0.05'],[.5,'0.5'],[5,'5'],[50,'50']].forEach(function(g){ s += '<path d="M44 '+Yv(g[0])+'H350" stroke="'+(g[0]===5?'#3f7f3b':'#cfcdc1')+'" stroke-width="'+(g[0]===5?2:1)+'" stroke-dasharray="'+(g[0]===5?'6 4':'0')+'"/><text x="38" y="'+(Yv(g[0])+4)+'" font-size="12" text-anchor="end">'+g[1]+'</text>'; });
 s += '<text x="348" y="'+(Yv(5)-6)+'" font-size="12" text-anchor="end" fill="#3f7f3b">放凉后要到 5 MΩ</text><text x="44" y="14" font-size="12">绝缘 MΩ</text>'; [0,8,16,24].forEach(function(h){ s += '<text x="'+X(h)+'" y="188" font-size="12" text-anchor="'+(h===24?'end':'middle')+'">'+h+' 时</text>'; });
 s += '<path d="M'+D.p.map(function(q){ return X(q[0])+' '+Yv(q[1]); }).join('L')+'" fill="none" stroke="#2257c9" stroke-width="3"/>'; D.p.forEach(function(q){ s += '<circle cx="'+X(q[0])+'" cy="'+Yv(q[1])+'" r="4.5" fill="#2257c9"/>'; });
 if(D.c) s += '<circle cx="'+X(D.h)+'" cy="'+Yv(D.c)+'" r="7" fill="none" stroke="#3f7f3b" stroke-width="3"/>';
 $('dry').innerHTML = s; $('drycap').textContent = '热风 '+D.t+'℃，已经烘了 '+D.h+' 小时。'; $('bake').disabled = $('cool').disabled = D.dead; }
function dset(){ D = {w:1,t:40,last:20,h:0,p:[[0,.2]],dead:false,c:0}; say($('drs'),'','先从低温开始，慢慢往上加。'); ddraw(); }
$('tdn').onclick = function(){ if(D.dead) return; D.t = Math.max(40,D.t-10); ddraw(); }; $('tup').onclick = function(){ if(D.dead) return; D.t = Math.min(140,D.t+10); ddraw(); };
$('bake').onclick = function(){ if(D.h>=24){ say($('drs'),'','烘了一天了，放凉摇一次看看。'); return; }
 if(D.t>120){ D.dead = true; say($('drs'),'bad','<b>烤坏了。</b>超过 120℃，线圈外面的绝缘漆烤焦，这台要重绕。点「换一台重来」。'); ddraw(); return; }
 if(D.t-D.last>40){ say($('drs'),'bad','<b>升得太快。</b>外面干了里面还是湿的，潮气一下出不来会顶坏绝缘。先降一点，慢慢加。'); return; }
 const a = rr(D.t); D.w = Math.max(0,D.w-(D.t>=80?.17:D.t>=60?.1:.04)); D.last = D.t; D.h += 2; D.c = 0; const r = rr(D.t), pv = D.p[D.p.length-1][1]; D.p.push([D.h,r]);
 say($('drs'),'','热着量是 '+fm(r)+' MΩ。'+(r<pv?'<b>怎么还降了？</b>正常，热的时候绝缘会变低，水气也正往外跑，接着烘。':r>1?'涨上来了，可以放凉摇一次。':'开始回升了，接着烘。')+(D.t>100?'<br>温度偏高了，说明书说热风 90℃ 左右。':'')); ddraw(); };
$('cool').onclick = function(){ if(!D.h){ say($('drs'),'','还没烘呢。'); return; } const r = rr(20); D.c = r; D.last = 20; say($('drs'),r>=5?'ok':'bad', r>=5 ? '<b>✓ 放凉后 '+fm(r)+' MΩ，合格了。</b>装好，再摇一次，空转试试。' : r>=.5 ? '放凉后 '+fm(r)+' MΩ，过了 0.5 的底线，但<b>还没干透</b>，说明书要 5 以上。接着烘。' : '放凉后才 '+fm(r)+' MΩ，不合格，接着烘。'); ddraw(); };
$('dre').onclick = dset; dset();

/* ── 15.5 换轴承 ── */
const O = [
 ['停电上锁、验电，拆线，每根线做记号','没停电不能动手。'],['拆轴伸端的封环和前端盖','线还没拆，电机动不了。'],['拆风罩、松开后端盖螺丝','说明书是先拆前端盖。'],['后端盖连着转子一起抽出来，别刮线圈','端盖还没松开，抽不动。'],
 ['用拉马拔下旧轴承，记下型号','转子还没抽出来，够不着。'],['擦干净，压上同型号新轴承，只压内圈','旧的还没拔。'],['加锂基脂，加到 1/2～2/3','新轴承还没装上。'],['照拆的反顺序装回去','油脂还没加。'],
 ['用手盘轴，看顺不顺','还没装好，盘不了。'],['量三相电阻，摇绝缘','先盘轴，装歪了还得重拆。'],['空转试机，听声音、摸轴承温度，再带负荷','没量过不能送电。']
];
let step, mix;
function ord(){ $('odone').innerHTML = O.slice(0,step).map(function(o){ return '<li>'+o[0]+'</li>'; }).join(''); $('ord').innerHTML = mix.filter(function(i){ return i>=step; }).map(function(i){ return '<button class="btn" data-i="'+i+'">'+O[i][0]+'</button>'; }).join(''); }
$('ord').onclick = function(e){ const b = e.target.closest('[data-i]'); if(!b) return; const i = +b.dataset.i; if(i!==step){ say($('ores'),'bad','还不到这步。'+O[i][1]); return; } step++; say($('ores'),'ok',step===O.length?'✓ 全对，轴承换好了。':'✓ 对，下一步呢？'); ord(); };
$('oreset').onclick = function(){ step = 0; mix = O.map(function(_,i){ return i; }).sort(function(){ return Math.random()-.5; }); say($('ores'),'','第一步先干什么？'); ord(); }; $('oreset').onclick();

$('faults').innerHTML = [
 ['按了起动，一点反应没有','没来电、接线断了、保护跳了。先查开关和电缆，不一定是电机。'],
 ['嗡嗡响，不转','<b>马上停。</b>缺一相（保险、触点、电缆断芯、线圈断）；水泵被泥沙卡住；电压太低。先用手盘轴，再量三相。'],
 ['转着特别烫','带得太重；电压低；线圈里短路；转子擦着定子；风扇坏了、外壳糊满泥。先清泥，量电流。'],
 ['轴承那头烫、响','油脂太多、太少或脏了；轴承坏了；跟水泵没对正。轴承温度<b>不许超过 95℃</b>。'],
 ['抖得厉害','地脚螺丝松了；没对正；轴承坏了；轴弯了；缺相。先紧螺丝。'],
 ['外壳麻手','<b>马上停电。</b>线圈受潮或碰壳，接地线又没接好。两样都要查。'],
 ['换完线转反了','三根电源线<b>任意对调两根</b>。停电再换。水泵、局扇反转也会出一点水、一点风，别以为是正的。']
].map(function(f){ return '<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'; }).join('');

MB.quiz($('quiz'), [
 {q:'量三相线圈：2.4、2.4、1.6 欧，说明什么？', o:['正常','1.6 那一相里面短路了','受潮了'], a:1, e:'三相要差不多。小的那相有些圈短在一起了。'},
 {q:'铭牌写 380/660V，△/Y，来电 660V，怎么接？', o:['△','Y'], a:1, e:'660 对应后面的 Y。接成 △ 会烧。'},
 {q:'烘干时热着量，绝缘比烘之前还低，怎么办？', o:['烘坏了，扔掉','正常，接着烘','加到 150℃ 快点烘'], a:1, e:'热的时候绝缘本来就低，水气排完会涨上来。绕组不能超过 120℃。'},
 {q:'给轴承加油脂，加多少？', o:['塞满，越多越好','1/2 到 2/3','抹一点就行'], a:1, e:'太多散不了热，会发烫。'},
 {q:'电机嗡嗡响不转，该怎么做？', o:['多按几次起动','马上停电，查缺相和卡住','拿棍子拨一下'], a:1, e:'这时电流很大，很快会烧线圈。'}
], 'mine_m15_quiz');
MB.pager($('pager'), 15);
