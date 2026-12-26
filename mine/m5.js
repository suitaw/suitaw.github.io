/* 第 5 课 移动电缆：断面 / 找错 / 测电缆 / 做接头 / 判断题 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };

/* ── 5.1 断面 ── */
const CORE = [['红','#c0392b',146,96],['绿','#3f7f3b',214,96],['白','#f4f2ea',146,160],['地','#33343a',214,160]];
const CUT = {
 sheath:'<b>外皮（橡套）</b>：挡水、挡磕碰。破了皮，水就会进去，早晚漏电。',
 fill:'<b>填充</b>：把几根芯挤稳，拖来拖去不乱窜。',
 ph:'<b>三根主芯</b>：送三相电。每根是很多细铜丝绞成的，所以软；外面各有一层自己的绝缘。',
 pe:'<b>地线芯</b>：一头接设备外壳，一头接井下接地网。<b>不许拿它当别的线用</b>（6.7.2.2）。'
};
$('cut').innerHTML = '<g class="hot" data-c="sheath"><circle cx="180" cy="128" r="108" fill="#26272b" stroke="#000"/></g><g class="hot" data-c="fill"><circle cx="180" cy="128" r="86" fill="#8d8779"/></g>'+
 CORE.map(function(c,i){ let d = '';
  for(let k=0;k<19;k++){ const r = k===0?0:k<7?7:14, a = k<7?k*Math.PI/3:(k-7)*Math.PI/6; d += '<circle cx="'+(c[2]+r*Math.cos(a)).toFixed(1)+'" cy="'+(c[3]+r*Math.sin(a)).toFixed(1)+'" r="3.4" fill="#d08a4e" stroke="#8a5327" stroke-width=".6"/>'; }
  return '<g class="hot" data-c="'+(i===3?'pe':'ph')+'"><circle cx="'+c[2]+'" cy="'+c[3]+'" r="29" fill="'+c[1]+'" stroke="#1c1c1a"/><circle cx="'+c[2]+'" cy="'+c[3]+'" r="19" fill="#6d4424"/>'+d+'</g>'; }).join('')+
 '<g font-size="13" fill="#0a0a0a"><path d="M117 96H62M243 160H298M88 180L58 206" stroke="#1c1c1a" fill="none"/><text x="58" y="101" text-anchor="end">主芯</text><text x="302" y="165">地线芯</text><text x="54" y="222" text-anchor="end">外皮</text></g>';
$('cut').onclick = function(e){ const g = e.target.closest('[data-c]'); if(!g) return;
 this.querySelectorAll('[data-c]>circle:first-child').forEach(function(c){ c.setAttribute('stroke','#1c1c1a'); c.setAttribute('stroke-width',1); });
 this.querySelectorAll('[data-c='+g.dataset.c+']>circle:first-child').forEach(function(c){ c.setAttribute('stroke','#f0b400'); c.setAttribute('stroke-width',4); });
 $('cutsay').innerHTML = CUT[g.dataset.c]; };

