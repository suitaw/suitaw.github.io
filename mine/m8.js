'use strict';
/* 第 8 课页面逻辑。电路 mine-qbz.js，原理图 qbz-sch.js，零件说明 qbz-parts.js，3D qbz-3d.js */
const $ = id => document.getElementById(id);
let D = null, tab = 'look', actx = null;
function snd(f, dur, vol, type){ try{ actx = actx||new (window.AudioContext||window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.type = type||'square'; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*.4,t+dur); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g).connect(actx.destination); o.start(); o.stop(t+dur); }catch(e){} }
function buzz(n){ if(navigator.vibrate) navigator.vibrate(n); }
/* 跑一步电路，听声、动 3D */
function run(S){ const a = S.zj, b = S.km; QBZ.step(S); if(a!==S.zj) snd(900,.04,.06); if(b!==S.km){ snd(150,.13,.3); buzz(25); } return S; }
function sync(S, x){ if(D) D.set(Object.assign({qs:S.pow, zj:S.zj||S.hZJ, km:S.km||S.hKM, led:!QBZ.tOK(S)?'off':S.lock?'red':'green', sb1:S.sb1, sb2:S.sb2}, x||{})); }
function hold(el, down, up){ let on = false; const d = e=>{ e.preventDefault(); if(on) return; on = true; el.classList.add('dn'); try{ el.setPointerCapture(e.pointerId); }catch(_){} down(); }, u = ()=>{ if(!on) return; on = false; el.classList.remove('dn'); up(); };
  el.addEventListener('pointerdown', d); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); el.addEventListener('lostpointercapture', u); el.addEventListener('contextmenu', e=>e.preventDefault()); }
function partHTML(k){ const p = QP[k]; return '<div class="h" style="font-size:1.1rem">'+p.t+'</div><dl><dt>它是干嘛的</dt><dd>'+p.w+'</dd><dt>打个比方</dt><dd>'+p.l+'</dd>'+(p.n!=='—'?'<dt>没有它、或它坏了会怎样</dt><dd>'+p.n+'</dd>':'')+'<dt>现场怎么认</dt><dd>'+p.r+'</dd><dt>常坏在哪、注意什么</dt><dd>'+p.b+'</dd></dl>'+(p.c?MB.chk(p.c):''); }

/* ───── 认实物 ───── */
const VN = {out:'外面', 'in':'开门看里面', back:'芯子背面', jb:'接线盒'};
const VP = {out:['DRUM','QS','SB1','SB2','NAME','JB','LOAD','NIP','SKID'], 'in':['KM','KM2','ZJ','JDB','FU1','BR','K','XT','PLATE'], back:['QS2','TC','RC'], jb:['IN','LOAD','PE','CT','LINK']};
let seen = {}, selP = 'DRUM'; try{ seen = JSON.parse(localStorage.getItem('mine_m8_seen')||'{}'); }catch(e){}
let lv = 'out';
function short(t){ return t.replace(/（.*?）/g,''); }
function drawList(){ $('plist').innerHTML = VP[lv].map(k=>'<button data-k="'+k+'" class="'+(selP===k?'on':seen[k]?'y':'')+'">'+(seen[k]&&selP!==k?'✓ ':'')+short(QP[k].t)+'</button>').join(''); }
function pickLook(k){ const key = Object.keys(QP).find(q=>QP[q]===QP[k] && VP[lv].includes(q)) || k; selP = key; seen[key] = 1; try{ localStorage.setItem('mine_m8_seen', JSON.stringify(seen)); }catch(e){} drawList(); $('pinfo').innerHTML = partHTML(key); if(D) D.highlight(QP[key].hl); if(document.body.classList.contains('fs')) $('p-look').scrollTop = $('pinfo').offsetTop-6; }
$('plist').addEventListener('click', e=>{ const b = e.target.closest('button'); if(b) pickLook(b.dataset.k); });
function drawViews(){ const vs = tab==='look' ? ['out','in','back','jb'] : tab==='fix' ? ['out','in','jb'] : [], cur = tab==='look' ? lv : F.v;
  $('views').style.display = vs.length?'':'none'; $('views').innerHTML = vs.map(v=>'<button data-v="'+v+'" class="'+(v===cur?'on':'')+'">'+VN[v]+'</button>').join(''); }
$('views').addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return; const v = b.dataset.v;
  if(tab==='look'){ lv = v; D && D.setView(v); pickLook(VP[v][0]); drawViews(); }
  else if(v!=='out' && !F.safe){ say('f', '<b>先别开盖！</b>'+(F.S.pow?'手把还合着，里面全是电。':'手把虽然拉开了，进线那一截还有电。')+'要把上一级的电停掉，做完停电六步才能开。'); needSafe(); }
  else { F.v = v; F.sel = null; D && (D.highlight([]), D.setView(v)); drawFix(); } });
function say(p, t){ const e = $(p+'-say'); e.innerHTML = t; if(document.body.classList.contains('fs')) e.closest('.pane').scrollTop = p==='t' ? 0 : Math.max(0, e.offsetTop-8); }

