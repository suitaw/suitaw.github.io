/* 矿山上岗课 · 「背给 AI 听」判分（豆包 / 火山方舟，OpenAI 兼容接口，网页直连，不走代理）
   key 只存在这台手机的浏览器里（轻混淆，不是加密），不上传到别处。
   node 也能跑（测试用）：MAI.grade(key, model, card, turns) → {hit:[], wrong:[], verdict, say, follow} */
const MAI = {
  URL: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
  MODEL: 'doubao-seed-2-1-lite-260915',

  sys: '你是矿山电工班的老班长，正在口头考一个刚拿低压电工证的新人背井下安全规矩。\n' +
    '判法：\n' +
    '1. 按给你的「要点」逐条看他说到没有。意思对就算对，不要求原话；口语、方言、错别字、语音输入的同音错字都要宽容。\n' +
    '2. 意思说反了（比如说「可以一个人干」）、说错了，记进 wrong，这一条不算对。顺序题顺序错了也算错。\n' +
    '3. 只按要点判，不要自己加要点，不要引用要点以外的规定和数字。\n' +
    '   每条要点单独判：说到哪条就把哪条的编号放进 hit，别因为别的地方有错就整题不给；say 里认可的要点，编号必须在 hit 里。\n' +
    '4. say：一两句话，像真人班长当面说话，先认可说对的，再点出漏了或错了什么，口语化，不超过 60 字，不要直接念出漏掉的答案。\n' +
    '5. follow：有漏掉的要点时，出一个引导性的追问，让他自己想起来（不能把答案说出来）；全对就给空字符串。\n' +
    '只输出一个 JSON 对象，不要别的文字：{"hit":[说对的要点编号],"wrong":["说错的原话和为什么错"],"verdict":"全对|部分对|不对","say":"…","follow":"…"}',

  prompt(card, turns){
    let u = '题目：' + card.q + '\n要点：\n' + card.pts.map(function(p,i){ return (i+1)+'. '+p; }).join('\n') + '\n\n';
    u += '下面是考试过程（新人的回答可能分几次说，合起来判，前面说过的算数）：\n';
    turns.forEach(function(t){ u += (t.who==='me' ? '新人：' : '班长追问：') + t.text + '\n'; });
    return u;
  },

  parse(text, n){
    const m = text.match(/\{[\s\S]*\}/);
    if(!m) throw new Error('AI 没按格式回答：' + text.slice(0,80));
    const o = JSON.parse(m[0]);
    o.hit = (o.hit||[]).map(Number).filter(function(i){ return i>=1 && i<=n; });
    o.hit = o.hit.filter(function(v,i,a){ return a.indexOf(v)===i; });
    o.wrong = o.wrong || [];
    o.say = o.say || ''; o.follow = o.follow || '';
    /* 以要点数为准自己算结论，不全信模型写的 verdict */
    o.verdict = (o.hit.length===n && !o.wrong.length) ? '全对' : (o.hit.length ? '部分对' : '不对');
    if(o.verdict==='全对') o.follow = '';
    return o;
  },

  async grade(key, model, card, turns){
    const body = {model: model || MAI.MODEL, max_tokens: 600, temperature: 0.2, reasoning_effort: 'minimal',
      messages: [{role:'system', content: MAI.sys}, {role:'user', content: MAI.prompt(card, turns)}]};
    let r;
    try{
      r = await fetch(MAI.URL, {method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+key}, body: JSON.stringify(body)});
    }catch(e){ throw new Error('连不上豆包：检查网络（豆包不用开 VPN）'); }
    const d = await r.json().catch(function(){ return {}; });
    if(!r.ok || d.error){
      const msg = (d.error && d.error.message) || ('HTTP ' + r.status);
      if(r.status===401) throw new Error('key 不对或过期了：' + msg);
      throw new Error(msg);
    }
    const text = ((d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || '').trim();
    return MAI.parse(text, card.pts.length);
  },

  /* key 轻混淆存储（防肉眼直读，不是加密） */
  _x(s){ const k='mine2026'; let o=''; for(let i=0;i<s.length;i++) o+=String.fromCharCode(s.charCodeAt(i)^k.charCodeAt(i%k.length)); return o; },
  saveKey(k){ if(k) localStorage.setItem('mine_ark', btoa(unescape(encodeURIComponent(MAI._x(k))))); else localStorage.removeItem('mine_ark'); },
  loadKey(){ const s = localStorage.getItem('mine_ark'); if(!s) return ''; try{ return MAI._x(decodeURIComponent(escape(atob(s)))); }catch(e){ return ''; } }
};
if(typeof module!=='undefined') module.exports = MAI;
