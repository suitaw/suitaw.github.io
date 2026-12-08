/* K3 联机（考官出题、实时看操作记录、收成绩单）。不同步 3D 画面，只传文字。
   考生：K3 首页点「联机：让别人考我」拿房间号；考官：打开 k3-exam.html 输房间号。
   房间号跟着网址 #k3r=xxxxxx 走，考生换盘、刷新都还在房间里。各盘页面在模块末尾调 K3NET.attach(...) 接上。 */
(function(){
  const BROKER = 'wss://broker.emqx.io:8084/mqtt';
  function MqttLite(url, clientId, onMsg, onState){
    const te = new TextEncoder(), td = new TextDecoder();
    const str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const pkt = (type, body) => { const out = [type]; let n = body.length; do { let d = n % 128; n = Math.floor(n/128); if (n) d |= 128; out.push(d); } while (n); return new Uint8Array([...out, ...body]); };
    let ws = null, ping = null, pid = 1, subs = [], closed = false, buf = new Uint8Array(0), retry = 1000;
    const api = {connected:false, publish, subscribe, close};
    function open(){
      ws = new WebSocket(url, ['mqtt']); ws.binaryType = 'arraybuffer';
      ws.onopen = () => { ws.send(pkt(0x10, [...str('MQTT'), 4, 0x02, 0, 60, ...str(clientId)])); };
      ws.onmessage = ev => { const a = new Uint8Array(ev.data), m = new Uint8Array(buf.length + a.length); m.set(buf); m.set(a, buf.length); buf = m; parse(); };
      ws.onclose = () => { api.connected = false; clearInterval(ping); onState && onState('closed'); if (!closed){ setTimeout(open, retry); retry = Math.min(retry*2, 15000); } };
      ws.onerror = () => { onState && onState('error'); };
    }
    function parse(){
      while (buf.length >= 2){
        let mul = 1, len = 0, i = 1, d;
        do { if (i >= buf.length) return; d = buf[i++]; len += (d & 127)*mul; mul *= 128; } while (d & 128);
        if (buf.length < i + len) return;
        const type = buf[0] >> 4, body = buf.slice(i, i + len); buf = buf.slice(i + len);
        if (type === 2){ if (body[1] === 0){ api.connected = true; retry = 1000; onState && onState('ok'); for (const t of subs) sendSub(t); ping = setInterval(() => ws.readyState === 1 && ws.send(new Uint8Array([0xC0, 0])), 30000); } else onState && onState('refused'); }
        else if (type === 3){ const tl = (body[0] << 8) | body[1]; onMsg && onMsg(td.decode(body.slice(2, 2 + tl)), td.decode(body.slice(2 + tl))); }
      }
    }
    function sendSub(t){ const id = pid++ & 0xffff || 1; ws.send(pkt(0x82, [id >> 8, id & 255, ...str(t), 0])); }
    function subscribe(t){ subs.push(t); if (api.connected) sendSub(t); }
    function publish(t, s){ if (!api.connected) return false; ws.send(pkt(0x30, [...str(t), ...te.encode(s)])); return true; }
    function close(){ closed = true; clearInterval(ping); try { ws.send(new Uint8Array([0xE0, 0])); ws.close(); } catch(e){} }
    open(); return api;
  }
  const hp = () => new URLSearchParams(location.hash.slice(1));
  const N = {role:null, room:null, cli:null, lastPeer:0, lat:null, page:null, liveT:0, liveS:'', dirtyF:true, onMsg:null, onState:null, pingT:0, hiT:0};
  const PAGE = location.pathname.split('/').pop() || 'index.html';
  function topic(s){ return 'suitaw-k3/' + N.room + '/' + s; }
  function send(o){ if (N.cli && N.cli.connected) N.cli.publish(topic(N.role === 'cand' ? 'c' : 'e'), JSON.stringify(o)); }
  function connect(role, room){
    N.role = role; N.room = room;
    if (N.cli) N.cli.close();
    N.cli = MqttLite(BROKER, 'k3' + role[0] + Math.random().toString(36).slice(2, 9), recv, st => { if (st === 'ok') send({t:'hi', role, page:PAGE, name:N.page && N.page.name}); N.onState && N.onState(st); pill(); });
    N.cli.subscribe(topic(role === 'cand' ? 'e' : 'c'));
    clearInterval(N.tm); N.tm = setInterval(tickNet, 500);
  }
  function tickNet(){
    const now = performance.now();
    if (now - N.hiT > 4000){ N.hiT = now; send({t:'hi', role:N.role, page:PAGE, name:N.page && N.page.name}); }
    if (now - N.pingT > 3000){ N.pingT = now; send({t:'ping', ts:now}); }
    if (N.role === 'cand' && N.page && (N.dirtyF || now - N.liveT > 5000) && now - N.liveT > 900){
      let d = null; try { d = N.page.live(); } catch(e){ d = {err:String(e).slice(0, 120)}; }
      const s = JSON.stringify(d); N.dirtyF = false;
      if (s !== N.liveS || now - N.liveT > 5000){ N.liveS = s; N.liveT = now; send({t:'live', page:PAGE, name:N.page.name, d}); }
    }
    pill();
  }
  function recv(tp, msg){
    let m; try { m = JSON.parse(msg); } catch(e){ return; }
    N.lastPeer = performance.now();
    if (m.t === 'ping'){ send({t:'pong', ts:m.ts}); return; }
    if (m.t === 'pong'){ const rtt = performance.now() - m.ts; if (rtt >= 0 && rtt < 20000) N.lat = N.lat === null ? rtt/2 : N.lat*0.6 + rtt/2*0.4; return; }
    if (N.role === 'cand'){
      if (m.t === 'assign'){
        if (m.page === PAGE && N.page){ toast('考官出题：' + (m.name || '') + '（考试模式）'); N.page.enter(); N.dirtyF = true; }
        else location.href = m.page + '?v=k3net#k3r=' + N.room + '&go=1';
      }
      else if (m.t === 'end'){ if (N.page){ toast('考官让你交卷'); N.page.submit(); } }
      else if (m.t === 'note'){ toast('考官：' + m.s); }
    }
    N.onMsg && N.onMsg(m);
  }
  /* 考生页右上角的小胶囊：房间号 + 考官在不在 */
  let pillEl = null;
  function pill(){
    if (N.role !== 'cand' || !N.page || !document.body) return;
    if (!pillEl){ pillEl = document.createElement('div'); pillEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 58px);z-index:60;background:rgba(20,24,30,.82);color:#fff;font:600 12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:999px;pointer-events:none;white-space:nowrap'; document.body.appendChild(pillEl); }
    const on = N.cli && N.cli.connected, peer = performance.now() - N.lastPeer < 10000;
    pillEl.innerHTML = '📡 房间 ' + N.room + ' · ' + (!on ? '<span style="color:#ffb4a8">连接中…</span>' : peer ? '<span style="color:#9be7b0">考官在线</span>' + (N.lat !== null ? ' · ' + (N.lat/1000).toFixed(2) + ' 秒' : '') : '<span style="color:#ffd27a">等考官</span>');
  }
  function toast(t){
    const el = document.createElement('div'); el.textContent = t;
    el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 92px);z-index:61;background:#1c6fd6;color:#fff;font:600 14px/1.4 system-ui,sans-serif;padding:9px 14px;border-radius:12px;max-width:86vw;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
  const strip = h => h.replace(/<button[\s\S]*?<\/button>/g, '');
  window.K3NET = {
    N, connect, send, toast, PAGE,
    newRoom(){ return String(100000 + Math.floor(Math.random()*900000)); },
    /* 盘页面接上：{name, enter(), submit(), live()} */
    attach(p){
      N.page = p; const q = hp(), room = q.get('k3r') || sessionStorage.getItem('k3r');
      if (!room) return;
      sessionStorage.setItem('k3r', room); connect('cand', room);
      if (q.get('go') === '1'){ try { history.replaceState(null, '', location.pathname + location.search + '#k3r=' + room); } catch(e){}
        setTimeout(() => { p.enter(); N.dirtyF = true; toast('考官出题：' + p.name + '（考试模式）'); }, 900); }
    },
    dirty(){ N.dirtyF = true; },
    sheet(html){ if (N.role !== 'cand') return; let d = null; try { d = N.page.live(); } catch(e){} send({t:'sheet', page:PAGE, name:N.page && N.page.name, html:strip(html || ''), d}); toast('成绩单已发给考官'); },
  };
})();
