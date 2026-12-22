/* 第 13 课：热继电器 / 按钮 / 中间继电器。3D 用电工站的 elec-3d.js；测量台自己写 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };

/* ── 13.1 热继电器 ── 一阶发热模型，跟电工课 2.3 同一套（示意，不是某型号实测），快放 30 倍 */
const TAU = 120, TRIP = 1.3225, FR = {x:1, th:1, tripped:false}; let FR3 = null, KA3 = null;
const FRT = {1:'电流正常。金属片微微热，不会跳。', 1.5:'<b>过载 1.5 倍。</b>金属片慢慢弯过去……', 6:'<b>电机卡死，6 倍电流。</b>热得很快！'};
function frs(m){ const h = Math.min(100, Math.round(FR.th/TRIP*100));
 if(m!==undefined) FR.msg = m; say($('frsay'), FR.tripped?'bad':'', FR.msg+'<br><span class="sub">发热 '+h+'%'+(FR.tripped?(FR.th>.45*TRIP?'，还烫着':'，已经凉了'):'')+'　95-96：'+(FR.tripped?'断开':'接通')+'</span>');
 [].forEach.call($('frx').children, function(b){ b.classList.toggle('on', !FR.tripped && +b.dataset.x===FR.x); }); }
$('frx').onclick = function(e){ const b = e.target.closest('[data-x]'); if(!b) return; if(FR.tripped){ frs('它已经跳了，电机停着。先等它凉，再按复位。'); return; } FR.x = +b.dataset.x; frs(FRT[FR.x]); };
function frreset(){ if(!FR.tripped){ frs('没跳，不用复位。'); return; } if(FR.th>.45*TRIP){ frs('<b>按不动，</b>金属片还没凉。等一会再按。正好趁这时候去查：<b>为什么过载？</b>'); return; } FR.tripped = false; FR.x = 1; frs('复位了，95-96 又接通了。<b>真干活时，要先查清过载原因才能按。</b>'); }
$('frrst').onclick = frreset;
let lt = performance.now(), lh = -1;
(function tick(t){ const dt = Math.min(.1,(t-lt)/1000||0); lt = t; const xe = FR.tripped?0:FR.x; FR.th += (xe*xe-FR.th)/TAU*dt*30;
 if(!FR.tripped && FR.th>=TRIP){ FR.tripped = true; FR.th = TRIP; frs('<b>「啪」，跳了！</b>95-96 断开，接触器线圈没电，电机停了。它自己不断主电路，是<b>通过接触器</b>去停电机。'); }
 const h = Math.round(FR.th/TRIP*50); if(h!==lh){ lh = h; frs(); } requestAnimationFrame(tick); })(lt);
frs(FRT[1]);
const NO3 = '<div style="padding:30px 16px;text-align:center">3D 没加载出来（要联网）。下面的内容照样能用。</div>';
document.addEventListener('click', function(e){ const b = e.target.closest('[data-load]'); if(!b) return;
 const k = b.dataset.load, box = $(k+'3'), c = $(k+'3c'); /* k3d-v 必须加：高度不固定，画布和框会互相撑着一直变高 */
 box.classList.add('on','k3d-v'); if(!window.E3D){ box.innerHTML = NO3; return; }
 c.innerHTML = E3D.controlsHTML();
 if(k==='fr') E3D.thermal(box, {state:function(){ return {x:FR.tripped?0:FR.x, heat:Math.min(1,FR.th/TRIP), tripped:FR.tripped}; }, onReset:frreset, onInfo:function(p){ if(p) frs('<b>'+p[0]+'</b>：'+p[1]); }}).then(function(a){ FR3 = a; });
 else E3D.contactor(box, {relay:true, onInfo:function(p){ if(p) say($('kasay'),'','<b>'+p[0]+'</b>：'+p[1]); }}).then(function(a){ KA3 = a; if(a) a.set(ka); });
 E3D.bindControls(c, function(){ return k==='fr'?FR3:KA3; }); });

