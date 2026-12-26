/* 磁力启动器的声音（第 8 课「上手按」用），全部现场合成，不用音频文件。
   一次性：qs(合/分) blocked() door(开/关) btn(按/弹) zj(吸/放) km(吸/放)；持续：hum(变压器) motor(电机) quiet(全停) */
const SFX = (()=>{
let C = null, out, nb, on = true, H = null, M = null;
function up(){ if(!C){ C = new (window.AudioContext||window.webkitAudioContext)(); out = C.createGain(); out.gain.value = on?.9:0; out.connect(C.createDynamicsCompressor()).connect(C.destination);
    nb = C.createBuffer(1, C.sampleRate*2, C.sampleRate); const d = nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
  if(C.state==='suspended') C.resume(); return C.currentTime+.005; }
function noise(t, dur, f, q, vol, type){ const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = nb; b.type = type||'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t+dur+.02); }
function tone(t, f, dur, vol, f2){ const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+.002); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g).connect(out); o.start(t); o.stop(t+dur+.02); }
function osc(type, f, to){ const o = C.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o; }
function gain(v, to){ const g = C.createGain(); g.gain.value = v; g.connect(to); return g; }
const go = (p,v,t,tau)=>p.setTargetAtTime(v,t,tau);
const safe = f=>(...a)=>{ try{ f(...a); }catch(e){ console.warn('声音', e); } };
return {
  qs:safe(b=>{ const t = up(); noise(t,.17,650,.8,.14); noise(t+.16,.07,1700,1,b?.9:.7); tone(t+.16,b?95:80,.26,.8,48); noise(t+.16,.3,320,1,.6,'lowpass'); }),
  blocked:safe(()=>{ const t = up(); noise(t,.05,900,1,.6); tone(t,130,.1,.5,80); }),
  door:safe(b=>{ const t = up(); if(b){ noise(t,.05,1800,1,.5); noise(t+.06,.4,420,1.2,.16); } else { noise(t,.3,380,1.2,.14); noise(t+.3,.09,900,1,.8); tone(t+.3,85,.3,.8,45); } }),
  btn:safe(d=>{ const t = up(); noise(t,.014,d?3000:4200,2,.5); tone(t,d?1300:1900,.025,.12); }),
  zj:safe(b=>{ const t = up(); noise(t,.012,b?4600:3600,2,.7); tone(t,b?2400:1900,.02,.15); }),
  km:safe((b, wait)=>{ const t = up()+(wait||0), v = b?1:.6; noise(t,.05,1500,.8,1.2*v); tone(t,b?125:100,.18,.9*v,58); noise(t,.24,260,1,.7*v,'lowpass'); [2150,3380,5020].forEach((f,i)=>tone(t,f,.2-.05*i,.06*v)); }),
  hum:safe(b=>{ const t = up(); if(!H){ if(!b) return; H = gain(0,out); osc('sine',100,H); osc('triangle',200,gain(.35,H)); } H.gain.cancelScheduledValues(t); go(H.gain, b?.035:0, t, .03); }),
  /* 电磁嗡声：一断电就没；风扇和转子声：慢慢升、慢慢降 */
  motor:safe((b, wait)=>{ const t = up()+(wait||0);
    if(!M){ if(!b) return; const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; M = {h:gain(0,out), f:gain(0,out), w:gain(0,out)}; lp.connect(M.h); osc('sawtooth',100,lp); osc('sine',200,gain(.4,lp));
      M.b = C.createBiquadFilter(); M.b.type = 'bandpass'; M.b.frequency.value = 130; M.b.Q.value = .8; M.b.connect(M.f); const s = C.createBufferSource(); s.buffer = nb; s.loop = true; s.connect(M.b); s.start(); M.o = osc('triangle',60,M.w); }
    [M.h.gain,M.f.gain,M.w.gain,M.b.frequency,M.o.frequency].forEach(p=>p.cancelScheduledValues(t));
    if(b){ go(M.h.gain,.34,t,.03); go(M.h.gain,.15,t+.7,.25); go(M.f.gain,.4,t,.6); go(M.b.frequency,760,t,.6); go(M.w.gain,.05,t,.6); go(M.o.frequency,590,t,.6); }
    else { go(M.h.gain,0,t,.02); go(M.f.gain,0,t,1.1); go(M.b.frequency,130,t,1.1); go(M.w.gain,0,t,1.1); go(M.o.frequency,60,t,1.1); } }),
  quiet:safe(()=>{ if(!C) return; const t = C.currentTime; [H&&H.gain,M&&M.h.gain,M&&M.f.gain,M&&M.w.gain].forEach(p=>{ if(p){ p.cancelScheduledValues(t); go(p,0,t,.05); } }); }),
  mute:b=>{ on = !b; if(C) out.gain.value = on?.9:0; }, on:()=>on,
  pause:b=>{ if(C) b ? C.suspend() : C.resume(); }
};
})();
if(typeof window!=='undefined') window.SFX = SFX;
