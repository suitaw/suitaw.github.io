/* 第 16 课 潜水泵 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };

/* ── 16.1 3D ── */
const PART = { net:['滤网','挡石头、木片。<b>堵了就抽不上水</b>，最常要清的就是它。'], vol:['泵壳','把叶轮甩出来的水收拢，送进水管。'], out:['出水管','水从这里往上走。管子打折、破了，上面就没水。'],
 imp:['叶轮','转起来把水甩出去。卡了石头就转不动，电流猛涨。<b>转反了也会出一点水，但很小。</b>'], oilr:['油室外壳','里面装着油，隔在电机和水之间。'], oil:['油','润滑密封。<b>油变成奶白色，就是进水了</b>，密封坏了。油不能灌满。'],
 seal:['机械密封（红圈）','轴要转，水又不能进去，全靠它。<b>磨坏了，水先进油室，再进电机</b>，就跳漏电。'], mot:['电机外壳','靠外面的水给它散热。埋在泥里、抽干了，都会烫坏。'], sta:['定子铁芯','线圈嵌在里面，不转。'], coil:['线圈','三相线圈。进水、缺相、过热，烧的都是它。'],
 rot:['转子','带着轴和叶轮一起转。'], sh:['轴','电机和叶轮共用一根。'], brg:['轴承','上下各一个。坏了会响、会抖，把密封也带坏。'], ring:['提环','<b>吊泵只能拴这里。</b>'], cab:['电缆和进线口','<b>不许拿它提泵</b>：一拽，进线口就松了，水顺着进去。'] };
const P3 = {run:false,rev:false,cut:true}; let D = null;
function pctl(){ const b = $('ctl').children; b[0].textContent = P3.run?'停泵':'开泵'; b[0].classList.toggle('on',P3.run); b[1].textContent = P3.rev?'改回正转':'反转'; b[1].classList.toggle('on',P3.rev); b[2].textContent = P3.cut?'合上外壳':'切开看'; if(D) D.set(Object.assign({},P3)); }
window.PUMP = { ready:function(d){ D = d; PUMP.D = d; pctl(); }, pick:function(k){ if(PART[k]) say($('psay'),'','<b>'+PART[k][0]+'</b>：'+PART[k][1]); } };
$('ctl').onclick = function(e){ const b = e.target.closest('[data-c]'); if(!b) return; const c = b.dataset.c; P3[c] = !P3[c]; pctl();
 say($('psay'),'', c==='cut' ? (P3.cut?'切开了，点零件看说明。':'这是平时看到的样子。') : !P3.run ? '停着。点「开泵」。' : P3.rev ? '<b>转反了：</b>水只有一点点，管子上不去。声音听着像正常的，<b>最容易被骗</b>。' : '正转：水从滤网进，叶轮甩出去，顺着管子上去。'); };
$('vw').onclick = function(e){ const b = e.target.closest('[data-v]'); if(b&&D) D.look(b.dataset.v); };
pctl();

/* 画一台小泵，中心 x、底 y */
function pump(x,y,o){ o = o||{}; return '<g transform="translate('+x+' '+y+')'+(o.r?' rotate('+o.r+')':'')+'"><path d="M-11 -92a11 11 0 0 1 22 0" fill="none" stroke="#55585c" stroke-width="4"/><rect x="-22" y="-92" width="44" height="52" rx="4" fill="#3f6f86" stroke="#1c1c1a" stroke-width="2"/><rect x="-18" y="-40" width="36" height="10" fill="#d9a514" stroke="#1c1c1a"/><rect x="-24" y="-30" width="48" height="15" rx="3" fill="#3f6f86" stroke="#1c1c1a" stroke-width="2"/><path d="M-20 -15V0M-12 -15V0M-4 -15V0M4 -15V0M12 -15V0M20 -15V0M-23 0H23" stroke="#1c1c1a" stroke-width="2.5"/>'+(o.clog?'<path d="M-24 -2q6 -12 12 -4t12 -4t12 2t12 -4v12h-48z" fill="#6d5f4a"/>':'')+'</g>'; }

