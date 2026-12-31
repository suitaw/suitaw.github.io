/* 第 16 课 潜水泵 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };

/* ── 16.1 3D ── */
const PART = { net:['滤网','挡石头、木片。<b>堵了就抽不上水</b>，最常要清的就是它。'], vol:['泵壳','把叶轮甩出来的水收拢，送进水管。'], out:['出水管','水从这里往上走。管子打折、破了，上面就没水。'],
 imp:['叶轮','转起来把水甩出去。卡了石头就转不动，电流猛涨。<b>转反了也会出一点水，但很小。</b>'], oilr:['油室外壳','里面装着油，隔在电机和水之间。'], oil:['油','润滑密封。<b>油变成奶白色，就是进水了</b>，密封坏了。油不能灌满。'],
 seal:['机械密封（红圈）','轴要转，水又不能进去，全靠它。<b>磨坏了，水先进油室，再进电机</b>，就跳漏电。'], mot:['电机外壳','靠外面的水给它散热。埋在泥里、抽干了，都会烫坏。'], sta:['定子铁芯','线圈嵌在里面，不转。'], coil:['线圈','三相线圈。进水、缺相、过热，烧的都是它。'],
 rot:['转子','带着轴和叶轮一起转。'], sh:['轴','电机和叶轮共用一根。'], brg:['轴承','上下各一个。坏了会响、会抖，把密封也带坏。'], ring:['提环','<b>吊泵只能拴这里。</b>'], cab:['电缆和进线口','<b>不许拿它提泵</b>：一拽，进线口就松了，水顺着进去。'] };
/* 声音：三屏各记各的，露着哪屏放哪屏 */
const HR = {}, SEE = {}; function play(k){ const h = HR[k]||['off',0]; PSND.set(h[0]); PSND.water(h[1]); }
function hear(k,s,w){ HR[k] = [s,w]; if(SEE[k]) play(k); } function see(k,v){ SEE[k] = v; if(v) play(k); else if(!Object.keys(SEE).some(function(x){ return SEE[x]; })){ PSND.set('off'); PSND.water(0); } }
['stage','put3','site3'].forEach(function(i){ const b = document.createElement('button'); b.className = 'snd'; b.textContent = '有声'; b.onclick = function(){ PSND.mute(PSND.on()); document.querySelectorAll('.snd').forEach(function(x){ x.textContent = PSND.on()?'有声':'静音'; }); }; $(i).append(b); });
const P3 = {run:false,rev:false,cut:true}; let D = null;
function pctl(){ const b = $('ctl').children; b[0].textContent = P3.run?'停泵':'开泵'; b[0].classList.toggle('on',P3.run); b[1].textContent = P3.rev?'改回正转':'反转'; b[1].classList.toggle('on',P3.rev); b[2].textContent = P3.cut?'合上外壳':'切开看'; if(D) D.set(Object.assign({},P3)); hear('p',!P3.run?'off':P3.rev?'rev':'run',!P3.run?0:P3.rev?.1:.6); }
window.PUMP = { vis:function(v){ see('p',v); }, ready:function(d){ D = d; PUMP.D = d; pctl(); }, pick:function(k){ if(PART[k]) say($('psay'),'','<b>'+PART[k][0]+'</b>：'+PART[k][1]); } };
$('ctl').onclick = function(e){ const b = e.target.closest('[data-c]'); if(!b) return; const c = b.dataset.c; P3[c] = !P3[c]; pctl();
 say($('psay'),'', c==='cut' ? (P3.cut?'切开了，点零件看说明。':'这是平时看到的样子。') : !P3.run ? '停着。点「开泵」。' : P3.rev ? '<b>转反了：</b>水只有一点点，管子上不去。声音听着像正常的，<b>最容易被骗</b>。' : '正转：水从滤网进，叶轮甩出去，顺着管子上去。'); };
$('vw').onclick = function(e){ const b = e.target.closest('[data-v]'); if(b&&D) D.look(b.dataset.v); };
pctl();