/* ───── 上手按：直接按 3D 上的手把、按钮 ───── */
const TR = {S:QBZ.mk(), ran:false, tm:0, kt:0, k:false, open:false, bench:false, fu:[true,true]};
/* TR.k 是画面和声音里的接触器状态：开着门时故意比继电器晚 0.9 秒，好看清先后 */
function tSync(){ const S = TR.S; if(tab==='try') sync(S, {km:TR.k, far:!S.K, fu:TR.fu, slow:TR.open}); const on = QBZ.tOK(S);
  $('t-lamp').innerHTML = '<span><i class="'+(on?'g':'')+'"></i>36V 控制电'+(on?'有':'没有')+'</span><span><i class="'+(S.zj?'o':'')+'"></i>继电器'+(S.zj?'吸合':'没吸')+'</span><span><i class="'+(TR.k?'o':'')+'"></i>接触器'+(TR.k?'吸合':'没吸')+'</span><span><i class="'+(TR.k?'o':'')+'"></i>电机'+(TR.k?'在转':'停')+'</span>';
  $('t-door').textContent = TR.open?'关上门':'开门看里面'; $('t-in').style.display = TR.open?'':'none'; $('t-bench').style.display = TR.open?'':'none'; $('t-bench').classList.toggle('go', TR.bench);
  $('t-bench').textContent = TR.bench?'✓ 在地面检修台':'搬到地面检修台'; $('t-qs').textContent = S.pow?'拉开手把':'合上手把'; }
function kShow(){ TR.kt = 0; const S = TR.S; if(S.km===TR.k) return; TR.k = S.km; SFX.km(S.km); SFX.motor(S.km); buzz(25); if(S.km) TR.ran = true; if(TR.open && D) D.highlight(['KM2']); tSync(); }
function tStep(){ const S = TR.S, a = S.zj; QBZ.step(S); if(a!==S.zj){ SFX.zj(S.zj); if(TR.open && D) D.highlight(['ZJ']); }
  clearTimeout(TR.kt); TR.kt = S.km!==TR.k ? setTimeout(kShow, TR.open?900:35) : 0; tSync(); }
function tReset(){ clearTimeout(TR.tm); clearTimeout(TR.kt); Object.assign(TR, {S:QBZ.mk(), ran:false, tm:0, kt:0, k:false, open:false, bench:false, fu:[true,true]}); SFX.quiet(); if(D) D.set({far:false, fu:TR.fu, slow:false}); }
function tHello(){ say('t','手把现在是拉开的，机器没电。<b>点一下右边的大手把</b>，把它合上。想看里面，点「开门看里面」。'); }
function tView(){ if(D){ D.highlight([]); D.setPress(k=>(TR.open?['K','FU1','FU2']:['QS','SB1','SB2']).includes(k)); D.setView(TR.open?'in':'ctl'); } }
function tHandle(){ const S = TR.S; if(TR.tm) return;
  if(S.km || TR.k){ SFX.blocked(); buzz(40); return say('t','<b>扳不动，先按停止。</b>电机转着时直接拉手把会拉出电弧，很危险。所以手把和停止按钮之间有机械闭锁。'+MB.chk('你们那台的闭锁是怎么做的')); }
  if(TR.open && !TR.bench){ SFX.blocked(); buzz(40); return say('t','<b>门开着，手把合不上。</b>这是机械闭锁，防止开着门送电。要先关门。<br>想看里面怎么动，点「搬到地面检修台」。'); }
  const to = !S.pow; SFX.qs(to); D && D.set({qs:to});
  TR.tm = setTimeout(()=>{ TR.tm = 0; S.pow = to; SFX.hum(QBZ.tOK(S)); tStep();
    say('t', !to ? '手把拉开了，后面没电了。<b>记住：进线到隔离开关那一截还带电</b>，开盖前要停上一级。' : !QBZ.tOK(S) ? '合上了，可是<b>没有嗡嗡声，保护器的灯也不亮</b>。保险拔掉了，变压器没电。按起动试试。' : S.km ? '电一来就吸合了，因为你正按着起动。' : '合上了。变压器有轻轻的嗡嗡声，36V 有了，电机还不动。<b>按住绿色的起动。</b>'); }, 170); }
function tPart(k){ const S = TR.S;
  if(S.pow){ SFX.blocked(); return say('t','<b>里面有电，手别往里伸。</b>先按停止，再拉开手把，然后动它。'); }
  SFX.btn(true);
  if(k==='K'){ S.K = !S.K; tSync(); return say('t', S.K ? '拨到<b>「近」</b>：用桶上的按钮。' : '拨到<b>「远」</b>：桶上的起动按钮不管用了，要用远处的按钮盒。<b>合上手把，按起动看看。</b>'); }
  const i = k==='FU1'?0:1; TR.fu[i] = !TR.fu[i]; S.fault = TR.fu[0]&&TR.fu[1] ? null : 'fu'; tSync();
  say('t', TR.fu[i] ? (S.fault ? '这只插回去了，<b>还有一只没插</b>。' : '两只都插好了，合手把再试就恢复了。') : '拔掉一只保险，跟它烧断了一样。<b>合上手把，按起动，看机器什么反应。</b>再点一下就插回去。'); }
function onPress(k, down){ const S = TR.S;
  if(k==='QS') return down && tHandle();
  if(k==='K' || k==='FU1' || k==='FU2') return down && tPart(k);
  SFX.btn(down); const was = S.km; S[k==='SB1'?'sb1':'sb2'] = down; tStep(); const sl = TR.open ? '<br>这里故意放慢了，真机上两声几乎连在一起。' : '';
  if(!S.pow) return down && say('t','只有按钮「咔」一下，别的没反应。<b>手把没合，没电。</b>先合手把。');
  if(S.fault) return down && say('t','<b>整台没反应：灯不亮、没有嗡嗡声、按什么都不动。</b>看到这样，先查保险。拉开手把'+(TR.open?'':'、开门')+'，把保险插回去。');
  if(k==='SB1') say('t', down ? (was ? '本来就在转，再按起动没变化。' : S.km ? (TR.open ? '①<b>左上的继电器</b>先「嗒」一下吸进去；②<b>中间的接触器</b>再「啪」一声，横梁往下压，三个真空管一起接通；旁边的自保触点也跟着接通。<b>现在松手。</b>'+sl : '继电器先「嗒」，接触器跟着「啪」一声吸合，电机转起来了。<b>现在松手，听它停不停。</b>') : !S.K ? '<b>灯亮着，有电，可按了没反应。</b>不是坏了，是近控/远控拨在「远」。这是现场常见的假故障，换零件前先看一眼它。' : '按了没反应。') : S.km ? '<b>松手还在转，这就是自保。</b>'+(TR.open?'接触器旁边那块小黑的（自保触点）替你按着。':'')+'现在按红色的停止。' : '电机停着。');
  else say('t', down ? (was ? (TR.open ? '继电器先松开，接触器跟着弹开，横梁抬起来，电机靠惯性慢慢停。'+sl : '接触器「啪」地放开，嗡嗡声马上没了，电机靠惯性慢慢停。') : '电机本来就停着。') : TR.ran ? '停住了，松手也不会再转。再起动一次，或者<b>拉开手把停电</b>。' : '电机还没起动过。按住绿色的起动。'); }