/* ── 16.2 放泵 ── */
const PU = {rope:null,deep:null,pe:null}; let pst = '';
function pdraw(){ const dp = PU.deep===null?1:PU.deep, py = [196,238,270][dp], c = PU.rope===0;
 let s = '<rect width="360" height="300" fill="#c9c3b2"/><path d="M0 130H84V280H276V130H360V300H0Z" fill="#8d8371" stroke="#1c1c1a" stroke-width="2"/><rect x="85" y="176" width="190" height="80" fill="#8fbcd0"/><rect x="85" y="250" width="190" height="30" fill="#6d5f4a"/><path d="M85 176H275" stroke="#3a7fa3" stroke-width="2"/>'+
 '<rect x="296" y="78" width="48" height="52" rx="4" fill="#d9a514" stroke="#1c1c1a" stroke-width="2"/><text x="320" y="108" font-size="13" font-weight="700" text-anchor="middle">开关</text><path d="M150 26H210" stroke="#1c1c1a" stroke-width="7"/>'+
 '<path d="M296 112C250 '+(c?60:140)+' 210 '+(c?20:py-140)+' 186 '+(c?28:py-96)+(c?'L184 '+(py-94):'')+'" fill="none" stroke="#1d1e20" stroke-width="6"/>'+
 (PU.rope===1?'<path d="M180 28V'+(py-102)+'" stroke="#b98a3a" stroke-width="5" stroke-dasharray="9 3"/>':'')+pump(180,py)+
 (dp===2?'<path d="M85 250H275V280H85Z" fill="#6d5f4a" opacity=".82"/>':'')+
 (PU.pe===1?'<path d="M330 130V154M316 154h28M321 160h18M326 166h8" stroke="#2f7d3b" stroke-width="4" fill="none"/>':'')+
 '<path d="M157 '+(py-22)+'H118V70H60" fill="none" stroke="#2f4f6e" stroke-width="10"/>'+(pst==='ok'?'<path d="M56 70q-24 4 -28 44" fill="none" stroke="#3a9be0" stroke-width="9" stroke-linecap="round"/>':'')+
 '<text x="100" y="272" font-size="13" fill="#fff">泥</text><text x="250" y="196" font-size="13">水</text>';
 $('put').innerHTML = s; document.querySelectorAll('[data-g]').forEach(function(g){ [].forEach.call(g.children,function(b){ b.classList.toggle('on',PU[g.dataset.g]===+b.dataset.v); }); }); }
document.querySelectorAll('[data-g]').forEach(function(g){ g.onclick = function(e){ const b = e.target.closest('[data-v]'); if(!b) return; PU[g.dataset.g] = +b.dataset.v; pst = ''; say($('pres'),'','选好了就送电开泵。'); pdraw(); }; });
$('pgo').onclick = function(){ if(PU.rope===null||PU.deep===null||PU.pe===null){ say($('pres'),'bad','还有没选的。'); return; } const w = [];
 if(PU.pe===0) w.push('<b>外壳没接地：</b>一漏电，整坑水都可能带电，靠近的人会触电。'); if(PU.rope===0) w.push('<b>拽着电缆吊：</b>进线口会松，水顺着电缆进电机；拉断了泵就掉下去。');
 if(PU.deep===0) w.push('<b>滤网露着：</b>吸进空气，水一阵有一阵没有，电机也散不了热。'); if(PU.deep===2) w.push('<b>坐进泥里：</b>滤网堵，电机闷着，线圈会烧。说明书专门写了这种不保修。');
 pst = w.length?'':'ok'; say($('pres'),w.length?'bad':'ok',w.length?w.join('<br>'):'<b>✓ 放好了，出水正常。</b>掘进面泥多，可以把泵放进铁筐或垫高，别让它慢慢陷下去。水位会降，要有人看着。'); pdraw(); };
pdraw();

