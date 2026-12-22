/* 第 4 课 接地 */
'use strict';
const $ = function(i){ return document.getElementById(i); };
const say = function(el, c, h){ el.className = 'card info'+(c?' '+c:''); el.innerHTML = h; };
const GN = '#2f7d3b', HOT = '#d9480f';

/* ── 4.1 分流 ── 漏电 5A 进外壳，接地电阻与人体 1000Ω 并联；人身上的电压最多按相电压 220V 封顶 */
const RG = [.5,2,4,10,50,200,Infinity];
function fdraw(){ const r = RG[+$('fi').value], ip = Math.min(220, r===Infinity?220:5000*r/(r+1000)), g = r===Infinity?0:Math.max(1.5,12-Math.log10(r*2)*3.6), h = ip<=10?2:ip<=30?5:ip<=60?8:12, d = r===Infinity; $('fr').textContent = d?'地线断了':r+' 欧';
 $('flow').innerHTML = '<rect width="360" height="250" fill="#f7f5ec"/><rect y="196" width="360" height="54" fill="#8d8371"/><rect x="60" y="70" width="110" height="100" rx="8" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/><text x="115" y="116" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">水泵</text><path d="M96 126l12 12 -8 4 12 16M134 126l-10 14 8 2 -10 14" fill="none" stroke="#ffd23c" stroke-width="4"/><path d="M8 90H60" stroke="#222" stroke-width="7"/><text x="10" y="78" font-size="12">来电</text>'+
 '<path d="M84 170V214" stroke="'+(d?'#9a978c':GN)+'" stroke-width="5"'+(d?' stroke-dasharray="6 14"':'')+'/><path d="M64 216h40M71 224h26M78 232h12" stroke="'+GN+'" stroke-width="4"/>'+(d?'<text x="50" y="190" font-size="14" font-weight="700" fill="#c0392b" text-anchor="end">断了</text>':'<path d="M95 174V210" stroke="'+HOT+'" stroke-width="'+g.toFixed(1)+'"/>')+
 '<circle cx="262" cy="62" r="19" fill="#e2b48a" stroke="#1c1c1a" stroke-width="2"/><path d="M243 58a19 19 0 0 1 38 0z" fill="#c0392b" stroke="#1c1c1a" stroke-width="2"/><rect x="244" y="82" width="36" height="58" rx="8" fill="#d9a514" stroke="#1c1c1a" stroke-width="2"/><path d="M253 140V194M271 140V194" stroke="#3d5a80" stroke-width="12"/><path d="M246 96L172 112" stroke="#d9a514" stroke-width="11" stroke-linecap="round"/><path d="M170 112L246 98L262 116V194" fill="none" stroke="'+HOT+'" stroke-width="'+h+'" stroke-linejoin="round" opacity=".9"/>'+
 '<text x="262" y="222" font-size="16" font-weight="700" text-anchor="middle" fill="#fff">'+Math.round(ip*10)/10+' 毫安</text>';
 say($('fs'), ip<=10?'ok':'bad', '从人身上过 <b>'+(ip<10?ip.toFixed(1):Math.round(ip))+' 毫安</b>。'+(ip<=10?'会发麻，多半能自己甩开。<b>大部分电从地线走了。</b>':ip<=30?'<b>手会抽筋，可能甩不开。</b>':ip<=60?'<b>很危险，</b>时间一长心脏会乱跳。':(d?'<b>地线断了，电全从人身上走，</b>会死人。可没漏电的时候设备照样转，谁也看不出地线断了。':'<b>会死人。</b>接了地但接得不好，等于没接。'))); }
$('fi').oninput = fdraw; fdraw();