$('t-door').onclick = ()=>{ if(TR.tm) return;
  if(!TR.open && TR.S.pow){ SFX.blocked(); buzz(40); return say('t','<b>门打不开。</b>手把合着，机械闭锁把门卡住了，防止带电开门。'+(TR.S.km?'先按停止，再':'先')+'拉开手把。'); }
  if(TR.open && TR.S.pow){ SFX.blocked(); return say('t','<b>先拉开手把停电，再关门。</b>'); }
  TR.open = !TR.open; TR.bench = false; SFX.door(TR.open); tView(); tSync();
  say('t', TR.open ? '门开了。<b>真到现场，开门前还要停上一级的电，锁、验、放、接、挂都做完</b>，这里当你已经做完了。<br>可以点<b>近/远小开关</b>拨一下，点<b>保险</b>拔下来。' : '门关好了，手把可以合了。'); };
$('t-bench').onclick = ()=>{ if(TR.bench && TR.S.pow){ SFX.blocked(); return say('t','<b>先拉开手把停电</b>，再搬走。'); } TR.bench = !TR.bench; tSync();
  say('t', TR.bench ? '<b>只有在地面检修台、师傅在旁边，才能开着门通电试。井下绝对不准。</b>现在合上手把，按住起动，看里面谁先动。' : '搬回原位了，开着门合不上手把。'); };
$('t-qs').onclick = tHandle;
hold($('t-1'), ()=>onPress('SB1',true), ()=>onPress('SB1',false)); hold($('t-2'), ()=>onPress('SB2',true), ()=>onPress('SB2',false));
$('t-snd').onclick = ()=>{ const m = SFX.on(); SFX.mute(m); $('t-snd').textContent = '声音：'+(m?'关':'开'); };
document.addEventListener('visibilitychange', ()=>SFX.pause(document.hidden));

/* ───── 原理图 ───── */
const S1 = QBZ.mk(); let s1sel = null, s1was = false;
function drawSch(){ $('sch').innerHTML = QBZSCH(S1, {live:true, sel:s1sel}); $('s-qs').textContent = S1.pow?'拉开隔离手把':'合上隔离手把';
  let t; if(!S1.pow) t = '手把没合，电停在隔离开关上头，后面都没电。<b>先合上手把。</b>';
  else if(S1.sb2) t = '<b>按着停止：</b>停止按钮把 6 和 1 断开，ZJ 线圈断电 → ZJ1 断开 → 接触器线圈断电 → 主触点断开，电机停。';
  else if(S1.km && S1.sb1) t = '<b>按着起动：</b>电从 4 → 保护器 → 3 → ZJ 线圈 → 6 → 停止 → 1 → 起动 → 5 → 2 → 9，走成一圈，ZJ 吸合。ZJ1 接通，接触器线圈得电，三个主触点合上，电机转。<b>现在松手看看。</b>';
  else if(S1.km) t = '<b>松手了还在转，这就是自保。</b>接触器吸合时，KM2 跟着接通，替起动按钮把 1 和 2 连住了。现在按停止。';
  else t = '变压器出了 36V，保护器查过出线不漏电，把 4、3 接通了。电走到起动按钮（1 和 5 之间）过不去，<b>在等你按起动</b>。'; say('s', t); }
$('s-qs').onclick = ()=>{ S1.pow = !S1.pow; run(S1); drawSch(); };
hold($('s-1'), ()=>{ S1.sb1 = true; run(S1); drawSch(); }, ()=>{ S1.sb1 = false; run(S1); drawSch(); });
hold($('s-2'), ()=>{ S1.sb2 = true; run(S1); drawSch(); }, ()=>{ S1.sb2 = false; run(S1); drawSch(); });
/* 符号：点符号 → 图上圈出来；点图上零件 → 先讲符号画法，再讲零件 */
let symK = null;
const seeBtn = k=>{ const v = Object.keys(VP).find(v=>VP[v].some(q=>QP[q]===QP[k])); return v ? '<div class="row"><button class="btn go" data-see="'+k+'" data-v="'+v+'">看它在实物上长啥样 ›</button></div>' : ''; };
const symBig = y=>'<div class="big"><svg viewBox="0 0 '+(y.w2||80)+' 44">'+(y.g2||y.g)+'</svg></div>';
function drawSyms(){ $('syms').innerHTML = Object.keys(SYM).map(k=>'<button data-y="'+k+'" class="'+(symK===k?'on':'')+'"><svg viewBox="0 0 80 44">'+SYM[k].g+'</svg>'+SYM[k].t+'</button>').join(''); }
function showInfo(h){ $('sinfo').innerHTML = h; $('sinfo').scrollIntoView({behavior:'smooth', block:'nearest'}); }
$('syms').addEventListener('click', e=>{ const b = e.target.closest('[data-y]'); if(!b) return; symK = b.dataset.y; const y = SYM[symK]; s1sel = y.hl; drawSch(); drawSyms();
  $('sinfo').innerHTML = '<div class="h" style="font-size:1.1rem">'+y.t+'</div>'+symBig(y)+'<dl><dt>图上怎么画的</dt><dd>'+y.d+'</dd><dt>意思是</dt><dd>'+y.m+'</dd><dt>怎么记</dt><dd>'+y.r+'</dd><dt>这张图里在哪</dt><dd>'+y.at+'</dd></dl>'+(y.see?seeBtn(y.see):'');
  $('sch').parentNode.scrollIntoView({behavior:'smooth', block:'center'}); });
