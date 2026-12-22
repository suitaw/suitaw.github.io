/* 第 12 课 馈电开关：联锁和操作（3D 只负责画）、跳漏电分路排查 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };
const PART = {
 box:['外壳','厚铁壳，挡水、挡石头。壳子必须接地。'], jb:['接线腔（上面那层）','电缆都从这里进出：左边进，右边出。<b>上一级没停，左边的铜柱一直有电。</b>'],
 in:['进线','从变电所或上一级开关来的三相电。<b>这台开关管不着它，只能去上一级停。</b>'], top:['断路器的上端','进线从接线腔下来就接在这里。<b>手把断了、闸分了，它还有电</b>，开门后最容易碰到的就是它。'],
 out:['出线','去水泵、局扇、照明的开关。合了闸才有电。'], qf:['真空断路器','真正接通、断开大电流的地方。触点封在三个白瓷管里，看不见火花。下面那根黄杆带着三相一起动。'],
 tc:['控制变压器','把 660V 这类高电压降低，给里面的线圈和保护器用。<b>出厂常接在 1140V 档，用在 660V 上要改接。</b>'], pcb:['保护器','整台开关的「脑子」：一直盯着电流和绝缘，不对就让断路器跳。怕摇表的高压。'],
 fu:['保险（熔断器）','保护控制回路。没显示、按什么都没反应，先停电查它。'], sa:['手把（隔离手柄）','<b>断的是控制电源，不是进线。</b>它一断，断路器自己跳开，但进线那头还有电。'],
 rod:['闭锁杆','手把在「断」的位置，才能拧进去。拧进去以后，手把合不上，门才开得了。'], on:['合闸按钮','按一下，断路器吸合，下面有电。'], off:['分闸按钮','按一下，断路器断开，下面没电。'],
 door:['前门','有联锁：手把没断、闭锁杆没拧进去，门开不了。'], lcd:['显示屏','跳闸了先看它，会写是漏电、短路还是过载。<b>先抄下来，再按复位。</b>'],
 rst:['复位','跳闸后它会锁住，查清原因后按一下，才能再合闸。'], trip:['过流试验','假装电流过大，看它跳不跳。'], leak:['漏电试验','假装漏电，看它跳不跳。<b>不跳，说明保护失灵，这台不能用。</b>'], pe:['接地线','外壳接到接地网。断了就起不到保护作用。']
};
const S = {up:true, sa:false, rod:false, open:false, qf:false, gnd:false, flt:'', lcd:''};
let D = null, tab = 'look', st = 0;
const TASK = {
 on:{t:'送电', s:[['sa','把手把合上'],['on','按「合闸」']], init:{}, end:'下面有电了。真干活时，合闸前要先确认下面没人干活、牌已经摘了。'},
 leak:{t:'试漏电', s:[['leak','按「漏电试验」，看它跳不跳'],['rst','看清显示，按「复位」'],['on','重新「合闸」']], init:{sa:true,qf:true}, end:'试完了，保护是好的。试的时候下面会停电，<b>先跟下面的人说一声，局扇也会停</b>。'+MB.chk('你们矿多久试一次、谁来试')},
 fix:{t:'开门检修', s:[['off','按「分闸」'],['sa','手把拉到「断」'],['up','去停上一级，上锁挂牌'],['rod','拧进闭锁杆'],['open','开门'],['gnd','验电、放电、挂接地线']], init:{sa:true,qf:true}, end:'现在才能伸手进去修。橙光全灭了，对吧？'}
};
const OPS = [['up',function(){ return '上一级：'+(S.up?'有电':'停了'); }],['sa',function(){ return '手把：'+(S.sa?'合':'断'); }],['rod',function(){ return '闭锁杆：'+(S.rod?'拧进':'退出'); }],
 ['on',function(){ return '合闸'; }],['off',function(){ return '分闸'; }],['open',function(){ return S.open?'关门':'开门'; }],
 ['leak',function(){ return '漏电试验'; }],['rst',function(){ return '复位'; }],['gnd',function(){ return S.gnd?'拆接地线':'验电放电挂地线'; }]];

/* 每个动作：返回 [成没成, 说的话, 颜色]。联锁照说明书 */
function act(k){
 const pw = S.up && S.sa;
 switch(k){
 case 'up': if(!S.up && (S.gnd||S.open)) return [0,'<b>不能送！</b>'+(S.gnd?'接地线还挂着，一送就短路。':'门还开着。'),'bad'];
  if(S.up && S.qf) { S.up = false; S.qf = false; return [1,'上一级直接停了，这台也跟着断开。平时要先按「分闸」，再停上一级。','']; }
  S.up = !S.up; return [1, S.up?'上一级送电了，进线铜柱发橙光。':'上一级停了，<b>进线这头才真正没电</b>。记得在那边上锁、挂牌。', S.up?'':'ok'];
 case 'sa': if(S.rod) return [0,'合不上，闭锁杆插着呢。先把它退出来。','bad'];
  if(S.open) return [0,'门开着，合不上。','bad'];
  S.sa = !S.sa; if(!S.sa){ const w = S.qf; S.qf = false; return [1,(w?'控制电源一断，断路器自己跳开了。':'控制电源断了。')+(S.up?'<b>但是看进线，橙光还亮着，还有电！</b>':''),'']; }
  return [1, S.up?'显示屏亮了，保护器开始检查。':'手把合上了，可是上一级没电，没反应。',''];
 case 'rod': if(S.sa) return [0,'拧不进去。手把要先拉到「断」。','bad']; if(S.open) return [0,'门开着，先关门再退。','bad']; S.rod = !S.rod; return [1,S.rod?'闭锁杆拧进去了：手把合不上，门可以开了。':'闭锁杆退出来了，门锁住，手把能动了。',''];
 case 'open': if(S.open){ if(S.gnd) return [0,'接地线还没拆，不能关门。','bad']; S.open = false; return [1,'门关好了。','']; }
  if(!S.rod) return [0,'开不了，被联锁挡住了。先把手把拉到「断」，再拧进闭锁杆。','bad'];
  S.open = true; return S.up ? [1,'<b>停！别伸手！</b>门是开了，可上一级没停，橙色那几处全是电。联锁只挡得住手把，<b>挡不住进线</b>。先去停上一级。','bad'] : [1,'门开了，里面没有橙光。还要验电才算数。','ok'];
 case 'gnd': if(S.gnd){ S.gnd = false; return [1,'接地线拆了。','']; } if(!S.open) return [0,'门还没开，够不着。','bad']; if(S.up) return [0,'<b>验电器亮了，有电！</b>不能挂地线。去停上一级。','bad']; S.gnd = true; return [1,'三相都验过没电，放了电，挂好接地线。可以修了。','ok'];
 case 'on': if(S.open) return [0,'门开着，手把是断的，合不了。','bad']; if(!pw) return [0,'没反应。'+(S.up?'手把还没合。':'上一级没电。'),'bad']; if(S.flt) return [0,'合不上，它还记着刚才的故障。先看清显示，查完再按「复位」。','bad']; if(S.qf) return [0,'已经合着了。','']; S.qf = true; return [1,'「啪」，合上了。出线也发橙光，下面有电了。','ok'];
 case 'off': if(!S.qf) return [0,'本来就是断开的。','']; S.qf = false; return [1,'分闸了，出线没电。<b>进线和控制部分还有电。</b>',''];
 case 'leak': if(!pw) return [0,'没电，试不了。','']; if(!S.qf) return [0,'先合闸再试，才看得出跳不跳。','']; S.qf = false; S.flt = '漏电'; return [1,'<b>跳了，好的。</b>显示「漏电」，而且锁住了，现在合不上闸。','ok'];
 case 'rst': if(!pw) return [0,'没电，按了没用。','']; if(!S.flt) return [0,'没有故障，不用复位。','']; S.flt = ''; return [1,'故障清掉了，可以合闸。<b>真跳闸时，要查清原因才能按它。</b>',''];
 case 'trip': return [0,PART.trip[1],''];
 } }