/* ── 4.2 接地网 ── */
const NP = {
 m1:['主接地极（一）','放在<b>水仓</b>里的大钢板，泡着水，和地贴得最牢。面积至少 0.75 平方米，厚 5 毫米以上。','6.7.6.6'],
 m2:['主接地极（二）','至少要两组，<b>不许放在同一个水仓</b>。清水仓、检修时断开一组，另一组还顶着。','6.7.6.5、6.7.6.6'],
 bus:['变电所接地母线','各处的地线都汇到这里。水管、风管、钢架也要和它连在一起，免得两样铁件之间有电压。','6.7.6.2'],
 trunk:['接地干线','顺着巷道走的扁钢，把全矿连成一张网。截面至少 100 平方毫米、厚 4 毫米，或者直径 12 毫米的圆钢，要镀锌。','6.7.6.7、6.7.6.9'],
 loc:['局部接地极','<b>工作面配电点、采区变电所</b>旁边，要就近再打一组。干线万一断了，这里还有地。','6.7.6.4'],
 eq:['固定设备的连接线','每台设备的外壳<b>单独</b>用扁钢接到干线。截面至少 48 平方毫米、厚 4 毫米，或者 8 毫米圆钢。','6.7.6.7'],
 mov:['移动设备','水泵、台车老在挪，用<b>橡套电缆里的地线芯</b>接地。从设备到接地网不超过 1 欧。','6.7.6.5、6.7.6.11'],
 jb:['电缆接线盒','盒子两头电缆的金属外皮要<b>接通</b>，盒子也要接地，不然后面整段都没地。','6.7.6.1、6.7.6.7']
}; let ns = '';
function ndraw(){ const w = function(d,k){ return '<path d="'+d+'" fill="none" stroke="'+(ns===k?'#f0b400':GN)+'" stroke-width="'+(ns===k?9:5)+'"/>'; }, bx = function(k,x,y,W,H,c,t,tc){ return '<g class="hot" data-n="'+k+'"><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" rx="5" fill="'+c+'" stroke="'+(ns===k?'#f0b400':'#1c1c1a')+'" stroke-width="'+(ns===k?5:2)+'"/><text x="'+(x+W/2)+'" y="'+(y+H/2+5)+'" font-size="13" font-weight="700" text-anchor="middle" fill="'+(tc||'#fff')+'">'+t+'</text></g>'; };
 $('net').innerHTML = '<rect width="360" height="330" fill="#d6cfbd"/><path d="M0 120H360" stroke="#8d8371" stroke-width="3"/><rect y="236" width="360" height="94" fill="#8d8371"/><rect x="14" y="246" width="104" height="72" fill="#8fbcd0" stroke="#1c1c1a" stroke-width="2"/><rect x="242" y="246" width="104" height="72" fill="#8fbcd0" stroke="#1c1c1a" stroke-width="2"/><text x="66" y="312" font-size="12" text-anchor="middle">水仓</text><text x="294" y="312" font-size="12" text-anchor="middle">另一个水仓</text>'+
 w('M66 262V206H60','m1')+w('M294 262V206H60','m2')+w('M52 200V104H346','trunk')+w('M122 104V76','eq')+w('M190 104V76','jb')+w('M262 104V150','loc')+'<path d="M286 60C318 58 330 66 330 150" fill="none" stroke="#1d1e20" stroke-width="9"/><path d="M286 60C318 58 330 66 330 150" fill="none" stroke="'+(ns==='mov'?'#f0b400':'#7ed08b')+'" stroke-width="3"/><path d="M270 76V104" stroke="'+GN+'" stroke-width="5"/>'+
 '<g class="hot" data-n="trunk"><rect x="66" y="92" width="210" height="24" fill="transparent"/></g><text x="80" y="134" font-size="13" font-weight="700" fill="'+GN+'">接地干线</text>'+bx('bus',14,184,92,38,'#3f6f86','变电所母线')+bx('m1',30,258,72,34,'#7a7d82','主接地极')+bx('m2',258,258,72,34,'#7a7d82','主接地极')+bx('eq',88,34,68,42,'#5d86a6','开关')+bx('jb',164,40,54,36,'#26282b','接线盒')+'<path d="M156 58H164M218 58H236" stroke="#1d1e20" stroke-width="8"/>'+bx('loc',202,150,88,34,GN,'局部接地极')+bx('mov',304,150,50,42,'#d9a514','水泵','#0a0a0a')+'<rect x="236" y="38" width="52" height="40" rx="5" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/><text x="262" y="63" font-size="12" fill="#fff" text-anchor="middle">配电点</text>'; }
$('net').onclick = function(e){ const g = e.target.closest('[data-n]'); if(!g) return; ns = g.dataset.n; const p = NP[ns]; say($('ns'),'','<b>'+p[0]+'</b>：'+p[1]+' '+MB.src('GB 16423-2020 '+p[2])); ndraw(); }; ndraw();