/* 3D 现场：W.put、W.site 建好才有；没建起来就用文字 */
const W = {}; window.SITE = { W:W, ready:function(k,w){ W[k] = w; if(k==='put') pdraw(); else { sdraw(); w.jump(); } }, vis:see, pick:function(k,p){ if(k==='put') return; if(p==='sw') $('pw').onclick(); else { const c = {pipe:'pipe',out:'pipe',cab:'cab',water:'lvl',mud:'lvl'}[p]; if(c) check(c); } } };

/* ── 16.2 放泵 ── */
const PU = {rope:null,deep:null,pe:null}; let pst = '';
function pdraw(){ const dp = PU.deep===null?1:PU.deep, run = pst!=='', f = dp===0?.5:dp===2?.2:1;
 if(W.put) W.put.set({rope:PU.rope,y:[1.85,.5,-.2][dp],lvl:1.9,pe:PU.pe===1,on:run,flow:f,air:run&&dp===0,lab:run?'有电':'停电',lamp:run?'#4bd06a':'#9aa39e'});
 hear('put',!run?'off':['air','run','clog'][dp],run?f*.6:0);
 document.querySelectorAll('[data-g]').forEach(function(g){ [].forEach.call(g.children,function(b){ b.classList.toggle('on',PU[g.dataset.g]===+b.dataset.v); }); }); }
document.querySelectorAll('[data-g]').forEach(function(g){ g.onclick = function(e){ const b = e.target.closest('[data-v]'); if(!b) return; PU[g.dataset.g] = +b.dataset.v; pst = ''; say($('pres'),'','选好了就送电开泵。'); pdraw(); }; });
$('pgo').onclick = function(){ if(PU.rope===null||PU.deep===null||PU.pe===null){ say($('pres'),'bad','还有没选的。'); return; } const w = [];
 if(PU.pe===0) w.push('<b>外壳没接地：</b>一漏电，整坑水都可能带电，靠近的人会触电。'); if(PU.rope===0) w.push('<b>拽着电缆吊：</b>进线口会松，水顺着电缆进电机；拉断了泵就掉下去。');
 if(PU.deep===0) w.push('<b>滤网露着：</b>吸进空气，水一阵有一阵没有，电机也散不了热。'); if(PU.deep===2) w.push('<b>坐进泥里：</b>滤网堵，电机闷着，线圈会烧。说明书专门写了这种不保修。');
 pst = w.length?'bad':'ok'; say($('pres'),w.length?'bad':'ok',w.length?w.join('<br>'):'<b>✓ 放好了，出水正常。</b>掘进面泥多，可以把泵放进铁筐或垫高，别让它慢慢陷下去。水位会降，要有人看着。'); pdraw(); };
pdraw();