function draw(){
 S.lcd = !(S.up&&S.sa) ? '无显示' : S.flt ? S.flt+'\n请复位' : S.qf ? '合闸\n运行正常' : '分闸\n待机';
 $('ops').innerHTML = OPS.map(function(o){ return '<button class="btn" data-k="'+o[0]+'">'+o[1]()+'</button>'; }).join('');
 [].forEach.call($('tabs').children, function(b){ b.classList.toggle('on', b.dataset.t===tab); });
 const T = TASK[tab]; $('tip').textContent = T ? (st<T.s.length ? '第 '+(st+1)+' / '+T.s.length+' 步' : '✓ 做完了') : '显示：'+S.lcd.replace('\n','，');
 if(D) D.set(Object.assign({},S));
}
function next(){ const T = TASK[tab]; return T ? (st<T.s.length ? '<br><b>下一步：</b>'+T.s[st][1] : '<br><b>✓ '+T.t+'做完了。</b>'+T.end) : ''; }
/* 一步里真正要的结果，防止来回按同一个钮也算数 */
const WANT = {sa:function(){ return tab==='on'?S.sa:!S.sa; }, up:function(){ return !S.up; }, rod:function(){ return S.rod; }, open:function(){ return S.open; }, gnd:function(){ return S.gnd; }, on:function(){ return S.qf; }, off:function(){ return !S.qf; }, leak:function(){ return !!S.flt; }, rst:function(){ return !S.flt; }};
function run(k){
 const r = act(k), T = TASK[tab], was = st; let x = r[1];
 if(T){ while(st<T.s.length && WANT[T.s[st][0]]() && (T.s[st][0]!=='rst'||k==='rst')) st++; if(st<T.s.length || was<T.s.length) x += next(); }
 say($('say'), r[2], x); draw();
 if(D && r[0]){ if(k==='open') D.look(S.open?'inside':'front'); D.mark(null); }
}
function go(t){
 tab = t; st = 0; Object.assign(S,{up:true,sa:false,rod:false,open:false,qf:false,gnd:false,flt:''}); const T = TASK[t];
 if(T) Object.assign(S,T.init); else Object.assign(S,{rod:true,open:true});
 say($('say'),'',T ? '<b>任务：'+T.t+'。</b>'+next().replace('<br>','') : '门开着，<b>上一级没停</b>。看看哪些地方发橙光，那些都有电。点零件看说明。'); draw();
 if(D){ D.mark(null); D.look(T ? (t==='leak'?'front':'side') : 'inside'); }
}
const KD = window.KD = { S:S,
 ready:function(d){ D = d; KD.D = d; go(tab); },
 pick:function(k){ if(!k) return; const p = PART[k];
  /* 做任务时点 3D 上的钮就是操作；认零件时只看说明 */
  if(tab!=='look' && 'sa rod on off leak rst'.split(' ').indexOf(k)>=0){ run(k); return; }
  if(tab!=='look' && k==='door'){ run('open'); return; }
  say($('say'),'','<b>'+p[0]+'</b>：'+p[1]); if(D) D.mark(k); } };
