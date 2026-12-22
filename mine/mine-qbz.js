/* QBZ-80/120 磁力启动器电路模型（第 8 课用）。线号照《QBZ-80 系列真空磁力启动开关新型控制装置设计与应用》里的原理图：
   4 —JDB— 3 —ZJ线圈— 6 —停止SB2— 1 —起动SB1— 5 —近远控K— 2 —短接片/远方停止— 9；KM2 跨 1、2 自保；
   KM 线圈：4 —整流桥— 7 —ZJ1— 9。电阻值是示意。页面和 node 测试共用。 */
(function(root){
const FAULTS = {
  fu:    {fix:['FU1'], say:'合上隔离手把，指示灯不亮，按起动没一点反应。', name:'熔断器 FU1 熔断',
          why:'FU1 断了，控制变压器没电，36V 出不来，整个控制回路都是死的。', how:'先查变压器和引线有没有短路，再换<b>同规格</b>熔芯。不能用铜丝代替。', pt:'FU1 两头：好的接近 0，断了显示 OL'},
  sb1:   {fix:['SB1'], say:'指示灯正常，按起动没反应，里面听不到吸合声。', name:'起动按钮 SB1 触点接触不好',
          why:'按下去触点没接上，1 到 5 不通，ZJ 线圈得不到电。', how:'打磨、调整触点，或换按钮。', pt:'1 和 5：按住起动应接近 0'},
  zjcoil:{fix:['ZJ','ZJ1'], say:'指示灯正常，按起动没反应，里面听不到吸合声。', name:'中间继电器 ZJ 线圈断线',
          why:'线圈断了，按钮按得再好 ZJ 也吸不上。', how:'换同型号（线圈 36V）中间继电器。', pt:'3 和 6：好的有几十欧，断了显示 OL'},
  link:  {fix:['LINK'], say:'指示灯正常，按起动没反应。昨天有人动过接线腔。', name:'2、9 之间的短接片松脱',
          why:'用本机按钮时，2 要接到 9 才能成回路。短接片一掉，电走不回去。', how:'把 2–9 短接片接牢。', pt:'2 和 9：用本机按钮时应接近 0'},
  leak:  {fix:['LOAD'], say:'保护器亮红灯（漏电闭锁），按起动没反应。', name:'负荷侧（电缆或电机）漏电',
          why:'保护器查到出线对地绝缘低，把 3、4 断开，不让送电。这是保护在正常干活。', how:'找出漏电的那段电缆、接线盒或电机，修好或换掉，再摇绝缘。<b>不能把 3、4 短接硬送。</b>', pt:'拆开负荷线，用摇表摇电缆和电机'},
  km2:   {fix:['KM2','KM'], say:'按住起动电机转，一松手就停。', name:'自保触点 KM2 接触不好',
          why:'松手后要靠 KM2 把 1、2 接住。它接不上，ZJ 就断电。', how:'调整、打磨辅助触点，或换辅助触点组。', pt:'1 和 2：用手把接触器压合时应接近 0'},
  kmcoil:{fix:['KM'], say:'按起动，里面有轻轻「嗒」一声，但接触器不吸，电机不转。', name:'接触器 KM 线圈烧断',
          why:'ZJ 吸了（轻的那一声），但接触器线圈断了，主触点合不上。', how:'换线圈或换接触器。换前看看是不是电压太低或卡住才烧的。', pt:'线圈两端 ＋、－：好的有十几欧，断了显示 OL'},
  zj1:   {fix:['ZJ1','ZJ'], say:'按起动，里面有轻轻「嗒」一声，但接触器不吸，电机不转。', name:'中间继电器触点 ZJ1 接触不好',
          why:'ZJ 吸了，可它的触点没接通，9 送不到 7，接触器线圈没电。', how:'修触点或换中间继电器。', pt:'9 和 7：用手把 ZJ 按下时应接近 0'},
  stuck: {fix:['ZJ','ZJ1'], say:'按停止停不下来！已经拉隔离手把停住了。', name:'中间继电器 ZJ 卡死，触点粘住',
          why:'停止按钮只断 ZJ 线圈。ZJ 卡住不放，ZJ1 一直通，接触器就一直吸着。', how:'换中间继电器。', pt:'9 和 7：没人按 ZJ 时应显示 OL，粘住了接近 0'}
};
function mk(o){ return Object.assign({pow:false, sb1:false, sb2:false, hZJ:false, hKM:false, zj:false, km:false, jdb:false, lock:false,
  fault:null, load:true, K:true, link:true, ext:[]}, o||{}); }
function tOK(S){ return S.pow && S.fault!=='fu'; }
/* 触点类边（近似 0 欧） */
function wires(S){
  const f = S.fault, zjIn = S.zj||S.hZJ, kmIn = S.km||S.hKM, e = [];
  if(S.jdb) e.push(['4','3']);
  if(!S.sb2) e.push(['6','1']);
  if(S.sb1 && f!=='sb1') e.push(['1','5']);
  if(S.K) e.push(['5','2']);
  if(kmIn && f!=='km2') e.push(['1','2']);
  if(S.link && f!=='link') e.push(['2','9']);
  if((zjIn && f!=='zj1') || f==='stuck') e.push(['9','7']);
  return e.concat(S.ext);
}
function reach(edges, s){
  const r = {}; r[s] = 1; let ch = true;
  while(ch){ ch = false; edges.forEach(function(e){ if(!!r[e[0]] !== !!r[e[1]]){ r[e[0]] = r[e[1]] = 1; ch = true; } }); }
  return r;
}
function step(S){
  for(let i=0;i<8;i++){
    const a = S.zj+','+S.km+','+S.jdb, on = tOK(S);
    if(!on){ S.jdb = S.lock = false; }
    else if(!S.km){ S.lock = S.fault==='leak' && S.load; S.jdb = !S.lock; }
    const R4 = reach(wires(S),'4'), R9 = reach(wires(S),'9');
    S.zj = !!(on && S.fault!=='zjcoil' && R4['3'] && R9['6']);
    const R = reach(wires(S),'9');
    S.km = !!(on && S.fault!=='kmcoil' && R['7']);
    if(a === S.zj+','+S.km+','+S.jdb) break;
  }
  return S;
}
/* 停电后量电阻：解电阻网络。返回欧姆，Infinity = OL */
function ohm(S, a, b){
  if(a===b) return 0;
  const E = wires(S).map(function(e){ return [e[0],e[1],0.1]; });
  if(S.fault!=='fu') E.push(['a1','x1',0.1]);
  E.push(['a2','x2',0.1], ['x1','x2',80], ['4','9',1]);
  if(S.fault!=='zjcoil') E.push(['3','6',45]);
  if(S.fault!=='kmcoil') E.push(['+','-',12]);
  const R = reach(E, a); if(!R[b]) return Infinity;
  const N = Object.keys(R).filter(function(n){ return n!==b; }), ix = {}; N.forEach(function(n,i){ ix[n]=i; });
  const n = N.length, M = N.map(function(){ return new Array(n+1).fill(0); });
  E.forEach(function(e){ if(!R[e[0]]) return; const g = 1/e[2], i = ix[e[0]], j = ix[e[1]];
    if(i!==undefined) M[i][i]+=g; if(j!==undefined) M[j][j]+=g;
    if(i!==undefined&&j!==undefined){ M[i][j]-=g; M[j][i]-=g; } });
  M[ix[a]][n] = 1;
  for(let c=0;c<n;c++){ let p=c; for(let r=c;r<n;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p=r;
    const t=M[c]; M[c]=M[p]; M[p]=t;
    for(let r=0;r<n;r++) if(r!==c){ const k=M[r][c]/M[c][c]; if(k) for(let q=c;q<=n;q++) M[r][q]-=k*M[c][q]; } }
  return M[ix[a]][n]/M[ix[a]][ix[a]];
}
root.QBZ = {FAULTS:FAULTS, mk:mk, step:step, wires:wires, reach:reach, ohm:ohm, tOK:tOK};
})(typeof window!=='undefined' ? window : module.exports);