/* ── 13.2 起停回路 ── */
const B = {s:false, g:false, run:false, cut:false}; let btx = '';
function bstep(){ const stopOK = !B.s && !B.cut; B.run = stopOK && (B.g || B.run); }
function bdraw(){ const L = '#d9480f', O = '#222', st = !B.s && !B.cut, a = B.cut?O:L, b = st?L:O, c = B.run?L:O;
 $('sb').innerHTML = '<g fill="none" stroke-width="4"><path d="M16 60H'+(B.cut?34:70)+'" stroke="'+L+'"/>'+(B.cut?'<path d="M50 60H70" stroke="'+O+'"/>':'')+'<path d="M112 60H170" stroke="'+b+'"/><path d="M212 60H262M306 60H344" stroke="'+c+'"/><path d="M150 60V128H172" stroke="'+b+'"/><path d="M212 128H236V60" stroke="'+c+'"/>'+
 '<path d="M70 60L112 '+(B.s?82:60)+'" stroke="'+(B.s?O:a)+'"/><path d="M170 60L212 '+(B.g?60:38)+'" stroke="'+(B.g?b:O)+'"/><path d="M172 128L212 '+(B.run?128:108)+'" stroke="'+(B.run?L:O)+'"/></g>'+
 (B.cut?'<text x="42" y="46" font-size="22" text-anchor="middle">✂</text>':'')+
 '<g class="hot" data-b="s"><rect x="58" y="2" width="66" height="54" fill="transparent"/><rect x="72" y="'+(B.s?22:12)+'" width="38" height="20" rx="5" fill="#c0392b" stroke="#1c1c1a"/><path d="M91 '+(B.s?42:32)+'V'+(B.s?70:58)+'" stroke="#1c1c1a" stroke-width="2" stroke-dasharray="4 3"/></g>'+
 '<g class="hot" data-b="g"><rect x="158" y="0" width="66" height="50" fill="transparent"/><rect x="172" y="'+(B.g?16:4)+'" width="38" height="20" rx="5" fill="#2f7d3b" stroke="#1c1c1a"/><path d="M191 '+(B.g?36:24)+'V'+(B.g?60:48)+'" stroke="#1c1c1a" stroke-width="2" stroke-dasharray="4 3"/></g>'+
 '<rect x="262" y="42" width="44" height="36" fill="'+(B.run?'#f6d5bd':'#fff')+'" stroke="#1c1c1a" stroke-width="2"/><text x="284" y="65" font-size="14" text-anchor="middle">线圈</text>'+
 '<text x="91" y="100" font-size="12" text-anchor="middle">停止 常闭</text><text x="194" y="82" font-size="12" text-anchor="middle">起动 常开</text><text x="192" y="150" font-size="12" text-anchor="middle">自保触点</text><text x="16" y="82" font-size="12">电源</text>'+
 '<circle cx="284" cy="180" r="32" fill="'+(B.run?'#dfe8d6':'#e3e1d5')+'" stroke="#1c1c1a" stroke-width="2"/><text x="284" y="177" font-size="14" font-weight="700" text-anchor="middle">电机</text><text x="284" y="196" font-size="14" text-anchor="middle">'+(B.run?'在转':'停着')+'</text><text x="16" y="212" font-size="12">橙色线＝有电</text>';
 $('sbsay').innerHTML = btx || '先按绿钮起动。'; }
function bdo(f, t){ const w = B.run; f(); bstep(); btx = t(w); bdraw(); }
$('sb').addEventListener('pointerdown', function(e){ const g = e.target.closest('[data-b]'); if(!g) return; const k = g.dataset.b;
 bdo(function(){ B[k] = true; }, function(w){ return k==='g' ? (B.run ? '绿钮按下，线圈有电，电机转了。松手也不停，靠自保触点接着。' : '<b>起不来。</b>停止按钮那里断了，后面都没电。') : (w ? '红钮按下，常闭触点断开，线圈没电，电机停。' : '红钮按下，常闭触点断开了。'); }); });
['pointerup','pointercancel'].forEach(function(n){ addEventListener(n, function(){ if(B.s||B.g){ B.s = B.g = false; bstep(); bdraw(); } }); });
$('cut').onclick = function(){ bdo(function(){ B.cut = true; }, function(w){ return (w?'<b>线一断，电机马上停。</b>':'线断了，现在按绿钮也起不来。')+'坏了就停，这是安全的。要是停止用常开，线断了你按停止也没反应，<b>电机停不下来</b>。'; }); };
$('sbre').onclick = function(){ B.cut = false; bstep(); btx = '接好了，按绿钮起动。'; bdraw(); };
bdraw();

