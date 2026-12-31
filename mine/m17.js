/* 第 17 课 局扇 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };

/* ── 17.1 3D ── */
const PART = { case:['外壳','铁筒，壳上有<b>箭头</b>标着风往哪吹。'], inlet:['进风口','喇叭口加铁丝网，挡住石头、破布。<b>2 米内不许堆东西。</b>'], imp:['叶轮','像船桨一样把风往里推。和外壳的缝很小，歪一点就刮壳，哗哗响。'], motor:['电机','装在风筒正中，靠吹过去的风散热。进风口堵了，它就发烫。'], leg:['支架','垫高，别泡水、别吸灰。'], sw:['开关','放在来风的那边，<b>里面出事了，在外面就能操作</b>。'], duct:['风筒','软布筒，一节一节接。<b>要阻燃的</b>，挂平、拉直、接严。放炮、过车最容易弄破。'], face:['掘进面','放炮的地方，炮烟最浓。风要一直送到这里。'], wall:['巷道','只有一个口，是死胡同，风自己进不来。'] };
const F3 = {run:false,rev:false,torn:false,cut:true}; let D = null;
function fctl(){ const b = $('ctl').children; [['run','停局扇','开局扇'],['rev','改回正转','反转'],['torn','补好风筒','风筒破个洞']].forEach(function(x,i){ b[i].textContent = F3[x[0]]?x[1]:x[2]; b[i].classList.toggle('on',F3[x[0]]); }); b[3].textContent = F3.cut?'合上外壳':'切开看'; if(D) D.set(Object.assign({},F3)); }
window.FAN = { ready:function(d){ D = d; FAN.D = d; fctl(); }, pick:function(k){ if(PART[k]) say($('fsay'),'','<b>'+PART[k][0]+'</b>：'+PART[k][1]); } };
$('ctl').onclick = function(e){ const b = e.target.closest('[data-c]'); if(!b) return; const c = b.dataset.c; F3[c] = !F3[c]; fctl(); if(c==='cut') return;
 say($('fsay'), F3.run&&(F3.rev||F3.torn)||!F3.run?'bad':'ok', !F3.run ? '停了，风送不进去，<b>烟又慢慢聚起来</b>。里面有人的话，这时候必须撤。' : F3.rev ? '<b>转反了：</b>风变小了，还是从里往外吸。掘进面的烟出不来多少。' : F3.torn ? '<b>风从破洞跑了，</b>到不了掘进面。靠外面的烟散了，<b>最里头还是有烟</b>。' : '新鲜风顺着风筒到最里头，把烟往外赶。真巷道没这么快，<b>至少吹 30 分钟，还要测气</b>。'); };
$('vw').onclick = function(e){ const b = e.target.closest('[data-v]'); if(b&&D) D.look(b.dataset.v); };
fctl();

/* 俯视图：左边一条大巷（风从上往下走），右边死胡同。fx 局扇位置，ex 风筒出口 */
function plan(o){ const fx = o.fx, ex = o.ex, sm = o.smoke;
 let s = '<rect width="360" height="220" fill="#8d8371"/><path d="M14 0H84V74H346V146H84V220H14Z" fill="#d6cfbd" stroke="#1c1c1a" stroke-width="2"/><path d="M30 20V52M24 44l6 9 6 -9M30 170V202M24 194l6 9 6 -9" stroke="#2a86c8" stroke-width="4" fill="none"/><text x="44" y="24" font-size="12">来风</text><text x="44" y="208" font-size="12">回风</text>';
 for(let i=0;i<16;i++){ const x = 330-(i%8)*(sm>.6?30:sm>.3?17:8), y = 88+((i*29)%46); if(sm>.02) s += '<circle cx="'+x+'" cy="'+y+'" r="'+(11+i%4*3)+'" fill="#efe6cd" opacity="'+Math.min(.85,.35+sm*.5).toFixed(2)+'"/>'; }
 const y0 = o.fy, bend = o.bend;
 s += '<path d="M'+fx+' '+y0+(y0<74?'C'+(fx+24)+' '+y0+' 84 86 108 88':'')+(bend?'C150 60 170 138 205 104S'+(ex-20)+' 130 '+ex+' 96':'L'+ex+' 88')+'" fill="none" stroke="#e0662a" stroke-width="13" stroke-linejoin="round"/>';
 if(o.hole) s += '<path d="M176 80l9 6 -4 9 -10 -3z" fill="#1a0d06"/>'+(o.on?'<path d="M180 98l-8 26M186 98l4 28" stroke="#2a86c8" stroke-width="4"/>':''); if(o.pinch) s += '<path d="M196 74h18v14h-18z" fill="#5b6b45" stroke="#1c1c1a" stroke-width="2"/><text x="205" y="68" font-size="12" text-anchor="middle">压住了</text>';
 s += '<rect x="'+(fx-15)+'" y="'+(y0-14)+'" width="30" height="28" rx="4" fill="'+(o.on?'#3f9a4c':'#d9a514')+'" stroke="#1c1c1a" stroke-width="2"/><text x="'+fx+'" y="'+(y0+5)+'" font-size="12" font-weight="700" text-anchor="middle"'+(o.on?' fill="#fff"':'')+'>扇</text>';
 if(o.on&&o.jet) s += '<path d="M'+(ex+8)+' 88h'+Math.max(10,26*o.jet)+'m-8 -6l9 6 -9 6" stroke="#2a86c8" stroke-width="'+(2+3*o.jet)+'" fill="none"/>'; if(o.on&&o.suck) s += '<path d="M'+(ex+34)+' 88h-24m8 -6l-9 6 9 6" stroke="#c0392b" stroke-width="4" fill="none"/>';
 s += '<text x="342" y="164" font-size="12" text-anchor="end">掘进面</text>'; if(o.men) [282,304,326].forEach(function(x){ s += '<circle cx="'+x+'" cy="118" r="6" fill="#d9480f" stroke="#1c1c1a"/><path d="M'+x+' 124v13" stroke="#1c1c1a" stroke-width="5"/>'; });
 if(o.fence) s += '<path d="M92 76V144M86 92h12M86 110h12M86 128h12" stroke="#c0392b" stroke-width="4"/><text x="106" y="166" font-size="12" font-weight="700" fill="#fff">禁止入内</text>'; return s; }

