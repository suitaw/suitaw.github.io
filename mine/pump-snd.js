/* 潜水泵的声音（第 16 课）：全部现场合成，不是现场录音。
   PSND.set(kind) kind：off run rev clog phase jam air bearing；water(0~1) 出水声；clunk() 跳闸；tick() 盘叶轮的咔嗒；mute(b) */
window.PSND = (function(){
'use strict';
let C = null, N = null, on = true, cur = 'off', wt = 0;
/*        电磁嗡 嗡音色  风声  风频  转子音 转子频 抖深 抖速 咔啦 */
const K = {off:[0,300,0,120,0,60,0,3,0], run:[.16,420,.26,620,.045,290,.04,3,0], rev:[.15,420,.23,560,.045,290,.04,3,0], clog:[.17,260,.13,260,.03,284,.12,1.6,0], phase:[.62,900,0,120,0,60,.22,9,0], jam:[.75,1200,0,120,0,60,.1,14,0], air:[.12,420,.34,900,.045,296,.75,1.15,0], bearing:[.18,480,.2,620,.04,286,.25,7,.9]};
function noise(c){ const b = c.createBuffer(1,c.sampleRate*3,c.sampleRate), d = b.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; return b; }
function build(c){ const n = {out:c.createGain(),mod:c.createGain()}, G = function(v,to){ const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, B = function(t,f,q,to){ const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }, O = function(t,f,to){ const o = c.createOscillator(); o.type = t; o.frequency.value = f; o.connect(to); o.start(); return o; }, S = function(buf,to){ const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(to); s.start(); return s; };
  n.out.gain.value = .9; n.out.connect(c.createDynamicsCompressor()).connect(c.destination); const nb = n.nb = noise(c); n.mod.connect(n.out);
  n.hum = G(0,n.mod); n.hlp = B('lowpass',400,.8,n.hum); O('sawtooth',100,n.hlp); O('sawtooth',50,G(.25,n.hlp)); O('sine',200,G(.5,n.hlp)); O('square',300,G(.12,n.hlp));
  n.air = G(0,n.mod); n.abp = B('bandpass',300,.7,n.air); S(nb,n.abp); n.rot = G(0,n.mod); n.ro = O('triangle',60,n.rot);
  n.lfo = O('sine',3,n.dep = G(0,n.mod.gain));
  /* 轴承：一转里有固定几下响，再加点不规律 */
  const L = c.createBuffer(1,c.sampleRate*2,c.sampleRate), d = L.getChannelData(0); for(let t=.01;t<1.95;t += .043+Math.random()*.012){ const a = .35+Math.random()*.65, i0 = t*c.sampleRate|0; for(let i=0;i<c.sampleRate*.018&&i0+i<d.length;i++) d[i0+i] += a*Math.exp(-i/(c.sampleRate*.0035))*(Math.sin(i*.31)*.6+Math.random()*.8-.4); } n.brg = G(0,n.out); S(L,B('bandpass',2300,.7,n.brg));
  n.wat = G(0,n.out); S(nb,B('highpass',900,.3,B('lowpass',5200,.3,n.wat))); return n; }
function apply(c,n,k,t){ const v = K[k]||K.off, up = k==='off'?.7:.35, go = function(p,x,u){ p.cancelScheduledValues(t); p.setTargetAtTime(x,t,u); }; go(n.hum.gain,v[0],k==='off'?.03:.04); go(n.hlp.frequency,v[1],.05); go(n.air.gain,v[2],up); go(n.abp.frequency,v[3],up); go(n.rot.gain,v[4],up); go(n.ro.frequency,v[5],up); go(n.dep.gain,v[6],.1); go(n.lfo.frequency,v[7],.05); go(n.brg.gain,v[8],k==='off'?.25:.4); }
function up(){ if(!C){ C = new (window.AudioContext||window.webkitAudioContext)(); N = build(C); N.out.gain.value = on?.9:0; } if(C.state==='suspended') C.resume(); return C.currentTime+.005; }
const safe = function(f){ return function(a){ try{ f(a); }catch(e){ console.warn('声音',e); } }; };
function hit(t,f,q,v,l){ const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = N.nb; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+l); s.connect(b).connect(g).connect(N.out); s.start(t,Math.random()); s.stop(t+l+.02); }
document.addEventListener('visibilitychange',function(){ if(C) document.hidden ? C.suspend() : C.resume(); });
return { set:safe(function(k){ if(k===cur){ if(C&&k!=='off') up(); return; } if(k==='off'&&!C){ cur = k; return; } const t = up(); cur = k; apply(C,N,k,t); }), water:safe(function(v){ if(v===wt||(!v&&!C)) return; const t = up(); wt = v; N.wat.gain.setTargetAtTime(v*.16,t,.4); }),
  clunk:safe(function(){ const t = up(); hit(t,1500,.8,1.3,.06); hit(t,240,1,1.2,.26); hit(t+.03,3200,3,.25,.12); }), tick:safe(function(b){ const t = up(); for(let i=0;i<(b?1:9);i++) hit(t+i*.11+(i%3)*.018,b?300:2300,b?1:2.5,b?1.6:.5,b?.16:.03); }),
  mute:function(b){ on = !b; if(N) N.out.gain.value = on?.9:0; }, on:function(){ return on; }, kind:function(){ return cur; }, _build:build, _apply:apply, K:K };
})();