$('sch').addEventListener('click', e=>{ const g = e.target.closest('[data-part]'); if(!g) return; s1sel = g.dataset.part; symK = PSYM[s1sel]||null; drawSch(); drawSyms(); const y = SYM[symK];
  showInfo((y?'<div class="sub">图上这个符号叫「'+y.t+'」：'+y.d+'</div>':'')+partHTML(s1sel)+seeBtn(s1sel)); });
$('sinfo').addEventListener('click', e=>{ const b = e.target.closest('[data-see]'); if(!b) return; lv = b.dataset.v; selP = b.dataset.see; go('look'); pickLook(selP); $('tabs').scrollIntoView(); window.scrollBy(0,-48); });
drawSyms();

/* ───── 接远控 ───── */
const WR = {w:[], link:true, a:false, b:false, S:QBZ.mk({K:false}), drag:null, log:''};
function wExt(){ const e = WR.w.map(w=>[w[0].slice(1), w[1].slice(1)]); if(WR.a) e.push(['S','M']); if(!WR.b) e.push(['M','P']); return e; }
function wRun(){ WR.S.link = WR.link; WR.S.ext = wExt(); run(WR.S); drawWire(); }
function drawWire(){ const S = WR.S; $('w-link').textContent = WR.link?'拆掉 2–9 短接片':'装回 2–9 短接片'; $('w-pow').textContent = S.pow?'停电':'送电试';
  if(tab==='wire'){ sync(S, {link:WR.link, bench:true, rs:WR.a, rp:WR.b}); D && D.wire(WR.w); }
  $('w-lamp').innerHTML = '<span><i class="'+(S.pow?'g':'')+'"></i>'+(S.pow?'有电':'没电')+'</span><span><i class="'+(S.zj?'o':'')+'"></i>继电器'+(S.zj?'吸合':'没吸')+'</span><span><i class="'+(S.km?'o':'')+'"></i>电机'+(S.km?'在转':'停')+'</span>'; }
function wJudge(ev){ const S = WR.S; let t;
  if(!S.pow) t = WR.w.length<3 ? '接了 '+WR.w.length+' / 3 根。按住 1、2、9 往下拖到铜柱。' : '三根都接上了。短接片'+(WR.link?'还在':'拆了')+'。<b>送电试试</b>：按起动、松手、按停止、松手，四步都要看。';
  else if(ev==='pow') t = S.km ? '<b>一送电自己就转了！危险。</b>没人按起动，1 就已经通到 9 了。停电，查 1、2、9 接的位置和短接片。' : '送上电了，电机没动，这是对的。按住远方起动。';
  else if(ev==='a1') t = S.km ? '转起来了。<b>松手看看还转不转。</b>' : '按了没反应：1 走不到 9，回路没接全。停电检查。';
  else if(ev==='a0'){ WR.held = S.km; t = S.km ? '松手还在转，自保好了。<b>再按停止。</b>' : '<b>一松手就停：没自保。</b>最常见的是 1 和 9 接反了。停电改线。'; }
  else if(ev==='b1'){ WR.stopped = !S.km; t = S.km ? '<b>按停止停不下来！</b>'+(WR.link?'2–9 短接片没拆，电绕过了远方的停止按钮。':'停止按钮没串在回路里，查 2 和 9。')+'现场遇到先拉隔离手把停电。' : '停了。松开手再看。'; }
  else t = S.km ? '<b>'+(WR.stopped?'手一松又自己转起来了！':'还是停不下来。')+'</b>'+(WR.stopped?'最常见的是 1 和 2 接反了。':'')+'停电改线。' : (WR.held&&WR.stopped ? '✓ <b>接对了！</b>按起动转，松手不停，按停止就停，松手也不会再转。' : '电机停着。再从起动按一遍。');
  say('w', t); }
$('w-link').onclick = ()=>{ if(WR.S.pow) return say('w','<b>先停电再动短接片。</b>'); WR.link = !WR.link; wRun(); wJudge(); };
$('w-clr').onclick = ()=>{ if(WR.S.pow) return say('w','<b>先停电再拆线。</b>'); WR.w = []; wRun(); wJudge(); drawOv(); };
$('w-pow').onclick = ()=>{ WR.S.pow = !WR.S.pow; WR.held = WR.stopped = false; wRun(); wJudge(WR.S.pow?'pow':''); drawOv(); };
hold($('w-1'), ()=>{ WR.a = true; wRun(); wJudge('a1'); }, ()=>{ WR.a = false; wRun(); wJudge('a0'); });
hold($('w-2'), ()=>{ WR.b = true; wRun(); wJudge('b1'); }, ()=>{ WR.b = false; wRun(); wJudge('b0'); });