/* ── 13.3 中间继电器 ── */
let ka = false;
function pdraw(){ const g = function(x, nc, no, cm, lx){ const t = ka?96:52; return '<path d="M'+x+' 146V122L'+x+' '+(ka?118:118)+'L'+(x+lx*26)+' '+t+'" fill="none" stroke="#d9480f" stroke-width="5" stroke-linecap="round"/>'+
  [[nc,52],[no,96]].map(function(q){ const on = (q[0]===nc)!==ka; return '<circle cx="'+(x+lx*34)+'" cy="'+q[1]+'" r="8" fill="'+(on?'#d9480f':'#c8c9c6')+'" stroke="#1c1c1a"/><text x="'+(x+lx*56)+'" y="'+(q[1]+6)+'" font-size="18" font-weight="700" text-anchor="middle">'+q[0]+'</text><text x="'+(x+lx*92)+'" y="'+(q[1]+5)+'" font-size="12" text-anchor="middle">'+(q[0]===nc?'常闭':'常开')+'</text>'; }).join('')+
  '<circle cx="'+x+'" cy="150" r="8" fill="#d9480f" stroke="#1c1c1a"/><text x="'+(x-lx*24)+'" y="156" font-size="18" font-weight="700" text-anchor="middle">'+cm+'</text>'; };
 $('pin').innerHTML = '<rect x="14" y="16" width="332" height="206" rx="8" fill="#ebe9de" stroke="#1c1c1a" stroke-width="1.5"/>'+g(140,1,5,9,-1)+g(220,4,8,12,1)+
 '<path d="M74 194H286" stroke="'+(ka?'#d9480f':'#222')+'" stroke-width="4"/><rect x="146" y="176" width="68" height="36" fill="'+(ka?'#f6d5bd':'#fff')+'" stroke="#1c1c1a" stroke-width="2"/><text x="180" y="199" font-size="14" text-anchor="middle">线圈</text><circle cx="70" cy="194" r="8" fill="#c8c9c6" stroke="#1c1c1a"/><circle cx="290" cy="194" r="8" fill="#c8c9c6" stroke="#1c1c1a"/><text x="44" y="200" font-size="18" font-weight="700" text-anchor="middle">13</text><text x="318" y="200" font-size="18" font-weight="700" text-anchor="middle">14</text>'; }
$('kaon').onclick = function(){ ka = !ka; this.classList.toggle('on',ka); this.textContent = ka?'线圈断电':'线圈通电'; if(KA3) KA3.set(ka); say($('kasay'),'',ka?'「嗒」，吸了。几组触点一起动：<b>常开接通，常闭断开</b>。':'放开了，弹簧把触点推回原位。'); pdraw(); };
pdraw();