/* ── 4.3 接线 ── D 设备外壳，G 干线上的接点，W 水管 */
const WN = {D1:[70,112],D2:[180,112],D3:[290,112],G1:[70,232],G2:[180,232],G3:[290,232],W1:[26,176]}; let W = [], pk = null;
function wdraw(){ let s = '<rect width="360" height="300" fill="#d6cfbd"/><rect y="250" width="360" height="50" fill="#8d8371"/><path d="M0 176H360" stroke="#5d86a6" stroke-width="14"/><text x="340" y="164" font-size="12" text-anchor="end">水管</text><path d="M20 232H340" stroke="'+GN+'" stroke-width="10"/><text x="180" y="272" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">接地干线</text>'; ['馈电开关','启动器','照明变压器'].forEach(function(t,i){ const x = 70+i*110; s += '<rect x="'+(x-44)+'" y="30" width="88" height="96" rx="6" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/><text x="'+x+'" y="70" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">'+t+'</text>'; });
 W.forEach(function(k){ const p = k.split('-'), a = WN[p[0]], b = WN[p[1]], dd = a[1]===b[1]; s += '<path d="M'+a+' Q'+[(a[0]+b[0])/2,(a[1]+b[1])/2+(dd?46:0)]+' '+b+'" fill="none" stroke="#1f9a3f" stroke-width="6" stroke-linecap="round"/>'; });
 Object.keys(WN).forEach(function(k){ const p = WN[k]; s += '<g class="tm" data-w="'+k+'"><rect x="'+(p[0]-25)+'" y="'+(p[1]-25)+'" width="50" height="50" fill="transparent"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="12" fill="'+(pk===k?'#f0b400':'#e8e8e4')+'" stroke="#1c1c1a" stroke-width="2"/><path d="M'+(p[0]-6)+' '+p[1]+'h12M'+p[0]+' '+(p[1]-6)+'v12" stroke="#55565a" stroke-width="2.5"/></g>'; }); $('wr').innerHTML = s; $('wc').textContent = '接了 '+W.length+' 根。'; }
$('wr').onclick = function(e){ const g = e.target.closest('[data-w]'); if(!g) return; const k = g.dataset.w; if(!pk) pk = k; else if(pk===k) pk = null; else { const w = [pk,k].sort().join('-'), i = W.indexOf(w); if(i>=0) W.splice(i,1); else W.push(w); pk = null; } wdraw(); };
$('wok').onclick = function(){ const has = function(r){ return W.some(function(w){ return r.test(w); }); }, S = $('ws'); if(!W.length) return say(S,'bad','还没接。'); if(has(/W1/)) return say(S,'bad','<b>不能拿水管当地线。</b>水管一拆一换就断了，接头还有胶圈、有锈。水管要和接地网连着，但<b>不能顶替地线</b>。');
 if(has(/D\d-D\d/)) return say(S,'bad','<b>一台串一台了。</b>前面那台一拆走修，后面的就<b>全没地了</b>，谁也不知道。每台都要单独接到干线。'); const n = ['D1','D2','D3'].filter(function(d){ return !W.some(function(w){ return w.indexOf(d)===0&&w.indexOf('G')>0; }); }); if(n.length) return say(S,'bad','还有 '+n.length+' 台没接地。');
 say(S,'ok','<b>✓ 接对了，三台各走各的。</b>接的时候：接触面的漆和锈要打磨掉，螺丝加弹簧垫拧紧，接在看得见、好检查的地方。'); };
$('wre').onclick = function(){ W = []; pk = null; say($('ws'),'','拆完了，重新接。'); wdraw(); }; wdraw();