/* ───── 排故障 ───── */
const FK = Object.keys(QBZ.FAULTS), F = {n:0, v:'out', S:QBZ.mk(), safe:false, step:0, asking:false, sel:null, pr:{}, wrong:0, meas:0, done:false, tried:false, learned:false};
const STEPS = ['停：去上一级馈电开关拉闸','锁：把手上锁','验：验电，确认没电','放：放掉余电','接：挂接地线','挂：挂「有人作业，禁止送电」牌'];
let bag = [];
function newJob(first){ if(!bag.length){ bag = FK.slice().sort(()=>Math.random()-.5); } const f = first || bag.pop(); bag = bag.filter(k=>k!==f);
  Object.assign(F, {n:F.n+1, fault:f, v:'out', S:QBZ.mk({fault:f}), safe:false, step:0, asking:false, sel:null, wrong:0, meas:0, done:false, tried:false}); F.pr = {red:null, black:null}; F.loadOff = false;
  if(tab==='fix' && D){ D.highlight([]); D.setView('out'); } say('f','先别急着拆。<b>合上手把，按起动，看灯、听声音</b>，把现象弄清楚。'); drawFix(); }
function needSafe(){ F.asking = true; drawFix(); $('safe').scrollIntoView({behavior:'smooth', block:'nearest'}); }
function drawFix(){ const S = F.S, q = QBZ.FAULTS[F.fault];
  $('job').innerHTML = '<div class="h">第 '+F.n+' 张报修单</div>'+q.say;
  if(F.asking && !F.safe){ const o = [3,0,5,2,4,1].filter(i=>i>=F.step); $('safe').innerHTML = '<div class="warn"><div class="h">停电六步，按顺序点（已做 '+F.step+' / 6）</div><div class="row">'+o.map(i=>'<button class="btn sm" style="min-height:40px" data-s="'+i+'">'+STEPS[i]+'</button>').join('')+'</div>'+(F.learned?'<button class="btn go" data-s="all">六步我都会了，直接做完</button>':'')+'</div>'; } else $('safe').innerHTML = F.safe&&!F.done ? '<div class="how"><b>已停电：</b>上级拉闸、上锁、验电、放电、接地、挂牌，都做好了。可以开盖。</div>' : '';
  let h = ''; const b = (id,t,c)=>{ h += '<button class="btn '+(c||'')+'" id="'+id+'">'+t+'</button>'; };
  if(!F.safe){ b('f-qs', S.pow?'拉开手把':'合上手把'); b('f-1','按住 起动','hold'); b('f-2','按住 停止','hold'); if(!F.asking&&!F.done) b('f-stop','停电开盖查','go'); }
  else { if(F.v==='in'){ b('f-1','按住 起动','hold'); b('f-zj','用手按下继电器','hold'); b('f-km','用手压合接触器','hold'); }
    if(F.v==='jb'){ b('f-load', F.loadOff?'负荷线接回去':'拆下负荷线'); if(F.loadOff){ b('f-mg1','摇表摇电缆和电机'); b('f-mg2','摇表摇开关这边'); } }
    b('f-back','拆地线、摘牌、送电'); }
  if(F.done) b('f-next','下一张报修单','go'); $('ops').innerHTML = h;
  const L = $('f-lamp'), g = !QBZ.tOK(S)?'':S.lock?'r':'g';
  L.innerHTML = F.safe ? '' : '<span><i class="'+g+'"></i>'+(!g?'指示灯不亮':g==='r'?'红灯：漏电闭锁':'指示灯正常')+'</span><span><i class="'+(S.zj?'o':'')+'"></i>'+(S.zj&&!S.km?'只有轻轻「嗒」一声':S.km?'「啪」吸合了':'没有吸合声')+'</span><span><i class="'+(S.km?'o':'')+'"></i>电机'+(S.km?'在转':'停')+'</span>';
  bind(); drawViews(); if(tab==='fix') sync(S, {link:true, linkLoose:S.fault==='link', bench:false, load:!F.loadOff}); drawPick(); drawOv(); }