$('tabs').onclick = function(e){ const b = e.target.closest('[data-t]'); if(b) go(b.dataset.t); };
$('ops').onclick = function(e){ const b = e.target.closest('[data-k]'); if(b) run(b.dataset.k); };
$('views').onclick = function(e){ const b = e.target.closest('[data-v]'); if(b&&D) D.look(b.dataset.v); };
go('look');

/* ── 12.2 分路排查 ── 段：0 干线电缆 1 水泵 2 局扇 3 照明 */
const SEG = ['干线电缆','水泵这一路','局扇这一路','照明这一路'], BX = [0,64,180,296];
let bad, off, sw, proof, nend, nn = 0; const ORDER = [1,0,3,2];
function comp(i){ const a = [0].concat([1,2,3].filter(function(k){ return sw[k]; })); return i===0||sw[i] ? a : [i]; }
function ndraw(){
 let s = '<rect x="110" y="10" width="140" height="62" rx="4" fill="#3f6f86" stroke="#1c1c1a"/><rect x="126" y="18" width="108" height="26" fill="#1c2a1f"/><text x="180" y="36" font-size="14" font-weight="700" fill="#9dff8a" text-anchor="middle">'+(nend&&bad!==0?'合闸':off?'无显示':'漏电 闭锁')+'</text><text x="180" y="63" font-size="13" fill="#fff" text-anchor="middle">馈电开关</text>'+
 '<path d="M180 72V150M64 150H296" stroke="#222" stroke-width="7" fill="none"/><text x="192" y="98" font-size="12">干线电缆</text>';
 for(let k=1;k<4;k++){ const x = BX[k], c = sw[k];
  s += '<path d="M'+x+' 150V172M'+x+' 208V252" stroke="#222" stroke-width="5"/><g class="hit" data-s="'+k+'"><rect x="'+(x-46)+'" y="164" width="92" height="52" fill="transparent"/><path d="M'+x+' 206L'+(c?x:x-20)+' 174" stroke="'+(c?'#2257c9':'#c0392b')+'" stroke-width="6" stroke-linecap="round"/><circle cx="'+x+'" cy="172" r="4"/><circle cx="'+x+'" cy="208" r="4"/><text x="'+(x+10)+'" y="195" font-size="13" font-weight="700" fill="'+(c?'#2257c9':'#c0392b')+'">'+(c?'合':'分')+'</text></g>'+
  '<rect x="'+(x-42)+'" y="252" width="84" height="40" rx="4" fill="#e3e1d5" stroke="#1c1c1a"/><text x="'+x+'" y="277" font-size="15" font-weight="700" text-anchor="middle">'+['','水泵','局扇','照明'][k]+'</text>'; }
 [[0,236,116]].concat([1,2,3].map(function(k){ return [k,BX[k],322]; })).forEach(function(b){ s += '<g class="hit" data-m="'+b[0]+'"><rect x="'+(b[1]-36)+'" y="'+(b[2]-24)+'" width="72" height="48" fill="transparent"/><rect x="'+(b[1]-30)+'" y="'+(b[2]-16)+'" width="60" height="32" rx="16" fill="#1c1c1a"/><text x="'+b[1]+'" y="'+(b[2]+5)+'" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">摇</text></g>'; });
 $('net').innerHTML = s; $('netcap').textContent = nend ? (bad===0 ? '干线坏了，还不能送电。' : '坏的那路分开了，别的先恢复送电。') : off ? '已经停电。蓝色「合」是连着的，红色「分」是断开的。' : '还没停电，不能摇。'; $('stop').classList.toggle('on',off);
}
function nreset(){ bad = ORDER[nn%4]; off = false; sw = [0,1,1,1]; proof = false; nend = false; $('nlog').textContent = '';
 $('npick').innerHTML = SEG.map(function(t,i){ return '<button class="btn" data-i="'+i+'">'+t+'</button>'; }).join(''); say($('nres'),'','局扇停了，先让人撤到有风的地方，再开始查。'); ndraw(); }