/* ── 4.4 打接地极 ── */
const JJ = [
 {q:'地面是干的，没有水沟。拿什么当接地极？', o:[['镀锌钢管，1.5 米长，直径 35 毫米以上',1,'壁厚也不能少于 3.5 毫米。'],['一截 60 厘米的钢筋',0,'<b>太短太细，</b>够不着潮的地方，电阻降不下来。'],['旧铝管',0,'<b>铝在地里很快就烂没了。</b>规程要用镀锌钢材。']], f:'6.7.6.8、6.7.6.9'},
 {q:'钢管上为什么要钻 20 个以上的小孔？', o:[['图轻',0,'不是。'],['让水能进出，把管子周围的地弄潮',1,'地越潮，电阻越小。孔直径不小于 5 毫米。说明：孔的尺寸是规程写的，道理是一般说法。']], f:'6.7.6.8'},
 {q:'怎么埋？', o:[['平着放在地面上，盖点土',0,'<b>接触太少，</b>一踢就跑了。'],['竖直打进地里',1,'整根埋进去，只露出接线的头。']], f:'6.7.6.8'},
 {q:'要是旁边正好有条排水沟呢？', o:[['还是打管子，水沟不能用',0,'水沟更好，水就是现成的。'],['用钢板，平放在水沟深的地方',1,'面积至少 0.6 平方米、厚 3.5 毫米以上，一直泡在水里。']], f:'6.7.6.8'},
 {q:'从接地极到设备外壳，用什么连？', o:[['拧一根细铜丝',0,'<b>一碰就断，</b>漏电大了还会烧断。'],['镀锌扁钢，截面 48 平方毫米以上、厚 4 毫米以上',1,'用直径 8 毫米以上的圆钢也行。']], f:'6.7.6.7'},
 {q:'打好了，还差什么？', o:[['用接地干线和全矿的接地网连起来，再量电阻',1,'<b>单独一根不算完。</b>连成网，一处坏了别处还顶着。'],['能用了，自己管自己',0,'规程要求所有局部接地都要连成总接地网。']], f:'6.7.6.5、6.7.6.10'}
];
let ji = 0, jok = false;
function jset(){ jok = false; const q = JJ[ji]; $('j-no').textContent = '第 '+(ji+1)+' 步，共 '+JJ.length+' 步'; $('j-q').textContent = q.q; $('jo').innerHTML = q.o.map(function(o,i){ return '<button class="btn" data-i="'+i+'">'+o[0]+'</button>'; }).join(''); say($('jr'),'','选一个。'); $('jn').textContent = ji===JJ.length-1?'从头再来 ›':'下一步 ›'; }
$('jo').onclick = function(e){ const b = e.target.closest('[data-i]'); if(!b||jok) return; const o = JJ[ji].o[+b.dataset.i]; if(!o[1]){ b.disabled = true; say($('jr'),'bad','<b>✗ </b>'+o[2]); return; } jok = true; b.style.cssText = 'background:var(--tx);color:var(--bg)'; say($('jr'),'ok','<b>✓ 对。</b>'+o[2]+' '+MB.src('GB 16423-2020 '+JJ[ji].f)); };
$('jn').onclick = function(){ ji = (ji+1)%JJ.length; jset(); }; jset();