/* ── 5.2 找错 ── x,y,r 是点击范围；[说明, 出处] */
const BAD = [
 {x:75, y:66, r:26, s:'高压电缆跑到低压下面了。同一侧挂，<b>高压要在上面</b>。', f:'6.7.2.6'},
 {x:255,y:80, r:44, s:'两个挂点隔了 5 米，太远，电缆往下坠。水平巷道里<b>最多 3 米</b>一个挂点。', f:'6.7.2.6'},
 {x:132,y:128,r:25, s:'电缆上挂了工具包。<b>电缆上什么都不能挂</b>。', f:'6.7.2.6'},
 {x:200,y:196,r:34, s:'电缆绑在水管上了。<b>不能挂在风管、水管上</b>，平行走要在管子上方至少 300 毫米。', f:'6.7.2.6'},
 {x:150,y:300,r:26, s:'拖在地上给台车供电的电缆，中间有个接头。<b>这种电缆中间不许有接头</b>，要整根换。', f:'6.7.8.5'},
 {x:238,y:354,r:32, s:'电缆横在路上，车轮直接压。要在地上走一段，得用<b>钢质或不燃的东西盖住</b>。', f:'6.7.2.5'},
 {x:110,y:408,r:30, s:'电缆泡在水沟里。<b>不许放在排水沟里</b>。', f:'6.7.2.5'}
];
let found = [];
function lane(){
 const hk = function(x){ return '<path d="M'+x+' 40v12a5 5 0 0 0 10 0" fill="none" stroke="#55565a" stroke-width="3"/>'; };
 let s = '<rect width="360" height="244" fill="#c9c3b2"/><rect y="244" width="360" height="186" fill="#a89f8b"/><path d="M0 244H360" stroke="#1c1c1a"/>'+
 '<path d="M12 22l40 9 50-14 60 12 70-10 60 11 56-9" fill="none" stroke="#aaa28e" stroke-width="2"/>'+
 hk(20)+hk(72)+hk(124)+hk(326)+
 '<path d="M0 54Q12 58 25 56Q50 62 77 56Q103 62 129 56Q230 112 331 56L360 58" fill="none" stroke="#222" stroke-width="5"/><path d="M0 74Q12 78 25 74Q50 82 77 74Q103 82 129 74Q230 134 331 74L360 76" fill="none" stroke="#a3261b" stroke-width="7"/>'+
 '<path d="M25 56v18M77 56v18M129 56v18M331 56v18" stroke="#55565a" stroke-width="2"/>'+
 '<text x="30" y="50" font-size="11" fill="#222">低压</text><text x="30" y="94" font-size="11" font-weight="700" fill="#a3261b">高压</text>'+
 '<path d="M134 34H326M134 29v10M326 29v10" stroke="#1c1c1a" fill="none"/><text x="230" y="29" font-size="13" font-weight="700" text-anchor="middle">5 米</text>'+
 '<path d="M132 78v22" stroke="#222" stroke-width="2"/><rect x="114" y="100" width="36" height="34" rx="4" fill="#5b6b45" stroke="#1c1c1a"/><text x="132" y="121" font-size="11" fill="#fff" text-anchor="middle">工具</text>'+
 '<path d="M0 180H360" stroke="#1c1c1a" stroke-width="20"/><path d="M0 180H360" stroke="#5d86a6" stroke-width="17"/><text x="42" y="184" font-size="11" fill="#fff" text-anchor="middle">水管</text>'+
 '<path d="M0 197H360" stroke="#222" stroke-width="6"/><path d="M100 168v34M200 168v34M300 168v34" stroke="#efe9d2" stroke-width="4"/>'+
 '<rect x="10" y="248" width="44" height="42" fill="#7a7d82" stroke="#1c1c1a"/><text x="32" y="273" font-size="11" fill="#fff" text-anchor="middle">开关</text>'+
 '<path d="M54 280C90 282 100 302 140 300S220 316 266 290" fill="none" stroke="#222" stroke-width="5"/><rect x="134" y="292" width="32" height="16" rx="7" fill="#e8b92e" stroke="#1c1c1a"/>'+
 '<rect x="262" y="256" width="82" height="36" rx="4" fill="#e39a1c" stroke="#1c1c1a"/><path d="M262 262L232 250" stroke="#1c1c1a" stroke-width="5"/><circle cx="282" cy="296" r="10" fill="#222"/><circle cx="326" cy="296" r="10" fill="#222"/><text x="303" y="279" font-size="12" font-weight="700" text-anchor="middle">台车</text>'+
 '<path d="M206 322C214 340 222 350 238 356S270 372 280 384" fill="none" stroke="#222" stroke-width="5"/><ellipse cx="238" cy="342" rx="13" ry="21" fill="#2c2c2e" stroke="#000"/><ellipse cx="238" cy="342" rx="6" ry="10" fill="#8d8f92"/><text x="258" y="340" font-size="11">车轮</text>'+
 '<rect y="390" width="360" height="40" fill="#6d5f4a"/><rect y="397" width="360" height="33" fill="#7fa3b3"/><path d="M0 408Q40 400 80 410T160 408T240 411T360 406" fill="none" stroke="#222" stroke-width="5"/><text x="320" y="425" font-size="11">水沟</text>';
 found.forEach(function(i){ const b = BAD[i]; s += '<circle cx="'+b.x+'" cy="'+b.y+'" r="'+b.r+'" fill="none" stroke="#c0392b" stroke-width="3.5"/>'; });
 $('lane').innerHTML = s; $('lanecnt').textContent = '找到 '+found.length+' / '+BAD.length+(found.length===BAD.length?'，找全了':'');
}
$('lane').onclick = function(e){
 const q = e.pt||new DOMPoint(e.clientX,e.clientY).matrixTransform(this.getScreenCTM().inverse());
 let b = -1, d = 1; BAD.forEach(function(x,i){ const h = Math.hypot(x.x-q.x,x.y-q.y)/(x.r+6); if(h<d){ d = h; b = i; } });
 if(b<0){ say($('lanesay'),'','这里没问题，再找找。'); return; }
 if(found.indexOf(b)<0) found.push(b);
 say($('lanesay'),'ok','<b>✓ 找对了。</b>'+BAD[b].s+' '+MB.src('GB 16423-2020 '+BAD[b].f)); lane();
};
lane();