/* ── 16.3 十台坏泵 ── flow 0~1；r 检查结果（没有 3D 时用）；v 有 3D 时说的话，不点破；a 三相电流；m 绝缘；need 至少查过什么；see 毛病在哪个镜头 */
const G = {lvl:'水够深，滤网没在水里。',pipe:'水管没打折，也没漏。',cab:'电缆没压着，皮也是好的。',amp:'三相一样大，和铭牌差不多。',lift:'滤网干净，壳子完好，叶轮用手盘得动。',meg:'三相对外壳都合格。',dir:'转向和泵上箭头一样。',ear:'声音正常。'};
const GV = {lvl:'看水面在哪，滤网没进去没有。',pipe:'顺着水管看一遍。',cab:'顺着电缆看一遍。<b>没停电别伸手摸。</b>',lift:'提上来了。转一转，看滤网、看壳子。用手盘叶轮：<b>转得顺。</b>',dir:'点一下。看叶轮往哪边转，跟红箭头比。（为了看清，滤网没画）'};
const Q = [
 {k:'rev', say:'刚换完电缆，泵响着，上面只有一点点水。', snd:'rev', flow:.2, a:[6,6,6], r:{amp:'一样大，比平时小。',dir:'<b>和泵上的箭头相反！</b>'}, need:['dir'], see:'dir', why:'换电缆时两相接换了位置，转反了。反转也会出一点水，听声音听不出来。', fix:'停电验电，任意对调两根电源线，再点动看一次。'},
 {k:'clog', say:'水一天比一天小，声音发闷。', snd:'clog', flow:.3, a:[6.5,6.5,6.4], r:{amp:'一样大，偏小。',lift:'<b>滤网糊满了泥和碎草。</b>清开后，叶轮盘得动。'}, need:['lift'], see:'net', why:'滤网堵了，水进不去。', fix:'停电提上来冲干净，放回去时垫高，离开泥。'},
 {k:'phase', say:'一送电就嗡嗡响，不出水。', snd:'phase', flow:0, a:[0,30,31], r:{amp:'<b>赶紧停！</b>',cab:'<b>电缆被石头压扁了。</b>'}, need:['amp'], see:'cab', why:'缺了一相，转不起来，另外两相电流猛涨。石头把电缆压扁，里面一根断了。', fix:'马上停。查开关触点、保险、电缆断芯（第 5 课的办法）。'},
 {k:'wet', say:'用了一年没保养，一开就跳漏电，复位再开还跳。', flow:0, trip:'漏电', m:'0.1', r:{meg:'<b>太低了。</b>电缆单独拆下来摇是好的。',lift:'叶轮盘得动。<b>油室接缝往下淌奶白色的油。</b>'}, need:['meg'], see:'net', why:'电缆是好的，泵里绝缘低，水进电机了。油变奶白，就是机械密封坏了、水进了油室。', fix:'换备用泵先抽水。坏泵送修：换密封、烘干、摇合格。<b>不许退掉漏电保护硬开。</b>'},
 {k:'jam', say:'刚放过炮，一开就跳过载。', flow:0, trip:'过载', a:[40,41,40], r:{amp:'一合上就冲上去，马上跳了。',lift:'<b>叶轮盘不动，卡着一块石头。</b>滤网破了个口子。'}, v:{lift:'提上来了。用手盘叶轮：<b>盘不动！</b>转一转，看卡在哪。'}, need:['lift'], see:'net', why:'石头从滤网破口进去，把叶轮卡死了。', fix:'停电挂牌再掏石头，滤网补好或换掉，盘着顺了再下水。'},
 {k:'pipe', say:'泵声音正常，上面管口不出水。', snd:'run', flow:1, r:{pipe:'<b>半路管接头脱开了，水全喷在巷道里。</b>'}, need:['pipe'], see:'pipe', why:'泵是好的，管接头脱开了，水在半路跑了。', fix:'停泵，把接头接牢。水喷到开关、电缆上的，要先停那边的电再查。'},
 {k:'low', say:'水一阵有、一阵没有，管子一抖一抖。', snd:'air', flow:.5, r:{lvl:'<b>水快抽干了，滤网露出一半，在吸空气。</b>',amp:'三相一样，忽大忽小。'}, need:['lvl'], see:'lvl', why:'水位低了，滤网露出来，泵在吸空气。', fix:'先停。把泵挪到更深的地方，或者等水涨上来。空转会烧电机。'},
 {k:'crack', say:'昨天让矿车碰了一下，今天一开就跳漏电。', flow:0, trip:'漏电', m:'0.05', r:{meg:'<b>太低了。</b>电缆单独拆下来摇是好的。',lift:'<b>电机外壳裂了一道缝。</b>叶轮盘得动。'}, need:['lift','meg'], see:'shell', why:'外壳撞裂了，水从裂缝直接进电机。', fix:'换备用泵，坏的送修。<b>隔爆的壳子裂了就算失爆，不许自己焊一下接着用。</b>'},
 {k:'cut', say:'昨天挪过电缆，今天一开就跳漏电。', flow:0, trip:'漏电', m:'0', r:{meg:'整条线摇是 0。<b>拆开分着摇：泵 200，电缆是 0。</b>',cab:'<b>电缆皮磨破了，里面的芯线露出来了。</b>'}, need:['cab','meg'], see:'cab', why:'电缆外皮在坑沿上磨破，芯线碰地，漏电保护跳了。泵没坏。', fix:'停电上锁挂牌，把坏的那段换掉或按规定修补，摇合格再用。<b>不许缠点胶布就下水。</b>'},
 {k:'bear', say:'水还行，就是咔啦咔啦响，泵也在抖。', snd:'bearing', flow:.95, a:[9,9.1,9], r:{ear:'<b>咔啦咔啦，像里面有碎石子。</b>',amp:'三相一样大，比平时高一点。',lift:'滤网、壳子都好。<b>用手盘叶轮，一顿一顿的，发涩。</b>'}, v:{lift:'提上来了，滤网、壳子看着都好。用手盘叶轮：<b>一顿一顿的，咯噔响。</b>'}, need:['lift'], see:'net', why:'轴承坏了。滚珠磨花了，一转就响，轴也晃。', fix:'别拖。换备用泵，坏的送修换轴承。轴一晃，密封跟着坏，再往后就烧线圈。'}
];
const PK = [['rev','转反了'],['clog','滤网堵了'],['phase','缺相'],['wet','密封坏了'],['jam','叶轮卡死'],['pipe','水管漏了'],['low','水位太低'],['crack','外壳裂了'],['cut','电缆破皮'],['bear','轴承坏了']];
let qi = 0, on, up, seen, done, trip, dir, tm = 0; const good = {};
function sdraw(){ const q = Q[qi], low = q.k==='low', w = W.site, off = !on&&!trip; if(w) w.set({fault:{bear:'bearing'}[q.k]||q.k,rope:1,pe:true,y:up?2.95:low?.1:.5,lvl:low?.2:1.9,on:!!on,flow:q.flow,air:low,dir:dir||0,lab:trip?'跳:'+q.trip:on?'有电':'停电',lamp:trip?'#ff5140':on?'#4bd06a':'#aab3ae'});
 if(!tm) hear('site',on?q.snd:'off',on?q.flow*(q.k==='pipe'?1:.6):0); $('pw').textContent = off?'撤牌送电，开泵':'停电、上锁、挂牌'; $('pw').className = off?'off':''; }