/* ── 13.4 测量台 ── 三种元件：t 端子 [名,x,y]，e(s,k) 返回导通的边 [a,b,欧]，s＝{p 按住谁, tr 跳没跳} */
const DEV = {
 FR:{n:'热继电器', cap:'上排接接触器，下排接电机；95-96 串在控制回路里。', t:[['L1',56,150],['L2',108,150],['L3',160,150],['97',240,150],['98',300,150],['T1',56,290],['T2',108,290],['T3',160,290],['95',240,290],['96',300,290]],
  e:function(s,k){ const a = [['L1','T1',.3],['L3','T3',.3]]; if(k!=='heat') a.push(['L2','T2',.3]); if(!s.tr && k!=='c95') a.push(['95','96',.3]); if(s.tr) a.push(['97','98',.3]); return a; },
  act:[['rst','按复位']], pick:[['ok','没毛病'],['trip','只是跳了，查完过载再复位'],['c95','95-96 触点坏了'],['heat','有一相烧断了']]},
 SB:{n:'起停按钮盒', cap:'红钮是停止，用 1、2；绿钮是起动，用 3、4。号码是这个练习编的。', t:[['1',70,290],['2',140,290],['3',220,290],['4',290,290]],
  e:function(s,k){ const a = []; if(s.p!=='r' && k!=='nc') a.push(['1','2',.3]); if((s.p==='g' && k!=='no')||k==='weld') a.push(['3','4',.3]); return a; },
  act:[['r','按住红钮'],['g','按住绿钮']], pick:[['ok','没毛病'],['nc','停止的常闭不通'],['no','起动的常开不通'],['weld','起动的常开粘住']]},
 KA:{n:'中间继电器', cap:'13、14 是线圈；9、12 公共；1、4 常闭；5、8 常开。', t:[['1',84,142],['4',276,142],['5',84,190],['8',276,190],['9',84,238],['12',276,238],['13',84,290],['14',276,290]],
  e:function(s,k){ const a = [], d = s.p==='k'; if(k!=='coil') a.push(['13','14',650]); if(!d) a.push(['9','1',.3],['12','4',.3]); else { a.push(['12','8',.3]); if(k!=='no') a.push(['9','5',.3]); } return a; },
  act:[['k','用手按住触点架']], pick:[['ok','没毛病'],['coil','线圈断了'],['no','9-5 常开不通'],['nc','9-1 常闭不通']]}
};
/* need：[端子,端子,状态]，状态 0 平时 / r g k 按住 / t 跳着 / z 复位后 */
const Q = [
 {d:'KA', k:'coil', say:'按起动，继电器一点声音都没有。', need:[['13','14','*']], why:'13、14 之间是 OL，线圈断了，吸不动。好的有几百欧（这个练习里是 650）。', fix:'换一个。型号、线圈电压、脚数都要一样。'},
 {d:'FR', k:'trip', tr:true, say:'水泵转了一会自己停了，再按起动没反应。', need:[['95','96','t'],['95','96','z']], why:'跳着的时候 95-96 不通，按了复位又通了，它是好的，只是跳了。', fix:'<b>别急着复位就走。</b>先查水泵是不是卡住、缺相、整定对不对，查清再送。'},
 {d:'SB', k:'no', say:'按绿钮没反应，使劲按偶尔能起来。', need:[['3','4','g']], why:'按住绿钮，3、4 还是不通，常开触点脏了或烧了。', fix:'拆开清干净。清了还不行，换触点或整个按钮。'},
 {d:'FR', k:'heat', say:'接触器是好的，电机嗡嗡响，转不起来。', need:[['L2','T2','*']], why:'L2 到 T2 不通，这一相的热元件烧断了，电机缺相。', fix:'换新的，再查是不是下面短路过。热元件多半是大电流烧断的。'},
 {d:'SB', k:'weld', say:'一送电，没人按，电机自己就转起来了。', need:[['3','4','0']], why:'没按绿钮，3、4 就是通的，触点粘住或卡住了。<b>这种很危险。</b>', fix:'马上停电挂牌，换按钮。'},
 {d:'KA', k:'no', say:'继电器「嗒」一声吸了，后面的接触器就是不动。', need:[['5','9','k']], why:'按住触点架，9 和 5 该通却不通，触点没接上。', fix:'换一个。有的脚空着，临时借用另一组触点要改线，得师傅同意、改图。'},
 {d:'SB', k:'nc', say:'按绿钮没反应，继电器和接触器都量过是好的。', need:[['1','2','0']], why:'没按红钮，1、2 该通却不通，后面全没电。', fix:'看线松没松，清触点。不行就换。<b>不许把它短接了用。</b>'},
 {d:'FR', k:'c95', tr:true, say:'跳过一次，凉透了也按了复位，还是起不来。', need:[['95','96','z']], why:'复位以后 95-96 还是不通，触点坏了。', fix:'换新的。换上以后，把整定调到电机铭牌的额定电流。'}
];
let qi = 0, s, tp, tpos, seen, done, rst;
const HM = [{x:120,y:352},{x:235,y:352}], CC = [['#c0392b',94],['#111',266]];
$('tb').innerHTML = '<g id="t-st"></g>'+CC.map(function(c,i){ const d = i?1:-1; return '<path id="tw'+i+'" fill="none" stroke="'+c[0]+'" stroke-width="2.5" opacity=".75" pointer-events="none"/><g class="pb" id="tp'+i+'" data-p="'+i+'"><circle r="24" fill="transparent"/><path d="M0 0l'+d*8+' 11" stroke="#777" stroke-width="3"/><path d="M'+d*8+' 11l'+d*9+' 13" stroke="'+c[0]+'" stroke-width="11" stroke-linecap="round"/><circle r="4" fill="'+c[0]+'" stroke="#fff"/></g>'; }).join('');
function ohm(){ if(tp[0]===null||tp[1]===null) return null; const D = DEV[Q[qi].d], a = D.t[tp[0]][0], b = D.t[tp[1]][0]; if(a===b) return 0;
 const E = D.e(s,Q[qi].k), R = {}; R[a] = 0; for(let n=0;n<E.length+1;n++) E.forEach(function(e){ [[0,1],[1,0]].forEach(function(o){ const x = e[o[0]], y = e[o[1]]; if(R[x]!==undefined && R[y]===undefined) R[y] = R[x]+e[2]; }); });
 return R[b]===undefined ? Infinity : R[b]; }