/* ── 4.5 查 6 台 ── */
const G = {look:'扁钢没断，螺丝是紧的，直接接在干线上。',ohm:'0.2 欧，通的。',core:'0.3 欧，通的。'};
const Q = [
 {k:'broke', n:'启动器', say:'巷道刚过完铲运机，师傅让你看看启动器的地线。', d:'cut', r:{look:'<b>扁钢被刮断了，</b>断口藏在石头后面。',ohm:'OL，不通。'}, need:['look'], why:'地线被车刮断了。', fix:'停电，接好或换一段，走墙边、挂起来，别再挨刮。'},
 {k:'rust', n:'照明变压器', say:'潮湿的地方用了两年，从来没人查过。', d:'rust', r:{look:'<b>螺丝锈成一团，一扳直晃。</b>',ohm:'<b>35 欧，还忽大忽小。</b>'}, need:['ohm'], why:'接头锈了、松了，看着连着，其实接触不好。', fix:'拆开打磨到发亮，换镀锌螺丝加弹簧垫，拧紧，再量一次。'},
 {k:'series', n:'馈电开关', say:'新装的，量着是通的，验收的人却不签字。', d:'ser', r:{look:'<b>地线没接到干线，拧在旁边那台的外壳上。</b>',ohm:'0.4 欧，通的。'}, need:['look'], why:'一台串一台。现在是通的，可旁边那台一拆，它就没地了。', fix:'单独拉一根，接到接地干线上。'},
 {k:'core', n:'移动水泵', say:'换了个地方，泵转得好好的。', d:'mov', r:{look:'电缆外皮没破，泵上没有扁钢，靠电缆里的地线芯。',ohm:'<b>OL，不通！</b>',core:'<b>OL，地线芯断了。</b>'}, need:['core'], why:'拖来拖去，电缆里的地线芯断了。泵照样转，一点看不出来。', fix:'这根电缆停用，找到断点处理或换掉（第 5 课）。<b>没修好以前，泵不许开。</b>'},
 {k:'paint', n:'配电箱', say:'刚刷过新漆，看着挺好。', d:'', r:{look:'扁钢没断，螺丝很紧。<b>接头底下也刷了漆。</b>',ohm:'<b>OL，不通！</b>'}, need:['ohm'], why:'漆不导电，垫在中间，等于没接。', fix:'把接触面的漆刮干净，露出铁，拧紧再量。外面可以刷漆防锈。'},
 {k:'ok', n:'局扇开关', say:'例行检查，这台一直没毛病。', d:'', r:{}, need:['look','ohm'], why:'看着好，量着也通。', fix:'记下日期和读数，下次好比较。'}
];
const PK = [['ok','没毛病'],['broke','地线断了'],['rust','接头锈了松了'],['series','串接，没接到干线'],['core','电缆地线芯断了'],['paint','接触面有漆']]; let qi = 0, on, seen, done;
function sdraw(){ const q = Q[qi], d = q.d, lk = seen.look; $('site').innerHTML = '<rect width="360" height="230" fill="#d6cfbd"/><rect y="196" width="360" height="34" fill="#8d8371"/><path d="M0 180H360" stroke="'+GN+'" stroke-width="10"/><text x="180" y="217" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">接地干线</text>'+
 (d==='ser'?'<rect x="26" y="56" width="70" height="76" rx="6" fill="#7a8f7a" stroke="#1c1c1a" stroke-width="2"/><text x="61" y="98" font-size="12" fill="#fff" text-anchor="middle">旁边那台</text><path d="M61 132V180M96 116H142" stroke="'+GN+'" stroke-width="6"/>':'')+(d==='mov'?'<path d="M218 96C280 90 290 120 318 176" fill="none" stroke="#1d1e20" stroke-width="10"/><path d="M218 96C280 90 290 120 318 176" fill="none" stroke="#7ed08b" stroke-width="3"'+(seen.core?' stroke-dasharray="34 16"':'')+'/><text x="296" y="92" font-size="12">橡套电缆</text>':'')+
 '<rect x="130" y="40" width="98" height="96" rx="6" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/><text x="179" y="82" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">'+q.n+'</text><circle cx="179" cy="108" r="8" fill="'+(on?'#4fd36a':'#55585c')+'" stroke="#1c1c1a"/><text x="179" y="130" font-size="12" fill="#fff" text-anchor="middle">'+(on?'有电':'已停电')+'</text>'+
 (d!=='ser'&&d!=='mov'?(d==='cut'?'<path d="M179 136V150M179 168V180" stroke="'+GN+'" stroke-width="7"/>'+(lk?'<circle cx="179" cy="159" r="16" fill="none" stroke="#c0392b" stroke-width="4"/>':'<path d="M160 150l12 -6 14 4 14 -2 4 12 -10 10 -28 0z" fill="#6d6455"/>'):'<path d="M179 136V180" stroke="'+GN+'" stroke-width="7"/><circle cx="179" cy="148" r="9" fill="'+(d==='rust'?'#9a4a1c':'#c8c9c6')+'" stroke="#1c1c1a" stroke-width="2"/>'):''); $('pw').textContent = on?'停电、验电、上锁挂牌':'撤牌送电'; }
