/* 第 2 课 看懂供电系统图 */
'use strict';
const $ = KIT.$, say = KIT.say, HOT = '#d9480f', OFF = '#8f8c82';
/* ── 2.1 符号 ── */
const l = 'fill="none" stroke="#1c1c1a" stroke-width="2.6" stroke-linecap="round"';
const SY = [
 ['母线','<path d="M8 30H72" stroke="#1c1c1a" stroke-width="7"/><path d="M40 8V30M22 30V50M58 30V50" '+l+'/>','一根粗横线。一路电进来，从它身上分出好几路。<b>像水管上的分水排。</b>'],
 ['断路器','<path d="M40 4V16M40 50V40L28 18M35 11l10 10M45 11l-10 10" '+l+'/>','开关上头画个<b>小叉 ×</b>。能带着负荷断，短路了会自己跳。馈电开关就用它。'],
 ['隔离开关','<path d="M40 4V16M40 50V40L28 18M32 16h16" '+l+'/>','开关上头画一道<b>小横杠</b>。拉开后看得见断口。<b>不许带负荷拉。</b>'],
 ['变压器','<circle cx="40" cy="20" r="13" '+l+'/><circle cx="40" cy="36" r="13" '+l+'/><path d="M40 2V7M40 49V54" '+l+'/>','两个圈套一起。上面进高压，下面出低压。旁边写着 6/0.4 之类的数。'],
 ['三根线','<path d="M40 4V52M32 34l16 -8M32 28l16 -8M32 40l16 -8" '+l+'/>','线上划<b>三道斜杠</b>：这一根代表三根相线。写个「3」也是一样的意思。'],
 ['电机','<circle cx="40" cy="28" r="17" '+l+'/><text x="40" y="35" text-anchor="middle" font-size="19" font-weight="700">M</text>','圈里写 <b>M</b>。水泵、局扇、台车油泵都画成它。旁边写功率。'],
 ['电缆型号','<path d="M12 28H68" stroke="#1c1c1a" stroke-width="4"/><text x="40" y="20" text-anchor="middle" font-size="13" font-weight="700">3×25</text>','线旁边一串字，写的是用什么电缆、多粗。看下面 2.3。'],
 ['接地','<path d="M40 6V28M24 28H56M30 36H50M35 44H45" '+l+'/>','一竖加三道横，越来越短。外壳、母线从这里接到地。']
]; let sk = -1;
function syd(){ $('sy').innerHTML = SY.map((s,i)=>{ const x = 6+i%4*88, y = 6+Math.floor(i/4)*122; return '<g class="hot" data-i="'+i+'"><rect x="'+x+'" y="'+y+'" width="84" height="116" fill="'+(sk===i?'#dde3ea':'#fff')+'" stroke="'+(sk===i?'#2257c9':'#cfcdc1')+'" stroke-width="'+(sk===i?3:1.5)+'"/><g transform="translate('+(x+2)+' '+(y+14)+')">'+s[1]+'</g><text x="'+(x+42)+'" y="'+(y+102)+'" font-size="14" font-weight="700" text-anchor="middle">'+s[0]+'</text></g>'; }).join(''); }
$('sy').onclick = e=>{ const g = e.target.closest('[data-i]'); if(!g) return; sk = +g.dataset.i; say('sys','','<b>'+SY[sk][0]+'</b>：'+SY[sk][2]); syd(); }; syd();

