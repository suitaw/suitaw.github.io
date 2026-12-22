/* 第 19 课 掘进台车的电气部分 */
'use strict';
const $ = KIT.$, say = KIT.say;
const JP = {reel:['电缆卷筒','<b>归你管。</b>几十上百米电缆卷在上面，车往前走就放、往后退就收。最常坏的是电缆本身和卷筒里头转着接电的<b>滑环</b>。留几圈别放完，不然会把接头拽掉。',1],cab:['拖着的电缆','<b>归你管。</b>里面有地线芯，车身就靠它接地。拖在地上，<b>中间不许有接头</b>。车压、石头砸最常见。',1],box:['电控柜','<b>归你管。</b>主开关、接触器、保护器、指示灯都在里面。开门前停配电点那头。',1],mot:['电机和油泵','电机<b>归你管</b>，油泵归机修。电机带着油泵出高压油，钻臂、钻机全靠油推。功率大，一般用星形启动、再换三角形，免得冲击太大。',1],stop:['急停按钮','<b>归你管。</b>红色蘑菇头，前后好几个。<b>台车启动不了，先看是不是谁拍了没拔出来。</b>',1],lamp:['照明灯','<b>归你管。</b>打眼震得厉害，灯座容易松。',1],arm:['钻臂、钻机','归机修。你别站在它底下，也别站在它和墙中间。',0],leg:['支腿','归司机。没撑稳不许接电、不许打眼。',0],cabn:['驾驶室','归司机。停、开、收放电缆都在这里，你检修时要跟司机说好，<b>钥匙和牌子别给别人</b>。',0]}; let jk = '';
function jd(){ const h = (k,x,y,w,ht,i)=>'<g class="hot" data-k="'+k+'">'+i+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+ht+'" rx="6" fill="transparent" stroke="'+(jk===k?'#f0b400':JP[k][2]?'#2f9a3f':'transparent')+'" stroke-width="'+(jk===k?5:2.5)+'"'+(jk===k?'':' stroke-dasharray="6 4"')+'/></g>';
 $('jum').innerHTML = '<rect width="360" height="270" fill="#c9c3b2"/><rect y="222" width="360" height="48" fill="#8d8371"/><path d="M340 0L360 0V222H330L338 160L328 110L340 60Z" fill="#7a7264" stroke="#1c1c1a"/>'+h('cab',2,186,72,42,'<path d="M4 218Q30 226 52 206T90 172" fill="none" stroke="#1d1e20" stroke-width="7"/>')+'<rect x="74" y="150" width="160" height="42" rx="6" fill="#e39a1c" stroke="#1c1c1a" stroke-width="2"/>'+
 h('leg',150,194,40,34,'<path d="M168 192V220M158 222h20" stroke="#1c1c1a" stroke-width="7"/>')+'<circle cx="112" cy="206" r="19" fill="#26282b"/><circle cx="112" cy="206" r="8" fill="#8d8f92"/><circle cx="212" cy="206" r="19" fill="#26282b"/><circle cx="212" cy="206" r="8" fill="#8d8f92"/>'+
 h('arm',236,84,92,64,'<path d="M226 160L262 128L300 118" fill="none" stroke="#c98613" stroke-width="13" stroke-linejoin="round"/><path d="M246 108H330" stroke="#55585c" stroke-width="9"/><rect x="250" y="94" width="26" height="14" fill="#3f6f86" stroke="#1c1c1a"/>')+h('reel',72,102,52,52,'<circle cx="98" cy="128" r="24" fill="#26282b" stroke="#1c1c1a" stroke-width="2"/><circle cx="98" cy="128" r="14" fill="none" stroke="#6d7276" stroke-width="4"/><circle cx="98" cy="128" r="5" fill="#d9772e"/>')+
 h('box',128,100,40,52,'<rect x="131" y="104" width="34" height="46" rx="3" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/><circle cx="141" cy="116" r="4" fill="#ff4b3a"/><circle cx="154" cy="116" r="4" fill="#4fd36a"/>')+h('mot',80,154,66,34,'<rect x="84" y="160" width="40" height="22" rx="4" fill="#4d6b52" stroke="#1c1c1a" stroke-width="2"/><rect x="126" y="164" width="16" height="14" fill="#8d8f92" stroke="#1c1c1a"/>')+
 h('cabn',172,72,56,78,'<path d="M176 150V84Q176 76 184 76H222V150Z" fill="#e39a1c" stroke="#1c1c1a" stroke-width="2"/><rect x="184" y="86" width="34" height="28" fill="#bcdcea" stroke="#1c1c1a"/>')+h('stop',196,154,34,34,'<circle cx="213" cy="171" r="11" fill="#c0392b" stroke="#1c1c1a" stroke-width="2"/>')+h('lamp',204,42,40,30,'<path d="M212 48h22l6 18h-34z" fill="#ffe28a" stroke="#1c1c1a" stroke-width="2"/>')+
 '<text x="300" y="252" font-size="12" fill="#fff" text-anchor="middle">掘进面</text><text x="60" y="252" font-size="12" fill="#fff" text-anchor="middle">接到配电点</text>'; }