/* ── 5.3 测电缆 ── */
const N = ['红','绿','白','地'], Y = [112,158,204,250], X0 = 74;
const W = [
 {k:'open', say:'水泵嗡嗡响，不转。换了一台好泵，还是这样。', br:1, why:'绿芯跟谁量都是 OL，其他芯之间都通，所以是绿芯断了。水泵少一相，转不起来。', fix:'找到断的那一截，换掉。缺相时马上停电，电机很快会烧。'},
 {k:'leak', say:'一开就跳漏电。万用表量了，几根芯谁跟谁都不碰。', lk:2, why:'摇表一摇，白芯对地只有 0.02 MΩ，几乎不绝缘了。万用表电压太低，查不出这种毛病。', fix:'多半是破皮进水。找到破的地方修好或换掉，<b>再摇一次，合格才能送电</b>。'},
 {k:'pe', say:'设备转得好好的，定期检查时拿来量一量。', br:3, why:'地线芯跟谁量都是 OL，它断了。<b>这种最危险：设备照样转，谁也看不出来</b>，外壳一漏电，摸到的人就触电。', fix:'马上停用，修好地线芯。查电缆一定要连地线芯一起量。'},
 {k:'short', say:'被石头砸过，一送电上一级就跳闸。', sh:[0,2], why:'那头没接在一起，红芯和白芯却是通的，两根芯被砸得碰到一起，短路了。', fix:'截掉砸坏的那段。没查清之前不许再合闸试。'},
 {k:'ok', say:'旧料堆里翻出来的，师傅问还能不能用。', why:'四根芯都通，互相不碰，三根主芯对地绝缘也高。', fix:'再把外皮从头到尾看一遍，没有破口就能用。'}
];
const CP = [['open','有一根主芯断了'],['pe','地线芯断了'],['short','两根芯碰在一起'],['leak','芯线对地漏电'],['ok','没毛病，能用']];
let ci = 0, meg, linked, cp, cpos, val, charged, S, cans;
const HOME = [{x:150,y:306},{x:225,y:306}], CC = [['#c0392b',96],['#111',264]];
$('cab').innerHTML = '<g id="k-st"></g>'+CC.map(function(c,i){ return '<path id="kw'+i+'" fill="none" stroke="'+c[0]+'" stroke-width="2.5" opacity=".75" pointer-events="none"/><g class="pb" id="kp'+i+'" data-p="'+i+'"><circle r="24" fill="transparent"/><path d="M0 0l8 '+(i?9:-9)+'" stroke="#777" stroke-width="3"/><path d="M8 '+(i?9:-9)+'l11 '+(i?9:-9)+'" stroke="'+c[0]+'" stroke-width="10" stroke-linecap="round"/><circle r="4" fill="'+c[0]+'" stroke="#fff"/></g>'; }).join('');
function meas(){
 if(cp[0]===null||cp[1]===null) return null; const a = cp[0], b = cp[1], w = W[ci]; if(a===b) return 0;
 const sh = w.sh && w.sh.indexOf(a)>=0 && w.sh.indexOf(b)>=0;
 if(sh) return meg ? 0 : .1;
 const through = linked && a!==w.br && b!==w.br;
 if(meg) return through ? 0 : (w.lk!==undefined && (a===w.lk||b===w.lk) && (a===3||b===3)) ? .02 : 200;
 return through ? .6 : Infinity;
}
function ct(v){ return v===null ? '----' : meg ? v+' MΩ' : v===Infinity ? 'OL' : v+' Ω'; }
function cdraw(){
 const v = meg ? val : meas();
 let s = '<rect x="80" y="8" width="200" height="54" rx="6" fill="'+(meg?'#4a4d52':'#d9a514')+'" stroke="#1c1c1a"/><rect x="92" y="16" width="176" height="38" fill="#c9d3bd" stroke="#1c1c1a"/><text x="100" y="40" font-size="12" fill="#4d4c46">'+(meg?'摇表':'万用表')+'</text><text id="crd" x="260" y="43" font-size="23" font-weight="700" text-anchor="end">'+ct(v)+'</text>'+
 '<rect x="124" y="92" width="136" height="178" rx="16" fill="#2b2c30" stroke="#000"/><text x="192" y="187" font-size="13" fill="#fff" text-anchor="middle">电缆（100 米）</text><text x="60" y="90" font-size="12" text-anchor="middle">这头</text><text x="316" y="90" font-size="12" text-anchor="middle">那头</text>';
 if(linked) s += '<path d="M316 '+Y[0]+'V'+Y[3]+'" stroke="#c98a2e" stroke-width="7"/>';
 Y.forEach(function(y,i){ const c = CORE[i][1];
  s += '<path d="M'+X0+' '+y+'H124M260 '+y+'H316" stroke="#1c1c1a" stroke-width="13"/><path d="M'+(X0+10)+' '+y+'H124M260 '+y+'H306" stroke="'+c+'" stroke-width="10"/><g class="tm" data-t="'+i+'"><rect x="24" y="'+(y-22)+'" width="96" height="44" fill="transparent"/><circle cx="'+X0+'" cy="'+y+'" r="9" fill="#d08a4e" stroke="#1c1c1a"/></g><circle cx="316" cy="'+y+'" r="9" fill="#d08a4e" stroke="#1c1c1a"/><text x="342" y="'+(y+5)+'" font-size="14" font-weight="700" text-anchor="middle">'+N[i]+'</text><text x="100" y="'+(y-9)+'" font-size="13" font-weight="700" text-anchor="middle">'+N[i]+'</text>'; });
 if(charged) s += '<text x="192" y="212" font-size="13" font-weight="700" fill="#ffc83d" text-anchor="middle">⚡ 里面存着电</text>';
 $('k-st').innerHTML = s;
 CC.forEach(function(c,i){ const q = cpos[i], e = i?14:6, h = i?18:-18;
  $('kw'+i).setAttribute('d','M'+c[1]+' 62 C'+c[1]+' 82 '+e+' 62 '+e+' 96 L'+e+' '+Math.max(96,q.y-20)+' C'+e+' '+(q.y+h)+' '+(q.x+10)+' '+(q.y+h*1.6)+' '+(q.x+19)+' '+(q.y+h));
  $('kp'+i).setAttribute('transform','translate('+q.x+' '+q.y+')'); });
 $('mode').textContent = meg ? '② 摇表（点我换万用表）' : '① 万用表（点我换摇表）';
 $('link').textContent = linked ? '那头：接在一起' : '那头：分开'; $('link').classList.toggle('on',linked);
 $('shake').disabled = $('dis').disabled = !meg; $('shake').style.opacity = $('dis').style.opacity = meg ? 1 : .4;
}
function clog(){
 const v = meg ? val : meas(); if(v===null||cp[0]===cp[1]) return; const p = [cp[0],cp[1]].sort();
 S[(meg?'m':linked?'l':'o')+p.join('')] = 1;
 const t = N[p[0]]+' 和 '+N[p[1]]+'（'+(meg?'摇表':linked?'那头接在一起':'那头分开')+'）：'+ct(v), L = $('clog');
 if(L.firstChild&&L.firstChild.textContent===t) return;
 const li = document.createElement('li'); li.textContent = t; L.prepend(li); while(L.children.length>7) L.lastChild.remove();
}
/* 摇过没放电就去碰线：当场告诉后果 */
function shock(){ if(!charged) return false; charged = false; val = null; say($('cres'),'bad','<b>啪！被电了一下。</b>摇表给电缆充了电，要先点「放电」，再动线。'); return true; }
function cput(i,t){ cp[i] = t; cpos[i] = t===null ? {x:HOME[i].x,y:HOME[i].y} : {x:X0,y:Y[t]}; val = null; }
function creset(){
 meg = false; linked = false; charged = false; S = {}; cans = false; cp = []; cpos = []; cput(0,null); cput(1,null); $('clog').textContent = '';
 $('c-no').textContent = '第 '+(ci+1)+' 根，共 '+W.length+' 根 · 现场的说法'; $('c-say').textContent = W[ci].say;
 $('cpick').innerHTML = CP.map(function(p){ return '<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>'; }).join('');
 say($('cres'),'','先量，再选。'); cdraw();
}
const K = $('cab'); let kd = -1, kt = 0;
K.addEventListener('touchstart', function(e){ if(e.target.closest('.pb')) e.preventDefault(); }, {passive:false});
K.addEventListener('pointerdown', function(e){
 const p = e.target.closest('.pb'), t = e.target.closest('.tm');
 if(p){ shock(); kd = +p.dataset.p; val = null; K.setPointerCapture(e.pointerId); }
 else if(t){ shock(); kt = cp[0]===null ? 0 : cp[1]===null ? 1 : kt; cput(kt,+t.dataset.t); kt = 1-kt; cdraw(); if(!meg) clog(); }
});
K.addEventListener('pointermove', function(e){ if(kd<0) return; const q = new DOMPoint(e.clientX,e.clientY).matrixTransform(K.getScreenCTM().inverse()); cp[kd] = null; cpos[kd] = {x:Math.max(12,Math.min(340,q.x)),y:Math.max(76,Math.min(312,q.y))}; cdraw(); });
function kdrop(){ if(kd<0) return; let b = null, d = 24; Y.forEach(function(y,i){ const h = Math.hypot((X0-cpos[kd].x)*.5,y-cpos[kd].y); if(h<d){ d = h; b = i; } }); cput(kd,b); kd = -1; cdraw(); if(!meg) clog(); }
K.addEventListener('pointerup', kdrop); K.addEventListener('pointercancel', kdrop);
$('mode').onclick = function(){ shock(); meg = !meg; val = null; cdraw(); if(!meg) clog(); };
$('link').onclick = function(){ shock(); linked = !linked; val = null; cdraw(); if(!meg) clog(); };
$('shake').onclick = function(){
 if(cp[0]===null||cp[1]===null||cp[0]===cp[1]){ say($('cres'),'','先把两支表笔放到两根芯上，再摇。'); return; }
 val = meas(); if(linked){ say($('cres'),'bad','<b>那头还接在一起。</b>这样摇出来当然是 0，不算数。先把那头分开。'); cdraw(); return; }
 charged = val>1; clog(); cdraw();
 say($('cres'),'',charged ? '读到 '+ct(val)+'。<b>记住：先取线，再停摇，然后放电。</b>点一下「放电」。' : '读到 '+ct(val)+'，绝缘坏了。');
};
$('dis').onclick = function(){ if(charged){ charged = false; say($('cres'),'ok','✓ 放完电了，可以碰线。'); } else say($('cres'),'','现在没存电。'); cdraw(); };
/* 每种毛病至少量到什么，才算有根据 */
function lack(k){
 const h = function(a){ return a.every(function(x){ return S[x]; }); }, any = function(a){ return a.some(function(x){ return S[x]; }); };
 if(k==='open') return any(['l01','l12','l13']) && any(['l02','l03','l23']) ? '' : '那头接在一起，拿绿芯跟别的芯量一次，再量另外两根。';
 if(k==='pe') return any(['l03','l13','l23']) && any(['l01','l02','l12']) ? '' : '那头接在一起，拿地线芯跟别的芯量一次，再量两根主芯。';
 if(k==='short') return any(['o02','m02']) ? '' : '那头分开，量红和白。';
 if(k==='leak') return S.m23 ? '' : '用摇表，摇白芯和地线芯。';
 return h(['m03','m13','m23']) && any(['l03','l13','l23']) && Object.keys(S).filter(function(x){ return x[0]==='l'; }).join('').match(/0/) && [0,1,2,3].every(function(i){ return Object.keys(S).some(function(x){ return x[0]==='l'&&x.indexOf(i)>0; }); }) ? '' : '说它没毛病，要量全：那头接在一起，四根芯都量过通断；那头分开，三根主芯都对地摇一遍。';
}
$('cpick').onclick = function(e){
 const b = e.target.closest('[data-k]'); if(!b||cans) return; const w = W[ci];
 if(b.dataset.k!==w.k){ b.disabled = true; say($('cres'),'bad','<b>不是这个。</b>先用万用表查断没断、碰没碰，再用摇表查漏不漏。'); return; }
 const m = lack(w.k); if(m){ say($('cres'),'','<b>先别急着下结论。</b>'+m); return; }
 cans = true; b.classList.add('on'); say($('cres'),'ok','<b>✓ 对了。</b>'+w.why+'<br><b>怎么办：</b>'+w.fix);
};
$('cnext').onclick = function(){ ci = (ci+1)%W.length; creset(); };
creset();