/* ── 16.3 七台坏泵 ── flow 0~1；r：每项检查看到什么；need：至少查过什么 */
const G = {lvl:'水够深，滤网没在水里。',pipe:'水管没打折，也没漏。',amp:'三相都是 8.2A，和铭牌差不多。',lift:'滤网干净，叶轮用手盘得动。',meg:'三相对外壳都有 200 MΩ。',dir:'转向和泵上箭头一样。'};
const Q = [
 {k:'rev', say:'刚换完电缆，泵响着，上面只有一点点水。', flow:.2, r:{amp:'三相都是 6 A，一样大，比平时小。',dir:'<b>和泵上的箭头相反！</b>'}, need:['dir'], why:'换电缆时两相接换了位置，转反了。反转也会出一点水，听声音听不出来。', fix:'停电验电，任意对调两根电源线，再点动看一次。'},
 {k:'clog', say:'水一天比一天小，声音发闷。', flow:.3, r:{amp:'三相都是 6.5 A，一样大，偏小。',lift:'<b>滤网糊满了泥和碎草。</b>清开后，叶轮盘得动。',clog:1}, need:['lift'], why:'滤网堵了，水进不去。', fix:'停电提上来冲干净，放回去时垫高，离开泥。'},
 {k:'phase', say:'一送电就嗡嗡响，不出水。', flow:0, r:{amp:'<b>L1 是 0</b>，L2、L3 都冲到 30 A！赶紧停。',lvl:'水够深。'}, need:['amp'], why:'缺了一相，转不起来，另外两相电流猛涨。', fix:'马上停。查开关触点、保险、电缆断芯（第 5 课的办法）。'},
 {k:'wet', say:'一开就跳漏电，复位再开还跳。', flow:0, trip:'漏电', r:{amp:'一开就跳，来不及量。',meg:'<b>三相对外壳只有 0.1 MΩ。</b>电缆单独拆下来摇是好的。'}, need:['meg'], why:'电缆是好的，泵里绝缘低，水进电机了，多半是机械密封坏了。', fix:'换备用泵先抽水。坏泵送修：换密封、烘干、摇合格。<b>不许退掉漏电保护硬开。</b>'},
 {k:'jam', say:'刚放过炮，一开就跳过载。', flow:0, trip:'过载', r:{amp:'一合上，三相都冲到 40 A，马上跳了。',lift:'<b>叶轮盘不动，卡着一块石头。</b>滤网破了个口子。'}, need:['lift'], why:'石头从滤网破口进去，把叶轮卡死了。', fix:'停电挂牌再掏石头，滤网补好或换掉，盘着顺了再下水。'},
 {k:'pipe', say:'泵声音正常，上面管口不出水。', flow:0, r:{pipe:'<b>半路管接头脱开了，水全喷在巷道里。</b>'}, need:['pipe'], why:'泵是好的，水在半路跑了。', fix:'停泵，把接头接牢。水喷到开关、电缆上的，要先停那边的电再查。'},
 {k:'low', say:'水一阵有、一阵没有，管子一抖一抖。', flow:.5, r:{lvl:'<b>水快抽干了，滤网露出一半，在吸空气。</b>',amp:'三相一样，忽大忽小。'}, need:['lvl'], why:'水位低了，泵在吸空气。', fix:'先停。把泵挪到更深的地方，或者等水涨上来。空转会烧电机。'}
];
const PK = [['rev','转反了'],['clog','滤网堵了'],['phase','缺相'],['wet','电机进水'],['jam','叶轮卡死'],['pipe','水管漏了'],['low','水位太低']];
let qi = 0, on, up, seen, done, trip;
function sdraw(){ const q = Q[qi], low = q.k==='low', wl = low?222:176, f = on?q.flow:0, y = up?150:246;
 let s = '<rect width="360" height="260" fill="#c9c3b2"/><path d="M0 130H84V250H276V130H360V260H0Z" fill="#8d8371" stroke="#1c1c1a" stroke-width="2"/><rect x="85" y="'+wl+'" width="190" height="'+(249-wl)+'" fill="#8fbcd0"/><path d="M85 '+wl+'H275" stroke="#3a7fa3" stroke-width="2"/>';
 s += '<path d="M157 '+(y-22)+'H118V60H52" fill="none" stroke="#2f4f6e" stroke-width="10"/>'; if(q.k==='pipe') s += on ? '<path d="M118 96l-34 -14M118 100l-40 4M118 104l-30 22" stroke="#3a9be0" stroke-width="5" stroke-linecap="round"/><rect x="108" y="92" width="20" height="14" fill="#c9c3b2"/>' : '<rect x="110" y="94" width="16" height="9" fill="#c9c3b2"/>';
 if(f>0) s += '<path d="M48 60q-20 4 -24 '+(20+50*f)+'" fill="none" stroke="#3a9be0" stroke-width="'+(3+9*f)+'" stroke-linecap="round"'+(low?' stroke-dasharray="8 10"':'')+'/>';
 s += '<path d="M296 100C250 90 215 '+(y-120)+' 184 '+(y-94)+'" fill="none" stroke="#1d1e20" stroke-width="6"/>'+(up?'<path d="M180 20V'+(y-102)+'" stroke="#b98a3a" stroke-width="5" stroke-dasharray="9 3"/>':'')+pump(180,y,{clog:q.k==='clog'&&(up||seen.lift)});
 s += '<rect x="292" y="66" width="60" height="64" rx="4" fill="'+(trip?'#c0392b':on?'#2f7d3b':'#7a7d82')+'" stroke="#1c1c1a" stroke-width="2"/><text x="322" y="92" font-size="13" fill="#fff" text-anchor="middle">开关</text><text x="322" y="114" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">'+(trip?'跳：'+q.trip:on?'有电':'已停电')+'</text>';
 if(on) s += '<text x="236" y="40" font-size="14" font-weight="700" fill="#8a2015">'+(q.k==='phase'?'嗡——嗡——':'泵在响')+'</text>';
 $('site').innerHTML = s; $('pw').textContent = on?'停电、上锁、挂牌':trip?'停电、上锁、挂牌':'撤牌送电，开泵'; }
