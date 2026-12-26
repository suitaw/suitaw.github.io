/* 第 7 课 巡检和交接班 */
'use strict';
const $ = KIT.$, say = KIT.say;
/* ── 7.1 找 8 处 ── */
const BAD = [
 {x:62,y:44,r:24,t:'灯罩破了，铁丝网也没了。井下照明灯<b>要防水、要有保护网</b>，碰一下就露电。',f:'6.7.5.3、6.7.5.5'},{x:172,y:62,r:24,t:'顶上滴水，正滴在开关上。<b>放电气设备的地方不许渗水。</b>先停电挪开或遮住，再报去治水。',f:'6.7.4.1'},
 {x:104,y:122,r:22,t:'盖子没盖严，螺丝少了两个。潮气、灰尘进去，早晚短路。',f:''},{x:176,y:128,r:22,t:'没有编号和用途的牌子。<b>停电会拉错闸。</b>',f:'6.7.4.4'},
 {x:286,y:232,r:24,t:'地线断了。设备照样转，一漏电就要命。',f:'6.7.6.1'},{x:152,y:236,r:22,t:'<b>电缆从进线口拽出来了，露着铜。</b>别碰，马上停上一级、报告。',f:''},
 {x:86,y:318,r:32,t:'钢梁压在电缆上。外皮早晚压破，停电以后再搬开，看伤没伤。',f:'6.7.2.6'},{x:326,y:66,r:26,t:'灭火器架子是空的。着了火没东西灭。',f:'6.7.4.3'}
]; let found = [];
function sp(){ const bx = (x,n,c)=>'<rect x="'+x+'" y="106" width="92" height="104" rx="6" fill="#5d86a6" stroke="#1c1c1a" stroke-width="2"/><rect x="'+(x+10)+'" y="142" width="40" height="22" fill="#1c2a1f"/><text x="'+(x+30)+'" y="158" font-size="12" fill="#9dff8a" text-anchor="middle">运行</text><circle cx="'+(x+72)+'" cy="153" r="8" fill="'+c+'" stroke="#1c1c1a"/>'+(n?'<rect x="'+(x+14)+'" y="116" width="64" height="18" fill="#fff" stroke="#1c1c1a"/><text x="'+(x+46)+'" y="130" font-size="12" font-weight="700" text-anchor="middle">'+n+'</text>':'');
 let s = '<rect width="360" height="400" fill="#c9c3b2"/><path d="M0 0H360V18Q300 30 240 16T120 22T0 16Z" fill="#7a7264"/><rect y="270" width="360" height="130" fill="#a09680"/><path d="M0 250H360" stroke="#2f7d3b" stroke-width="6"/>'+
 '<path d="M62 18V32" stroke="#1c1c1a" stroke-width="3"/><path d="M44 40a18 18 0 0 1 36 0l-6 14 -6 -8 -8 12 -6 -10z" fill="#ffe28a" stroke="#1c1c1a" stroke-width="2"/><path d="M172 20V96" stroke="#3a9be0" stroke-width="4" stroke-dasharray="7 9"/><path d="M158 106q14 -10 28 0" fill="none" stroke="#3a9be0" stroke-width="5"/><path d="M308 44V92H346V44" fill="none" stroke="#c0392b" stroke-width="5"/><text x="327" y="36" font-size="12" font-weight="700" text-anchor="middle">灭火器</text>'+
 bx(18,'1# 馈电','#2f7d3b')+bx(134,'','#2f7d3b')+bx(250,'3# 照明','#2f7d3b')+'<path d="M96 104l16 7 -2 32 -12 -5z" fill="#26282b"/><circle cx="26" cy="202" r="4" fill="#ddd" stroke="#1c1c1a"/><circle cx="26" cy="114" r="4" fill="#ddd" stroke="#1c1c1a"/>'+
 '<path d="M44 210V250M206 210V250M286 210V224M286 240V250" stroke="#2f7d3b" stroke-width="6"/><path d="M84 210V290Q84 318 120 318H360" fill="none" stroke="#1d1e20" stroke-width="9"/><path d="M152 232V290Q152 300 190 300H360" fill="none" stroke="#1d1e20" stroke-width="9"/><path d="M148 212l2 18M156 212l-2 20" stroke="#d9772e" stroke-width="3"/><path d="M322 210V284H360" fill="none" stroke="#1d1e20" stroke-width="9"/>'+
 '<path d="M52 340L118 296l10 12 -66 46z" fill="#6d7276" stroke="#1c1c1a" stroke-width="2"/>'; found.forEach(i=>{ const b = BAD[i]; s += '<circle cx="'+b.x+'" cy="'+b.y+'" r="'+b.r+'" fill="none" stroke="#c0392b" stroke-width="4"/>'; }); $('spot').innerHTML = s; $('spotc').textContent = '找到 '+found.length+' / '+BAD.length+(found.length===BAD.length?'，找全了':''); }