function cam(n){ if(W.site) W.site.look(n); } function lcd(t){ $('lcd').hidden = !t; $('lcd').textContent = t||''; }
function nums(){ $('qn').innerHTML = Q.map(function(q,i){ return '<button data-n="'+i+'" class="'+(i===qi?'on':good[i]?'y':'')+'" aria-label="第 '+(i+1)+' 台">'+(i+1)+'</button>'; }).join(''); }
function qset(){ const q = Q[qi]; clearTimeout(tm); tm = 0; on = !q.trip; trip = !!q.trip; up = false; dir = 0; seen = {}; done = false; $('qn').closest('.stp,body').classList.remove('won'); $('qn').dispatchEvent(new Event('tocheck',{bubbles:true})); lcd(''); nums(); $('qlog').textContent = ''; $('q-no').textContent = '第 '+(qi+1)+' 台 · 现场的说法'; $('q-say').textContent = q.say; $('qpick').innerHTML = PK.map(function(p){ return '<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>'; }).join(''); say($('qres'),'','先听、先看，再决定停不停电。'); sdraw(); if(W.site) W.site.jump(); cam('all'); }
$('qn').onclick = function(e){ const b = e.target.closest('[data-n]'); if(!b) return; qi = +b.dataset.n; qset(); };
function lg(t){ const li = document.createElement('li'); li.innerHTML = t; if($('qlog').firstChild&&$('qlog').firstChild.innerHTML===li.innerHTML) return; $('qlog').prepend(li); while($('qlog').children.length>7) $('qlog').lastChild.remove(); }
/* 一合就跳：先响一下，再「哐」一声 */
function bang(q){ clearTimeout(tm); hear('site',q.k==='jam'?'jam':'run',0); tm = setTimeout(function(){ tm = 0; hear('site','off',0); if(SEE.site) PSND.clunk(); },q.k==='jam'?900:350); }
$('pw').onclick = function(){ const q = Q[qi]; lcd(''); dir = 0; if(on||trip){ clearTimeout(tm); tm = 0; on = trip = false; say($('qres'),'ok','停好了，验过没电。可以提泵、摇绝缘了。'); } else { up = false; if(q.trip){ trip = true; bang(q); say($('qres'),'bad','一合就跳：'+q.trip+'。别再合了，停电查。'); } else { on = true; say($('qres'),'',q.k==='phase'?'嗡嗡响，不转。<b>别一直开着！</b>':'泵开了。'); } cam('all'); } sdraw(); };
const NM = {dir:'看转向',lift:'提上来看',amp:'量电流',meg:'摇绝缘',pipe:'看水管',lvl:'看水位',cab:'看电缆',ear:'听声音'};
function check(k){ const q = Q[qi], R = $('qres');
 if((k==='lift'||k==='meg'||k==='dir')&&(on||trip)){ say(R,'bad','<b>还没停电！</b>'+(k==='meg'?'带着电不能摇绝缘。':'带着电不许提泵、摸泵，水可能带电。')+'先停电、上锁、挂牌。'); return; }
 if(k==='amp'&&!on&&!q.a){ lcd(''); say(R,'',q.trip?'一开就跳，来不及量。':'停着没电流。送上电才能量。'); return; }
 if(k==='amp'&&!on&&!q.trip){ lcd(''); say(R,'','停着没电流。送上电才能量。'); return; }
 if(k==='dir'&&(q.trip||q.k==='phase')){ say(R,'','点动不起来，看不出转向。先查别的。'); return; }
 if(k==='ear'){ if(!on){ say(R,'',q.trip?'一开就跳，听不出来。停电以后可以再合一次听听。':'停着，没声音。'); return; } seen.ear = 1; clearTimeout(tm); hear('site','run',.6); say(R,'','先放 2 秒<b>正常的泵</b>……'); tm = setTimeout(function(){ tm = 0; sdraw(); if(on&&!done) say(R,'','现在是<b>这一台</b>。听出不一样没有？'+(W.site?'':(q.r.ear||''))); },2200); return; }
 seen[k] = 1; up = k==='lift'||k==='dir'; dir = k==='dir'?(q.k==='rev'?-1:1):0; lcd('');
 if(k==='amp') lcd((q.a||[8.2,8.2,8.1]).map(function(x,i){ return 'L'+(i+1)+' '+(x?x.toFixed(1):'0.0').padStart(5)+' A'; }).join('\n')); if(k==='meg') lcd((q.m||'200')+' MΩ');
 const t = W.site&&GV[k] ? (q.v&&q.v[k]||GV[k]) : (k==='amp'?'':k==='meg'?'':'')+(q.r[k]||G[k]); lg(NM[k]+'：'+(k==='amp'||k==='meg'?$('lcd').textContent.replace(/\n/g,'，')+'。':'')+t); say(R,'',t); sdraw(); if(k==='lift'&&(q.k==='jam'||q.k==='bear')) PSND.tick(q.k==='jam');
 cam({lift:q.k==='jam'?'net':'up',dir:'dir',pipe:'pipe',lvl:q.k==='low'?'lvl':'low',cab:'cab',amp:'sw',meg:'sw'}[k]); }
$('chk').onclick = function(e){ const b = e.target.closest('[data-k]'); if(b) check(b.dataset.k); };
$('qpick').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b||done) return; const q = Q[qi]; if(b.dataset.k!==q.k){ b.disabled = true; say($('qres'),'bad','<b>不是这个。</b>再查查别的。'); return; }
 const m = q.need.filter(function(n){ return !seen[n]; })[0]; if(m){ say($('qres'),'','<b>先别急着下结论。</b>还没做：'+NM[m]+'。'); return; } done = true; $('qn').closest('.stp,body').classList.add('won'); lcd(''); good[qi] = 1; nums(); b.classList.add('on'); say($('qres'),'ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix);
 if(!on&&!trip&&/net|shell|dir/.test(q.see)){ up = true; dir = q.see==='dir'?-1:0; sdraw(); } if(up||!/net|shell|dir/.test(q.see)) cam(q.see); };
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