function qset(){ const q = Q[qi]; on = !q.trip; trip = !!q.trip; up = false; seen = {}; done = false; $('qlog').textContent = ''; $('q-no').textContent = '第 '+(qi+1)+' 台，共 '+Q.length+' 台 · 现场的说法'; $('q-say').textContent = q.say; $('qpick').innerHTML = PK.map(function(p){ return '<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>'; }).join(''); say($('qres'),'','先看水位、看水管，再决定停不停电。'); sdraw(); }
function lg(t){ const li = document.createElement('li'); li.innerHTML = t; if($('qlog').firstChild&&$('qlog').firstChild.innerHTML===li.innerHTML) return; $('qlog').prepend(li); while($('qlog').children.length>7) $('qlog').lastChild.remove(); }
$('pw').onclick = function(){ const q = Q[qi]; if(on||trip){ on = trip = false; say($('qres'),'ok','停好了，验过没电。可以提泵、摇绝缘了。'); } else { if(up){ up = false; } if(q.trip){ trip = true; say($('qres'),'bad','一合就跳：'+q.trip+'。别再合了，停电查。'); } else { on = true; say($('qres'),'',q.k==='phase'?'嗡嗡响，不转。<b>别一直开着！</b>':'泵开了。'); } } sdraw(); };
$('chk').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b) return; const k = b.dataset.k, q = Q[qi], R = $('qres');
 if((k==='lift'||k==='meg'||k==='dir')&&(on||trip)){ say(R,'bad','<b>还没停电！</b>'+(k==='meg'?'带着电不能摇绝缘。':'带着电不许提泵、摸泵，水可能带电。')+'先停电、上锁、挂牌。'); return; }
 if(k==='amp'&&!on&&!q.trip){ say(R,'','停着没电流。送上电才能量。'); return; }
 if(k==='dir'&&(q.k==='phase'||q.k==='jam'||q.k==='wet')){ say(R,'','点动不起来，看不出转向。先查别的。'); return; }
 up = k==='lift'||k==='dir'; seen[k] = 1; const t = q.r[k]||G[k]; lg(b.textContent+'：'+t); say(R,'',t+(k==='dir'?'':'')); sdraw(); };