/* ── 17.2 布置 ── */
const PU = {loc:null,gap:null,hang:null}; let pr = '';
function pdraw(){ const good = pr==='ok', l = PU.loc===0; $('put').innerHTML = plan({fx:l?150:52,fy:l?110:64,ex:[200,276,322][PU.gap===null?1:PU.gap],bend:PU.hang===0,on:!!pr,jet:good?1:pr?.4:0,smoke:good?.12:.9});
 document.querySelectorAll('[data-g]').forEach(function(g){ [].forEach.call(g.children,function(b){ b.classList.toggle('on',PU[g.dataset.g]===+b.dataset.v); }); }); }
document.querySelectorAll('[data-g]').forEach(function(g){ g.onclick = function(e){ const b = e.target.closest('[data-v]'); if(!b) return; PU[g.dataset.g] = +b.dataset.v; pr = ''; say($('pres'),'','选好了就开。'); pdraw(); }; });
$('pgo').onclick = function(){ if(PU.loc===null||PU.gap===null||PU.hang===null){ say($('pres'),'bad','还有没选的。'); return; } const w = [];
 if(PU.loc===0) w.push('<b>局扇放在死胡同里：</b>它把里面的炮烟吸进去，又吹回来，叫<b>循环风</b>，烟永远排不掉。要放在外面来风那边，离回风口 10 米以上。');
 if(PU.gap===0) w.push('<b>风筒口太远：</b>风没到跟前就散了，最里头还是闷的。往里吹的不许超过 10 米。'); if(PU.gap===2) w.push('<b>顶得太近：</b>没违反 10 米，但一放炮就崩坏。放炮前要能往后收。');
 if(PU.hang===0) w.push('<b>风筒拖地打弯：</b>风阻大，车一压就破。通知要求挂平直、牢固、接严。'); pr = w.length?'bad':'ok'; say($('pres'),w.length?'bad':'ok',w.length?w.join('<br>'):'<b>✓ 装对了，烟排出来了。</b>掘进面往前推，风筒也要跟着接长，一直保持 10 米以内。'); pdraw(); };
pdraw();