function bind(){ const S = F.S, on = (id,f)=>{ const e = $(id); if(e) e.onclick = f; };
  const lite = ()=>{ run(S); sync(S); const L = $('f-lamp').children, g = !QBZ.tOK(S)?'':S.lock?'r':'g'; if(L.length){ L[1].innerHTML = '<i class="'+(S.zj?'o':'')+'"></i>'+(S.zj&&!S.km?'只有轻轻「嗒」一声':S.km?'「啪」吸合了':'没有吸合声'); L[2].innerHTML = '<i class="'+(S.km?'o':'')+'"></i>电机'+(S.km?'在转':'停'); } drawOv(); };
  const h = (id,k,a,z)=>{ const e = $(id); if(e) hold(e, ()=>{ S[k] = true; lite(); a&&a(); }, ()=>{ S[k] = false; lite(); z&&z(); }); };
  on('f-qs', ()=>{ S.pow = !S.pow; run(S); drawFix(); say('f', S.pow ? (S.km?'<b>手把一合，没按起动它自己就转了！</b>说明有个触点粘住了，一直通着。':S.lock?'红灯亮：<b>漏电闭锁</b>。保护器查到出线漏电，不让起动。':QBZ.tOK(S)?'指示灯正常，36V 是有的。按住起动听一听。':'<b>灯不亮，一点声音没有。</b>36V 没出来，往变压器和保险那边想。') : '手把拉开了。记住：进线那一截还有电。'); });
  h('f-1','sb1', ()=>{ if(F.safe) return; F.tried = true; say('f', !S.pow?'手把还没合，没电。先合上手把。':S.km?'转起来了。松手看看。':S.zj?'<b>「嗒」一声，电机不转。</b>继电器吸了，接触器没吸。问题在继电器<b>后面</b>：ZJ1 触点、整流桥、接触器线圈。':S.lock?'按了没用，保护器锁着呢。去查负荷电缆。':'<b>没有声音。</b>继电器都没吸。问题在继电器<b>这条线上</b>：保险、按钮、继电器线圈、短接片。'); }, ()=>{ if(!F.safe&&S.pow&&F.tried) S.km ? say('f', F.done?'✓ 松手还在转，修好了。':'松手还在转，自保是好的。按停止试试。') : F.fault==='km2'&&!F.done&&say('f','<b>一松手就停。</b>按着能转，说明线圈都好，是松手后没接住：查自保触点。'); });
  h('f-2','sb2', ()=>{ if(S.pow) say('f', S.km?'<b>按着停止还在转！</b>停止按钮只能断继电器的线圈，可继电器的触点粘住了。':'停住了。'); });
  h('f-zj','hZJ'); h('f-km','hKM');
  on('f-stop', needSafe);
  on('f-load', ()=>{ F.loadOff = !F.loadOff; S.load = !F.loadOff; drawFix(); say('f', F.loadOff?'U、V、W 三根线拆开了，开关和电缆分家了。用摇表分别摇两边，看漏电在哪一边。':'负荷线接回去了。'); });
  on('f-mg1', ()=>{ F.meas++; say('f', S.fault==='leak'?'摇表读数 <b>0.02 MΩ</b>，太低了：<b>漏电在电缆或电机这边。</b>点一下出线电缆，报上你的判断。':'摇表读数 <b>大于 100 MΩ</b>：电缆和电机绝缘是好的。'); });
  on('f-mg2', ()=>{ F.meas++; say('f','摇表读数 <b>大于 100 MΩ</b>：开关这边不漏电。'); });
  on('f-back', ()=>{ F.safe = F.asking = false; F.step = 0; F.v = 'out'; S.sb1 = S.hZJ = S.hKM = false; if(F.loadOff){ F.loadOff = false; S.load = true; } F.sel = null; F.pr = {red:null,black:null}; if(D){ D.highlight([]); D.setView('out'); } drawFix(); say('f', F.done?'盖好盖，地线拆了、牌摘了，上级送电。<b>合手把试一下。</b>':'盖子盖好，上级送电了。可以再试一遍现象。'); });
  on('f-next', ()=>newJob()); }
$('safe').addEventListener('click', e=>{ const b = e.target.closest('[data-s]'); if(!b) return; const s = b.dataset.s;
  if(s!=='all' && +s!==F.step) return say('f', '<b>顺序不对。</b>'+['先把上一级的电停掉，别的都在它后面。','停了就上锁，免得别人合上。','还没验电，不知道有没有电，不能碰。','验明没电了，先把余电放掉。','放完电，挂接地线。','最后挂牌。'][F.step]);
  F.step = s==='all' ? 6 : F.step+1; F.S.pow = false; run(F.S);
  if(F.step>=6){ F.safe = true; F.learned = true; F.v = F.fault==='leak'?'jb':'in'; D && D.setView(F.v); say('f', F.v==='jb'?'盖子开了，这是接线盒。先把负荷线拆下来，分开摇绝缘。':'门开了。<b>把红、黑表笔拖到螺丝上</b>（尖头会自己吸住），看电阻是通还是断。翻开下面的原理图对着线号找。'); } else say('f','对。下一步呢？'); drawFix(); });
$('sch2').addEventListener('click', e=>{ const g = e.target.closest('[data-part]'); if(g) pickFix(g.dataset.part); });
function pickFix(k){ if(F.done) return; k = {KMC:'KM', JDB2:'JDB', CT:'LINK', FACE:'DRUM', DOOR:'DRUM'}[k]||k; F.sel = k; D && D.highlight(QP[k].hl); drawPick(); }
function drawPick(){ const el = $('f-pick'); if(!F.sel){ el.style.display = 'none'; return; } el.style.display = ''; const p = QP[F.sel];
  el.innerHTML = '<div class="h">'+p.t+'</div><div style="font-size:.93rem">'+p.w+'</div><div class="row"><button class="btn go" id="f-ok">我判断是它坏了</button></div>';
  $('f-ok').onclick = ()=>{ const q = QBZ.FAULTS[F.fault];
    if(!F.safe){ say('f','<b>还没停电，不能动手修。</b>先做停电六步。'); return needSafe(); }
    if(!q.fix.includes(F.sel)){ F.wrong++; say('f','<b>不是它。</b>它是好的。'+(F.wrong>1?'提示：量 <b>'+q.pt+'</b>。':'回头想想现象：灯亮不亮？有没有「嗒」一声？')); $('f-say').scrollIntoView({behavior:'smooth',block:'nearest'}); return; }
    F.done = true; F.S.fault = null; F.sel = null; D && D.highlight([]); snd(700,.12,.1,'sine'); drawFix();
    say('f','✓ <b>找对了：'+q.name+'。</b><br><b>为什么：</b>'+q.why+'<br><b>怎么修：</b>'+q.how+'<br><b>量哪里：</b>'+q.pt+'。'+(F.meas?'':'<br>（你没量就猜中了。现场要先量，再换件，不然好零件也被换掉了。）')+'<br>现在<b>拆地线、摘牌、送电</b>，再试一次才算修完。'); }; }