$('spot').onclick = e=>{ const q = e.pt||new DOMPoint(e.clientX,e.clientY).matrixTransform($('spot').getScreenCTM().inverse()); let b = -1, d = 1; BAD.forEach((x,i)=>{ const h = Math.hypot(x.x-q.x,x.y-q.y)/(x.r+7); if(h<d){ d = h; b = i; } }); if(b<0){ say('spots','','这里没问题。'); return; } if(!found.includes(b)) found.push(b); say('spots','ok','<b>✓ 找对了。</b>'+BAD[b].t+(BAD[b].f?' '+MB.src('GB 16423-2020 '+BAD[b].f):'')); sp(); }; sp();

/* ── 7.2 听声音 ── WebAudio 合成 */
let ac = null, cur = [];
function stop(){ cur.forEach(n=>{ try{ n.stop(); }catch(e){} }); cur = []; }
function snd(k){ ac = ac||new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); stop(); const t = ac.currentTime, L = 2.8, out = ac.createGain(); out.gain.setValueAtTime(0,t); out.gain.linearRampToValueAtTime(.55,t+.08); out.gain.setValueAtTime(.55,t+L-.15); out.gain.linearRampToValueAtTime(0,t+L); out.connect(ac.destination); KIT.out = out;
 const osc = (f,g,ty)=>{ const o = ac.createOscillator(), a = ac.createGain(); o.type = ty||'sine'; o.frequency.value = f; a.gain.value = g; o.connect(a).connect(out); o.start(t); o.stop(t+L); cur.push(o); return a; };
 const noise = (f,q,g,env)=>{ const n = Math.floor(ac.sampleRate*L), b = ac.createBuffer(1,n,ac.sampleRate), d = b.getChannelData(0); for(let i=0;i<n;i++) d[i] = (Math.random()*2-1)*env(i/ac.sampleRate); const s = ac.createBufferSource(), F = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; F.type = 'bandpass'; F.frequency.value = f; F.Q.value = q; a.gain.value = g; s.connect(F).connect(a).connect(out); s.start(t); cur.push(s); };
 osc(200,k==='phase'?.16:.13); osc(400,.05); noise(700,.6,k==='phase'?.05:.16,()=>1);
 if(k==='bear') noise(2600,1.6,1.6,x=>{ const p = (x*13)%1; return Math.exp(-p*9)*(.7+.3*Math.sin(x*31)); }); if(k==='phase'){ const a = osc(100,.3,'sawtooth'), l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = 3; m.gain.value = .16; l.connect(m).connect(a.gain); l.start(t); l.stop(t+L); cur.push(l); osc(300,.14,'square'); }
 if(k==='arc'){ let on = 0; noise(5200,.7,1.5,x=>{ if(Math.random()<.0016) on = .4+Math.random()*.6; on *= .9988; return on; }); } if(k==='loose') noise(1500,3,2.2,x=>{ const p = (x*25+.12*Math.sin(x*40))%1; return Math.exp(-p*22)*(Math.sin(x*9)>-.3?1:.15); }); }
const SQ = [['bear','「哗啦、哗啦」，跟着转一下响一下','轴承坏了','轴承。停下来用手盘一盘，又沉又响就换（第 15 课）。'],['phase','「嗡——嗡——」，又闷又使劲，转不起来','缺相或者卡住了','<b>马上停电！</b>再等线圈就烧了。'],['arc','「滋滋、噼啪」，有时带点焦味','接头松，在打火','<b>别凑近，停电再查。</b>接头发黑，要打磨重新压紧。'],['loose','「嗒嗒嗒」，外壳跟着抖','螺丝松了','停电，把地脚、外壳螺丝紧一遍。']]; let si = 0, sok = false;
function sset(){ sok = false; $('s-no').textContent = '第 '+(si+1)+' 种，共 '+SQ.length+' 种'; $('s-q').textContent = '点上面「放这道题」，听完再选。'; $('s-o').innerHTML = [2,0,3,1].map(i=>'<button class="btn" data-k="'+SQ[i][0]+'">'+SQ[i][2]+'</button>').join(''); say('s-res','','听的时候想：是一直响，还是跟着转动响？'); }
$('snd').onclick = e=>{ if(e.target.dataset.s) snd('ok'); }; $('play').onclick = ()=>snd(SQ[si][0]);
$('s-o').onclick = e=>{ const b = e.target.closest('[data-k]'); if(!b||sok) return; const q = SQ[si]; if(b.dataset.k!==q[0]){ b.disabled = true; say('s-res','bad','<b>不是。</b>再听一遍，跟「正常」比一比。'); return; } sok = true; b.classList.add('on'); say('s-res','ok','<b>✓ 对，'+q[2]+'。</b>听着是'+q[1]+'。<br><b>怎么办：</b>'+q[3]); };
$('s-n').onclick = ()=>{ stop(); si = (si+1)%SQ.length; sset(); }; sset(); document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });

const A = ['马上停、马上报','报告，安排今天修','记下来，等检修'];
const tri = (q,a,w)=>({q,o:A.map((t,i)=>[t,i===a,i===a?w[0]:w[1]])});
KIT.steps('t',[ tri('局扇停了，里面还有人在干活。',0,['先喊人撤出来，再报告、再修（第 17 课）。','<b>等不得，</b>里面的人会中毒、缺氧。']), tri('摸启动器外壳，手背发麻。',0,['停它上一级的电，拦住别人不许碰。漏电又没接好地。','<b>下一个碰它的人可能就没命了。</b>']), tri('水泵的滤网快堵了，出水小了一点。',1,['还在抽，但撑不了多久。安排停泵清理，别等水漫上来。','不是马上要命，但也拖不到检修日。']), tri('照明开关外壳掉了块漆，生了点锈。',2,['不影响用。写清哪台、哪个位置，检修时一起处理。','这个不急，别为它停一片。']), tri('电缆外皮蹭破了，能看见里面彩色的芯线皮。',1,['铜还没露，但下次一碰就漏。今天就要停电处理，<b>先挂个警示牌</b>。','再仔细看看：外皮破了，铜露出来没有？']), tri('接线盒在冒烟。',0,['停上一级，报告，拿灭火器守着。烟大就戴自救器撤。','<b>马上会着火！</b>']) ]);
KIT.steps('r',[
 {q:'水泵响得不对，下面哪条记得好？',o:[['水泵有异常，已处理',0,'哪台？什么异常？怎么处理的？接班的人看了等于没看。'],['14:20，3# 水泵轴承那头哗啦响，外壳烫手。停泵挂牌，换备用泵，报了王班长',1,'<b>时间、哪台、什么样、干了什么、报给谁</b>，五样都有。'],['3# 水泵坏了',0,'坏在哪、现在停着没有，都不知道。']]},
 {q:'摇了一台电机的绝缘，怎么记？',o:[['绝缘合格',0,'下次变低了，没法比。'],['2# 局扇，三相对外壳 80、82、79 MΩ，500V 摇表',1,'<b>记数，不记「合格」。</b>一次比一次低，就是要坏的信号。']]},
 {q:'一圈走下来什么毛病也没有，怎么记？',o:[['不用记',0,'出了事查不到你来过。'],['把每台的电流、温度照实填上，签名、写时间',1,'没毛病也要填数。'],['照上个班的抄一遍',0,'<b>这是造假，</b>出了事要担责任。']]} ]);
KIT.order('j',[ ['把工具、表收齐，点一遍数','东西还没收好。'],['记录本写完：哪些好、哪些没修完','先收拾，再写。'],['和接班的人一起到现场走一圈','记录还没写，说不全。'],['指给他看：没修好的、停着电的、挂着牌的','还没到现场。'],['牌是你挂的，活没干完，当面说清由谁接着管','先让他看见是哪台。'],['两个人都签字，再走','事情还没交清。'] ],'人和事都交清了。挂牌怎么交，各矿规矩不一样，<b>先问班长</b>。'+MB.chk('你们矿换班时，停电牌怎么交接'));
MB.quiz($('quiz'),[
 {q:'巡检时发现接头发黑，你一个人，怎么办？',o:['顺手停电紧一下','记下来报告，约人一起停电处理','拿手捏捏看松不松'],a:1,e:'不许单人作业（6.7.8.3）。'},{q:'想知道外壳烫不烫，怎么试？',o:['手心贴上去','用测温枪，没有就用手背快碰一下','凑近闻'],a:1,e:'手背碰到电，手会往回缩；手心碰到电会攥住。外壳发麻的，一下都别再碰。'},
 {q:'记录绝缘，写哪种？',o:['合格','80、82、79 MΩ'],a:1,e:'写数，下次才能比出变化。'},{q:'听到「滋滋」打火声，先干什么？',o:['打开盖子看看','停电再查'],a:1,e:'严禁带电开盖。'},{q:'下班了，还有一台设备挂着你的停电牌，怎么办？',o:['自己摘了走人','当面交代清楚，按矿上规矩交接','不管它'],a:1,e:'摘了别人会送电；不交代，没人知道。'}
],'mine_m7_quiz'); MB.pager($('pager'),7);
