/* 电工站 · App 式底部导航栏（2026-12-06，他要「做成 App 的界面」，选了「底部导航栏 + 能装桌面」）
   五个入口：首页 / 全书 / 题库 / 实操 / 速查。当前在哪一类，那一格是墨色。

   用法：<script src="elec-appbar.js" defer></script>（子目录里写 ../elec-appbar.js，链接会自己按脚本位置算）
   页面自己已经有吸底栏的（第 0 课 .dock、题库 .nav、K3 入口 .tabbar、速查 nav），
   在 script 上写 data-lift="选择器"：那条栏会被抬到导航栏上面，叠成两层，不互相盖。

   **3D 考场、接线训练器、正反转这些全屏工具页不挂**——它们底下有自己的操作条，
   相当于 App 里「点进去的二级页」，二级页本来就不显示底部导航，用手机返回键回来。

   别用 <nav> 标签：速查页（kaoqian.html）有一条 `nav{position:fixed}` 的全局规则，会套到这里来。 */
(function(){
'use strict';
const me = document.currentScript;
const BASE = me ? me.src.replace(/[^\/]*$/, '') : '';
const LIFT = me ? (me.getAttribute('data-lift') || '') : '';

/* 图标：24 格线框，跟 elec-icons.js 同一种笔画粗细；这里不依赖它（题库、速查页没引它） */
const IC = {
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  book:'<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v14h-7"/>',
  quiz:'<rect x="4" y="3" width="16" height="18"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  wire:'<rect x="3" y="4" width="18" height="16"/><circle cx="8" cy="9" r="1.6"/><circle cx="16" cy="15" r="1.6"/><path d="M9.5 9H13v6h1.5"/>',
  bolt:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'
};
const TABS = [
  ['home','首页','index.html', /\/electrician\/(index\.html)?$/],
  ['book','全书','book.html',  /\/(book|c\d[\w-]*|circuit-basics|magnet-field|lab-circuit|parts)\.html$/],
  ['quiz','题库','quiz/quiz.html', /\/quiz\//],
  ['wire','实操','k3-3d.html', /\/(k3-3d|schema-to-wire|lighting-wire|three-phase)\.html$/],
  ['bolt','速查','kaoqian.html', /\/(kaoqian|subei)\.html$/]
];

const CSS = `
:root{--ab-h:calc(58px + env(safe-area-inset-bottom))}
.eab{position:fixed;left:0;right:0;bottom:0;z-index:70;display:flex;
  height:var(--ab-h);padding-bottom:env(safe-area-inset-bottom);
  background:var(--bg,#f2f0e3);border-top:1px solid var(--line,#1c1c1a)}
.eab a{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:3px;text-decoration:none;color:var(--tx3,var(--sub,#75746b));font-size:.68rem;letter-spacing:.04em;
  position:relative;-webkit-tap-highlight-color:transparent}
.eab a svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;
  stroke-linecap:square;stroke-linejoin:miter}
.eab a.on{color:var(--tx,var(--ink,#0a0a0a));font-weight:700}
.eab a.on::before{content:'';position:absolute;top:-1px;left:22%;right:22%;height:3px;background:currentColor}
.eab a:active{background:var(--card2,rgba(0,0,0,.05))}
body.has-eab{padding-bottom:calc(var(--ab-h) + var(--eab-lift,0px) + 14px) !important}
`;

function mount(){
  if(document.querySelector('.eab')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const path = location.pathname;
  const bar = document.createElement('div');
  bar.className = 'eab'; bar.setAttribute('role','navigation'); bar.setAttribute('aria-label','主导航');
  bar.innerHTML = TABS.map(function(t){
    const on = t[3].test(path) || (t[0]==='home' && /\/electrician\/$/.test(path));
    return '<a href="'+BASE+t[2]+'"'+(on?' class="on" aria-current="page"':'')+'>'+
      '<svg viewBox="0 0 24 24">'+IC[t[0]]+'</svg><span>'+t[1]+'</span></a>';
  }).join('');
  document.body.appendChild(bar);
  document.body.classList.add('has-eab');

  /* 页面自己的吸底栏：抬到导航栏上面 */
  if(LIFT){
    const el = document.querySelector(LIFT);
    if(el){
      el.style.bottom = 'var(--ab-h)';
      el.style.paddingBottom = '0';
      const h = function(){ document.body.style.setProperty('--eab-lift', el.offsetHeight+'px'); };
      h(); window.addEventListener('resize', h);
    }
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
})();