$('stop').onclick = function(){ if(off) return; off = true; say($('nres'),'ok','停好了，可以摇了。先摇干线试试。'); ndraw(); };
$('net').onclick = function(e){ if(nend) return; const a = e.target.closest('[data-s]'), m = e.target.closest('[data-m]');
 if((a||m) && !off){ say($('nres'),'bad','<b>还没停电！</b>先停电、锁好、验电、放电。'); return; }
 if(a){ const k = +a.dataset.s; sw[k] = sw[k]?0:1; ndraw(); return; }
 if(m){ const c = comp(+m.dataset.m), lo = c.indexOf(bad)>=0; if(lo&&c.length===1) proof = true;
  const li = document.createElement('li'); li.textContent = '摇 '+c.map(function(i){ return SEG[i].replace('这一路',''); }).join('＋')+'：'+(lo?'0.02 MΩ，漏':'200 MΩ，好'); $('nlog').prepend(li); while($('nlog').children.length>6) $('nlog').lastChild.remove();
  say($('nres'),lo?'bad':'ok', lo ? (c.length>1 ? '有漏的，可是这几段连在一起，分不清是谁。<b>把小开关分开再摇。</b>' : '单独摇它也是漏的，<b>就是它了</b>。在下面选。') : '这'+(c.length>1?'几段':'一段')+'是好的。量完放电，接着量别的。'); } };