function rt(r){ return r===null?'----':r===Infinity?'OL':r<100?r.toFixed(1)+' Ω':Math.round(r)+' Ω'; }
function stn(){ return Q[qi].d==='FR' ? (s.tr?'t':rst?'z':'0') : s.p||'0'; }
const STT = {t:'跳着',z:'复位后',0:'没按',r:'按住红钮',g:'按住绿钮',k:'按住触点架'};
function tdraw(){ const q = Q[qi], D = DEV[q.d];
 let h = '<rect x="78" y="8" width="204" height="54" rx="6" fill="#d9a514" stroke="#1c1c1a"/><rect x="90" y="16" width="180" height="38" fill="#c9d3bd" stroke="#1c1c1a"/><text x="98" y="40" font-size="12" fill="#4d4c46">电阻档</text><text id="trd" x="262" y="44" font-size="25" font-weight="700" text-anchor="end">'+rt(ohm())+'</text>';
 if(q.d==='FR') h += '<rect x="22" y="110" width="316" height="220" rx="8" fill="#34363a" stroke="#1c1c1a"/><rect x="34" y="182" width="292" height="66" rx="4" fill="#e9e7dc"/><circle cx="96" cy="215" r="20" fill="#5d86a6" stroke="#1c1c1a"/><path d="M96 215L108 202" stroke="#fff" stroke-width="4"/><text x="124" y="220" font-size="12">整定 A</text><circle cx="232" cy="'+(s.tr?209:215)+'" r="'+(s.tr?17:14)+'" fill="'+(s.tr?'#c0392b':'#5d86a6')+'" stroke="#1c1c1a"/><text x="258" y="220" font-size="12" font-weight="700">'+(s.tr?'弹出：跳了':'复位')+'</text>';
 if(q.d==='SB') h += '<rect x="22" y="110" width="316" height="220" rx="8" fill="#b9b4a4" stroke="#1c1c1a"/>'+[['r',105,'#c0392b','停止'],['g',255,'#2f7d3b','起动']].map(function(b){ const d = s.p===b[0]; return '<circle cx="'+b[1]+'" cy="186" r="38" fill="#4a4d52"/><circle cx="'+b[1]+'" cy="186" r="'+(d?26:31)+'" fill="'+b[2]+'" stroke="#1c1c1a"/><text x="'+b[1]+'" y="191" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">'+(d?'按住':b[3])+'</text><path d="M'+(b[1]-35)+' 272V244H'+(b[1]+35)+'V272" fill="none" stroke="#4d4c46" stroke-dasharray="4 4"/>'; }).join('');
 if(q.d==='KA') h += '<rect x="50" y="110" width="260" height="220" rx="8" fill="#dfe6ea" stroke="#1c1c1a"/><rect x="130" y="128" width="100" height="'+(s.p==='k'?122:114)+'" rx="4" fill="#fff" stroke="#8a8f94"/><rect x="146" y="'+(s.p==='k'?160:150)+'" width="68" height="30" rx="4" fill="#d9a514" stroke="#1c1c1a"/><text x="180" y="'+(s.p==='k'?180:170)+'" font-size="12" font-weight="700" text-anchor="middle">'+(s.p==='k'?'按住':'触点架')+'</text><rect x="140" y="268" width="80" height="44" rx="4" fill="#b87a42" stroke="#1c1c1a"/><text x="180" y="295" font-size="13" fill="#fff" text-anchor="middle">线圈</text>';
 const dk = q.d==='FR';
 D.t.forEach(function(t,i){ const ly = q.d==='KA' ? t[2]+5 : t[2]<200 ? t[2]-18 : t[2]+28, lx = q.d==='KA' ? t[1]+(t[1]<180?26:-26) : t[1];
  h += '<g class="tm" data-t="'+i+'"><rect x="'+(t[1]-23)+'" y="'+(t[2]-23)+'" width="46" height="46" fill="transparent"/><circle cx="'+t[1]+'" cy="'+t[2]+'" r="12" fill="#c8c9c6" stroke="#1c1c1a"/><path d="M'+(t[1]-6)+' '+t[2]+'h12M'+t[1]+' '+(t[2]-6)+'v12" stroke="#55565a" stroke-width="2.5"/><text x="'+lx+'" y="'+ly+'" font-size="14" font-weight="700" text-anchor="middle" fill="'+(dk?'#fff':'#0a0a0a')+'">'+t[0]+'</text></g>'; });
 $('t-st').innerHTML = h;
 CC.forEach(function(c,i){ const p = tpos[i], d = i?1:-1, e = i?354:6; $('tw'+i).setAttribute('d','M'+c[1]+' 62 C'+c[1]+' 92 '+e+' 70 '+e+' 112 L'+e+' '+Math.max(112,Math.min(p.y,318))+' C'+e+' '+Math.min(p.y+50,376)+' '+(p.x+d*34)+' '+Math.min(p.y+48,378)+' '+(p.x+d*17)+' '+(p.y+24)); $('tp'+i).setAttribute('transform','translate('+p.x+' '+p.y+')'); });
 $('t-act').innerHTML = D.act.map(function(a){ return '<button class="btn'+(s.p===a[0]?' on':'')+'" data-a="'+a[0]+'" style="flex:1">'+(s.p===a[0]?'松开':a[1])+'</button>'; }).join('')+'<button class="btn" data-a="clr">收回表笔</button>'; }