function lg(t){ const L = $('qlog'); if(L.firstChild&&L.firstChild.dataset.t===t) return; const li = document.createElement('li'); li.dataset.t = t; li.innerHTML = t; L.prepend(li); while(L.children.length>6) L.lastChild.remove(); }
function qset(){ const q = Q[qi]; on = true; seen = {}; done = false; $('qlog').textContent = ''; $('q-no').textContent = '第 '+(qi+1)+' 台，共 '+Q.length+' 台 · '+q.n; $('q-say').textContent = q.say; $('qpick').innerHTML = PK.map(function(p){ return '<button class="btn" data-k="'+p[0]+'">'+p[1]+'</button>'; }).join(''); say($('qres'),'','可以先看，要上手量就得停电。'); sdraw(); }
$('pw').onclick = function(){ on = !on; say($('qres'),on?'':'ok',on?'送上电了。':'停好了，验过没电。可以量了。'); sdraw(); };
$('chk').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b) return; const k = b.dataset.k, q = Q[qi]; if(k!=='look'&&on){ say($('qres'),'bad','<b>还没停电！</b>万用表电阻档只能在没电时用，拆线更要停电。'); return; } seen[k] = 1; const t = q.r[k]||G[k]; lg(b.textContent+'：'+t); say($('qres'),'',t); sdraw(); };
const NM = {look:'看一看、扳一扳',ohm:'量外壳到干线',core:'量电缆地线芯'};
$('qpick').onclick = function(e){ const b = e.target.closest('[data-k]'); if(!b||done) return; const q = Q[qi]; if(b.dataset.k!==q.k){ b.disabled = true; say($('qres'),'bad','<b>不是这个。</b>看和量，两样都做了没有？'); return; } const m = q.need.filter(function(n){ return !seen[n]; })[0]; if(m){ say($('qres'),'','<b>先别急着下结论。</b>还没做：'+NM[m]+'。'); return; } done = true; b.classList.add('on'); say($('qres'),'ok','<b>✓ 对了。</b>'+q.why+'<br><b>怎么办：</b>'+q.fix); };
$('qnext').onclick = function(){ qi = (qi+1)%Q.length; qset(); }; qset();

/* ── 4.7 判断 ── */
const J = [
 {q:'控制线少一根，先借电缆里的地线芯用。', a:0, e:'地线芯不许干别的（6.7.2.2）。借走了，外壳就没保护了。'},{q:'水泵挪了地方，重新接好线，先量一下地线通不通再开。', a:1, e:'拖电缆最容易把地线芯拖断，挪一次量一次。'},
 {q:'摸着外壳不麻，说明地线是好的。', a:0, e:'没漏电的时候，地线断了也不麻。得量。也<b>不许拿手去试</b>。'},{q:'两组主接地极放一个水仓里，省事。', a:0, e:'规程不许（6.7.6.5）。清水仓时两组一起没了。'},
 {q:'设备停用两天，先把它的地线拆去别处用。', a:0, e:'过两天一送电，外壳就没地了，没人记得。'}
]; const js = {};
function jd(){ $('judge').innerHTML = J.map(function(x,i){ const p = js[i]; return '<div class="judge'+(p===undefined?'':p===x.a?' ok':' bad')+'"><div>'+(i+1)+'. '+x.q+'</div>'+(p===undefined?'<div class="row"><button class="btn" data-i="'+i+'" data-v="1">对</button><button class="btn" data-i="'+i+'" data-v="0">不对</button></div>':'<div class="ans">'+(p===x.a?'✓ 判断对了。':'✗ 判断错了。')+x.e+'</div>')+'</div>'; }).join(''); }
$('judge').onclick = function(e){ const b = e.target.closest('button[data-i]'); if(b){ js[b.dataset.i] = +b.dataset.v; jd(); } }; jd();

MB.quiz($('quiz'), [
 {q:'井下总接地网的接地电阻，不许超过多少？', o:['2 欧','4 欧','10 欧'], a:0, e:'6.7.6.10。考证题里常见的 4 欧是地面的，井下更严。'},
 {q:'三台开关并排放，地线怎么接？', o:['第一台接干线，后面的一台串一台','每台单独接到接地干线','接到水管上'], a:1, e:'串着接，拆一台，后面全没地。'},
 {q:'移动水泵靠什么接地？', o:['泵坐在水里，不用接','橡套电缆里的地线芯','在旁边插根铁棍'], a:1, e:'6.7.6.5。所以地线芯断了特别危险。'},
 {q:'接头看着紧，刚刷过漆，量着不通，为什么？', o:['表坏了','漆垫在中间，不导电','扁钢太粗'], a:1, e:'接触面要露出铁，外面才刷漆。'},
 {q:'检修挂临时地线，先接哪头？', o:['先接导线那头','先接接地那头'], a:1, e:'先接地，后接线。拆的时候先拆线，后拆地。'}
], 'mine_m4_quiz');
MB.pager($('pager'), 4);