$('npick').onclick = function(e){ const b = e.target.closest('[data-i]'); if(!b||nend) return; const i = +b.dataset.i;
 if(!proof){ say($('nres'),'','<b>先别猜。</b>要单独摇一段，摇出来漏，才能认定。'); return; }
 if(i!==bad){ say($('nres'),'bad','不是它。看看上面的记录，单独摇出来漏的是哪段。'); return; }
 nend = true; sw = i===0 ? [0,0,0,0] : [0,1,1,1].map(function(v,k){ return k===i?0:v; }); b.classList.add('on');
 say($('nres'),'ok','<b>✓ 对了，'+SEG[i]+'漏。</b>'+(i===0?'干线坏了，下面三路都送不了，要修好、摇合格才能送电。局扇长时间停，按矿上规定撤人。':'把它的开关分开、锁住、挂牌。'+(i===2?'<b>局扇坏了，没风的地方不许进人</b>，要先换好它。':'然后复位合闸，先让别的恢复，特别是局扇。')+'再去修它。')); ndraw(); };
$('nnext').onclick = function(){ nn++; nreset(); };
nreset();

$('faults').innerHTML = [
 ['漏电、漏电闭锁','下面有电缆破皮进水，或设备受潮。<b>「闭锁」是说绝缘太低，不让你合闸。</b>分路摇绝缘，照上面 12.2 做。'],
 ['短路','下面有两相碰一起了：电缆被砸、设备烧了。<b>绝对不能再合闸试。</b>停电，查电缆和设备。'],
 ['过载','电流超了：水泵被泥卡住、同时开的设备太多。先查设备，不是去改整定值。有的型号过 1 分钟会自己恢复，也要查。'],
 ['断相、三相不平衡','少了一相：查保险、接头松没松、电缆断没断芯。'],
 ['欠压','来电太低：问上一级，看是不是线路太长、同时起动的太多。'],
 ['手把合上，没有显示','停上一级再查：保险断了；连接线松了；控制变压器坏了；手把里的隔离开关坏了。'],
 ['复位了，还是合不上','故障其实还在；复位按钮坏了；里面 48V 电源没有。这一步要看图纸，跟师傅一起查。'],
 ['按漏电试验，它不跳','<b>保护失灵，这台马上停用。</b>说明书写的原因：辅助接地没接好、漏电检测回路有零件坏。'],
 ['里面吱吱响','说明书写的是查一次保险松没松。<b>要停上一级再开门。</b>']
].map(function(f){ return '<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'; }).join('');

MB.quiz($('quiz'), [
 {q:'馈电开关的手把拉到「断」，门也打开了，里面还有电吗？', o:['没有，手把断了','有，进线到断路器上端还有电','只有显示屏有电'], a:1, e:'手把断的是控制电源。进线要去上一级停。'},
 {q:'它显示「漏电闭锁」，合不上闸，怎么办？', o:['多按几次复位','把漏电保护短接','分路摇绝缘，找出漏的那段'], a:2, e:'闭锁是在保护人。绝缘不恢复，就不该送电。'},
 {q:'显示「短路」跳闸了，班长让再合一次看看，合不合？', o:['合一次没事','不合，先停电查电缆和设备'], a:1, e:'短路没排除，再合会冒火，可能炸开关、烧电缆。'},
 {q:'按「漏电试验」它不跳，说明什么？', o:['下面绝缘很好','漏电保护失灵，不能再用','要多按几下'], a:1, e:'试验就是假装漏电，不跳就是保护坏了。'},
 {q:'水泵一开就跳过载，把整定值调大行不行？', o:['行，不跳就好','不行，先查水泵是不是卡住了'], a:1, e:'调大了，真出事时它不跳，电机、电缆会烧。'}
], 'mine_m12_quiz');
MB.pager($('pager'), 12);