function tnote(){ const r = ohm(); if(r===null||tp[0]===tp[1]) return; const D = DEV[Q[qi].d], a = D.t[tp[0]][0], b = D.t[tp[1]][0], k = [a,b].sort().join('_'); seen[k+'_'+stn()] = 1; seen[k+'_*'] = 1;
 const t = a+' 和 '+b+'（'+STT[stn()]+'）：'+rt(r), L = $('tlog'); if(L.firstChild&&L.firstChild.textContent===t) return; const li = document.createElement('li'); li.textContent = t; L.prepend(li); while(L.children.length>6) L.lastChild.remove(); }
function tput(i,t){ tp[i] = t; const D = DEV[Q[qi].d]; tpos[i] = t===null ? {x:HM[i].x,y:HM[i].y} : {x:D.t[t][1],y:D.t[t][2]}; }
function treset(){ const q = Q[qi], D = DEV[q.d]; s = {p:null, tr:!!q.tr}; rst = false; seen = {}; done = false; tp = []; tpos = []; tput(0,null); tput(1,null); $('tlog').textContent = '';
 $('t-no').textContent = '第 '+(qi+1)+' 个，共 '+Q.length+' 个 · '+D.n+' · 现场的说法'; $('t-say').textContent = q.say; $('t-cap').textContent = D.cap+' 读数是模拟的。';
 $('tpick').innerHTML = D.pick.map(function(p){ return '<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>'; }).join(''); say($('tres'),'','先量，再选。'); tdraw(); }