$('jum').onclick = e=>{ const g = e.target.closest('[data-k]'); if(!g) return; jk = g.dataset.k; say('js','','<b>'+JP[jk][0]+'</b>：'+JP[jk][1]+(jk==='cab'?' '+MB.src('GB 16423-2020 6.7.6.5、6.7.8.5'):'')); jd(); }; jd();

/* ── 19.2 灯 ── */
const LP = [['主电源','#4fd36a'],['相序错','#ff4b3a'],['电机超载','#ff4b3a'],['油位低','#ffb300'],['油滤堵','#ffb300'],['油温高','#ff4b3a']]; let lit = [], tst = false;
function pd(){ $('pan').innerHTML = '<rect x="6" y="6" width="348" height="178" rx="8" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/>'+LP.map((l,i)=>{ const x = 64+i%3*116, y = 52+Math.floor(i/3)*82, on = tst||lit.includes(i); return '<circle cx="'+x+'" cy="'+y+'" r="19" fill="'+(on?l[1]:'#3b4750')+'" stroke="#1c1c1a" stroke-width="2"/>'+(on?'<circle cx="'+x+'" cy="'+y+'" r="26" fill="none" stroke="'+l[1]+'" stroke-width="3" stroke-dasharray="3 6"/>':'')+'<text x="'+x+'" y="'+(y+42)+'" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">'+l[0]+'</text>'; }).join(''); }
$('test').onclick = ()=>{ tst = true; pd(); setTimeout(()=>{ tst = false; pd(); },900); };
const LQ = [[0,1],[0,2],[0,3],[],[0,5]];
KIT.steps('l',[
 {q:'刚换了地方接上电，「主电源」「相序错」两个灯亮着。',o:[['不管它，先启动',0,'<b>油泵会反转，</b>不出油，还会坏泵。所以保护不让你启动。'],['停电，在配电点那头对调两根电源线',1,'换了地方，接线顺序变了。对调任意两根，灯灭了再启动。'],['把相序保护拆了',0,'拆了就真反转了，油泵几下就坏。']]},
 {q:'打着眼，油泵停了，「电机超载」亮。',o:[['复位接着打',0,'原因没找到，再来几次电机就烧。'],['停下，查三相电流、电压，再让机修查油泵卡没卡',1,'电工先排除缺相、电压低，再看是不是油泵、油路太重。']]},
 {q:'「油位低」亮着，司机喊你来修。',o:[['查电路',0,'先别忙拆电路。'],['告诉司机：这是缺油，找机修查漏，加油',1,'灯是在报油的事。加够了灯还亮，才轮到你查油位开关和线。']]},
 {q:'一个灯都不亮，按「试灯」也不亮。',o:[['灯泡全坏了',0,'一起坏的可能很小。'],['先查有没有来电：配电点跳没跳、主开关合没合',1,'一片全没有，从来电那头开始查。电缆、滑环也会断。']]},
 {q:'「油温高」亮了。',o:[['停一停，让机修查冷却水和散热',1,'多半是冷却水没开、散热器糊住了。降下来再干。'],['把温度开关的线短接',0,'<b>不许短接保护。</b>油太热，油管会爆，还会着火。']]}
],i=>{ lit = LQ[i]; pd(); });

/* ── 19.3 接电 ── */
KIT.order('c',[ ['台车停平，撑好四条支腿','车还没停稳。'],['查电缆外皮、插头，有破口不许用','车还没撑稳。'],['放出电缆，把电缆头固定牢，别让它拽着接头','先看电缆好不好。'],['在配电点验电：进线端有电，出线端没电','电缆还没放好、固定好。'],['停电挂牌，接三相线和地线芯，拧紧','<b>还没验电，</b>不知道哪头带电。'],['人离开电缆，送电','线还没接好。'],['看电压表，看相序灯','还没送电。'],['用电笔验车身和电缆，不漏电','先看电压、相序对不对。'],['启动油泵，听声音，再交给司机','<b>还没验车身漏不漏电。</b>'] ],'打完眼收电缆也一样：先停电，再收。');