/* ── 17.3 停风 ── */
const O = [
 ['喊里面的人马上撤到有新鲜风的地方，点清人数','<b>人还在里面！</b>先救人，机器后修。'],['口上拦住，挂「禁止入内」，留人看着','别人不知道停风了，会走进去。'],['报告班长、调度','先把口子拦住。'],['停电、上锁、挂牌，在外面查局扇','还没报告。'],
 ['修好，确认里面没人、风筒接好，送电开局扇','还没停电查。'],['连着吹 30 分钟以上','局扇还没开起来。'],['戴好防护，拿仪器从外往里测气','还没吹够。'],['合格了，班长同意，撤栅栏，人再进','还没测气，看不见的毒气也会死人。']
];
let step, mix;
function ord(){ $('odone').innerHTML = O.slice(0,step).map(function(o){ return '<li>'+o[0]+'</li>'; }).join(''); $('ord').innerHTML = mix.filter(function(i){ return i>=step; }).map(function(i){ return '<button class="btn" data-i="'+i+'">'+O[i][0]+'</button>'; }).join(''); }
$('ord').onclick = function(e){ const b = e.target.closest('[data-i]'); if(!b) return; const i = +b.dataset.i; if(i!==step){ say($('ores'),'bad',step===0?O[0][1]:'还不到这步。'+(i>step?O[step][0].split('，')[0]+'，做了吗？':'')); return; } step++; say($('ores'),'ok',step===O.length?'✓ 全对，一个人都没伤着。':'✓ 对，下一步呢？'); ord(); };
$('oreset').onclick = function(){ step = 0; mix = O.map(function(_,i){ return i; }).sort(function(){ return Math.random()-.5; }); say($('ores'),'','局扇停了，你第一步干什么？'); ord(); }; $('oreset').onclick();

/* ── 17.4 六台坏的 ── */
const G = {mouth:'布条被吸住，挺有劲，方向也对。',duct:'风筒没破，挂得直。',inlet:'局扇放在来风那边，进风口干净。',amp:'三相都是 11 A，和铭牌差不多。',hand:'盘着顺，四周缝一样宽。',meg:'三相对外壳都有 200 MΩ。'};
const Q = [
 {k:'torn', say:'刚放过炮，掘进面的烟散不掉。局扇听着正常。', d:{hole:1,jet:.25,smoke:.8}, r:{duct:'<b>中间崩了一个大口子，风全从那跑了。</b>'}, need:['duct'], why:'局扇是好的，风在半路跑了。', fix:'换掉这一节或补严。以后放炮前把前面的风筒往后收。'},
 {k:'rev', say:'换完开关里的线，风小了很多。', d:{suck:1,smoke:.85}, r:{mouth:'<b>布条不往里吸，反而往外飘！</b>还没什么劲。',amp:'三相一样，9 A。'}, need:['mouth'], why:'两相接换了，叶轮转反。该进风的这头在往外吹，风还特别小。', fix:'停电验电，对调两根电源线，再看和壳上箭头对不对。'},
 {k:'phase', say:'一送电嗡嗡响，不转。', d:{smoke:1,noair:1}, r:{mouth:'布条一动不动。',amp:'<b>L2 是 0，另外两相冲到 45 A！</b>马上停。'}, need:['amp'], why:'缺一相，转不起来。', fix:'马上停。查开关触点、保险、电缆断芯。有备用的先换上，别让里面等着。'},
 {k:'rub', say:'声音哗哗的，外壳一抖一抖。', d:{jet:.6,smoke:.5}, r:{amp:'三相一样，14 A，偏大。',hand:'<b>盘到一个地方就刮壳，</b>一边的缝快没了，有片叶子碰弯了。'}, need:['hand'], why:'叶轮变形，刮着外壳。', fix:'不能再用，叶片会断了飞出来。换叶轮或换整台。轴承也要查。'},
 {k:'wet', say:'在潮湿的地方放了两个月，一开就跳漏电。', trip:'漏电', d:{smoke:1,noair:1}, r:{mouth:'布条一动不动。',amp:'一开就跳，来不及量。',meg:'<b>三相对外壳只有 0.3 MΩ。</b>电缆单独摇是好的。'}, need:['meg'], why:'放久受潮，绝缘低了。厂家要求冷态不低于 50 MΩ。', fix:'换一台好的先送风。这台拉回去烘干（第 15 课），合格再用。'},
 {k:'loop', say:'局扇、风筒都新换的，风也大，可烟就是排不掉。', d:{inside:1,jet:1,smoke:.9}, r:{inlet:'<b>局扇装在死胡同里头，正吸着往外走的炮烟。</b>'}, need:['inlet'], why:'它把炮烟吸进去又吹回来，在里面打转，叫循环风。', fix:'把局扇挪到外面来风那边，离回风口 10 米以上。'}
];
const PK = [['torn','风筒破了'],['rev','转反了'],['phase','缺相'],['rub','叶轮刮壳'],['wet','电机受潮'],['loop','装错地方，循环风']];
let qi = 0, on, trip, men, seen, done;
function sdraw(){ const q = Q[qi], d = q.d, x = d.inside; $('site').innerHTML = plan({fx:x?150:52,fy:x?110:64,ex:276,on:on,hole:d.hole,jet:on?d.jet:0,suck:on&&d.suck,smoke:on?d.smoke:1,men:men,fence:!men}); $('pw').textContent = on||trip?'停电、上锁、挂牌':'撤牌送电'; $('out').disabled = !men; $('out').textContent = men?'叫里面的人撤出来':'✓ 人撤了，口子拦了'; }
function lg(t){ const L = $('qlog'); if(L.firstChild&&L.firstChild.dataset.t===t) return; const li = document.createElement('li'); li.dataset.t = t; li.innerHTML = t; L.prepend(li); while(L.children.length>7) L.lastChild.remove(); }
function qset(){ const q = Q[qi]; trip = !!q.trip; on = !trip; men = true; seen = {}; done = false; $('qlog').textContent = ''; $('q-no').textContent = '第 '+(qi+1)+' 台，共 '+Q.length+' 台 · 现场的说法'; $('q-say').textContent = q.say; $('qpick').innerHTML = PK.map(function(p){ return '<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>'; }).join(''); say($('qres'),'','里面还有 3 个人。先干什么？'); sdraw(); }
$('out').onclick = function(){ men = false; say($('qres'),'ok','人都出来了，点过数。口子拦好了，开始查。'); sdraw(); };
const STOP = '<b>里面还有人！</b>风已经不正常了，先叫他们撤出来，再查。';
$('pw').onclick = function(){ const q = Q[qi]; if(men){ say($('qres'),'bad',STOP); return; } if(on||trip){ on = trip = false; say($('qres'),'ok','停好了，验过没电。可以盘叶轮、摇绝缘了。'); } else if(q.trip){ trip = true; say($('qres'),'bad','一合就跳：'+q.trip+'。别再合了，停电查。'); } else { on = true; say($('qres'),'','送上电了。'); } sdraw(); };
$('chk').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b) return; const k = b.dataset.k, q = Q[qi], R = $('qres'); if(men){ say(R,'bad',STOP); return; }
 if((k==='hand'||k==='meg')&&(on||trip)){ say(R,'bad','<b>还没停电！</b>'+(k==='hand'?'手伸进去，叶轮一转手就没了。':'带着电不能摇绝缘。')+'先停电、上锁、挂牌。'); return; }
 if((k==='mouth'||k==='amp')&&!on&&!trip){ say(R,'','停着呢，要开着才看得出来。'); return; }
 seen[k] = 1; const t = q.r[k]||G[k]; lg(b.textContent+'：'+t); say(R,'',t+(k==='duct'?'<br><b>往里走要戴自救器、带测气仪，两个人一起，气超标马上退出来。</b>':'')); sdraw(); };