/* ── 2.2 系统图 ── sw：开关[上级, x, y, 名]；load：负荷[由哪个开关带, x, y, 名] */
const SW = {Q:[null,190,62,'高压柜'],K1:['Q',122,196,'1# 馈电'],K2:['Q',250,196,'2# 馈电',1],K3:['Q',334,196,'3# 馈电',1],S1:['K1',44,326,'局扇开关'],S2:['K1',122,326,'台车开关'],S3:['K1',196,326,'水泵开关']};
const LD = {fan:['S1',44,404,'局扇'],jum:['S2',122,404,'台车'],p1:['S3',196,404,'掘进面水泵'],p2:['K2',262,276,'巷道水泵'],lit:['K3',334,276,'照明']}; let on = {}; Object.keys(SW).forEach(k=>on[k] = true);
const live = (k,o)=>k===null||(o[k]&&live(SW[k][0],o)), lost = o=>Object.keys(LD).filter(k=>!live(LD[k][0],o));
function sd(){ const c = b=>b?HOT:OFF, ln = (d,b,w)=>'<path d="'+d+'" fill="none" stroke="'+c(b)+'" stroke-width="'+(w||4)+'"/>', A = live('Q',on), B = live('K1',on); let s = '<rect width="360" height="440" fill="#f7f5ec"/><text x="204" y="20" font-size="13" font-weight="700">6 千伏来电</text>'+ln('M190 6V44',true)+ln('M190 80V94',A)+'<circle cx="190" cy="106" r="13" fill="none" stroke="'+c(A)+'" stroke-width="3.5"/><circle cx="190" cy="124" r="13" fill="none" stroke="'+c(A)+'" stroke-width="3.5"/><text x="212" y="120" font-size="12">变压器 6/0.4</text>'+ln('M190 137V156',A)+ln('M96 156H350',A,9)+'<text x="8" y="160" font-size="12">380V 母线</text>'+
 ln('M122 156V178M250 156V178M334 156V178',A)+ln('M122 214V286',B)+ln('M20 286H214',B,9)+'<text x="16" y="274" font-size="12">配电点母线</text><text x="130" y="250" font-size="12">MY 3×50+1×16</text>'+ln('M250 214V236L262 244V258',live('K2',on))+ln('M334 214V258',live('K3',on))+ln('M44 286V308M122 286V308M196 286V308',B)+['S1','S2','S3'].map(k=>ln('M'+SW[k][1]+' 344V386',live(k,on))).join('');
 Object.keys(SW).forEach(k=>{ const w = SW[k], x = w[1], y = w[2], u = live(w[0],on), o = on[k], R = w[4]?-1:1, tx = x+8*R, an = w[4]?' text-anchor="end"':''; s += '<g class="hot" data-s="'+k+'"><rect x="'+(x-34)+'" y="'+(y-24)+'" width="68" height="50" fill="transparent"/><path d="M'+(x-5)+' '+(y-23)+'l10 10m0 -10l-10 10" stroke="'+c(u)+'" stroke-width="3"/><path d="M'+x+' '+(y+18)+'L'+(o?x:x-17*R)+' '+(y-(o?18:14))+'" stroke="'+(o?c(u):'#2257c9')+'" stroke-width="5" stroke-linecap="round"/><circle cx="'+x+'" cy="'+(y+18)+'" r="4" fill="'+c(o&&u)+'"/><text x="'+tx+'" y="'+(y+5)+'"'+an+' font-size="12" font-weight="700" fill="'+(o?'#0a0a0a':'#2257c9')+'">'+w[3]+'</text>'+(o?'':'<text x="'+tx+'" y="'+(y+20)+'"'+an+' font-size="12" font-weight="700" fill="#2257c9">拉开</text>')+'</g>'; });
 Object.keys(LD).forEach(k=>{ const d = LD[k], b = live(d[0],on); s += k==='lit' ? '<circle cx="'+d[1]+'" cy="'+d[2]+'" r="17" fill="'+(b?'#ffc83a':'#d5d2c6')+'" stroke="#1c1c1a" stroke-width="2"/><path d="M'+(d[1]-12)+' '+(d[2]-12)+'l24 24m0 -24l-24 24" stroke="#1c1c1a"/>' : '<circle cx="'+d[1]+'" cy="'+d[2]+'" r="18" fill="'+(b?'#dfe8d6':'#d5d2c6')+'" stroke="#1c1c1a" stroke-width="2"/><text x="'+d[1]+'" y="'+(d[2]+6)+'" font-size="17" font-weight="700" text-anchor="middle">M</text>'; s += '<text x="'+d[1]+'" y="'+(d[2]+34)+'" font-size="12" font-weight="700" text-anchor="middle" fill="'+(b?'#0a0a0a':'#c0392b')+'">'+d[3]+'</text>'; });
 $('sld').innerHTML = s; const L = lost(on); $('sldc').innerHTML = L.length?'没电的：<b>'+L.map(k=>LD[k][3]).join('、')+'</b>':'全都有电。'; }
const open = ()=>Object.keys(on).filter(k=>!on[k]);
$('sld').onclick = e=>{ const g = e.target.closest('[data-s]'); if(g){ on[g.dataset.s] = !on[g.dataset.s]; sd(); } };
const KQ = [
 {q:'要修<b>掘进面水泵</b>（泵和它的电缆），停最少的。',need:['S3'],ok:'只停它一台，局扇、台车不受影响。记得跟人说一声水没人抽了。'},
 {q:'要修<b>巷道照明</b>的灯线。',need:['K3'],ok:'只黑一条巷道，先提醒里面的人开矿灯。'},
 {q:'要换 <b>1# 馈电到配电点的那根电缆</b>。',need:['K1'],ok:'拉 1# 馈电。<b>局扇也停了，</b>先把掘进面的人撤出来。'},
 {q:'要打开<b>台车开关</b>的盖子修它自己。',need:['K1'],ok:'<b>开关上头那一端，拉了自己还是有电的，</b>要停它的上一级：1# 馈电。局扇跟着停，先撤人。',half:'只拉开台车开关自己，<b>它的上头还接着配电点母线，还有电！</b>（第 12 课）'},
 {q:'要打开<b>1# 馈电开关</b>的盖子修它自己。',need:['Q'],ok:'它的上一级就是高压柜，380V 全停。<b>高压归有高压证的人操作，</b>你去申请，不许自己动。',half:'只拉开 1# 馈电自己，<b>它的上头还接着 380V 母线，还有电！</b>'}
]; let ki = 0;
function kset(){ $('k-no').textContent = '任务 '+(ki+1)+'，共 '+KQ.length+' 个'; $('k-q').innerHTML = KQ[ki].q; say('k-res','','在图上点开关拉开，再点「就停这些」。'); Object.keys(on).forEach(k=>on[k] = true); sd(); }
$('k-ok').onclick = ()=>{ const q = KQ[ki], o = open(); if(!o.length) return say('k-res','bad','一个都没拉。'); if(q.need.some(k=>on[k])) return say('k-res','bad','<b>还不行。</b>'+(q.half&&(o.includes(ki===3?'S2':'K1'))?q.half:'要修的地方还有电，看看它上面是哪个开关。')); const base = {}; Object.keys(on).forEach(k=>base[k] = !q.need.includes(k)); const ex = lost(on).filter(k=>!lost(base).includes(k)); if(ex.length) return say('k-res','bad','能修了，可是<b>多停了：'+ex.map(k=>LD[k][3]).join('、')+'</b>。合回去，找停得最少的。'); say('k-res','ok','<b>✓ 对。</b>'+q.ok); };
$('k-re').onclick = ()=>{ Object.keys(on).forEach(k=>on[k] = true); sd(); }; $('k-n').onclick = ()=>{ ki = (ki+1)%KQ.length; kset(); }; kset();