/* ── 5.4 做接头 ── */
const O = [
 ['两头都停电，上锁、挂牌','没停电就动刀，会触电。'],
 ['验电、放电、挂接地线','停了也可能停错了路，必须验。电缆里还会存电。'],
 ['把坏的一段整个截掉','没验电不能下刀。'],
 ['剥外皮和绝缘，擦干净、弄干','坏段还没截掉。'],
 ['一根芯一根芯接牢，颜色对颜色，别忘了地线芯','线还没剥好。'],
 ['每根芯单独包好绝缘，互相不碰','芯还没接，不能包。'],
 ['外面再做一层外皮，密封防水','里面的芯还没包好绝缘。'],
 ['拆掉接地线，量四根芯通断，摇绝缘，摇完放电','外皮没做好，量了不算数。'],
 ['合格后，人离开、收工具，自己摘自己的牌','还没试验，不能准备送电。'],
 ['送电，看设备转向对不对','牌没摘、人没走，不能送电。'],
 ['填记录：在哪接的、绝缘多少','活还没干完。']
];
let step, mix;
function ord(){
 $('odone').innerHTML = O.slice(0,step).map(function(o){ return '<li>'+o[0]+'</li>'; }).join('');
 $('ord').innerHTML = mix.filter(function(i){ return i>=step; }).map(function(i){ return '<button class="btn" data-i="'+i+'">'+O[i][0]+'</button>'; }).join('');
}
$('ord').onclick = function(e){ const b = e.target.closest('[data-i]'); if(!b) return; const i = +b.dataset.i;
 if(i!==step){ say($('ores'),'bad','还不到这步。'+O[i][1]); return; }
 step++; say($('ores'),'ok',step===O.length?'✓ 全对，这个接头做完了。':'✓ 对，下一步呢？'); ord(); };
