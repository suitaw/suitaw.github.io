/* QBZ 原理图（SVG）。QBZSCH(S, {live, marks:{red:节点, black:节点}, sel:零件}) → svg 内容字符串 */
(function(){
const OR = '#d9480f', BL = '#2257c9', K = '#1c1c1a';
window.QBZSCH = function(S, o){
  o = o||{}; const live = o.live, on = live && QBZ.tOK(S);
  const zj = S.zj||S.hZJ, km = S.km||S.hKM, E = QBZ.wires(S);
  let A = {}, B = {};
  if(on){ B = QBZ.reach(E,'9'); A = QBZ.reach(E,'4');
    if(A['3'] && !B['6'] && S.fault!=='zjcoil') Object.assign(A, QBZ.reach(E,'6'));
    if(!B['7'] && S.fault!=='kmcoil') A['7'] = 1; }
  const col = n => !on ? K : B[n] ? BL : A[n] ? OR : '#8a887d';
  let h = '';
  const W = (d,n,c) => { h += '<path d="'+d+'" fill="none" stroke="'+(c||col(n))+'" stroke-width="'+(on&&(A[n]||B[n])||c===OR?2.4:1.5)+'"/>'; };
  const tx = (x,y,t,a,c,s) => { h += '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'middle')+'" fill="'+(c||K)+'" style="font:'+(s||'11px')+' system-ui">'+t+'</text>'; };
  /* 横触点 x1→x2 */
  const ct = (x1,x2,y,closed,nc,n1,n2) => { W('M'+x1+' '+y+'H'+(x1+4),n1); W('M'+x2+' '+y+'H'+(x2-4),n2);
    W('M'+(x1+4)+' '+y+'L'+(x2-(closed?4:6))+' '+(closed?(nc?y+1:y):(nc?y+9:y-9)),n1); if(nc) W('M'+(x2-4)+' '+y+'v6',n2); };
  const vct = (x,y1,y2,closed,c1,c2) => { W('M'+x+' '+y1+'V'+(y1+4),0,c1); W('M'+x+' '+y2+'V'+(y2-4),0,c2); W('M'+x+' '+(y2-4)+'L'+(closed?x:x<12?x-6:x-9)+' '+(y1+4),0,c2); };
  const g = (k,f,x,y,w,ht) => { h += '<g data-part="'+k+'" style="cursor:pointer">'; f(); if(o.sel===k || (o.sel&&o.sel.indexOf&&typeof o.sel!=='string'&&o.sel.indexOf(k)>=0)) h += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+ht+'" fill="none" stroke="'+BL+'" stroke-width="2.5"/>'; h += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+ht+'" fill="transparent"/></g>'; };
  const L0 = live ? OR : K, L1 = live&&S.pow ? OR : K, L2 = live&&S.pow&&S.km ? OR : K, XS = [22,44,66];
  h += '<rect x="-44" width="404" height="412" fill="#f7f5ec"/>';
  /* 主回路 */
  XS.forEach((x,i)=>{ tx(x,14,'L'+(i+1)); W('M'+x+' 18V32',0,L0); });
  g('QS',()=>{ XS.forEach(x=>vct(x,32,56,S.pow,L0,L1)); tx(-41,42,'隔离开关','start',K,'10px'); tx(-41,54,'QS','start',K,'10px'); },-43,28,119,32);
  XS.forEach(x=>W('M'+x+' 56V196',0,L1));
  W('M66 76H122V118',0,L1); W('M44 92H90V158',0,L1); h += '<circle cx="66" cy="76" r="2.5"/><circle cx="44" cy="92" r="2.5"/>';
  const xo = live&&S.pow&&S.fault!=='fu' ? OR : K;
  g('FU1',()=>{ h += '<rect x="118" y="118" width="8" height="24" fill="#fff" stroke="'+K+'"/>'; W('M122 118V142',0,L1); tx(128,128,'保险','start',K,'9.5px'); tx(128,139,'FU1','start',K,'9.5px'); },112,108,38,44);
  g('FU2',()=>{ h += '<rect x="86" y="158" width="8" height="24" fill="#fff" stroke="'+K+'"/>'; W('M90 158V182',0,L1); tx(96,168,'保险','start',K,'9.5px'); tx(96,179,'FU2','start',K,'9.5px'); },80,148,38,44);
  W('M122 142V240',0,xo); W('M90 182V282H122',0,L1);
  g('TC',()=>{ let a='M122 240', b='M144 240'; for(let i=0;i<4;i++){ a+='a5 5.25 0 0 1 0 10.5'; b+='a5 5.25 0 0 0 0 10.5'; } W(a,0,xo); W(b,0,on?OR:K); W('M132 240V282M134 240V282',0,K); tx(140,296,'变压器 出36V','end',K,'9.5px'); },100,236,54,52);
  g('KM',()=>{ XS.forEach(x=>vct(x,196,222,km,L1,L2)); tx(-41,206,'主触点','start',K,'10px'); tx(-41,218,'KM','start',K,'10px'); W('M20 209H64',0,'#8a887d'); },-43,192,121,34);
  XS.forEach(x=>W('M'+x+' 222V330',0,L2));
  g('JDB',()=>{ h += '<rect x="12" y="240" width="64" height="20" fill="#fff" stroke="'+K+'"/>'; tx(44,254,'保护器JDB','middle',K,'10.5px'); },8,236,72,28);
  W('M12 250H8V268',0,K); vct(8,268,284,!km,K,K); W('M8 284V288',0,K); vct(8,288,304,!zj,K,K); W('M8 304V312H44',0,K); tx(-41,290,'查漏电线','start','#75746b','9px');
  g('LOAD',()=>{ h += '<circle cx="44" cy="352" r="20" fill="'+(S.km&&live?'#ffe7c2':'#fff')+'" stroke="'+K+'" stroke-width="1.5"/>'; W('M22 330L30 338M44 330V332M66 330L58 338',0,L2); tx(44,357,'M','middle',K,'700 14px'); tx(44,386,'电机'+(live?S.km?'：转':'：停':''),'middle',S.km&&live?OR:'#75746b'); },18,328,52,62);
  /* 控制回路 */
  W('M144 240H150V50H164','4'); W('M150 215H172','4'); W('M144 282V300H345V115','9');
  g('JDB2',()=>{ ct(164,196,50,!!S.jdb,false,'4','3'); tx(180,34,'保护器触点','middle',K,'10px'); },158,24,42,36);
  W('M196 50H212','3');
  g('ZJ',()=>{ h += '<rect x="212" y="40" width="26" height="20" fill="'+(S.zj&&live?'#ffd98a':'#fff')+'" stroke="'+K+'" stroke-width="1.5"/>'; tx(225,54,'ZJ','middle',K,'700 11px'); tx(225,73,'继电器线圈','middle',K,'10px'); },207,30,36,36);
  W('M238 50H256','6');
  g('SB2',()=>{ ct(256,292,50,!S.sb2,true,'6','1'); W('M274 46V34M268 34H280',0,K); tx(276,28,'停止按钮 SB2'); },250,16,48,46);
  W('M292 50H318V80H166V150H190M166 115H176','1');
  g('SB1',()=>{ ct(176,212,115,!!S.sb1,false,'1','5'); W('M194 104V94M188 94H200',0,K); tx(204,99,'起动按钮 SB1','start'); },170,82,48,42);
  W('M212 115H232','5');
  g('K',()=>{ ct(232,262,115,!!S.K,false,'5','2'); tx(247,133,S.K?'近控K':'远控K','middle',K,'10px'); },228,100,38,38);
  g('KM2',()=>{ ct(190,232,150,km,false,'1','2'); tx(211,170,'自保触点 KM2'); },172,137,78,40);
  W('M232 150H276V115H262M276 115H292','2');
  g('LINK',()=>{ ct(292,328,115,!!S.link&&S.fault!=='link'||(live&&S.link),false,'2','9'); tx(310,133,'短接片','middle',K,'10px'); },286,100,46,38);
  W('M328 115H345','9');
  g('BR',()=>{ h += '<rect x="172" y="202" width="34" height="26" fill="#fff" stroke="'+K+'"/>'; tx(189,219,'整流桥','middle',K,'10px'); },168,198,42,34);
  W('M206 215H250','7'); W('M180 228V245H170V262H186M198 228V245H232V262H218',0,S.km&&live?OR:K);
  g('KMC',()=>{ h += '<rect x="186" y="252" width="32" height="20" fill="'+(S.km&&live?'#ffd98a':'#fff')+'" stroke="'+K+'" stroke-width="1.5"/>'; tx(202,266,'KM','middle',K,'700 11px'); tx(202,286,'接触器线圈','middle',K,'10px'); },182,246,40,44);
  g('ZJ1',()=>{ ct(250,290,215,zj&&S.fault!=='zj1'||S.fault==='stuck',false,'7','9'); tx(272,235,'继电器触点 ZJ1'); },238,198,78,43);
  W('M290 215H345','9'); h += '<circle cx="345" cy="215" r="2.5"/><circle cx="150" cy="215" r="2.5"/>';
  /* 测点 */
  const P = {'4':[150,70],'3':[203,50],'6':[247,50],'1':[318,64],'5':[222,115],'2':[276,132],'9':[345,170],'7':[228,215],'+':[170,254],'-':[232,254],'a1':[122,106],'x1':[122,152],'a2':[90,140],'x2':[90,200]};
  Object.keys(P).forEach(n=>{ const p = P[n], big = !/^[ax]/.test(n); h += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(big?7.5:3.5)+'" fill="#fff" stroke="'+K+'"/>'; if(big) tx(p[0],p[1]+4,n==='-'?'−':n,'middle',K,'700 10.5px'); });
  const mk = o.marks||{}; [['red','#c0392b',-1],['black','#111',1]].forEach(q=>{ const p = P[mk[q[0]]]; if(p) h += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(q[2]<0?12:14.5)+'" fill="none" stroke="'+q[1]+'" stroke-width="3"/>'; });
  return h;
};
})();