/* ── 2.3 型号 ── */
const CD = [['一根电缆',[['MY','矿用橡套软电缆，能跟着设备拖来拖去的那种。'],['3×50','<b>三根主芯，</b>每根 50 平方毫米。数越大越粗，能过的电流越大。'],['+1×16','<b>一根地线芯，</b>16 平方毫米。没有这一截，就没有地线。']]],['一台馈电开关',[['KBZ','矿用真空馈电开关（第 12 课那种）。'],['-400','最大能长期过 <b>400 安</b>。'],['/1140(660)','用在 1140 伏，改一下接线也能用在 660 伏。<b>接之前先对电压。</b>']]],['一台启动器',[['QBZ','矿用真空磁力启动器（第 8 课那种）。'],['-80','最大 <b>80 安</b>。带的电机电流不许超过它。'],['/660','用在 660 伏。']]],['一台变压器',[['KBSG','矿用干式变压器，里面没有油。井下不许用油浸的（6.7.3.1）。'],['-315','容量 315 千伏安，能带多少东西看它。'],['/6','进来 <b>6 千伏</b>，是高压，你不能动。'],['/0.69','出去 <b>690 伏</b>，就是常说的 660 伏那一档。']]]];
$('code').innerHTML = CD.map((c,i)=>'<div class="sub" style="margin-top:10px">'+c[0]+'</div><div class="row" style="margin:4px 0;gap:3px">'+c[1].map((p,j)=>'<button class="btn" data-c="'+i+','+j+'" style="font:700 1.05rem ui-monospace,monospace;padding:0 9px">'+p[0]+'</button>').join('')+'</div>').join('');
$('code').onclick = e=>{ const b = e.target.closest('[data-c]'); if(!b) return; const p = b.dataset.c.split(','), x = CD[p[0]][1][p[1]]; $('code').querySelectorAll('.btn').forEach(q=>q.classList.toggle('on',q===b)); say('cs','','<b>'+x[0]+'</b>：'+x[1]); };

KIT.judge('judge',[ {q:'图上写着 3# 馈电管照明，拉开以后灯没灭，那就是没拉好，再使劲拉。',a:0,e:'可能是线改过，图没改。<b>先别动手，</b>停下来验电、问清楚，不然你会去修一条有电的线。'},{q:'图上标着这路停了，就不用验电了。',a:0,e:'图会过时，人会拉错。<b>每次都要验电。</b>'},{q:'发现多接了一台水泵，图上没有。记下来，报给技术员改图。',a:1,e:'今天坑你，明天坑别人。图对了，大家都安全。'},{q:'开关上的牌子和图上的名字不一样，按牌子拉就行。',a:0,e:'两个对不上，说明有一个错了。顺着电缆走一遍，再验电确认。'} ],'对','不对');
KIT.asks('ask',[['来电是几路，从哪个变电所来'],['我们车间用的是几伏','380、660 还是 1140'],['掘进面的配电点，上一级是哪个开关','背下来'],['局扇接在哪一路','停哪几个开关会把它停掉'],['水泵、照明各在哪一路'],['图右下角的日期','太旧的图，要和现场对一遍'],['图例','各单位画的符号可能不一样']],'mine_m2_ask');
MB.quiz($('quiz'),[
 {q:'单线图上一根线，实际是几根相线？',o:['一根','三根'],a:1,e:'所以叫单线图，省得画三遍。'},{q:'拉开 1# 馈电，它上面的母线有没有电？',o:['没电了','还有电'],a:1,e:'拉哪个，它下面的没电，上面的照样有。'},{q:'电缆写着 MY 3×25+1×16，那个 1×16 是什么？',o:['备用芯','地线芯'],a:1,e:'地线芯不许干别的。'},{q:'要修一个开关自己，该停哪里？',o:['停它自己','停它的上一级'],a:1,e:'它自己上头那一端还接着电。'},{q:'图和现场对不上，听谁的？',o:['听图的','停下来验电，以现场为准，再报告改图'],a:1,e:'图不会电人，线会。'}
],'mine_m2_quiz'); MB.pager($('pager'),2);