$('oreset').onclick = function(){ step = 0; mix = O.map(function(_,i){ return i; }).sort(function(){ return Math.random()-.5; }); say($('ores'),'','第一步先干什么？'); ord(); };
$('oreset').onclick();

/* ── 5.5 判断 ── */
const J = [
 {q:'水泵只挪两米，不停电，戴着手套拖一下电缆。', a:0, e:'带电的电缆不许搬。挪多远都要先停电。'+MB.src('GB 16423-2020 6.7.8.3')},
 {q:'控制线少一根，先借用地线芯顶一下。', a:0, e:'地线芯不许干别的。借走了，外壳就没有保护了。'+MB.src('GB 16423-2020 6.7.2.2')},
 {q:'上一级跳闸了，班长催，先合一次试试。', a:0, e:'电缆可能砸短路了，再合会冒火。先查电缆和设备，再送电。'},
 {q:'要放炮了，把能挪的电缆和开关先停电，挪到炸不着的地方。', a:1, e:'能。具体撤多远，按你们矿的放炮规定。'+MB.chk('撤多远、谁来停电')},
 {q:'电缆多出来几十米，盘成一堆放着，照常带设备。', a:0, e:'盘着散不了热，容易烧。多的要挂开或截短。'+MB.chk('一般做法，没查到规程原文')}
];
const js = {};
function jd(){ $('judge').innerHTML = J.map(function(x,i){ const p = js[i];
 return '<div class="judge'+(p===undefined?'':p===x.a?' ok':' bad')+'"><div>'+(i+1)+'. '+x.q+'</div>'+(p===undefined?'<div class="row"><button class="btn" data-i="'+i+'" data-v="1">能</button><button class="btn" data-i="'+i+'" data-v="0">不能</button></div>':'<div class="ans">'+(p===x.a?'✓ 判断对了。':'✗ 判断错了。')+x.e+'</div>')+'</div>'; }).join(''); }