/* 表笔 */
function meter(){ const S = F.S, show = tab==='fix' && F.safe && F.v!=='out'; $('lcd').style.display = show?'':'none'; const r = F.pr.red&&F.pr.red.node, b = F.pr.black&&F.pr.black.node;
  let v = '----', n = '电阻档<br>两根表笔都要点上'; if(r && b){ const o = QBZ.ohm(S,r,b), pr = [r,b].sort().join(); v = o===Infinity?'OL':o<1?'0'+o.toFixed(1).slice(1)+' Ω':o.toFixed(o<10?1:0)+' Ω';
    n = o===Infinity?'不通（断开）':o<.7?'通了':'有电阻，是线圈一类'; if(pr==='3,4') n = '3、4 是保护器的触点，<br>没电时本来就断开，正常'; else if(/7/.test(pr)&&/4/.test(pr)) n = '中间隔着整流桥，量不准，<br>去量线圈两端 ＋、－'; else if(pr==='4,9') n = '变压器出 36V 的线圈，通的'; }
  $('lcdv').textContent = v; $('lcdn').innerHTML = n; $('sch2').innerHTML = QBZSCH(QBZ.mk({sb1:S.sb1,sb2:S.sb2,hZJ:S.hZJ,hKM:S.hKM}), {marks:F.safe?{red:r,black:b}:{}, sel:F.sel}); }
let pts = [];
function drawOv(){ const ov = $('ov'); const W = ov.clientWidth, H = ov.clientHeight; if(!D || !W) { if(tab==='fix') meter(); return; } let h = '';
  if(tab==='fix' && F.safe && F.v!=='out' && !D.moving()){ pts = D.points(); pts.forEach(p=>{ h += '<circle cx="'+p.x+'" cy="'+p.y+'" r="8" fill="rgba(34,87,201,.10)" stroke="#2257c9" stroke-width="1.5"/>'; });
    ['black','red'].forEach((c,i)=>{ const q = F.pr[c]; let x, y; if(drag && drag.c===c){ x = drag.x; y = drag.y; } else { const p = q && pts.find(z=>z.k===q.k); if(p){ x = p.x; y = p.y; } else { F.pr[c] = null; x = W*(c==='red'?.62:.38); y = H-84; } }
      const dx = c==='red'?20:-20, f = c==='red'?'#c3201f':'#17181a'; h += '<g class="pb" data-c="'+c+'"><line x1="'+x+'" y1="'+y+'" x2="'+(x+dx*.38)+'" y2="'+(y+22)+'" stroke="#d8d8d8" stroke-width="3" stroke-linecap="round"/><line x1="'+(x+dx*.38)+'" y1="'+(y+22)+'" x2="'+(x+dx)+'" y2="'+(y+60)+'" stroke="'+f+'" stroke-width="13" stroke-linecap="round"/><line x1="'+(x+dx*.44)+'" y1="'+(y+26)+'" x2="'+(x+dx*.56)+'" y2="'+(y+33)+'" stroke="'+f+'" stroke-width="18" stroke-linecap="round"/><circle cx="'+(x+dx)+'" cy="'+(y+56)+'" r="25" fill="transparent"/></g>'; }); }
  if(tab==='wire' && !D.moving()){ pts = D.points(); pts.forEach(p=>{ h += '<circle class="pb" data-k="'+p.k+'" cx="'+p.x+'" cy="'+p.y+'" r="19" fill="rgba(34,87,201,.10)" stroke="#2257c9" stroke-width="2"/>'; const t = {RS:'起动外头',RM:'中间',RP:'停止外头'}[p.k]; if(t) h += '<text x="'+p.x+'" y="'+(p.y-24)+'" text-anchor="middle" style="font:700 12px system-ui;paint-order:stroke;stroke:#fff;stroke-width:3px">'+t+'</text>'; });
    if(WR.drag) h += '<line x1="'+WR.drag.x0+'" y1="'+WR.drag.y0+'" x2="'+WR.drag.x+'" y2="'+WR.drag.y+'" stroke="#c3201f" stroke-width="5" stroke-linecap="round"/>'; }
  if(tab==='look' && lv!=='out' && !D.moving()){} ov.innerHTML = h; if(tab==='fix') meter(); }
let drag = null; const ov = $('ov'); const at = e=>{ const r = ov.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
const near = (x,y,r,f)=>{ let b = null, d = r; pts.forEach(p=>{ if(f&&!f(p)) return; const q = Math.hypot(p.x-x,p.y-y); if(q<d){ d = q; b = p; } }); return b; };
ov.addEventListener('pointerdown', e=>{ const g = e.target.closest('.pb'); if(!g) return; e.preventDefault(); const [x,y] = at(e);
  if(tab==='wire'){ if(WR.S.pow) return say('w','<b>带着电不能接线。</b>先停电。'); const p = pts.find(q=>q.k===g.dataset.k); WR.drag = {k:p.k, x0:p.x, y0:p.y, x:x, y:y}; }
  else { const c = g.dataset.c, ln = g.querySelector('line'); const tx = +ln.getAttribute('x1'), ty = +ln.getAttribute('y1'); drag = {c:c, ox:tx-x, oy:ty-y, x:tx, y:ty, k:F.pr[c]&&F.pr[c].k}; }
  window.addEventListener('pointermove', mv, {passive:false}); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); });
ov.addEventListener('touchstart', e=>{ if(e.target.closest('.pb')) e.preventDefault(); }, {passive:false});
function mv(e){ const [x,y] = at(e); if(WR.drag){ WR.drag.x = x; WR.drag.y = y; } if(drag){ const p = near(x+drag.ox, y+drag.oy, 24); drag.x = p?p.x:x+drag.ox; drag.y = p?p.y:y+drag.oy; if(p && p.k!==drag.k){ buzz(12); } drag.k = p&&p.k; F.pr[drag.c] = p?{k:p.k,node:p.node}:null; if(F.pr.red&&F.pr.black) F.meas++; } drawOv(); }
function up(e){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
  if(WR.drag){ const [x,y] = at(e), d = WR.drag, p = near(x,y,36,q=>q.k[0]!==d.k[0]); WR.drag = null; if(p){ const a = d.k[0]==='T'?d.k:p.k, b = d.k[0]==='T'?p.k:d.k; WR.w = WR.w.filter(w=>w[0]!==a&&w[1]!==b); WR.w.push([a,b]); buzz(20); snd(500,.05,.05); wRun(); wJudge(); } }
  drag = null; drawOv(); }