/* ── 19.4 排故 ── */
KIT.lab({ hint:'先看灯、问司机，再决定停不停电。', offWarn:'电缆和电控柜都带着电，不许用手去拖、去拆。',
 checks:[['lamp','看电控柜的灯',''],['estop','看几个急停按钮',''],['volt','看电压表、三相电流',''],['cable','顺着电缆看一遍','off'],['meg','摇绝缘','off'],['ring','查卷筒滑环通不通','off'],['cont','查接触器触点','off']],
 normal:{lamp:'只有「主电源」亮。',estop:'都拔出来了。',volt:'电压正常，三相电流一样大。',cable:'外皮没破，没泡水。',meg:'三相对外壳都有 100 MΩ 以上。',ring:'三相加地线都通，接触面光亮。',cont:'触点光亮，压得紧，动作灵活。'},
 picks:[['estop','急停没拔出来'],['seq','相序接反'],['cable','电缆压破漏电'],['ring','滑环烧了，缺一相'],['cont','三角形接触器没吸上'],['pump','电没毛病，是油泵卡了']],
 cases:[
  {k:'estop',say:'灯都正常，按启动一点反应也没有。',r:{estop:'<b>车尾那个急停被拍下去了，没拔出来。</b>',volt:'电压正常，电机没电流。'},need:['estop'],why:'急停按着，控制回路是断的。',fix:'先问清是谁拍的、为什么拍。确认没人在修、没危险，再拔出来。'},
  {k:'seq',say:'昨天在别处还好好的，今天换了配电点，启动不了。',r:{lamp:'<b>「相序错」亮着。</b>',volt:'电压正常，电机没电流。'},need:['lamp'],why:'这个配电点的三相顺序和昨天那个不一样。',fix:'停电验电，在配电点那头对调两根电源线。'},
  {k:'cable',trip:'漏电',say:'铲运机刚过去，配电点就跳漏电了。',r:{lamp:'全灭，没来电。',volt:'没电压。',cable:'<b>有一段压扁了，外皮裂开，还泡在水里。</b>',meg:'<b>一相对地只有 0.05 MΩ。</b>'},need:['cable','meg'],why:'车压破了电缆，进水漏电。',fix:'这种拖地的电缆中间不许接头。换整根，或把坏的一头截掉重新接到开关上。跟司机说好：<b>过车要把电缆挂起来或盖住</b>。'},
  {k:'ring',say:'卷筒一转，油泵就嗡嗡响、没劲，停着不转又好了。',r:{lamp:'「主电源」亮，「电机超载」一闪一闪。',volt:'<b>卷筒一转，有一相电流就掉到 0。</b>',ring:'<b>有一道滑环烧黑了，一转就断。</b>'},need:['ring'],why:'滑环接触不好，转的时候缺一相。',fix:'停电，清理滑环，换碳刷。烧出坑的要换。地线那道也要量。'},
  {k:'cont',say:'能启动，声音一直闷闷的，一打眼就憋停。',r:{lamp:'「电机超载」亮了一会。',volt:'<b>电流和电压都一样，可启动好久了还停在星形那一步。</b>',cont:'<b>换三角形的那个接触器线圈断了，没吸上。</b>'},need:['cont'],why:'一直是星形，力气只有三分之一，带不动。',fix:'换接触器或线圈（第 11 课）。两个接触器之间的互锁别动，<b>同时吸合会短路</b>。'},
  {k:'pump',say:'一启动就跳超载，电工上个班刚换过电机。',r:{lamp:'「电机超载」亮。',volt:'一启动三相一起冲得很高，<b>三相一样大</b>。',ring:'三相都通。'},need:['volt','meg','cont'],why:'三相一样大，绝缘好、触点好，电没毛病，是带不动。',fix:'把电机和油泵脱开，空转试试。空转正常，就是油泵卡了，交给机修。'}
 ],
 draw:(q,S)=>{ const el = S.on, bad = S.seen, c = q.k==='cable'&&bad.cable; return '<rect width="360" height="210" fill="#c9c3b2"/><rect y="164" width="360" height="46" fill="#8d8371"/><rect x="12" y="66" width="60" height="76" rx="5" fill="'+(S.trip?'#c0392b':el?'#2f7d3b':'#7a7d82')+'" stroke="#1c1c1a" stroke-width="2"/><text x="42" y="98" font-size="13" fill="#fff" text-anchor="middle">配电点</text><text x="42" y="120" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">'+(S.trip?'跳漏电':el?'有电':'已停电')+'</text><path d="M42 142V170Q42 182 70 182H140Q176 182 182 128" fill="none" stroke="#1d1e20" stroke-width="8"/>'+(q.k==='cable'?'<ellipse cx="112" cy="188" rx="34" ry="8" fill="#7fb4cc"/>':'')+(c?'<path d="M98 174l12 10 -10 4 14 8" fill="none" stroke="#ffb300" stroke-width="5"/>':'')+
  '<circle cx="186" cy="106" r="24" fill="#26282b" stroke="#1c1c1a" stroke-width="2"/><circle cx="186" cy="106" r="7" fill="'+(q.k==='ring'&&bad.ring?'#c0392b':'#d9772e')+'"/><rect x="166" y="128" width="150" height="34" rx="5" fill="#e39a1c" stroke="#1c1c1a" stroke-width="2"/><rect x="216" y="80" width="36" height="48" rx="3" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/>'+[[226,92,el,'#4fd36a'],[242,92,el&&bad.lamp&&q.k==='seq','#ff4b3a'],[226,108,el&&bad.lamp&&(q.k==='pump'||q.k==='cont'||q.k==='ring'),'#ff4b3a'],[242,108,false,'#ffb300']].map(l=>'<circle cx="'+l[0]+'" cy="'+l[1]+'" r="5.5" fill="'+(l[2]?l[3]:'#2c3a44')+'" stroke="#1c1c1a"/>').join('')+
  '<path d="M260 128V74H300V128Z" fill="#e39a1c" stroke="#1c1c1a" stroke-width="2"/><rect x="268" y="82" width="26" height="22" fill="#bcdcea"/><path d="M308 136L350 104" stroke="#c98613" stroke-width="11"/><circle cx="196" cy="166" r="16" fill="#26282b"/><circle cx="288" cy="166" r="16" fill="#26282b"/><circle cx="176" cy="145" r="'+(q.k==='estop'&&bad.estop?6:8)+'" fill="#c0392b" stroke="'+(q.k==='estop'&&bad.estop?'#f0b400':'#1c1c1a')+'" stroke-width="'+(q.k==='estop'&&bad.estop?4:2)+'"/>'; } });