$('judge').onclick = function(e){ const b = e.target.closest('button[data-i]'); if(b){ js[b.dataset.i] = +b.dataset.v; jd(); } };
jd();

MB.quiz($('quiz'), [
 {q:'水平巷道里，电缆两个挂点最多隔多远？', o:['3 米','6 米','10 米'], a:0, e:'水平或倾斜巷道不超过 3 米；竖井里不超过 6 米。'},
 {q:'高压和低压电缆挂在同一侧，谁在上面？', o:['低压','高压','都行'], a:1, e:'高压在上，两者至少隔 100 毫米。'},
 {q:'万用表量着没碰线，可一送电就跳漏电，接下来用什么查？', o:['再用万用表量一遍','用摇表摇绝缘','换个大保险'], a:1, e:'万用表电压太低，查不出受潮漏电。摇表用高电压才查得出。'},
 {q:'摇表量完一根芯，正确的收尾是？', o:['先停摇，再取线','先取线，再停摇，马上放电','直接用手拿下来'], a:1, e:'先停摇，电缆里的电会倒灌回来，弄坏表；不放电，手一碰就挨电。'},
 {q:'给台车拖在地上供电的橡套电缆，中间砸断了，怎么办？', o:['中间接一个头继续用','整根换，或截掉坏的一头重新接到开关上'], a:1, e:'这种电缆中间不许有接头（6.7.8.5）。'}
], 'mine_m5_quiz');
MB.pager($('pager'), 5);