const TB = $('tb'); let dg = -1, tn = 0;
TB.addEventListener('touchstart', function(e){ if(e.target.closest('.pb')) e.preventDefault(); }, {passive:false});
TB.addEventListener('pointerdown', function(e){ const p = e.target.closest('.pb'), t = e.target.closest('.tm'); if(p){ dg = +p.dataset.p; TB.setPointerCapture(e.pointerId); } else if(t){ tn = tp[0]===null?0:tp[1]===null?1:tn; tput(tn,+t.dataset.t); tn = 1-tn; tdraw(); tnote(); } });
TB.addEventListener('pointermove', function(e){ if(dg<0) return; const q = new DOMPoint(e.clientX,e.clientY).matrixTransform(TB.getScreenCTM().inverse()); tp[dg] = null; tpos[dg] = {x:Math.max(12,Math.min(348,q.x)),y:Math.max(72,Math.min(354,q.y))}; tdraw(); });
function tdrop(){ if(dg<0) return; let b = null, d = 27; DEV[Q[qi].d].t.forEach(function(t,i){ const h = Math.hypot(t[1]-tpos[dg].x,t[2]-tpos[dg].y); if(h<d){ d = h; b = i; } }); tput(dg,b); dg = -1; tdraw(); tnote(); }
TB.addEventListener('pointerup', tdrop); TB.addEventListener('pointercancel', tdrop);
$('t-act').onclick = function(e){ const b = e.target.closest('[data-a]'); if(!b) return; const a = b.dataset.a; if(a==='clr'){ tput(0,null); tput(1,null); } else if(a==='rst'){ if(s.tr){ s.tr = false; rst = true; } } else s.p = s.p===a?null:a; tdraw(); tnote(); };
$('tpick').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b||done) return; const q = Q[qi];
 if(b.dataset.k!==q.k){ b.disabled = true; say($('tres'),'bad','<b>不是这个。</b>一对一对量，按住、松开都要量。'); return; }
 const m = q.need.filter(function(n){ return !seen[[n[0],n[1]].sort().join('_')+'_'+n[2]]; })[0];
 if(m){ say($('tres'),'','<b>先别急着下结论。</b>量一下 '+m[0]+' 和 '+m[1]+(m[2]==='*'?'':'（'+STT[m[2]]+'）')+'。'); return; }
 done = true; b.classList.add('on'); say($('tres'),'ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix); };
$('tnext').onclick = function(){ qi = (qi+1)%Q.length; treset(); };
treset();

$('faults').innerHTML = [
 ['热继电器：没过载也老跳','整定调小了；接线螺丝松了，自己发热；电机起动时间太长、起停太频繁；用久了机构变形。<b>先量电机真实电流</b>，再说它误动。'],
 ['热继电器：过载了不跳','整定调大了；被短接了；机构卡死或老化。<b>这种要马上停用</b>，电机会烧。'],
 ['热继电器：换新的','整定范围要包住电机额定电流；脚和接触器对得上；调好整定；把手动、自动复位拨到原来那档；按「测试」钮，看 95-96 断不断。'],
 ['按钮：按了没反应','线松了；触点脏、氧化；弹簧或按钮头断了。井下潮，看看密封圈、有没有进水。'],
 ['按钮：按下去弹不回来','进了泥、弹簧断了。<b>起动钮卡住，会一送电就转</b>，当场要换。'],
 ['中间继电器：不吸','先量 13-14 线圈断没断；再看脚插到底没有；线圈电压对不对。'],
 ['中间继电器：吸了，后面不动','触点烧了、底座夹片松了。换一个好的插上试，还不行就是底座或后面的线。插拔前先停电。']
].map(function(f){ return '<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'; }).join('');

MB.quiz($('quiz'), [
 {q:'电机铭牌额定电流 8.4A，热继电器整定调多少？', o:['8.4A 左右','15A，省得老跳','越小越安全，调 4A'], a:0, e:'照额定电流调。大了保护不住，小了老误跳。'},
 {q:'热继电器跳了，班长催着送电，先干什么？', o:['按复位马上起动','查清为什么过载','把 95-96 短接'], a:1, e:'原因没排除，再起还会跳，还可能把电机烧了。'},
 {q:'下面短路了，靠热继电器来跳，行吗？', o:['行','不行，它太慢'], a:1, e:'它靠发热动作，来不及。短路要靠断路器或保险。'},
 {q:'停止按钮没按，量它两端是 OL，正常吗？', o:['正常','不正常，常闭平时应该通'], a:1, e:'停止用的是常闭触点，平时接近 0，按下才断。'},
 {q:'中间继电器能不能直接带一台水泵电机？', o:['能，触点多','不能，触点太小'], a:1, e:'它只管控制信号。带电机要用接触器。'}
], 'mine_m13_quiz');
MB.pager($('pager'), 13);
