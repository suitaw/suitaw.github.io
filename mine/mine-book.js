/* 矿山低压电工上岗课 · 课表 + 各页共用的小工具
   加新课：BOOK 里那一课写上 f（文件名），首页和翻页按钮都读这一份。
   出处标签：src('GB 16423-2020 6.7.1.4') 已核实；chk('…') = 需核实（没找到原文或只是我的建议）。 */
const BOOK = [
  {n:0,  t:'先认清你的岗位',        d:'地面还是井下，要什么证，第一周问什么', f:'m0.html'},
  {n:1,  t:'电是怎么送到井下的',    d:'变电所一级级往下送，拉一个闸看哪里停电', f:'m1.html'},
  {n:2,  t:'看懂供电系统图',        d:'认符号，拉开关看谁没电，读懂型号；等拿到矿上的图再换真的', f:'m2.html'},
  {n:3,  t:'停送电与倒闸操作',      d:'工作票、停电验电挂接地挂牌，送电反着来', f:'m3.html'},
  {n:4,  t:'接地',                  d:'看漏电走哪条路，接地线、打接地极、查 6 台设备', f:'m4.html'},
  {n:5,  t:'移动电缆',              d:'切开看、找出挂错的、测 5 根、做接头', f:'m5.html'},
  {n:6,  t:'你会碰到的设备',        d:'水泵、风机、提升机、电机车、铲运机的电气部分', f:'m6.html'},
  {n:7,  t:'巡检和交接班',          d:'找 8 处毛病，听声音，分轻重，怎么记录', f:'m7.html'},
  {n:8,  t:'排故障：磁力启动器',  d:'3D 实物认零件，看懂图，接远控，拿表笔找故障', f:'m8.html'},
  {n:10, t:'避灾与急救',            d:'戴自救器、往哪跑、救触电的人、跟节拍按压', f:'m10.html'},
  {n:11, t:'修接触器',              d:'3D 拆开看，拖表笔测 8 台找毛病，按顺序换一个新的', f:'m11.html'},
  {n:12, t:'馈电开关',              d:'3D 看哪里还有电，练送电、试漏电、开门检修，查谁漏电', f:'m12.html'},
  {n:13, t:'热继电器、按钮、中间继电器', d:'3D 看它怎么跳，剪线看停止为什么用常闭，测 8 个找毛病', f:'m13.html'},
  {n:14, t:'照明变压器和综保',      d:'选电压、接 36V 变压器、综保做试验、灯不亮找原因', f:'m14.html'},
  {n:15, t:'修电机',                d:'接线盒星形三角形，测 6 台，烘一台受潮的，换轴承', f:'m15.html'},
  {n:16, t:'潜水泵',                d:'切开看水怎么上来，把泵放好，查 7 台坏泵，换一台', f:'m16.html'},
  {n:17, t:'局扇',                  d:'看炮烟怎么排，装对位置，突然停了怎么办，查 6 台', f:'m17.html'},
  {n:18, t:'移配电点',              d:'选地方，12 步搬完，照号牌接线，一级一级送电', f:'m18.html'},
  {n:19, t:'掘进台车的电气部分',    d:'认部位，看懂指示灯，接电顺序，6 次报修', f:'m19.html'}
];

const MB = {
  src(s){ return '<span class="src">出处 · '+s+'</span>'; },
  chk(s){ return '<span class="src chk">需核实 · '+s+'</span>'; },

  /* 自测：qs = [{q, o:[...], a:正确下标, e:解释}] */
  quiz(el, qs, key){
    let st = {};
    try{ st = JSON.parse(localStorage.getItem(key)||'{}'); }catch(e){}
    function draw(){
      let ok = 0, done = 0;
      el.innerHTML = qs.map(function(x,i){
        const p = st[i];
        if(p!==undefined){ done++; if(p===x.a) ok++; }
        return '<div class="q"><div class="qq"><b>'+(i+1)+'.</b> '+x.q+'</div>'+
          x.o.map(function(o,j){
            let c = 'opt';
            if(p!==undefined){ if(j===x.a) c+=' right'; else if(j===p) c+=' wrong'; }
            return '<button class="'+c+'" data-i="'+i+'" data-j="'+j+'"'+(p!==undefined?' disabled':'')+'>'+o+'</button>';
          }).join('')+
          (p!==undefined ? '<div class="qe">'+(p===x.a?'✓ 对。':'✗ 不对。')+x.e+'</div>' : '')+
        '</div>';
      }).join('') +
      '<div class="qsum">做了 '+done+' / '+qs.length+' 题，对 '+ok+' 题'+
      (done ? ' <button class="btn sm" id="qreset">重做</button>' : '')+'</div>';
    }
    el.addEventListener('click', function(ev){
      const b = ev.target.closest('.opt');
      if(b){ st[b.dataset.i] = +b.dataset.j; localStorage.setItem(key, JSON.stringify(st)); draw(); return; }
      if(ev.target.id==='qreset'){ st = {}; localStorage.removeItem(key); draw(); }
    });
    draw();
  },

  /* 底部翻页 */
  pager(el, n){
    const live = BOOK.filter(function(b){ return b.f; });
    const i = live.findIndex(function(b){ return b.n===n; });
    const prev = live[i-1], next = live[i+1];
    el.innerHTML =
      (prev ? '<a href="'+prev.f+'">‹ 第 '+prev.n+' 课</a>' : '<a href="index.html">‹ 课表</a>') +
      (next ? '<a class="next" href="'+next.f+'">第 '+next.n+' 课 ›</a>' : '<a class="next" href="index.html">回课表 ›</a>');
  }
};