KIT.judge('judge',[ {q:'台车往前挪一点，通着电，拿手把电缆往边上拽拽。',a:0,e:'手册专门写了：<b>通电后严禁徒手拖拽电缆</b>。一个破口就要命。'},{q:'连着启动 3 次都不转，再多按几次总会行。',a:0,e:'每次启动电流都很大，越按越烫。停下查缺相、相序、卡没卡。'},{q:'电缆浸在水里，先停电，再捞出来检查。',a:1,e:'手册写的是：立即上报，由专业电工处理，确保安全后再作业。'},{q:'台车车身靠轮胎站在地上，已经算接地了。',a:0,e:'轮胎是绝缘的。靠的是电缆里的地线芯，到接地网不超过 1 欧（6.7.6.11）。'},{q:'修电控柜，只关车上的主开关就行。',a:0,e:'主开关上面那头还有电。要停配电点，上锁挂牌，验电。'} ]);
MB.quiz($('quiz'),[
 {q:'「相序错」亮了，怎么办？',o:['拆掉保护','停电，对调两根电源线','等它自己灭'],a:1,e:'反转会把油泵弄坏。'},{q:'台车的车身靠什么接地？',o:['轮胎','支腿','电缆里的地线芯'],a:2,e:'所以挪一次、接一次就量一次。'},{q:'接电之前，先做什么？',o:['验电','启动油泵','收电缆'],a:0,e:'进线端有电、出线端没电，才能接。'},
 {q:'启动没反应，灯都正常，先看什么？',o:['拆电机','急停按钮拔出来没有'],a:1,e:'最简单的先查。但要先问清是谁拍的。'},{q:'三相电流一样大，但都很高，多半是？',o:['缺相','带得太重或油泵卡了'],a:1,e:'缺相是有一相为 0。'}
],'mine_m19_quiz'); MB.pager($('pager'),19);