const NM = {mouth:'拿布条在进风口试风',duct:'从外往里看风筒',inlet:'看局扇装在哪',amp:'量三相电流',hand:'盘叶轮',meg:'摇绝缘'};
$('qpick').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b||done) return; const q = Q[qi]; if(men){ say($('qres'),'bad',STOP); return; } if(b.dataset.k!==q.k){ b.disabled = true; say($('qres'),'bad','<b>不是这个。</b>再查查别的。'); return; }
 const m = q.need.filter(function(n){ return !seen[n]; })[0]; if(m){ say($('qres'),'','<b>先别急着下结论。</b>还没做：'+NM[m]+'。'); return; } done = true; b.classList.add('on'); say($('qres'),'ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix+'<br>修好后吹够 30 分钟、测气合格，人再进。'); };
$('qnext').onclick = function(){ qi = (qi+1)%Q.length; qset(); }; qset();

MB.quiz($('quiz'), [
 {q:'要修馈电开关，得把局扇那一路也停了，先干什么？', o:['直接停，修快点','确认死胡同里的人都撤出来了，拦好口子','停了再喊一声'], a:1, e:'里面有人时局扇必须一直转（6.6.3.7）。'},
 {q:'局扇停了一夜，早上要进掘进面，怎么做？', o:['开了局扇就进','开局扇吹 30 分钟以上，再测气，合格才进','看着没烟就进'], a:1, e:'有的毒气看不见、闻不到，一定要用仪器测。'},
 {q:'工友倒在停风的死胡同里，你怎么办？', o:['憋口气冲进去拖出来','喊人一起冲进去','报告、开局扇送风，戴好防护、有人测气，再进'], a:2, e:'冲进去的人也会倒。通知里专门写了，不许盲目施救。'},
 {q:'往里吹的风筒，口子离掘进面最远多少？', o:['10 米','20 米','50 米'], a:0, e:'压入式不超过 10 米；往外抽的不超过 5 米（6.6.3.6）。'},
 {q:'局扇为什么不能放在死胡同里面？', o:['太吵','会把炮烟吸进去又吹回来','没地方挂'], a:1, e:'这叫循环风，烟一直在里面打转。'}
], 'mine_m17_quiz');
MB.pager($('pager'), 17);