/* ───── 全屏、放大 ───── */
function setFs(b){ const c = document.body.classList; if(c.contains('fs')===b) return; c.toggle('fs', b); c.remove('nosheet'); $('c-info').innerHTML = '收起<br>说明'; $('c-full').innerHTML = b?'退出<br>全屏':'全屏'; if(D) D.setFull(b); drawOv();
  if(b){ const r = document.documentElement.requestFullscreen; if(r) r.call(document.documentElement).catch(()=>{}); } else { if(document.fullscreenElement) document.exitFullscreen(); $('tabs').scrollIntoView({block:'start'}); window.scrollBy(0,-48); } }
$('c-full').onclick = ()=>setFs(!document.body.classList.contains('fs'));
document.addEventListener('fullscreenchange', ()=>{ if(!document.fullscreenElement) setFs(false); });
$('c-info').onclick = ()=>{ const h = document.body.classList.toggle('nosheet'); $('c-info').innerHTML = h?'看<br>说明':'收起<br>说明'; };
$('c-in').onclick = ()=>D && D.zoom(1.5); $('c-out').onclick = ()=>D && D.zoom(1/1.5);

/* ───── 切换 ───── */
$('tabs').addEventListener('click', e=>{ const b = e.target.closest('button'); if(b) go(b.dataset.t); });
function go(t){ tab = t; $('tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.t===t)); ['look','try','sch','wire','fix'].forEach(k=>$('p-'+k).classList.toggle('on', k===t));
  $('stage').style.display = t==='sch'?'none':''; tReset(); WR.S.pow = false; run(WR.S); S1.sb1 = S1.sb2 = false;
  if(D){ D.highlight([]); D.setPress(null); if(t==='try'){ D.set({link:true,linkLoose:false,load:true,bench:false}); tView(); } if(t==='look'){ D.set({qs:0,km:0,zj:0,led:'off',link:true,linkLoose:false,load:true,bench:false,sb1:0,sb2:0}); D.setView(lv); pickLook(selP); } if(t==='wire') D.setView('jb'); if(t==='fix') D.setView(F.v); if(t!=='wire') D.wire([]); D.resize(); }
  drawViews(); if(t==='try'){ tSync(); tHello(); } if(t==='sch') drawSch(); if(t==='wire'){ if(D) D.set({linkLoose:false,load:true}); drawWire(); wJudge(); } if(t==='fix'){ if(!F.n) newJob('fu'); else drawFix(); } drawOv(); }
window.M8 = { TR:TR, hooks:{ onPress:onPress, onPick:k=>{ if(!QP[k]) return; if(tab==='look') pickLook(k); else if(tab==='fix') pickFix(k); else if(tab==='try') say('t','<b>'+short(QP[k].t)+'：</b>'+QP[k].w); else if(tab==='wire') say('w','<b>'+short(QP[k].t)+'：</b>'+QP[k].w); }, onFrame:()=>drawOv() }, ready:d=>{ D = d; go(tab); }, F:F, WR:WR, newJob:newJob, go:go, pick:pickFix, D:()=>D };
/* 故障表 */
(function(){ const Q = QBZ.FAULTS, G = [
  ['按起动没反应，一点声音没有，灯也不亮',['fu']], ['灯是好的，按起动没有吸合声',['sb1','zjcoil','link']], ['红灯亮，漏电闭锁，不让起动',['leak']],
  ['轻轻「嗒」一声，电机不转',['kmcoil','zj1']], ['按住就转，一松手就停',['km2']], ['按停止停不下来',['stuck']]];
  const X = [['换了保险，一合上又断','控制变压器的线圈或引线短路。','别再换保险了，先找短路点，修好再送。'], ['转一阵自己停','过载：水泵被淤泥堵了、风机轴承卡、电缆太长电压低，或旋钮调得比电机电流小。','先用手盘一下电机轻不轻，再用钳形表量三相电流，跟电机铭牌比。旋钮按铭牌额定电流调。'], ['电机嗡嗡响，转不动','缺一相：进线、隔离开关、真空管、出线有一处没接通。','<b>马上停</b>，时间长了会烧电机。停电后三相从进线到出线一段段量通断，找断的那相。'], ['吸合无力、抖动、松手就掉','电源电压太低（低于额定的 75%），或弹簧太紧。','量电压；电缆太长太细就要换粗。'], ['电机反转','三相接的顺序反了。','停电，出线三根里任意对调两根。水泵、风机反转不出水、没风。']];
  $('ftable').innerHTML = G.map(g=>'<details><summary>'+g[0]+'</summary><div class="in">'+g[1].map(k=>'<div class="cz"><b>'+Q[k].name+'</b><br>为什么：'+Q[k].why+'<br>量哪里：'+Q[k].pt+'<br>怎么修：'+Q[k].how+'</div>').join('')+'</div></details>').join('')+
    X.map(x=>'<details><summary>'+x[0]+'</summary><div class="in"><div class="cz"><b>多半是：</b>'+x[1]+'<br><b>怎么办：</b>'+x[2]+'</div></div></details>').join(''); })();
drawList(); $('pinfo').innerHTML = partHTML('DRUM'); drawViews(); drawSch(); MB.pager($('pager'), 8);