const NM = {dir:'提到地面，点动看转向',lift:'提上来看滤网、盘叶轮',amp:'量三相电流',meg:'摇绝缘',pipe:'顺着水管看',lvl:'看水位'};
$('qpick').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b||done) return; const q = Q[qi]; if(b.dataset.k!==q.k){ b.disabled = true; say($('qres'),'bad','<b>不是这个。</b>再查查别的。'); return; }
 const m = q.need.filter(function(n){ return !seen[n]; })[0]; if(m){ say($('qres'),'','<b>先别急着下结论。</b>还没做：'+NM[m]+'。'); return; } done = true; b.classList.add('on'); say($('qres'),'ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix); };
$('qnext').onclick = function(){ qi = (qi+1)%Q.length; qset(); }; qset();

/* ── 16.4 换泵 ── */
const O = [
 ['旧泵停电、上锁、挂牌，验电','没停电不许碰泵。'],['用绳子把旧泵提上来，拆线，做记号','还没停电。'],['新泵对铭牌：电压、接法、功率','先把旧的停下来、拆下来。'],['查电缆有没有破口，用手盘叶轮','先对铭牌，电压不对就白干。'],
 ['摇绝缘，合格才往下走','先看外观，再摇。'],['接好电源线和接地线','没摇过绝缘，不能接电。'],['在地面转 1 分钟，看转向','线还没接，转不了。'],['停电，接好水管，用绳子拴提环放下去','还没看转向，下水就看不见了。'],
 ['放正，没过滤网，离开泥','泵还没下水。'],['送电，看出水、量电流、听声音','泵还没放好。'],['填记录，旧泵拉走冲洗送修','新泵还没转好。']
];
let step, mix;
function ord(){ $('odone').innerHTML = O.slice(0,step).map(function(o){ return '<li>'+o[0]+'</li>'; }).join(''); $('ord').innerHTML = mix.filter(function(i){ return i>=step; }).map(function(i){ return '<button class="btn" data-i="'+i+'">'+O[i][0]+'</button>'; }).join(''); }
$('ord').onclick = function(e){ const b = e.target.closest('[data-i]'); if(!b) return; const i = +b.dataset.i; if(i!==step){ say($('ores'),'bad','还不到这步。'+O[i][1]); return; } step++; say($('ores'),'ok',step===O.length?'✓ 全对，泵换好了。':'✓ 对，下一步呢？'); ord(); };
$('oreset').onclick = function(){ step = 0; mix = O.map(function(_,i){ return i; }).sort(function(){ return Math.random()-.5; }); say($('ores'),'','第一步先干什么？'); ord(); }; $('oreset').onclick();

MB.quiz($('quiz'), [
 {q:'泵换完电缆，声音正常，水很小，先怀疑什么？', o:['泵老了','转反了','水太脏'], a:1, e:'两相换了位置就会反转，也出一点水，很容易看走眼。'},
 {q:'滤网堵了，水只到膝盖，能不能不停电下去掏？', o:['水浅，没事','不能，先停电上锁挂牌'], a:1, e:'泵一漏电，水就带电，人在水里跑不掉。'},
 {q:'泵一开就跳漏电，电缆单独摇是好的，多半是什么？', o:['水进了电机','滤网堵了','水位低'], a:0, e:'电缆好，那就是泵里绝缘坏了，常见是机械密封坏了进水。'},
 {q:'把泵从坑里提上来，拉哪里？', o:['拉电缆，顺手','拉水管','用绳子拴提环'], a:2, e:'拉电缆，进线口会松，下次一放就进水。'},
 {q:'泵跳闸停了，马上再开行不行？', o:['行，水要漫了','先查原因，凉 15 分钟再开'], a:1, e:'说明书要求 15 分钟后再起动。要是水涨得快，换备用泵。'}
], 'mine_m16_quiz');
MB.pager($('pager'), 16);
