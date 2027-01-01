// ==UserScript==
// @name         网页个人美化（多功能）
// @description  大叔个人自用网页美化脚本（字体美化 / MacType 已增补 emoji 兜底、表单跟换、深度替换、标点压缩、字号缩放）
// @author       江小白
// @version      14
// @match        *://*/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @noframes
// @run-at       document-start
// @namespace    https://greasyfork.org/users/694396
// ==/UserScript==

(function () {
  'use strict';

  var W = window, D = document;
  var IS_HTML = (function () { try { var ct = D.contentType; return !ct || String(ct).toLowerCase() === 'text/html'; } catch { return true; } })();
  var _de = D.documentElement, _body = null, _head = null;
  function docEl() { return _de || (_de = D.documentElement); }
  function bodyEl() { if (!_body || !_body.isConnected) _body = D.body; return _body; }
  function headEl() { if (!_head || !_head.isConnected) _head = D.head; return _head; }
  function mountEl() { return bodyEl() || docEl(); }
  function cssRoot() { return headEl() || docEl(); }
  if (W.__jxbWB || (docEl() && docEl().hasAttribute('data-jxb-wb'))) return;
  try { Object.defineProperty(W, '__jxbWB', { value: 1, writable: false, configurable: false }); } catch { W.__jxbWB = 1; }
  if (docEl()) { try { docEl().setAttribute('data-jxb-wb', ''); } catch {} }
  if (W.top !== W.self) return;

  var KEY = '功能配置', KEY_F = '功能配置-字体', HOST = location.host || '__local__', EYE_DEF = '#ffe7b3';
  var mtFl = null;
  var idle = W.requestIdleCallback
    ? function (f) { W.requestIdleCallback(f, { timeout: 400 }); }
    : function (f) { setTimeout(f, 16); };
  var soon = function (f) { setTimeout(f, 0); };
  var raf = function (f) { return requestAnimationFrame(f); };
  function cssReady() {
    if (D.readyState !== 'loading') return true;
    try {
      var ls = D.querySelectorAll('link[rel~="stylesheet"]'), q;
      for (q = 0; q < ls.length && q < 8; q++) if (!ls[q].sheet) return false;
    } catch {}
    return true;
  }
  var noop = function () {};
  function hidTab() { return D.visibilityState === 'hidden'; }
  var pfT = 0, scT = 0;
  function pfBusy() { return Date.now() < pfT; }
  function pfWait(f, d) { return setTimeout(f, d || 130); }
  function pfNeed() { return fWant() && (fPend.length > 0 || fRun === 1 || fFlushT !== 0 || vhQT !== 0); }
  function scBusy(ms) { return Date.now() - scT < (ms || 150); }
  try {
    W.addEventListener('scroll', function () {
      var n = Date.now();
      scT = n;
      if (n > pfT && pfNeed()) pfT = n + 150;
    }, { passive: true, capture: true });
  } catch {}

  function el(tag, cls, txt, id) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (id) e.id = id;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function once(t, ty, fn) {
    if (ty === 'DOMContentLoaded' && t === D && D.readyState !== 'loading') { try { fn(); } catch {} return; }
    if (ty === 'load' && t === W && D.readyState === 'complete') { try { fn(); } catch {} return; }
    t.addEventListener(ty, fn, { once: true });
  }

  var BAR_CSS = '#jxb-bar{position:fixed;top:0;left:0;width:100%;height:3px;z-index:2147483646;pointer-events:none;opacity:0;transform:scaleX(.04);transform-origin:0 50%;transition:opacity .4s,transform .3s}'
    + '#jxb-bar.on{opacity:1;animation:jwt 9s cubic-bezier(.1,.6,.2,1) forwards}'
    + '#jxb-bar i{position:absolute;inset:0;background:linear-gradient(90deg,#8b5cf6,#ec4899,#f59e0b);box-shadow:0 0 8px rgba(139,92,246,.6)}'
    + '@keyframes jwt{0%{transform:scaleX(.04)}12%{transform:scaleX(.32)}35%{transform:scaleX(.62)}60%{transform:scaleX(.82)}100%{transform:scaleX(.94)}}';

  var AD_INV = 'filter:invert(1) hue-rotate(180deg)!important';
  var AD_ELEM = 'img,video,canvas,iframe,embed,object,svg image,'
    + 'body [background],body [style*="url(" i]';
  var AD_CSS = 'html.jb-inv{background:#000!important}'
    + 'html.jb-inv.jb-open{background:#fff!important}'
    + 'html.jb-inv{display:block!important}'
    + 'html.jb-inv body{' + AD_INV + '}'
    + 'html.jb-inv :is(' + AD_ELEM + '){' + AD_INV + '}'
    + 'html.jb-inv.jb-inv img[alt*="公式"],html.jb-inv.jb-inv img[src*="latex"],html.jb-inv.jb-inv img[src*="mathtex"],'
    + 'html.jb-inv.jb-inv .katex img,html.jb-inv.jb-inv mjx-container img{filter:none!important}'
    + 'html.jb-inv.jb-inv :-webkit-full-screen,html.jb-inv.jb-inv :-webkit-full-screen *,'
    + 'html.jb-inv.jb-inv :fullscreen,html.jb-inv.jb-inv :fullscreen *{filter:none!important}'
    + 'html.jb-inv{--jxb-sb:#3d434e;--jxb-sbi:none;--jxb-sbh:#596170;--jxb-sba:#4f8a56}'
    + 'html.jb-inv.jb-inv::-webkit-scrollbar,html.jb-inv.jb-inv ::-webkit-scrollbar{background:#14161a!important}'
    + 'html.jb-inv.jb-inv::-webkit-scrollbar-thumb,html.jb-inv.jb-inv ::-webkit-scrollbar-thumb{background-color:#3d434e!important;background-image:none!important;border-radius:8px!important}'
    + 'html.jb-inv.jb-inv::-webkit-scrollbar-thumb:hover,html.jb-inv.jb-inv ::-webkit-scrollbar-thumb:hover{background-color:#596170!important}'
    + '@supports (-moz-appearance:none){html.jb-inv{scrollbar-color:#3d434e #14161a!important}}';

  var BASE_CSS = 'html.jb-open{filter:none!important}html.jb-open body{filter:none!important}'
    + 'html.jb-open.jb-open :is(' + AD_ELEM + '){filter:none!important}';
  var INV_SB_X = 'html.jb-inv.jb-inv.jb-sbsmart::-webkit-scrollbar-thumb,html.jb-inv.jb-inv.jb-sbcss::-webkit-scrollbar-thumb'
    + '{background-color:transparent!important;background-image:none!important;border-radius:10px!important}'
    + 'html.jb-inv.jb-inv.jb-sbsmart.jb-sbhot::-webkit-scrollbar-thumb{background-color:#3d434e!important;background-image:none!important}'
    + 'html.jb-inv.jb-inv.jb-sbsmart.jb-sbhot::-webkit-scrollbar-thumb:hover{background-color:#596170!important;background-image:none!important}'
    + 'html.jb-inv.jb-inv.jb-sbcss::-webkit-scrollbar-thumb:hover{background-color:#3d434e!important;background-image:none!important}'
    + 'html.jb-inv.jb-inv.jb-sbcss::-webkit-scrollbar-thumb:active{background-color:#4f8a56!important;background-image:none!important}';
  var SB_W = 'html[data-jxb-wb]::-webkit-scrollbar,html[data-jxb-wb] ::-webkit-scrollbar';
  var SB_B = 'html[data-jxb-wb]::-webkit-scrollbar-button,html[data-jxb-wb] ::-webkit-scrollbar-button,html[data-jxb-wb]::-webkit-scrollbar-corner,html[data-jxb-wb] ::-webkit-scrollbar-corner,html[data-jxb-wb]::-webkit-resizer,html[data-jxb-wb] ::-webkit-resizer';
  var SB_T = 'html[data-jxb-wb]::-webkit-scrollbar-track,html[data-jxb-wb] ::-webkit-scrollbar-track,html[data-jxb-wb]::-webkit-scrollbar-track-piece,html[data-jxb-wb] ::-webkit-scrollbar-track-piece';
  var SB_H = 'html[data-jxb-wb]::-webkit-scrollbar-thumb,html[data-jxb-wb] ::-webkit-scrollbar-thumb';
  var SB_HZ = 'html[data-jxb-wb]::-webkit-scrollbar-thumb:horizontal,html[data-jxb-wb] ::-webkit-scrollbar-thumb:horizontal';
  var SB_HH = 'html[data-jxb-wb]::-webkit-scrollbar-thumb:hover,html[data-jxb-wb] ::-webkit-scrollbar-thumb:hover';
  var SB_HA = 'html[data-jxb-wb]::-webkit-scrollbar-thumb:active,html[data-jxb-wb] ::-webkit-scrollbar-thumb:active';
  var SS_W = 'html.jb-sbsmart::-webkit-scrollbar,html.jb-sbsmart ::-webkit-scrollbar';
  var SS_B = 'html.jb-sbsmart::-webkit-scrollbar-button,html.jb-sbsmart ::-webkit-scrollbar-button,html.jb-sbsmart::-webkit-scrollbar-corner,html.jb-sbsmart ::-webkit-scrollbar-corner,html.jb-sbsmart::-webkit-resizer,html.jb-sbsmart ::-webkit-resizer';
  var SS_T = 'html.jb-sbsmart::-webkit-scrollbar-track,html.jb-sbsmart ::-webkit-scrollbar-track,html.jb-sbsmart::-webkit-scrollbar-track-piece,html.jb-sbsmart ::-webkit-scrollbar-track-piece';
  var SS_H = 'html.jb-sbsmart::-webkit-scrollbar-thumb,html.jb-sbsmart ::-webkit-scrollbar-thumb';
  var SS_HO = 'html.jb-sbsmart.jb-sbhot::-webkit-scrollbar-thumb,html.jb-sbsmart.jb-sbhot ::-webkit-scrollbar-thumb';
  var SS_HOH = 'html.jb-sbsmart.jb-sbhot::-webkit-scrollbar-thumb:hover,html.jb-sbsmart.jb-sbhot ::-webkit-scrollbar-thumb:hover';
  var SS_HOA = 'html.jb-sbsmart.jb-sbhot::-webkit-scrollbar-thumb:active,html.jb-sbsmart.jb-sbhot ::-webkit-scrollbar-thumb:active';
  var SC_W = 'html.jb-sbcss::-webkit-scrollbar,html.jb-sbcss ::-webkit-scrollbar';
  var SC_B = 'html.jb-sbcss::-webkit-scrollbar-button,html.jb-sbcss ::-webkit-scrollbar-button,html.jb-sbcss::-webkit-scrollbar-corner,html.jb-sbcss ::-webkit-scrollbar-corner,html.jb-sbcss::-webkit-resizer,html.jb-sbcss ::-webkit-resizer';
  var SC_T = 'html.jb-sbcss::-webkit-scrollbar-track,html.jb-sbcss ::-webkit-scrollbar-track,html.jb-sbcss::-webkit-scrollbar-track-piece,html.jb-sbcss ::-webkit-scrollbar-track-piece';
  var SC_H = 'html.jb-sbcss::-webkit-scrollbar-thumb,html.jb-sbcss ::-webkit-scrollbar-thumb';
  var SC_HH = 'html.jb-sbcss::-webkit-scrollbar-thumb:hover,html.jb-sbcss ::-webkit-scrollbar-thumb:hover';
  var SC_HA = 'html.jb-sbcss::-webkit-scrollbar-thumb:active,html.jb-sbcss ::-webkit-scrollbar-thumb:active';
  var SB_GRAD = '-webkit-linear-gradient(45deg,rgba(255,93,143,1) 25%,transparent 25%,transparent 50%,rgba(255,93,143,1) 50%,rgba(255,93,143,1) 75%,transparent 75%,transparent)';
  var EMOJI_FF = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Segoe UI Symbol","Android Emoji","EmojiSymbols","Twemoji Mozilla"';
  var FF_SERIF = 'Georgia,"PingFang SC","Microsoft YaHei","Times New Roman",serif';
  var FORM_FF = 'input:not([type=button]):not([type=submit]):not([type=reset]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=image]),textarea,select,option,optgroup';
  var F_ICLS = '[class*="ico" i],[class*="fa-" i],[class*="glyph" i],[class*="emoji" i],[class*="sym" i],'
    + '[class*="awesome" i],[class*="material" i],[class*="remix" i],[class*="lucide" i],[class*="tabler" i],'
    + '[class*="feather" i],[class*="themify" i],[class*="fontello" i],[class*="entypo" i],'
    + '[class*="wingding" i],[class*="dingbat" i],'
    + '[class^="bi-"],[class*=" bi-"],[class^="wi-"],[class*=" wi-"]';
  var F_SAFE = ',[class*="vjs-" i],.katex,.katex *,.MathJax,.MathJax *,.MathJax_Preview,'
    + 'mjx-container,mjx-container *,[class*="watermark" i],.textLayer,.textLayer *';
  var F_NOSEL = 'i,em,code,pre,kbd,samp,tt,var,textarea,input,select,option,optgroup,button,'
    + 'img,svg,path,use,canvas,video,audio,iframe,embed,object,br,hr,script,style,noscript,template,tspan,'
    + '[data-jxb-ic],[contenteditable="true"],[contenteditable=""],' + F_ICLS + F_SAFE;
  var F_RST = 'html[data-jxb-wb] body :is(pre,code,kbd,samp,tt,var,textarea,button,select,option,optgroup,[data-jxb-ic]) *';
  var UI_RST_SEL = '#jxb-ov,#jxb-ov *,#jxb-menu,#jxb-menu *,#jxb-toast,#jxb-toast *,#jxb-bar,#jxb-bar *,#jxb-eye-pop,#jxb-eye-pop *,#jxb-eye-mix,#jxb-eye-mix *,#jxb-tm-pop,#jxb-tm-pop *:not(.jb-tm-pv)';
  var UI_FONT_RST = UI_RST_SEL + '{font-family:"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif!important}';
  var CODE_SEL = ':is(pre,code,kbd,samp,tt),:is(pre,code,kbd,samp,tt) *,:is(.ace_editor *,.monaco-editor *,.cm-editor *,.CodeMirror *,.blob-code,.blob-code *,.react-code-text,.react-code-text *)';
  var codeSig = '', codeTxt = '';
  function codeCss(p) {
    var sig = (cfg && cfg.mtLiga === true ? 1 : 0) + '';
    if (codeSig !== sig) {
      var feat = cfg && cfg.mtLiga === true ? '"calt" 1,"liga" 1,"tnum","zero"' : '"liga" 0,"calt" 0,"tnum","zero"';
      codeTxt = CODE_SEL + '{'
        + 'font-family:ui-monospace,"Cascadia Code","JetBrains Mono",Consolas,"Courier New",monospace!important;'
        + 'font-feature-settings:' + feat + '!important;font-weight:normal!important;'
        + 'text-shadow:none!important;-webkit-text-stroke:0px transparent!important}';
      codeSig = sig;
    }
    return p + codeTxt;
  }

  var F = {
    gdt: {
      n: '滚动条美化', t: '圆角渐变滚动条，悬停变红、按下变绿；Firefox 自动退化为细条',
      c: 'html{-ms-overflow-style:-ms-autohiding-scrollbar!important}'
        + '@supports (-moz-appearance:none){html[data-jxb-wb][data-jxb-wb]{scrollbar-width:thin!important;scrollbar-color:var(--jxb-sb,#d0aba8) transparent!important}}'
        + SB_B + '{display:none!important;width:0!important;height:0!important;background:transparent!important}'
        + SB_W + '{width:10px!important;height:10px!important;background:transparent!important}'
        + SB_T + '{border:0!important;background:transparent!important;box-shadow:none!important;border-radius:10px!important}'
        + SB_H + '{border:0!important;border-radius:10px!important;box-shadow:none!important;background-color:var(--jxb-sb,#d0aba8)!important;background-image:var(--jxb-sbi,-webkit-linear-gradient(45deg,rgba(255,93,143,1) 25%,transparent 25%,transparent 50%,rgba(255,93,143,1) 50%,rgba(255,93,143,1) 75%,transparent 75%,transparent))!important}'
        + SB_HZ + '{background-color:var(--jxb-sb,#d1ac96)!important}'
        + SB_HH + '{background-color:var(--jxb-sbh,red)!important;background-image:none!important}'
        + SB_HA + '{background-color:var(--jxb-sba,#4caf50)!important;background-image:none!important}'
    },
    sbhide: {
      n: '滚动条隐藏', t: '隐藏滚动条但仍可滚动；与滚动条美化互斥',
      c: 'html.jb-sbhide{scrollbar-width:none!important;-ms-overflow-style:none!important}'
        + 'html.jb-sbhide::-webkit-scrollbar,html.jb-sbhide ::-webkit-scrollbar{width:0!important;height:0!important;display:none!important;background:transparent!important}'
    },
    sbsmart: {
      n: '滚动条智能·纯JS', t: '鼠标移到页面边缘才浮现滚动条，离开 5 秒自动隐去；与其它滚动条方案互斥',
      c: SS_B + '{display:none!important;width:0!important;height:0!important;background:transparent!important}'
        + SS_W + '{width:10px!important;height:10px!important;background:transparent!important}'
        + SS_T + '{border:0!important;background:transparent!important;box-shadow:none!important;border-radius:10px!important}'
        + SS_H + '{border:0!important;border-radius:10px!important;box-shadow:none!important;background-color:transparent!important;background-image:none!important}'
        + SS_HO + '{background-color:var(--jxb-sb,#d0aba8)!important;background-image:var(--jxb-sbi,-webkit-linear-gradient(45deg,rgba(255,93,143,1) 25%,transparent 25%,transparent 50%,rgba(255,93,143,1) 50%,rgba(255,93,143,1) 75%,transparent 75%,transparent))!important}'
        + SS_HOH + '{background-color:var(--jxb-sbh,red)!important;background-image:none!important}'
        + SS_HOA + '{background-color:var(--jxb-sba,#4caf50)!important;background-image:none!important}'
    },
    sbcss: {
      n: '滚动条智能·纯CSS', t: '纯 CSS 版：指针压到滑块那一段才浮现，零脚本判断；与其它滚动条方案互斥',
      c: SC_B + '{display:none!important;width:0!important;height:0!important;background:transparent!important}'
        + SC_W + '{width:10px!important;height:10px!important;background:transparent!important}'
        + SC_T + '{border:0!important;background:transparent!important;box-shadow:none!important;border-radius:10px!important}'
        + SC_H + '{border:0!important;border-radius:10px!important;box-shadow:none!important;background-color:transparent!important;background-image:none!important}'
        + SC_HH + '{background-color:var(--jxb-sb,#d0aba8)!important;background-image:var(--jxb-sbi,' + SB_GRAD + ')!important}'
        + SC_HA + '{background-color:var(--jxb-sba,#4caf50)!important;background-image:none!important}'
    },
    tp: {
      n: '图片发光', t: '悬停图片加绿色外发光，自动排除图标、头像等小图',
      c: '@media(hover:hover){img{transition:box-shadow .31s ease,opacity .25s ease!important}'
        + 'img:hover:not([class*="icon" i]):not([class*="logo" i]):not([class*="btn" i]):not([class*="submit" i]):not([class*="captcha" i]):not([class*="verify" i]):not([class*="avatar" i]):not([class*="emoji" i]){box-shadow:0 0 4px 4px rgba(130,190,10,.6)!important}}'
    },
    wb: {
      n: '选中美化', t: '选中文字改深灰底亮绿字，mark 高亮换成柔和黄',
      c: '::selection{background:#333!important;color:#0f0!important}::-moz-selection{background:#333!important;color:#0f0!important}'
        + 'mark{background:rgba(255,235,59,.45)!important;color:inherit!important;border-radius:2px;padding:0 .15em}'
    },
    font: {
      n: '字体美化', t: '正文统一衬线字体并加粗；CSS 级黑名单即时生效（不再等 JS 打标），图标字体/代码块/表单控件/图标载体一律排除，另有 ::before/::after 检测兜底，不会出现方框；公式、PDF 文本层、水印、播放器控制条同样排除；emoji 走彩色字体链；代码区锁等宽；可选「表单也换字体」与自定义排除选择器；与 MacType 互斥',
      get c() { return fontCss(); }
    },
    mactype: {
      n: 'MacType',
      t: '仿 MacType 字体渲染：可选本机已装字体（真枚举系统字体）、字体重写、平滑抗锯齿，还有描边粗细与阴影大小两条滑块；支持深度替换（站点写死的 Arial/雅黑也一起换）、表单跟换、中文标点压缩、字号缩放、自定义排除选择器与代码等宽字体；描边只加在常规字重上，标题与粗体自动免描边，阴影是对称光晕、选区已做净化；与字体美化共用图标保护，不会压掉图标字体；与字体美化互斥，默认关闭，点本行展开设置',
      get c() { return mtCss(); }
    },
    bar: { n: '加载进度', t: '页面顶部显示彩色加载进度条，加载完自动淡出', c: BAR_CSS },
    bg: { n: '随机背景', t: '把白色背景换成随机浅色背景；可单独设置站点已自带深色主题时是否跳过（默认跳过，行上「暗站跳过」可关）；与反色、护眼互斥' },
    visited: {
      n: '访问变色', t: '点过的链接标成紫色，回头更好找',
      c: 'a:visited{color:#7c3aed!important}a:visited:hover{color:#a855f7!important}'
    },
    invdark: {
      n: '反色模式', t: '整页反色，还原最彻底但会掉帧、fixed 定位失效；可单独设置站点已自带深色主题时是否跳过（默认跳过，行上「暗站跳过」可关）；与其它视觉模式互斥',
      c: AD_CSS
    },
    eye: { n: '护眼模式', t: '叠一层自定义护眼色滤层；点色块可吸网页颜色' },
    eyebg: {
      n: '护眼背景', t: '直接把白底换成护眼色底色，字更清楚、图片视频不受影响；可单独设置站点已自带深色主题时是否跳过（默认跳过，行上「暗站跳过」可关）；与其它视觉模式互斥'
    },
    link: {
      n: '外链高亮', t: 'http 链接加虚线点状下划线，abbr 同样标记',
      c: 'a[href^=http]:not(:hover){text-decoration:underline dotted!important}'
        + 'abbr[title]{text-decoration:underline dotted!important;cursor:help}'
    },
    smooth: { n: '平滑滚动', t: '滚动与锚点跳转平滑过渡；与减少动效互斥，只能开一个', c: 'html{scroll-behavior:smooth!important}' },
    noanim: {
      n: '减少动效', t: '关闭全站动画与过渡，降低眩晕与耗电；与平滑滚动互斥，只能开一个',
      c: '*{animation-duration:0s!important;animation-iteration-count:1!important;transition-duration:0s!important}'
        + 'input:-webkit-autofill,textarea:-webkit-autofill,select:-webkit-autofill{transition-duration:9999s!important}'
        + 'html{scroll-behavior:auto!important}'
        + 'a:hover,img,img:hover{transition-duration:0s!important}'
        + ':is(#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-toast,#jxb-bar),:is(#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-toast,#jxb-bar) *{animation-duration:initial!important;transition-duration:initial!important}'
        + '#jxb-bar.on{animation-duration:9s!important}'
    },
    round: { n: '图片圆角', t: '非图标图片加 8px 圆角', c: 'img:not([class*=icon]):not([class*=avatar]):not([class*=logo]):not([class*=Logo]){border-radius:8px!important}' },
    imgph: {
      n: '图片占位', t: '图片没加载出来或失败时显示淡灰底与 alt 文字',
      c: 'img:not([class*="icon" i]):not([class*="ico" i]):not([class*="logo" i]):not([class*="avatar" i]):not([class*="emoji" i]){background:rgba(127,127,127,.08);color:rgba(127,127,127,.75);font-size:12px;line-height:1.4;text-align:center;overflow:hidden}'
        + 'img[src=""]{visibility:hidden}'
    },
    imgfade: {
      n: '图片渐显', t: '新出现的图片 0.25 秒淡入，减少动效时自动不加'
    },
    unlock: {
      n: '解除限制', t: '解除禁止复制、选择文本与右键菜单的限制',
      c: '*{user-select:text!important;-webkit-user-select:text!important}'
        + '#jxb-ov,#jxb-ov *{user-select:none!important;-webkit-user-select:none!important}'
        + '#jxb-ov :is(input,textarea,select){user-select:text!important;-webkit-user-select:text!important}'
    },
    lazy: { n: '图片懒载', t: '图片改用浏览器原生懒加载，省流量省内存' },
    hover: { n: '悬停加强', t: '悬停链接加淡色背景与下划线', c: 'a:hover{background:rgba(59,130,246,.12)!important;text-decoration:underline!important;border-radius:3px;transition:background .15s}' },
    accel: { n: '网页加速', t: '悬停链接时预加载页面；点本行展开设置' },
    wrap: {
      n: '防横溢出', t: '长链接、代码强制断行，避免横向滚动',
      c: 'a,pre,code,td,th,p,li,dd,blockquote,figcaption{overflow-wrap:anywhere}'
        + 'pre code{overflow-wrap:normal}'
    },
    cpclean: { n: '复制净化', t: '复制正文时清掉来源尾巴与多余空行，并接回被折断的中文' },
    urlclean: { n: '链接清洗', t: '去掉 utm_*、spm 等跟踪参数，地址栏与复制的链接一起清' },
    noleave: { n: '免离开确认', t: '屏蔽「确定要离开吗」的 beforeunload 弹窗' },
    nonotify: { n: '免通知请求', t: '通知权限请求一律自动拒绝，不再弹框' },
    nospell: { n: '免拼写检查', t: '输入框关掉拼写检查，不再满屏红波浪线' },
    novibrate: { n: '免页面震动', t: '废弃 navigator.vibrate，站点无法再让手机震动' },
    norefresh: {
      n: '禁止下拉刷新',
      t: '顶部下拉不再整页刷新；浏览器自带的下拉刷新需在设置里关',
      c: 'html{overscroll-behavior-y:none!important}'
        + 'html body{overscroll-behavior-y:contain!important}'
        + 'html body :is(div,main,section,article,aside,header,footer,nav,ul,ol,dl,li,table,pre,form,figure,details,dialog,textarea){overscroll-behavior-y:contain!important}'
    },
    autodark: { n: '自动模式', t: '到点自动启用你在设置里选的模式：自动反色模式（默认）/ 自动护眼背景 / 自动护眼模式 / 自动随机背景；各模式的「暗站跳过」开关决定站点已自带深色主题时是否跳过；可设起止时间与跟随系统，点本行展开设置' }
  };

  var mtExSig = '', mtExTxt = '';
  function mtSelOk(s) {
    try { D.querySelector(s); return true; } catch { return false; }
  }
  function mtExSel() {
    var raw = cfg && typeof cfg.mtEx === 'string' ? cfg.mtEx : '';
    if (raw === mtExSig) return mtExTxt;
    mtExSig = raw;
    var out = '', q, s, lines = raw.split(/\n+/), n = 0;
    for (q = 0; q < lines.length && n < 40; q++) {
      s = lines[q].replace(/\{[^}]*\}?/g, '').replace(/[<>;'"\\]/g, ' ').trim();
      if (!s) continue;
      if (s.length > 120) s = s.slice(0, 120);
      if (!mtSelOk(s)) continue;
      out += ',' + s;
      n++;
    }
    mtExTxt = out.length > 4000 ? '' : out;
    return mtExTxt;
  }
  var fontSig = '', fontTxt = '';
  function fontCss() {
    if (!cfg) return '';
    var ex = mtExSel(), form = cfg.formFx !== false;
    var sig = ex + '\u0001' + (form ? 1 : 0);
    if (sig === fontSig) return fontTxt;
    fontSig = sig;
    var tgt = 'html[data-jxb-wb] body *:not(' + F_NOSEL + ex + ')';
    var s = 'html[data-jxb-wb] body,' + tgt + '{font-family:' + FF_SERIF + ',' + EMOJI_FF + '!important;font-weight:bold;text-rendering:optimizeSpeed}'
      + F_RST + '{font-family:inherit!important;font-weight:inherit!important}'
      + UI_FONT_RST
      + 'html[data-jxb-wb] :is(pre,pre *,code,code *,kbd,kbd *,samp,samp *,tt,tt *,var,var *,'
      + 'textarea,input,select,option,optgroup,button,button *){font-weight:normal!important}';
    if (form) s += 'html[data-jxb-wb] :is(' + FORM_FF + '),html[data-jxb-wb] ::placeholder,html[data-jxb-wb] ::-webkit-input-placeholder'
      + '{font-family:' + FF_SERIF + ',' + EMOJI_FF + '!important;font-weight:normal!important}'
      + UI_FONT_RST;
    fontTxt = s;
    return s;
  }

  var GROUPS = [
    { n: '🎨 视觉美化', k: ['gdt', 'sbsmart', 'sbcss', 'sbhide', 'tp', 'wb', 'font', 'mactype', 'round', 'imgph', 'imgfade', 'hover', 'link', 'visited', 'bar'] },
    { n: '📖 阅读体验', k: ['wrap', 'smooth', 'unlock'] },
    { n: '🔧 实用工具', k: ['nonotify', 'nospell', 'novibrate', 'norefresh', 'cpclean', 'urlclean', 'noleave'] },
    { n: '🌗 视觉模式', k: ['invdark', 'eye', 'eyebg', 'autodark', 'bg'] },
    { n: '⚡ 性能增强', k: ['accel', 'lazy', 'noanim'] }
  ];

  var KEYS = [], GIDX = Object.create(null), i, j, k;
  for (i = 0; i < GROUPS.length; i++) for (j = 0; j < GROUPS[i].k.length; j++) { GIDX[GROUPS[i].k[j]] = i; KEYS.push(GROUPS[i].k[j]); }
  var CSS_KEYS = [], CSS_SET = Object.create(null);
  var DYN_CSS = { font: 1, mactype: 1 };
  for (i = 0; i < KEYS.length; i++) {
    if (DYN_CSS[KEYS[i]] === 1) { CSS_KEYS.push(KEYS[i]); CSS_SET[KEYS[i]] = 1; continue; }
    if (F[KEYS[i]].c) { CSS_KEYS.push(KEYS[i]); CSS_SET[KEYS[i]] = 1; }
  }
  CSS_SET.autodark = 1; CSS_SET.eye = 1; CSS_SET.invdark = 1;
  var DEF_ON = { gdt: 1, font: 1 };
  var DEF_VER = 1;
  var VIS = ['bg', 'invdark', 'eye', 'eyebg', 'autodark'];
  var VISPRI = ['invdark', 'autodark', 'eye', 'eyebg', 'bg'];
  var UA = (navigator.userAgent || '').toString();
  var IS_MOB = /Android|iPhone|iPad|iPod|Mobile|Windows Phone|IEMobile|HarmonyOS|OpenHarmony|MiuiBrowser|Quark/i.test(UA) || (/Macintosh/.test(UA) && (navigator.maxTouchPoints || 0) > 1);
  var SB_OK = /AppleWebKit/.test(UA) && !/Firefox|FxiOS|fxios/i.test(UA);
  var PTR_SHELL = /MicroMessenger|MQQBrowser|QQ\/|UCBrowser|Quark|360SE|QihooBrowser|HuaweiBrowser|MiuiBrowser|baiduboxapp|BIDUBrowser|SogouMobileBrowser|HeyTapBrowser/i.test(UA);
  var MOB_KEYS = ['font', 'mactype', 'visited', 'norefresh', 'imgph', 'lazy', 'noanim', 'novibrate', 'invdark', 'eyebg', 'autodark'];
  var PAIRS = { font: 'mactype', mactype: 'font', smooth: 'noanim', noanim: 'smooth' };
  var LOCK = Object.create(null);
  (function () {
    var q, kk;
    if (IS_MOB) {
      for (q = 0; q < KEYS.length; q++) { kk = KEYS[q]; if (MOB_KEYS.indexOf(kk) === -1) LOCK[kk] = 1; }
    } else {
      LOCK.norefresh = 1;
      if (!SB_OK) { LOCK.gdt = 1; LOCK.sbhide = 1; LOCK.sbsmart = 1; LOCK.sbcss = 1; }
    }
    if (!IS_HTML) for (q = 0; q < VIS.length; q++) LOCK[VIS[q]] = 1;
  })();
  var VKEYS = (function () {
    var out = [], q;
    for (q = 0; q < KEYS.length; q++) if (LOCK[KEYS[q]] !== 1) out.push(KEYS[q]);
    return out;
  })();
  function locked(kk) { return LOCK[kk] === 1; }
  var THEMES = [
    { k: 'night', n: '暗夜虹', i: '🌙', p: ['#15101f', '#ff3d9a', '#8b5cf6'] },
    { k: 'violet', n: '梦境紫', i: '🔮', p: ['#fdfbff', '#a78bfa', '#7c3aed'] },
    { k: 'graf', n: '极简白', i: '⚪', p: ['#ffffff', '#60a5fa', '#2563eb'] },
    { k: 'cyber', n: '赛博蓝', i: '🔷', p: ['#0a1220', '#22d3ee', '#3b82f6'] },
    { k: 'vapor', n: '樱花粉', i: '🌈', p: ['#fff6fb', '#ff8fb1', '#b48bff'] },
    { k: 'lime', n: '柠檬青', i: '🍋', p: ['#fbfff4', '#a3e635', '#65a30d'] },
    { k: 'gold', n: '土豪金', i: '🖤', p: ['#17150f', '#fbbf24', '#d97706'] }
  ];
  var TH_KEYS = Object.create(null);
  for (i = 0; i < THEMES.length; i++) TH_KEYS[THEMES[i].k] = 1;
  function themeKey() { return TH_KEYS[cfg.menuTheme] ? cfg.menuTheme : 'night'; }
  var thCur = '';
  function applyTheme() {
    var root = docEl();
    if (!root) return;
    var k = themeKey();
    if (thCur === k) return;
    for (var q = 0; q < THEMES.length; q++) { try { root.classList.remove('jb-th-' + THEMES[q].k); } catch {} }
    try { root.classList.add('jb-th-' + k); } catch {}
    thCur = k;
  }

  var cfg;
  try {
    var raw = GM_getValue(KEY);
    if (raw) {
      var p = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (p && typeof p === 'object') cfg = p;
    }
  } catch {}
  if (!cfg) cfg = {};
  if (!cfg.global || typeof cfg.global !== 'object') cfg.global = {};
  if (!cfg.pages || typeof cfg.pages !== 'object') cfg.pages = {};
  if (typeof cfg.global.master !== 'boolean') cfg.global.master = true;
  if (typeof cfg.eyeColor !== 'string') cfg.eyeColor = EYE_DEF;
  if (typeof cfg.eyeBgColor !== 'string') cfg.eyeBgColor = cfg.eyeColor;
  if (typeof cfg.eyeAlpha !== 'number' || !isFinite(cfg.eyeAlpha)) cfg.eyeAlpha = .6;
  if (cfg.eyeAlpha < .1) cfg.eyeAlpha = .1;
  if (cfg.eyeAlpha > 1) cfg.eyeAlpha = 1;
  if (typeof cfg.menuTheme !== 'string' || !TH_KEYS[cfg.menuTheme]) cfg.menuTheme = 'night';
  if (typeof cfg.mtFont !== 'string') cfg.mtFont = '';
  cfg.mtRewrite = cfg.mtRewrite !== false;
  cfg.mtSmooth = cfg.mtSmooth !== false;
  cfg.mtStroke = mtNum(cfg.mtStroke, 0, 1.5, .2);
  cfg.mtShadow = mtNum(cfg.mtShadow, 0, 2, .35);
  if (typeof cfg.mtShadowColor !== 'string' || !/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(cfg.mtShadowColor)) cfg.mtShadowColor = '#7c7ccd';
  var mfMig = 0;
  if (Array.isArray(cfg.mtFonts)) {
    if (cfg.mtFonts.length) { try { GM_setValue(KEY_F, JSON.stringify(cfg.mtFonts.slice(0, 3000))); mfMig = 1; } catch {} }
    delete cfg.mtFonts;
  }
  if (cfg.mtDeep !== false) cfg.mtDeep = true;
  if (typeof cfg.formFx !== 'boolean') cfg.formFx = true;
  cfg.mtMono = '';
  if (typeof cfg.mtLiga !== 'boolean') cfg.mtLiga = false;
  if (typeof cfg.mtPalt !== 'boolean') cfg.mtPalt = false;
  if (typeof cfg.mtEx !== 'string') cfg.mtEx = '';
  cfg.mtZoom = mtNum(cfg.mtZoom, .8, 1.4, 1);
  if (typeof cfg.mtZoomOn !== 'boolean') cfg.mtZoomOn = true;
  if (typeof cfg.mtStrokeOn !== 'boolean') cfg.mtStrokeOn = true;
  if (typeof cfg.mtShadowOn !== 'boolean') cfg.mtShadowOn = true;
  if (typeof cfg.mtCanvas !== 'boolean') cfg.mtCanvas = false;
  if (typeof cfg.mtZoomFix !== 'boolean') cfg.mtZoomFix = true;
  if (typeof cfg.autoDarkFollowSystem !== 'boolean') cfg.autoDarkFollowSystem = true;
  cfg.autoDarkStart = normHM(cfg.autoDarkStart, '19:00');
  cfg.autoDarkEnd = normHM(cfg.autoDarkEnd, '07:00');
  var AUTO_T = { inv: 1, eb: 1, eye: 1, bg: 1 };
  var AUTO_MOB = { inv: 1, eb: 1 };
  var AUTO_OPT = [['inv', '自动反色模式'], ['eb', '自动护眼背景'], ['eye', '自动护眼模式'], ['bg', '自动随机背景']];
  if (IS_MOB) AUTO_OPT = AUTO_OPT.filter(function (x) { return AUTO_MOB[x[0]] === 1; });
  if (typeof cfg.autoTarget !== 'string' || AUTO_T[cfg.autoTarget] !== 1) cfg.autoTarget = 'inv';
  if (IS_MOB && AUTO_MOB[cfg.autoTarget] !== 1) cfg.autoTarget = 'inv';
  cfg.skipInv = cfg.skipInv !== false;
  cfg.skipEb = cfg.skipEb !== false;
  cfg.skipBg = cfg.skipBg !== false;
  for (i = 0; i < KEYS.length; i++) if (typeof cfg.global[KEYS[i]] !== 'boolean') cfg.global[KEYS[i]] = !!DEF_ON[KEYS[i]];
  if (cfg.defVer !== DEF_VER) {
    for (i = 0; i < KEYS.length; i++) cfg.global[KEYS[i]] = !!DEF_ON[KEYS[i]];
    cfg.defVer = DEF_VER;
    try { GM_setValue(KEY, JSON.stringify(cfg)); } catch {}
  } else if (mfMig) { try { GM_setValue(KEY, JSON.stringify(cfg)); } catch {} }

  function normHM(s, d) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(s || '');
    if (!m) return d;
    var h = +m[1], mi = +m[2];
    if (!(h >= 0 && h < 24) || !(mi >= 0 && mi < 60)) return d;
    return (h < 10 ? '0' + h : h) + ':' + (mi < 10 ? '0' + mi : mi);
  }

  function parseHM(s, d) {
    var t = String(s == null ? '' : s).trim();
    var colon = normHM(t.replace(/：/g, ':'), '');
    if (colon) return colon;
    var dig = t.replace(/\D/g, '');
    if (dig.length === 3) dig = '0' + dig;
    if (dig.length === 4) return normHM(dig.slice(0, 2) + ':' + dig.slice(2), d);
    return d;
  }
  function toMin(s, d) {
    var v = normHM(s, '');
    if (!v) return d;
    return (+v.slice(0, 2)) * 60 + (+v.slice(3));
  }

  var saveT = 0, dirty = false;
  function flush() {
    if (saveT) { clearTimeout(saveT); saveT = 0; }
    if (!dirty) return;
    dirty = false;
    try { GM_setValue(KEY, JSON.stringify(cfg)); } catch {}
  }
  function save() {
    dirty = true;
    if (!saveT) saveT = setTimeout(function () { saveT = 0; flush(); }, 150);
  }
  once(W, 'pagehide', flush);

  var cMaster = false, cOn = Object.create(null);
  function pageOv() { return cfg.pages[HOST] || {}; }
  function pageMaster() {
    var m = pageOv().master;
    return typeof m === 'boolean' ? m : (cfg.global.master !== false);
  }
  function rebuild() {
    var pg = pageOv(), on = typeof pg.master === 'boolean' ? pg.master : (cfg.global.master !== false);
    cMaster = on;
    for (var q = 0; q < KEYS.length; q++) {
      var kk = KEYS[q];
      if (locked(kk)) { cOn[kk] = false; continue; }
      cOn[kk] = !on ? false : (typeof pg[kk] === 'boolean' ? pg[kk] : (cfg.global[kk] !== false));
    }
    if (cOn.sbsmart === true) { cOn.sbcss = false; cOn.gdt = false; cOn.sbhide = false; }
    else if (cOn.sbcss === true) { cOn.gdt = false; cOn.sbhide = false; }
    else if (cOn.sbhide === true) cOn.gdt = false;
    if (cOn.mactype === true && cOn.font === true) cOn.mactype = false;
    if (cOn.smooth === true && cOn.noanim === true) cOn.smooth = false;
    var vk = 0;
    for (var vq = 0; vq < VISPRI.length; vq++) {
      var vx = VISPRI[vq];
      if (cOn[vx] === true) { if (vk) cOn[vx] = false; else vk = 1; }
    }
  }
  function on(kk) { return cOn[kk] === true; }
  function setPg(kk, v) {
    var ov = cfg.pages[HOST] || {};
    if (v === (cfg.global[kk] !== false)) delete ov[kk]; else ov[kk] = v;
    if (Object.keys(ov).length) cfg.pages[HOST] = ov; else delete cfg.pages[HOST];
    rebuild(); save();
  }
  function offKey(kk) {
    cfg.global[kk] = false;
    var ov = cfg.pages[HOST];
    if (ov && typeof ov[kk] === 'boolean') delete ov[kk];
    if (ov && !Object.keys(ov).length) delete cfg.pages[HOST];
  }
  function enforcePair() {
    var o = ['sbsmart', 'sbcss', 'sbhide', 'gdt'], q, keep = 0;
    for (q = 0; q < o.length; q++) if (cfg.global[o[q]] !== false) { if (keep) cfg.global[o[q]] = false; else keep = 1; }
  }
  function enforcePairs() {
    var ch = 0;
    if (cfg.global.mactype !== false && cfg.global.font !== false) { dropKey('mactype'); ch = 1; }
    if (cfg.global.smooth !== false && cfg.global.noanim !== false) { dropKey('smooth'); ch = 1; }
    if (ch) save();
  }
  function dropKey(kk) {
    cfg.global[kk] = false;
    var ov = cfg.pages[HOST];
    if (ov && typeof ov[kk] === 'boolean') delete ov[kk];
    if (ov && !Object.keys(ov).length) delete cfg.pages[HOST];
  }
  function pairOff(key, out) {
    var other = PAIRS[key];
    if (!other) return;
    var was = on(other);
    offKey(other);
    if (out && was) out.push(F[other].n);
  }
  var SBSIB = ['gdt', 'sbsmart', 'sbcss', 'sbhide'];
  function sbClose(key, out) {
    var pv = cfg.pages[HOST];
    for (var q = 0; q < SBSIB.length; q++) {
      var kk = SBSIB[q];
      if (kk === key) continue;
      if (cfg.global[kk] !== false || (pv && pv[kk] === true)) { offKey(kk); out.push(F[kk].n); }
    }
  }
  function pgOffKey(kk) {
    var ov = cfg.pages[HOST] || {};
    if (cfg.global[kk] !== false) ov[kk] = false; else delete ov[kk];
    if (Object.keys(ov).length) cfg.pages[HOST] = ov; else delete cfg.pages[HOST];
  }
  function sbClosePg(key, out) {
    var ov = cfg.pages[HOST] || {};
    for (var q = 0; q < SBSIB.length; q++) {
      var kk = SBSIB[q];
      if (kk === key) continue;
      if (cfg.global[kk] !== false || ov[kk] === true) { pgOffKey(kk); out.push(F[kk].n); }
    }
  }
  function pairOffPg(key, out) {
    var other = PAIRS[key];
    if (!other) return;
    var ov = cfg.pages[HOST] || {};
    var was = cfg.global[other] !== false || ov[other] === true;
    pgOffKey(other);
    if (out && was) out.push(F[other].n);
  }
  function visClosePg(kk, out) {
    var ov = cfg.pages[HOST] || {};
    for (var q = 0; q < VIS.length; q++) {
      var x = VIS[q];
      if (x === kk || locked(x)) continue;
      if (cfg.global[x] !== false || ov[x] === true) { pgOffKey(x); out.push(F[x].n); }
    }
    rebuild();
  }
  function enforceVis(kk, out) {
    var ov = cfg.pages[HOST];
    for (var q = 0; q < VIS.length; q++) {
      var x = VIS[q];
      if (x === kk || locked(x)) continue;
      var was = cfg.global[x] !== false || !!(ov && ov[x] === true);
      if (cfg.global[x] !== false) cfg.global[x] = false;
      if (ov && typeof ov[x] === 'boolean') delete ov[x];
      if (out && was) out.push(F[x].n);
    }
    if (ov && !Object.keys(ov).length) delete cfg.pages[HOST];
    rebuild();
  }
  function enforceVisAll() {
    var q, keep = 0;
    for (q = 0; q < VISPRI.length; q++) {
      var x = VISPRI[q];
      if (locked(x)) continue;
      if (cfg.global[x] !== false) { if (keep) cfg.global[x] = false; else keep = 1; }
    }
  }
  enforceVisAll();
  enforcePair();
  enforcePairs();
  rebuild();

  var cssEl = null, cssTxt = '', shCss = '';
  var F_SH_CSS = '[data-jxb-tx]{font-family:Georgia,"PingFang SC","Microsoft YaHei",serif!important;font-weight:bold;text-rendering:optimizeSpeed}'
    + '[data-jxb-ic],[data-jxb-ic] *,[class*="ico"]{font-weight:normal!important}';
  var shList = [];
  var lastFix = 0, fixT = 0, headMO = null, watchedHead = null, whWait = false;

  function keepLast() {
    var d = docEl();
    if (d && !d.hasAttribute('data-jxb-wb')) { try { d.setAttribute('data-jxb-wb', ''); } catch {} }
    if (docSheet) {
      if (docSheetOn && cssTxt) {
        var ad = null;
        try { ad = D.adoptedStyleSheets; } catch {}
        if (ad && Array.prototype.indexOf.call(ad, docSheet) === -1) {
          try { D.adoptedStyleSheets = Array.prototype.slice.call(ad).concat([docSheet]); } catch {}
        }
      }
      return;
    }
    var e = cssEl;
    if (!e) return;
    var h = headEl();
    if (!h) return;
    if (h !== watchedHead) watchHead();
    if (e.isConnected && h.lastElementChild === e) return;
    var now = Date.now(), wait = 320, gap = now - lastFix;
    if (gap < wait) {
      if (!fixT) fixT = setTimeout(function () { fixT = 0; keepLast(); }, wait - gap + 8);
      return;
    }
    lastFix = now;
    try { h.appendChild(e); } catch {}
  }

  function fCIC(s) {
    if (!s) return false;
    return /content\s*:/i.test(s.length > 16000 ? s.slice(0, 16000) : s);
  }
  function headChanged(recs) {
    var hit = 0, rc = 0;
    for (var q = 0; q < recs.length; q++) {
      var r = recs[q], tg = r.target, a = r.addedNodes, b = r.removedNodes, x, nd;
      if (tg === cssEl) {
        if (r.type === 'characterData' && cssEl && cssEl.textContent !== cssTxt) { try { cssEl.textContent = cssTxt; } catch {} }
        continue;
      }
      if (r.type === 'characterData') {
        if (tg && tg.nodeName === 'STYLE') {
          icDirty = 1;
          if (tg.textContent !== tg.__jbOut && !fRcT && fWant() && fCIC(tg.textContent)) rc = 1;
        }
        continue;
      }
      if (tg && tg.nodeName === 'STYLE') {
        icDirty = 1;
        if (!fRcT && fCIC(tg.textContent)) rc = 1;
        continue;
      }
      for (x = 0; x < a.length; x++) {
        nd = a[x];
        if (!nd || !nd.nodeName) continue;
        if (nd.nodeName === 'STYLE' || nd.nodeName === 'LINK') {
          if (nd !== cssEl && !nd.hasAttribute('data-jxb-pf') && !nd.hasAttribute('data-jxb-dns')) {
            hit = 1;
            icDirty = 1;
            if (nd.nodeName === 'LINK') rc = 1;
            else if (!fRcT && fCIC(nd.textContent)) rc = 1;
          }
          break;
        }
      }
      for (x = 0; x < b.length; x++) {
        nd = b[x];
        if (nd === cssEl) hit = 1;
        else if (nd && (nd.nodeName === 'STYLE' || nd.nodeName === 'LINK')) icDirty = 1;
      }
    }
    if (rc) fRecheck();
    return !!hit;
  }
  function watchHead() {
    var h = headEl();
    if (!h) {
      if (!whWait) {
        whWait = true;
        once(D, 'DOMContentLoaded', function () { whWait = false; watchHead(); });
      }
      return;
    }
    if (h === watchedHead) return;
    watchedHead = h;
    if (headMO) { try { headMO.disconnect(); } catch {} }
    try {
      headMO = new MutationObserver(function (recs) { if (headChanged(recs)) keepLast(); });
      headMO.observe(h, { childList: true, subtree: true, characterData: true });
    } catch { headMO = null; }
    if (cssEl && cssTxt && !cssEl.isConnected) { try { h.appendChild(cssEl); } catch {} }
  }

  var shSheet = null;
  try {
    if (typeof CSSStyleSheet === 'function' && CSSStyleSheet.prototype.replaceSync
      && typeof ShadowRoot === 'function' && 'adoptedStyleSheets' in ShadowRoot.prototype) shSheet = new CSSStyleSheet();
  } catch { shSheet = null; }
  var docSheet = null, docSheetOn = 0;
  try {
    if (typeof CSSStyleSheet === 'function' && CSSStyleSheet.prototype.replaceSync && 'adoptedStyleSheets' in D) docSheet = new CSSStyleSheet();
  } catch { docSheet = null; }

  function shFind(r) {
    for (var q = shList.length; q--;) if (shList[q].r === r) return shList[q];
    var rec = { r: r, s: null, mo: null, ad: false };
    shList.push(rec);
    return rec;
  }

  function shDrop() {
    var q = shList.length;
    while (q--) {
      var rec = shList[q], h = rec.r && rec.r.host;
      if (!h) { shList.splice(q, 1); continue; }
      if (h.isConnected) { rec.live = 1; continue; }
      if (!rec.live) continue;
      if (rec.mo) { try { rec.mo.disconnect(); } catch {} rec.mo = null; }
      if (rec.r.__jbMO) { try { rec.r.__jbMO.disconnect(); } catch {} rec.r.__jbMO = null; }
      if (rec.r.__jbW2) rec.r.__jbW2 = null;
      if (rec.r.__jbSW === 1) { rec.r.__jbSW = 0; fShN = fShN > 0 ? fShN - 1 : 0; }
      if (rec.s && rec.s.isConnected) { try { rec.s.remove(); } catch {} rec.s = null; }
      if (rec.ad) {
        try {
          var a = rec.r.adoptedStyleSheets, o = [];
          for (var j2 = 0; j2 < a.length; j2++) if (a[j2] !== shSheet) o.push(a[j2]);
          rec.r.adoptedStyleSheets = o;
        } catch {}
        rec.ad = false;
      }
      shList.splice(q, 1);
    }
  }
  function shStyle(r, t) {
    var rec = shFind(r);
    if (shSheet) {
      if (t) {
        if (!rec.ad) { try { r.adoptedStyleSheets = r.adoptedStyleSheets.concat([shSheet]); rec.ad = true; } catch {} }
      } else if (rec.ad) {
        try {
          var a = r.adoptedStyleSheets, o = [];
          for (var q = 0; q < a.length; q++) if (a[q] !== shSheet) o.push(a[q]);
          r.adoptedStyleSheets = o;
        } catch {}
        rec.ad = false;
      }
      return;
    }
    if (!t) {
      if (rec.s && rec.s.isConnected) { try { rec.s.remove(); } catch {} }
      return;
    }
    if (!rec.s) { try { rec.s = D.createElement('style'); rec.s.id = 'jxb-css'; } catch { return; } }
    if (rec.s.textContent !== t) rec.s.textContent = t;
    if (!rec.s.isConnected) { try { (r.head || r).appendChild(rec.s); } catch {} }
  }

  function shTrack(r) {
    if (shSheet) return;
    var rec = shFind(r);
    if (rec.mo) return rec;
    try {
      rec.mo = new MutationObserver(function () {
        if (shCss && (!rec.s || !rec.s.isConnected)) shStyle(r, shCss);
      });
      rec.mo.observe(r, { childList: true });
    } catch { rec.mo = null; }
    return rec;
  }
  try {
    var EP = (W.Element || Element).prototype, _as = EP.attachShadow;
    if (_as) {
      EP.attachShadow = function () {
        var r = _as.apply(this, arguments);
        try {
          if (shList.length > 64) shDrop();
          shTrack(r); shStyle(r, shCss);
          fShWatch(r);
        } catch {}
        return r;
      };
    }
  } catch {}


  var F_SP = /\S/, F_URL = /^https?:\/\//i;
  var ICON_PUA = /[\uE000-\uF8FF]/;
  var ICON_ESC = /\\[eEfF][0-9a-fA-F]{2,4}/;
  var ICON_FF = /icon|awesome|glyph|icomoon|entypo|typicon|ionicon|material|symbol|wingding|dingbat|fontello|themify|devicon|octicon|lineicon|feather|remix|boxicon|tabler|lucide|anticon/i;
  var FONT_SKIP_TAG = {
    I: 1, EM: 1, CODE: 1, PRE: 1, KBD: 1, SAMP: 1, TT: 1, VAR: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1,
    OPTGROUP: 1, BUTTON: 1, IMG: 1, SVG: 1, PATH: 1, USE: 1, CIRCLE: 1, RECT: 1, G: 1, CANVAS: 1, VIDEO: 1,
    AUDIO: 1, IFRAME: 1, EMBED: 1, OBJECT: 1, BR: 1, HR: 1, SOURCE: 1, PICTURE: 1, TRACK: 1, MAP: 1, AREA: 1,
    SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, META: 1, LINK: 1, HEAD: 1, TITLE: 1
  };
  var FONT_REJECT_TAG = {
    SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, HEAD: 1, TITLE: 1, META: 1, LINK: 1, SVG: 1, CANVAS: 1,
    VIDEO: 1, AUDIO: 1, IFRAME: 1, EMBED: 1, OBJECT: 1, MAP: 1, AREA: 1, PICTURE: 1, SOURCE: 1, TRACK: 1
  };
  var FONT_SKIP_CLS = /ico|fa-|glyph|emoji|sym|anticon|bi-|glyphicon|wi-/i;
  var fWalkFilter = null;
  try {
    var _NF = W.NodeFilter;
    if (_NF) fWalkFilter = {
      acceptNode: function (n) {
        if (FONT_REJECT_TAG[n.tagName] === 1) return _NF.FILTER_REJECT;
        if (n.id && n.id.indexOf('jxb-') === 0) return _NF.FILTER_REJECT;
        if (n.hasAttribute && n.hasAttribute('data-jxb-nz')) return _NF.FILTER_REJECT;
        return _NF.FILTER_ACCEPT;
      }
    };
  } catch { fWalkFilter = null; }
  var fFilterDone = null;
  try {
    if (W.NodeFilter && fWalkFilter) {
      fFilterDone = {
        acceptNode: function (n) {
          if (n.__jbDone === 1) return W.NodeFilter.FILTER_REJECT;
          return fWalkFilter.acceptNode(n);
        }
      };
    }
  } catch { fFilterDone = null; }
  var fSweepAt = 0, fRun = 0, fRunF = 0, fAgain = false, fAgainF = 0, fAgainH = 0, fPend = [], fDefer = [], fFlushT = 0, fDrop = 0, fReAt = 0, fRcT = 0, fDoneFull = 0;
  var F_RC_CAP = 6789;
  var fCache = Object.create(null), fCacheN = 0;
  var fGcsE = 0, F_GCS_E = 1200, F_GCS_E_HI = 4000, fCapV = F_GCS_E;
  function fCap() { return fCapV; }
  var UI_SKIP_SEL = '#jxb-ov,#jxb-bar,#jxb-toast,#jxb-tm-pop,#jxb-eye-pop,#jxb-eye-mix,#jxb-mt-pv';
  function fWant() { return on('font') || on('mactype'); }
  function fHasText(e) {
    var c, v;
    for (c = e.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 3) continue;
      v = c.nodeValue;
      if (!v || !F_SP.test(v)) continue;
      if (ICON_PUA.test(v)) return 2;
      return 1;
    }
    return 0;
  }
  function fContentIcon(t, ff) {
    if (!t || t === 'none' || t === 'normal' || t === '""' || t === "''") return false;
    if (ICON_PUA.test(t) || ICON_ESC.test(t)) return true;
    return !!(ff && ICON_FF.test(ff));
  }
  function fIconCarrier(e) {
    var s;
    try { s = getComputedStyle(e); if (s && ICON_FF.test(s.fontFamily || '')) return true; } catch {}
    try { s = getComputedStyle(e, '::before'); if (fContentIcon(s.content, s.fontFamily)) return true; } catch {}
    try { s = getComputedStyle(e, '::after'); if (fContentIcon(s.content, s.fontFamily)) return true; } catch {}
    return false;
  }
  function fSet(e, a, v) { try { if (v) e.setAttribute(a, ''); else e.removeAttribute(a); } catch {} if (a === 'data-jxb-ic') e.__jbIc = v ? 1 : 0; }
  function fPseudoIcon(e) {
    var s;
    try { s = getComputedStyle(e, '::before'); if (fContentIcon(s.content, s.fontFamily)) return true; } catch {}
    try { s = getComputedStyle(e, '::after'); if (fContentIcon(s.content, s.fontFamily)) return true; } catch {}
    return false;
  }
  function fIsBold(e) {
    var st = e.style, v, n;
    if (st && (v = st.fontWeight)) {
      if (v === 'bold' || v === 'bolder') return 1;
      n = parseInt(v, 10);
      if (n >= 600) return 1;
    }
    try {
      var cs = getComputedStyle(e), fw = cs.fontWeight;
      if (fw === 'bold' || fw === 'bolder') return 1;
      if (parseInt(fw, 10) >= 600) return 1;
      var m = /"wght"\s+(\d+)/.exec(cs.fontVariationSettings || '');
      if (m && +m[1] >= 600) return 1;
    } catch {}
    return 0;
  }
  var ICON_SEL_MAX = 64, ICON_RULE_MAX = 40000, ICON_GEN = 0, ICON_SAFE = /emoji|symbol|twemoji/i;
  var icSels = [], icDescF = [], icWild = 0, icDirty = 1, icSheetN = -1, icAdN = -1, icSigV = -1, icRulesN = 0, icBuiltAt = 0, icChkAt = 0;
  var icAll = '', icDescAll = '';
  function icStrip(sel) {
    var s = String(sel || '').replace(/::(before|after|first-line|first-letter|marker|selection|placeholder|backdrop|cue)\b/gi, '');
    return s.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }
  function icDesc(sel) {
    return /[\s>+~]::?(before|after|first-line|first-letter|marker|selection|placeholder|backdrop|cue)\b/i.test(String(sel || '')) ? 1 : 0;
  }
  function icFamRisk(v) {
    var p = String(v || '').split(','), i, f;
    for (i = 0; i < p.length; i++) {
      f = p[i].replace(/["']/g, '').replace(/^\s+|\s+$/g, '');
      if (!f) continue;
      if (f.indexOf('var(') > -1) return 1;
      if (!ICON_FF.test(f)) continue;
      if (ICON_SAFE.test(f)) continue;
      return 1;
    }
    return 0;
  }
  function icRuleRisk(r) {
    var s = r.style, ct, ff;
    if (!s) return 0;
    ct = s.getPropertyValue('content') || '';
    if (ct && ct !== 'none' && ct !== 'normal' && ct !== '""' && ct !== "''") return 1;
    ff = s.getPropertyValue('font-family') || s.getPropertyValue('font') || '';
    if (ff && icFamRisk(ff)) return 1;
    return 0;
  }
  function icWalk(list) {
    var i, r, st, sub;
    for (i = 0; i < list.length; i++) {
      if (icWild) return;
      r = list[i];
      if (!r) continue;
      if (r.selectorText != null) {
        icRulesN++;
        if (icRulesN > ICON_RULE_MAX) { icWild = 1; return; }
        if (!icRuleRisk(r)) continue;
        st = icStrip(r.selectorText);
        if (!st) { icWild = 1; return; }
        if (icSels.length >= ICON_SEL_MAX) { icWild = 1; return; }
        if (icSels.indexOf(st) < 0) { icSels.push(st); icDescF.push(icDesc(r.selectorText)); }
      } else if (r.styleSheet) {
        try { sub = r.styleSheet.cssRules; } catch { icWild = 1; return; }
        if (!sub) { icWild = 1; return; }
        icWalk(sub);
      } else if (r.cssRules && r.cssRules.length) {
        icWalk(r.cssRules);
      }
    }
  }
  function icSig() {
    var ss = D.styleSheets, ad = D.adoptedStyleSheets, n = ss ? ss.length : 0, an = ad ? ad.length : 0, i, s = n * 7 + an * 13, r;
    for (i = 0; i < n; i++) { try { r = ss[i].cssRules; s += r ? r.length * 3 : 0; } catch { s += 7777; } }
    for (i = 0; i < an; i++) { try { r = ad[i].cssRules; s += r ? r.length * 3 : 0; } catch { s += 7777; } }
    return s;
  }
  function icCached(key, rules) {
    if (!rules) return;
    if (!key) { icWalk(rules); return; }
    var cnt = rules.length, c = key.__jbIcC, q, st, lk = cnt;
    if (key.nodeType === 1) { try { lk = cnt * 1000003 + (key.textContent || '').length; } catch {} }
    if (c && c.l === lk) {
      icRulesN += cnt;
      if (icRulesN > ICON_RULE_MAX) { icWild = 1; return; }
      for (q = 0; q < c.s.length; q++) {
        if (icSels.length >= ICON_SEL_MAX) { icWild = 1; return; }
        st = c.s[q];
        if (icSels.indexOf(st) < 0) { icSels.push(st); icDescF.push(c.d[q]); }
      }
      return;
    }
    var s0 = icSels.length;
    icWalk(rules);
    if (!icWild) {
      try { key.__jbIcC = { l: lk, s: icSels.slice(s0), d: icDescF.slice(s0) }; } catch {}
    }
  }
  function icBuild() {
    icDirty = 0;
    icWild = 0;
    icRulesN = 0;
    icSels.length = 0;
    icDescF.length = 0;
    ICON_GEN = ICON_GEN > 1000000000 ? 1 : ICON_GEN + 1;
    var ss = D.styleSheets, n = ss ? ss.length : 0, ad = D.adoptedStyleSheets, an = ad ? ad.length : 0, i, rules, own;
    icSheetN = n;
    icAdN = an;
    for (i = 0; i < n && !icWild; i++) {
      own = ss[i].ownerNode;
      if (own && own.id && own.id.indexOf('jxb-') === 0) continue;
      if (ss[i] === docSheet || ss[i] === shSheet) continue;
      try { rules = ss[i].cssRules; } catch { icWild = 1; break; }
      if (!rules) { icWild = 1; break; }
      if (!rules.length && own && own.tagName === 'LINK') { icWild = 1; break; }
      icCached(own || ss[i], rules);
    }
    for (i = 0; i < an && !icWild; i++) {
      if (ad[i] === docSheet || ad[i] === shSheet) continue;
      try { rules = ad[i].cssRules; } catch { icWild = 1; break; }
      if (!rules) { icWild = 1; break; }
      icCached(ad[i], rules);
    }
    icSigV = icSig();
    icAll = icSels.length ? icSels.join(',') : '';
    var desc = [], dl = icSels.length;
    for (i = 0; i < dl; i++) if (icDescF[i] === 1) desc.push(icSels[i]);
    icDescAll = desc.length ? desc.join(',') : '';
  }
  function icTick() {
    var t = performance.now();
    if (t - icChkAt < 1600) return;
    icChkAt = t;
    if (icDirty || icWild) return;
    if (icSig() !== icSigV) icDirty = 1;
  }
  function icStyleIcon(e) {
    var st = e.getAttribute ? e.getAttribute('style') : null;
    if (!st || st.indexOf('font') < 0) return 0;
    return ICON_FF.test(st) ? 1 : 0;
  }
  function icOwn(e) {
    var v = e.__jbIS, g = ICON_GEN, hit = icStyleIcon(e) ? 1 : 0;
    if (v && (v >> 1) === g) return v & 1;
    if (!hit && icAll) { try { if (e.matches(icAll)) hit = 1; } catch { icWild = 1; hit = 1; } }
    e.__jbIS = (g << 1) | hit;
    return hit;
  }
  function icAnc(n) {
    var v = n.__jbIA, g = ICON_GEN, hit = 0;
    if (v && (v >> 1) === g) return v & 1;
    if (icDescAll) { try { if (n.matches(icDescAll)) hit = 1; } catch { icWild = 1; hit = 1; } }
    n.__jbIA = (g << 1) | hit;
    return hit;
  }
  function icSkip(e) {
    var nd, q;
    if (icDirty) {
      if (icWild || pfBusy()) return 0;
      if (Date.now() - icBuiltAt < (icRulesN > 6000 ? 1200 : (icRulesN > 2000 ? 600 : 120))) return 0;
      icBuiltAt = Date.now();
      try { icBuild(); } catch { icWild = 1; }
    }
    if (icWild || !e.matches) return 0;
    if (icStyleIcon(e)) return 0;
    if (!icAll) return 1;
    if (icOwn(e)) return 0;
    if (!icDescAll) return 1;
    nd = e.parentElement;
    q = 1;
    while (nd && nd.nodeType === 1 && q < 40) {
      if (icAnc(nd)) return 0;
      nd = nd.parentElement;
      q++;
    }
    return 1;
  }
  try {
    D.addEventListener('load', function (ev) {
      var t = ev.target;
      if (t && t.tagName === 'LINK') icDirty = 1;
    }, true);
  } catch {}
  function fMark(e, redo, inShadow) {
    if (!e || e.nodeType !== 1) return 0;
    if (e.__jbCk === 1 && !redo) return 0;
    e.__jbCk = 1;
    if (e.__jbIc === 1) return 0;
    if (FONT_SKIP_TAG[e.tagName] === 1) return 0;
    var sh = inShadow === 1;
    var isTx = sh && e.hasAttribute('data-jxb-tx');
    if (!isTx) {
      var tk = fHasText(e);
      if (tk === 2) { fSet(e, 'data-jxb-ic', 1); return 0; }
      if (!tk) return 0;
    }
    var cl = e.className;
    if (cl && FONT_SKIP_CLS.test(cl)) return 0;
    var fwv = '';
    if (e.hasAttribute && e.hasAttribute('style')) { var stx = e.style; fwv = (stx && stx.fontWeight) || ''; }
    var sig = sh ? e.tagName + '\u0001' + (cl || '') + '\u0001' + (e.childElementCount ? 1 : 0) + '\u0001' + fwv
      : e.tagName + '\u0001' + (cl || '') + '\u0001' + fwv;
    var hit = fCache[sig];
    if (isTx) {
      if (!redo || hit >= 2) return 0;
      if (hit === 1) { fSet(e, 'data-jxb-tx', 0); fSet(e, 'data-jxb-ic', 1); return 0; }
      if (fGcsE >= fCap()) return 0;
      fGcsE++;
      if (fIconCarrier(e)) { if (fCacheN < 6000) { fCache[sig] = 1; fCacheN++; } fSet(e, 'data-jxb-tx', 0); fSet(e, 'data-jxb-ic', 1); }
      else if (fCacheN < 6000) {
        var bd0 = on('mactype') && fIsBold(e) ? 3 : 2;
        fCache[sig] = bd0; fCacheN++;
        if (bd0 === 3) fSet(e, 'data-jxb-b', 1);
      }
      return 0;
    }
    if (hit === 1) { fSet(e, 'data-jxb-ic', 1); return 0; }
    if ((hit === 2 || hit === 3) && (sh || icSkip(e) === 1)) {
      fSet(e, 'data-jxb-b', hit === 3 ? 1 : 0);
      if (sh) fSet(e, 'data-jxb-tx', 1);
      return 1;
    }
    if (fGcsE >= fCap()) { e.__jbCk = 0; if (fDefer.length < 6000) fDefer.push(e); if (!fFlushT) fFlushT = setTimeout(fFlush, 200); return 0; }
    fGcsE++;
    var icon = sh ? fIconCarrier(e) : (icSkip(e) === 1 ? 0 : fPseudoIcon(e));
    if (icon) {
      if (fCacheN < 6000) { fCache[sig] = 1; fCacheN++; }
      if (!sh) fSet(e, 'data-jxb-tx', 0);
      fSet(e, 'data-jxb-ic', 1);
      return 0;
    }
    var bd = on('mactype') && fIsBold(e) ? 3 : 2;
    if (fCacheN < 6000) { fCache[sig] = bd; fCacheN++; }
    if (bd === 3) fSet(e, 'data-jxb-b', 1);
    if (sh) fSet(e, 'data-jxb-tx', 1);
    return 1;
  }

  function fMarkNear(n, bud) {
    if (!n || n.nodeType !== 1 || bud <= 0) return 0;
    if (uiOpen && n.closest && n.closest(UI_SKIP_SEL)) return 0;
    var idx = 1, e, w;
    fMark(n);
    if (!n.firstElementChild) return idx;
    try { w = D.createTreeWalker(n, 1, fFilterDone); } catch { return idx; }
    while (idx < bud) {
      e = w.nextNode();
      if (!e) break;
      idx++;
      fMark(e);
    }
    return idx;
  }

  function fQueue(n, redo) {
    if (!n || n.nodeType !== 1) return;
    if (uiOpen && n.closest && n.closest(UI_SKIP_SEL)) return;
    if (n.__jbQ === 1) { if (redo) n.__jbRe = 1; return; }
    if (redo) n.__jbRe = 1;
    n.__jbQ = 1;
    if (fPend.length >= 1500) { n.__jbQ = 0; fDrop++; return; }
    fPend.push(n);
    if (!fFlushT) fFlushT = setTimeout(fFlush, 200);
  }
  function fFlush() {
    fFlushT = 0;
    if (!fWant()) {
      for (var di = 0; di < fPend.length; di++) fPend[di].__jbQ = 0;
      fPend.length = 0; fDefer.length = 0; return;
    }
    if (D.visibilityState === 'hidden') return;
    if (pfBusy()) { fFlushT = pfWait(fFlush); return; }
    icTick();
    fGcsE = 0;
    if (!fPend.length && fDefer.length) {
      var mv = fDefer.splice(0, 2000);
      for (var mvi = 0; mvi < mv.length; mvi++) fPend.push(mv[mvi]);
    }
    var end = performance.now() + 6, n, q, e2, w, more, rd;
    while (fPend.length && performance.now() < end) {
      n = fPend.pop();
      n.__jbQ = 0;
      if (!n.isConnected) { n.__jbW = null; continue; }
      rd = n.__jbRe === 1;
      if (rd) n.__jbRe = 0;
      if (!rd && n.__jbDone === 1) { n.__jbW = null; continue; }
      fMark(n, rd ? 1 : 0);
      if (!n.firstElementChild) { n.__jbW = null; n.__jbDone = 1; continue; }
      w = n.__jbW;
      if (!w) { try { w = n.__jbW = D.createTreeWalker(n, 1, rd ? fWalkFilter : fFilterDone); } catch { continue; } }
      q = 0; more = true;
      for (;;) {
        e2 = w.nextNode();
        if (!e2) { more = false; break; }
        fMark(e2, rd ? 1 : 0);
        q++;
        if (q >= 240) break;
        if ((q & 31) === 0 && performance.now() > end + 4) break;
      }
      if (more) { n.__jbQ = 1; if (fPend.length < 1400) fPend.push(n); else { n.__jbW = null; n.__jbQ = 0; fDrop++; } }
      else { n.__jbW = null; n.__jbDone = 1; if (n.__jbRe === 1) { n.__jbRe = 0; fQueue(n, 1); } }
    }
    if ((fPend.length || fDefer.length) && fWant()) { fFlushT = setTimeout(fFlush, 90); return; }

    if (fDrop > 200) {
      fDrop = 0;
      var now = Date.now();
      if (now - fReAt > 3000) { fReAt = now; fSweep(false, 8, 0); }
    } else fDrop = 0;
  }
  function fSweep(force, bud, gap, cap, hi) {
    if (!fWant()) return;
    var now = Date.now();
    if (!force && now - fSweepAt < (gap == null ? 900 : gap)) return;
    fSweepAt = now;
    fGcsE = 0;
    icTick();
    if (fRun) { fAgain = true; if (force) fAgainF = 1; if (hi) fAgainH = 1; return; }
    if (force) { fCache = Object.create(null); fCacheN = 0; }
    fCapV = hi ? F_GCS_E_HI : F_GCS_E;
    var sl = 6;
    var root = bodyEl() || docEl();
    if (!root) { fCapV = F_GCS_E; return; }
    var walker;
    try { walker = D.createTreeWalker(root, 1, null); } catch { fCapV = F_GCS_E; return; }
    var re = force ? 1 : 0, first = hi ? (bud || 10) : (bud || 8);
    if (first > 8) first = 8;
    var idx = 0, lim = cap || 20000, t0 = performance.now(), e2, n, ended = 0;
    fRun = 1;
    fRunF = force ? 1 : 0;
    fMark(root, re);
    while (idx < lim) {
      e2 = walker.nextNode();
      if (!e2) { idx = lim; ended = 1; break; }
      idx++;
      fMark(e2, re);
      if ((idx & 31) === 0 && performance.now() - t0 > first) break;
    }
    if (idx >= lim) {
      fRun = 0;
      fRunF = 0;
      fCapV = F_GCS_E;
      if (ended && !cap) fDoneFull = 1;
      if (fAgain) { fAgain = false; fSweepAt = 0; fSweep(fAgainF === 1, 20, 0, 0, fAgainH === 1); fAgainF = 0; fAgainH = 0; }
      return;
    }
    idle(function step() {
      if (!fWant() || !fRun) { fRun = 0; fRunF = 0; fCapV = F_GCS_E; return; }
      if (D.visibilityState === 'hidden') { fRun = 0; fRunF = 0; fCapV = F_GCS_E; return; }
      if (pfBusy()) { pfWait(function () { idle(step); }); return; }
      var s0 = performance.now();
      fGcsE = 0;
      while (idx < lim) {
        n = walker.nextNode();
        if (!n) { idx = lim; ended = 1; break; }
        idx++;
        fMark(n, re);
        if ((idx & 31) === 0 && performance.now() - s0 > sl) break;
      }
      if (idx < lim) { idle(step); return; }
      fRun = 0;
      fRunF = 0;
      fCapV = F_GCS_E;
      if (ended && !cap) fDoneFull = 1;
      if (fAgain) { fAgain = false; fSweepAt = 0; fSweep(fAgainF === 1, 20, 0, 0, fAgainH === 1); fAgainF = 0; fAgainH = 0; }
    });
  }
  var fRcN = 0;
  function fRecheck() {
    if (!fWant() || fRcT) return;
    if (fRcN >= 2) return;
    fRcT = setTimeout(fRcRun, 1200);
  }
  function fRcRun() {
    fRcT = 0;
    if (!fWant()) return;
    if (shList.length) fShRescan();
    fCache = Object.create(null); fCacheN = 0;
    if (Date.now() - fSweepAt > 2000) { fRcN++; fSweep(true, 24, 0, F_RC_CAP); }
  }

  var fShN = 0, fShQ = [], fShT = 0;
  var F_SH_MAX = 128;
  function fShWatch(r) {
    if (!r || r.__jbSW === 1 || !fWant()) return;
    if (fShN >= F_SH_MAX) return;
    fShN++;
    r.__jbSW = 1;
    try {
      var mo = new MutationObserver(function (recs) {
        if (!fWant()) return;
        if (fShStyleSig(recs)) { r.__jbRS = 1; fShCont(r); return; }
        fShQueue(r);
      });
      mo.observe(r, { childList: true, subtree: true, characterData: true });
      r.__jbMO = mo;
    } catch {}
    fShQueue(r);
  }
  function fShStyleSig(recs) {
    for (var i = 0; i < recs.length; i++) {
      var rec = recs[i], an = rec.addedNodes, j, t;
      for (j = 0; j < an.length; j++) {
        t = an[j];
        if (t.nodeType === 1 && (t.tagName === 'STYLE' || t.tagName === 'LINK')) return true;
        if (t.nodeType === 3 && t.parentNode && t.parentNode.tagName === 'STYLE') return true;
      }
      if (rec.type === 'characterData') {
        var p = rec.target && rec.target.parentNode;
        if (p && p.nodeType === 1 && (p.tagName === 'STYLE' || p.tagName === 'LINK')) return true;
      }
    }
    return false;
  }
  function fShQueue(r) {
    if (!r || !fWant()) return;
    var now = Date.now();
    if (r.__jbST && now - r.__jbST < 400) return;
    r.__jbST = now;
    if (fShQ.length > 200) return;
    fShQ.push(r);
    if (!fShT) fShT = setTimeout(fShRun, 120);
  }
  function fShCont(r) {
    if (fShQ.length > 200) return;
    r.__jbST = Date.now();
    fShQ.push(r);
    if (!fShT) fShT = setTimeout(fShRun, 0);
  }
  function fShRun() {
    fShT = 0;
    if (!fWant()) { fShQ.length = 0; return; }
    if (hidTab()) { fShT = setTimeout(fShRun, 700); return; }
    if (pfBusy()) { fShT = pfWait(fShRun); return; }
    soon(function () {
      if (!fWant()) { fShQ.length = 0; return; }
      fGcsE = 0;
      var end = performance.now() + 6;
      while (fShQ.length && performance.now() < end) fShSweep(fShQ.shift());
      if (fShQ.length) fShT = setTimeout(fShRun, 16);
    });
  }
  function fShSweep(r) {
    if (!r || !fWant()) return;
    var re = r.__jbRS === 1 ? 1 : 0;
    if (re) { fCache = Object.create(null); fCacheN = 0; }
    var w = r.__jbW2;
    if (!w) {
      try { w = D.createTreeWalker(r, 1, fWalkFilter); } catch { return; }
      r.__jbW2 = w;
    }
    var i = 0, t0 = performance.now(), e2;
    for (;;) {
      e2 = w.nextNode();
      if (!e2) { r.__jbW2 = null; if (re) r.__jbRS = 0; break; }
      fMark(e2, re, 1);
      i++;
      if (i >= 400) { fShCont(r); break; }
      if ((i & 7) === 0 && performance.now() - t0 > 5) { fShCont(r); break; }
    }
  }
  function fShRescan() {
    if (!fWant()) return;
    for (var q = 0; q < shList.length; q++) {
      var rec = shList[q];
      if (!rec || !rec.r) continue;
      fShWatch(rec.r);
      fShQueue(rec.r);
    }
  }
  function fShOff() {
    fShQ.length = 0;
    if (fShT) { clearTimeout(fShT); fShT = 0; }
    for (var q = 0; q < shList.length; q++) {
      var rec = shList[q];
      if (!rec || !rec.r) continue;
      try { if (rec.r.__jbMO) rec.r.__jbMO.disconnect(); } catch {}
      rec.r.__jbMO = null; rec.r.__jbSW = 0; rec.r.__jbW2 = null;
    }
  }

  function hexRGB(h) {
    h = (h || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return [255, 231, 179];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function eyeCss() {
    return 'html::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:2147483645;background:rgba(var(--jxb-eye,255,231,179),var(--jxb-eye-a,.18));contain:strict}';
  }
  function eyeAlpha() {
    var a = typeof cfg.eyeAlpha === 'number' && isFinite(cfg.eyeAlpha) ? cfg.eyeAlpha : .6;
    if (a < .1) a = .1;
    if (a > 1) a = 1;
    return a;
  }
  function eyeVar() {
    var r = IS_HTML ? docEl() : null;
    if (!r) return;
    var c = hexRGB(cfg.eyeColor);
    r.style.setProperty('--jxb-eye', c[0] + ',' + c[1] + ',' + c[2]);
    r.style.setProperty('--jxb-eye-a', (eyeAlpha() * .3).toFixed(3));
  }
  function buildCss() {
    var s = '';
    for (var q = 0; q < CSS_KEYS.length; q++) { var kk = CSS_KEYS[q]; if (cOn[kk] === true) s += F[kk].c; }
    if (fWant()) s += codeCss('html[data-jxb-wb] ');
    if (eyeActive()) s += eyeCss();
    if (cOn.invdark === true || cOn.autodark === true) {
      if (cOn.invdark !== true) s += AD_CSS;
      s += BASE_CSS;
      if (cOn.sbsmart === true || cOn.sbcss === true) s += INV_SB_X;
    }
    return s;
  }
  function applyCss() {
    watchHead();
    mtVars();
    mtCanvasSync();
    vhSync();
    var q, sh2 = '';
    if (on('font')) sh2 += F_SH_CSS;
    if (on('mactype')) sh2 += mtShCss();
    if (fWant()) sh2 += codeCss('');
    var t = buildCss(), ts = t + sh2, r2;
    if (shList.length) shDrop();
    if (t) {
      if (!docSheet) {
        if (!cssEl) {
          r2 = cssRoot();
          if (r2) {
            cssEl = el('style', null, null, 'jxb-css');
            try { r2.appendChild(cssEl); } catch { cssEl = null; }
          }
        } else if (!cssEl.isConnected) {
          r2 = cssRoot();
          if (r2) { try { r2.appendChild(cssEl); } catch {} }
        }
        if (cssEl && cssTxt !== t) { try { cssEl.textContent = t; } catch {} }
      } else {
        if (cssTxt !== t) {
          try { docSheet.replaceSync(t); } catch {
            try { docSheet.replaceSync(''); } catch {}
            try { D.adoptedStyleSheets = Array.prototype.filter.call(D.adoptedStyleSheets || [], function (x) { return x !== docSheet; }); } catch {}
            docSheetOn = 0; docSheet = null;
          }
        }
        if (docSheet && !docSheetOn) {
          try {
            var cur = D.adoptedStyleSheets;
            cur = cur ? Array.prototype.slice.call(cur) : [];
            if (cur.indexOf(docSheet) === -1) D.adoptedStyleSheets = cur.concat([docSheet]);
            docSheetOn = 1;
          } catch { docSheet = null; }
        }
        if (!docSheet) { cssTxt = ''; return applyCss(); }
      }
    } else if (cssEl) {
      try { cssEl.remove(); } catch {}
      cssEl = null;
    } else if (docSheet && cssTxt) {
      try { docSheet.replaceSync(''); } catch {}
    }
    cssTxt = t;
    if (ts !== shCss) {
      shCss = ts;
      if (shSheet) { try { shSheet.replaceSync(ts); } catch {} }
      for (q = 0; q < shList.length; q++) shStyle(shList[q].r, ts);
    } else if (shSheet) {
      for (q = 0; q < shList.length; q++) if (!shList[q].ad) shStyle(shList[q].r, ts);
    }
    keepLast();
  }

  var filtN = 0;
  function pushFilter() {
    filtN++;
    var d = docEl();
    if (filtN === 1 && d) d.classList.add('jb-open');
  }
  function popFilter() {
    if (filtN > 0) filtN--;
    var d2 = docEl();
    if (filtN === 0 && d2) d2.classList.remove('jb-open');
  }

  var barEl = null;
  function barRS() { if (D.readyState === 'complete') barEnd(); }
  function barEnd() {
    D.removeEventListener('readystatechange', barRS);
    W.removeEventListener('load', barEnd);
    if (!barEl) return;
    var b = barEl;
    barEl = null;
    b.style.animation = 'none';
    b.style.transform = 'scaleX(1)';
    b.style.opacity = '0';
    setTimeout(function () { if (b.parentNode) b.remove(); }, 420);
  }
  var barWait = 0;
  function barSync() {
    if (!on('bar')) { barEnd(); return; }
    if (barEl || D.readyState === 'complete') return;
    if (!bodyEl()) {
      if (!barWait) {
        barWait = 1;
        once(D, 'DOMContentLoaded', function () { barWait = 0; barSync(); });
      }
      return;
    }
    var root = mountEl();
    if (!root) return;
    barEl = el('div', 'on', null, 'jxb-bar');
    barEl.appendChild(el('i'));
    root.appendChild(barEl);
    W.addEventListener('load', barEnd, { once: true });
    D.addEventListener('readystatechange', barRS);
  }

  var CP_TAIL = /^[（(【\[「『]?\s*(?:本文|原文|文章|内容|出处|来源|转自|转载|摘编|版权|声明|作者|撰文|编辑|责任编辑|责编|审核|监审|标题|题图|图片|配图|视频|扫码|扫描|关注|微信|公众号|更多|相关阅读|推荐阅读|点击|阅读原文|免责|本站|本网站|如需|转载请|未经)/;
  var TRACK_EXACT = {
    fbclid: 1, gclid: 1, gclsrc: 1, dclid: 1, msclkid: 1, yclid: 1, igshid: 1, mc_cid: 1, mc_eid: 1,
    _ga: 1, _gl: 1, si: 1, ref_src: 1, ref_url: 1, wfr: 1, unique_k: 1, spm_id_from: 1, from_spmid: 1,
    vd_source: 1, timestamp: 1, scene: 1, srcid: 1, tt_from: 1, share_token: 1, utm: 1
  };
  function isTrackKey(k) {
    var s = (k || '').toLowerCase();
    if (!s) return false;
    return /^(?:utm_|spm|share_|vd_|hmsr|hmpl|hmcu|hmkw|hmci)/.test(s) || TRACK_EXACT[s] === 1;
  }
  function cleanUrl(u) {
    if (!u || u.charAt(0) === '#') return u;
    var m = /^(https?:\/\/[^?#]*)\?([^#]*)(.*)$/i.exec(u);
    if (!m) return u;
    var parts = m[2].split('&'), keep = [], removed = 0, q, p, key;
    for (q = 0; q < parts.length; q++) {
      p = parts[q];
      if (!p) { keep.push(p); continue; }
      key = p.split('=')[0];
      try { key = decodeURIComponent(key); } catch {}
      if (isTrackKey(key)) { removed++; continue; }
      keep.push(p);
    }
    if (!removed) return u;
    while (keep.length && !keep[keep.length - 1]) keep.pop();
    while (keep.length && !keep[0]) keep.shift();
    return m[1] + (keep.length ? '?' + keep.join('&') : '') + m[3];
  }
  function urlCleanText(t) {
    return t.replace(/https?:\/\/[^\s"'<>，。；：！？、（）【】「」《》]+/g, function (u) {
      var m = /[.,;:!?)\]]+$/.exec(u), tail = m ? m[0] : '';
      if (tail) u = u.slice(0, u.length - tail.length);
      return cleanUrl(u) + tail;
    });
  }
  function cpClean(t, sel) {
    var s = t.replace(/\r\n?/g, '\n').replace(/[\u200b\u200c\u200d\u2060\ufeff]/g, '');
    var inCode = false;
    try {
      var n = sel && sel.anchorNode, e0 = n && (n.nodeType === 1 ? n : n.parentNode);
      inCode = !!(e0 && e0.closest && e0.closest('pre,code,kbd,samp,textarea,input,[contenteditable]'));
    } catch {}
    var lines = s.split('\n'), q, last, tx;
    for (q = 0; q < lines.length; q++) lines[q] = lines[q].replace(/[ \t\u3000]+$/, '');
    for (q = 0; q < 3; q++) {
      last = -1;
      for (var r = lines.length - 1; r >= 0; r--) if (lines[r].trim()) { last = r; break; }
      if (last < 0) break;
      tx = lines[last].trim();
      if (tx.length > 100 || !CP_TAIL.test(tx) || F_URL.test(tx)) break;
      lines.splice(last, 1);
    }
    var out = [], prevOpen = false, w, raw, tr, body, ind, cand, sep;
    for (w = 0; w < lines.length; w++) {
      raw = lines[w];
      tr = raw.trim();
      if (!tr) {
        if (out.length && out[out.length - 1] !== '') out.push('');
        prevOpen = false;
        continue;
      }
      ind = /^[ \t\u3000]{2,}/.test(raw);
      body = (ind || inCode) ? raw : tr;
      cand = out.length ? out[out.length - 1] : '';
      if (!inCode && prevOpen && !ind && cand && cand.length >= (/[\u3400-\u9fff]/.test(cand) ? 20 : 40) && !/^(?:[-*·•+>]|#{1,6}\s|\d+[.、)）])/.test(tr)) {
        sep = (/[A-Za-z0-9,;:)]$/.test(cand) && /^[A-Za-z0-9(]/.test(tr)) ? ' ' : '';
        out[out.length - 1] = cand + sep + tr;
      } else out.push(body);
      prevOpen = !/[。！？!?…；;)\]】」』”’"'.]$/.test(tr) && !/^(?:[-*·•+>]|#{1,6}\s|\d+[.、)）])/.test(tr);
    }
    while (out.length && !out[0]) out.shift();
    while (out.length && !out[out.length - 1]) out.pop();
    var res = out.join('\n').replace(/\n{3,}/g, '\n\n');
    return F_SP.test(res) ? res : t;
  }
  var cpFn = null, urlFixed = false, cpDone = 0;
  function cpOn(e) {
    try {
      var sel = D.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      var txt = sel.toString();
      if (!txt || !F_SP.test(txt)) return;
      var out = txt;
      if (on('cpclean')) out = cpClean(out, sel);
      if (on('urlclean')) out = urlCleanText(out);
      if (out === txt || !e.clipboardData) return;
      e.clipboardData.setData('text/plain', out);
      e.preventDefault();
      cpDone = 1;
    } catch {}
  }
  function urlAuto() {
    if (!on('urlclean') || urlFixed) return;
    urlFixed = true;
    try {
      var h = location.href, c = cleanUrl(h);
      if (c !== h && W.history && history.replaceState) history.replaceState(history.state, '', c);
    } catch {}
  }
  function cpSync() {
    if (!on('cpclean') && !on('urlclean')) {
      if (cpFn) { D.removeEventListener('copy', cpFn, true); cpFn = null; }
      return;
    }
    if (!cpFn) { cpFn = cpOn; D.addEventListener('copy', cpFn, true); }
    urlAuto();
  }

  var BG_SEL = 'div,section,article,main,aside,header,footer,ul,ol,li,table,td,th,dl,dt,dd,blockquote,pre';
  var BG_PAL = ['rgb(247,245,240)', 'rgb(241,247,244)', 'rgb(239,243,248)', 'rgb(248,243,236)', 'rgb(243,239,248)', 'rgb(237,246,241)', 'rgb(248,245,233)', 'rgb(241,241,247)'];
  function tagMap(sel) {
    var m = Object.create(null), a = sel.split(',');
    for (var q = 0; q < a.length; q++) m[a[q].toUpperCase()] = 1;
    return m;
  }
  var BG_TAG = tagMap(BG_SEL);
  var bgOn = false, bgPend = [], bgTimer = 0, bgSet = null, bgLim = 480, bgTick = 0, bgIdx = 0, bgRaf = 0, bgGen = 0;
  function bgOwn(n) {
    if (!bgSet || !n || n.nodeType !== 1 || !n.isConnected) return false;
    if (!BG_TAG[n.tagName]) return false;
    if (bgSet.has(n)) return false;
    if (n.style && n.style.backgroundColor) return false;
    if (n.closest && n.closest('#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-eye-mix,#jxb-bar,#jxb-toast,#jxb-tm-pop,#jxb-mt-pv')) return false;
    return true;
  }
  function bgBatch() {
    if (!bgOn || !bgSet) return;
    var room = bgLim - bgSet.size;
    if (room <= 0) { bgPend.length = 0; return; }
    var batch = bgPend.splice(0, 128), out = null, q, n, bc;
    for (q = 0; q < batch.length && q < room; q++) {
      n = batch[q];
      if (!bgOwn(n)) continue;
      try { bc = getComputedStyle(n).backgroundColor; } catch { continue; }
      if (bc !== 'rgb(255, 255, 255)') continue;
      (out || (out = [])).push(n);
    }
    if (out) for (q = 0; q < out.length; q++) { bgSet.add(out[q]); out[q].style.backgroundColor = BG_PAL[(bgIdx++) & 7]; }
  }
  var bgOrig = null;
  function bgRoot() {
    var b = bodyEl(), r = docEl();
    if (!bgOrig) bgOrig = { b: b ? b.style.backgroundColor : '', r: r ? r.style.backgroundColor : '' };
    if (b && !bgSet.has(b)) { b.style.backgroundColor = BG_PAL[(bgIdx++) & 7]; bgSet.add(b); }
    if (r && !bgSet.has(r)) { r.style.backgroundColor = BG_PAL[(bgIdx++) & 7]; bgSet.add(r); }
  }
  function bgScan() {
    if (!bgOn || !bgSet) return;
    var gen = ++bgGen, rounds = 0, list = null, idx = 0, total = 0;
    function query() {
      try { list = D.querySelectorAll(BG_SEL); } catch { list = null; }
      idx = 0;
      total = list ? Math.min(list.length, 3000) : 0;
    }
    query();
    (function step() {
      if (!bgOn || !bgSet || gen !== bgGen) return;
      if (pfBusy()) { pfWait(function () { raf(step); }); return; }
      if (!cssReady()) { raf(step); return; }
      var end = performance.now() + 4;
      while (idx < total && bgSet.size < bgLim) {
        bgPend.push(list[idx++]);
        if (bgPend.length >= 160) { bgBatch(); if (performance.now() > end) break; }
      }
      if (bgPend.length) bgBatch();
      if (idx < total && bgSet.size < bgLim) { raf(step); return; }
      if (D.readyState === 'loading' && bgSet.size < bgLim && ++rounds < 10) { query(); setTimeout(function () { raf(step); }, 110); }
    })();
  }
  function bgDom() {
    if (!bgOn) return;
    bgRoot();
    bgScan();
  }
  function bgSoon() {
    if (bgTimer || bgRaf) return;
    if (D.readyState === 'complete') { bgTimer = setTimeout(bgFlush, 60); return; }
    bgRaf = raf(function () { bgRaf = 0; bgFlush(); });
  }
  function bgFlush() {
    bgTimer = 0;
    if (!bgOn || !bgSet) { bgPend.length = 0; return; }
    if (hidTab()) { bgTimer = setTimeout(bgFlush, 700); return; }
    if (pfBusy()) { bgTimer = pfWait(bgFlush); return; }
    if (!cssReady()) { bgSoon(); return; }
    bgBatch();
    if (++bgTick >= 20) {
      bgTick = 0;
      bgSet.forEach(function (x) { if (!x.isConnected) bgSet.delete(x); });
    }
    if (bgPend.length && bgSet.size < bgLim) bgSoon();
  }
  function bgQueue() {
    if (!pfBusy() && bgPend.length <= 400) { bgBatch(); return; }
    bgSoon();
  }
  function bgStart() {
    if (bgOn) return;
    bgOn = true;
    bgSet = new Set();
    bgRoot();
    bgScan();
    if (D.readyState === 'loading') { once(D, 'DOMContentLoaded', bgDom); once(W, 'load', bgDom); }
    else once(W, 'load', bgDom);
  }
  function bgStop() {
    bgOn = false;
    if (bgTimer) { clearTimeout(bgTimer); bgTimer = 0; }
    if (bgRaf) { cancelAnimationFrame(bgRaf); bgRaf = 0; }
    bgPend.length = 0;
    if (bgSet) {
      bgSet.forEach(function (n) {
        if (!n.style) return;
        n.style.backgroundColor = '';
        if (!n.style.cssText && n.hasAttribute('style')) n.removeAttribute('style');
      });
      bgSet.clear();
    }
    bgSet = null;
    if (bgOrig) {
      var b = bodyEl(), r = docEl();
      if (b) b.style.backgroundColor = bgOrig.b;
      if (r) r.style.backgroundColor = bgOrig.r;
      bgOrig = null;
    }
  }
  function bgActive() { return on('bg') || autoIs('bg'); }
  function bgSync() {
    if (!bgActive() || !docEl() || !(bodyEl() || adKnown === 1) || invActive() || ebActive() || (cfg.skipBg !== false && adSiteDark())) { bgStop(); return; }
    bgStart();
  }
  var uiOpen = 0;
  function dkLum(r, g, b) { return r * .299 + g * .587 + b * .114; }
  var dkRGBc = Object.create(null), dkRGBN = 0;
  function dkRGB(s) {
    if (!s) return null;
    var hit = dkRGBc[s];
    if (hit !== undefined) return hit;
    var out = null;
    var m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?/.exec(s);
    if (m && !(m[4] !== undefined && parseFloat(m[4]) < .5)) out = [+m[1], +m[2], +m[3]];
    if (dkRGBN > 3000) { dkRGBc = Object.create(null); dkRGBN = 0; }
    dkRGBc[s] = out; dkRGBN++;
    return out;
  }
  var fsHide = 0, invWarn = 0, invSkip = 0;
  function fsSync() {
    var rd = docEl();
    if (!rd) return;
    var inv = invActive(), f = inv && (D.fullscreenElement || D.webkitFullscreenElement);
    if (f) {
      fsHide = 1;
      rd.classList.remove('jb-inv');
      rd.classList.add('jb-fs');
    } else {
      fsHide = 0;
      rd.classList.remove('jb-fs');
      if (inv && !invSkip) rd.classList.add('jb-inv');
    }
  }
  function autoPick() {
    var t = cfg.autoTarget;
    if (AUTO_T[t] !== 1) return 'inv';
    if (IS_MOB && AUTO_MOB[t] !== 1) return 'inv';
    return t;
  }
  function skipOf(t) {
    if (t === 'inv') return cfg.skipInv !== false;
    if (t === 'eb') return cfg.skipEb !== false;
    if (t === 'bg') return cfg.skipBg !== false;
    return false;
  }
  function autoSkip() { return skipOf(autoPick()) && adSiteDark() === true; }
  function autoWant() {
    if (!on('autodark') || adWant !== true || !(!!bodyEl() || adKnown === 1) || !docEl()) return false;
    return !autoSkip();
  }
  function autoIs(t) { return autoWant() && autoPick() === t; }
  function autoName() {
    for (var q = 0; q < AUTO_OPT.length; q++) if (AUTO_OPT[q][0] === autoPick()) return AUTO_OPT[q][1];
    return AUTO_OPT[0][1];
  }
  function invActive() { return on('invdark') || autoIs('inv'); }
  function eyeActive() { return on('eye') || autoIs('eye'); }
  function adNudge() {
    var rn = docEl();
    if (!rn || !on('invdark')) return;
    try { rn.style.transform = 'translateZ(0)'; } catch { return; }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { try { rn.style.transform = ''; } catch {} });
    });
  }
  function invSync() {
    var rd = docEl(), inv = invActive(), sd = (inv && cfg.skipInv !== false) ? adSiteDark() : false;
    invSkip = (inv && sd) ? 1 : 0;
    if (rd) {
      if (inv && !sd) {
        if (!fsHide) rd.classList.add('jb-inv');
      } else {
        rd.classList.remove('jb-inv');
        if (!inv) invWarn = 0;
      }
      if (sd && on('invdark') && !invWarn && D.readyState !== 'loading') { invWarn = 1; toast('此站已是深色，已自动跳过反色'); }
    }
    if (inv && !sd) { adNudge(); fsSync(); }
    else if (fsHide) fsSync();
    bgSync();
  }
  if (D.readyState === 'loading') {
    once(D, 'DOMContentLoaded', adNudge);
    once(W, 'load', adNudge);
  } else adNudge();
  once(W, 'pageshow', adNudge);
  D.addEventListener('fullscreenchange', fsSync, true);
  D.addEventListener('webkitfullscreenchange', fsSync, true);

  var EB_SEL = 'html,body,div,section,article,main,aside,header,footer,nav,ul,ol,li,table,thead,tbody,tfoot,tr,dl,dt,dd,blockquote,pre,form,fieldset,legend,figure,figcaption,details,summary,p,h1,h2,h3,h4,h5,h6,h7,h8,h9,button,input,textarea,select';
  var EB_TAG = tagMap(EB_SEL);
  var EB_SKIP = '#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-eye-mix,#jxb-bar,#jxb-toast,#jxb-tm-pop,#jxb-mt-pv';
  var EB_LUM = 236, EB_K = .6;
  var ebOn = false, ebMap = null, ebPend = [], ebT = 0, ebTick = 0, ebRaf = 0, ebGate = 0, ebGen = 0;
  var ebTintC = Object.create(null), ebTintKey = '';
  function ebTint(c) {
    var key = cfg.eyeBgColor;
    if (key !== ebTintKey) { ebTintKey = key; ebTintC = Object.create(null); }
    var k = c[0] + ',' + c[1] + ',' + c[2], v = ebTintC[k];
    if (v) return v;
    var e = hexRGB(key);
    v = 'rgb(' + Math.round(c[0] + (e[0] - c[0]) * EB_K) + ',' + Math.round(c[1] + (e[1] - c[1]) * EB_K) + ',' + Math.round(c[2] + (e[2] - c[2]) * EB_K) + ')';
    ebTintC[k] = v;
    return v;
  }
  function ebPaint(n, c) {
    if (!n || !n.style) return;
    if (n.__jbEb === undefined) {
      try { n.__jbEb = n.style.getPropertyValue('background-color') + '\u0001' + n.style.getPropertyPriority('background-color'); } catch { return; }
    }
    try { n.style.setProperty('background-color', ebTint(c), 'important'); } catch { return; }
    if (ebMap) ebMap.set(n, c);
  }
  function ebOne(n) {
    if (!ebOn || !ebMap || !n || n.nodeType !== 1 || !n.isConnected) return;
    if (!EB_TAG[n.tagName]) return;
    if (ebMap.has(n)) return;
    if (uiOpen && n.closest) { try { if (n.closest(EB_SKIP)) return; } catch {} }
    var cs;
    try { cs = getComputedStyle(n); } catch { return; }
    var c = dkRGB(cs.backgroundColor);
    if (!c) {
      if (n === docEl()) c = [255, 255, 255];
      else if (n === bodyEl()) {
        var hc = null;
        try { hc = dkRGB(getComputedStyle(docEl()).backgroundColor); } catch {}
        if (!hc || dkLum(hc[0], hc[1], hc[2]) >= EB_LUM) c = [255, 255, 255]; else return;
      } else {
        var rt = n.__jbEbt || 0;
        if (rt < 4 && D.readyState !== 'complete') { n.__jbEbt = rt + 1; ebPend.push(n); }
        return;
      }
    }
    if (dkLum(c[0], c[1], c[2]) < EB_LUM) return;
    if (ebGate && !(c[0] === 255 && c[1] === 255 && c[2] === 255)) return;
    ebPaint(n, c);
  }
  function ebScan() {
    if (!ebOn) return;
    var gen = ++ebGen, rounds = 0, list = null, idx = 0, total = 0;
    function query() {
      try { list = D.querySelectorAll(EB_SEL); } catch { list = null; }
      idx = 0;
      total = list ? Math.min(list.length, 3000) : 0;
    }
    query();
    (function step() {
      if (!ebOn || gen !== ebGen) return;
      if (pfBusy()) { pfWait(function () { raf(step); }); return; }
      ebGate = cssReady() ? 0 : 1;
      var end = performance.now() + 4;
      while (idx < total) {
        ebOne(list[idx++]);
        if ((idx & 15) === 0 && performance.now() > end) break;
      }
      if (idx < total) { raf(step); return; }
      if (D.readyState === 'loading' && ++rounds < 10) { query(); setTimeout(function () { raf(step); }, 110); }
    })();
  }
  function ebSoon() {
    if (ebT || ebRaf) return;
    if (D.readyState === 'complete') { ebT = setTimeout(ebBatch, 60); return; }
    ebRaf = raf(function () { ebRaf = 0; ebBatch(); });
  }
  function ebBatch() {
    ebT = 0;
    if (!ebOn) { ebPend.length = 0; return; }
    if (hidTab()) { ebT = setTimeout(ebBatch, 700); return; }
    if (pfBusy()) { ebT = pfWait(ebBatch); return; }
    ebGate = cssReady() ? 0 : 1;
    var arr = ebPend.splice(0, 300), q = 0, end = performance.now() + (D.readyState === 'loading' ? 5 : 10);
    for (; q < arr.length; q++) {
      ebOne(arr[q]);
      if ((q & 7) === 7 && performance.now() > end) break;
    }
    if (q < arr.length) ebPend = arr.slice(q).concat(ebPend);
    if (++ebTick >= 20) {
      ebTick = 0;
      ebMap.forEach(function (v, n) { if (!n || !n.isConnected) ebMap.delete(n); });
    }
    if (ebPend.length) ebSoon();
  }
  function ebQueue() {
    if (!pfBusy() && ebPend.length <= 300) { ebBatch(); return; }
    ebSoon();
  }
  function ebRetint() {
    if (!ebOn || !ebMap) return;
    ebMap.forEach(function (c, n) {
      if (!n || !n.style) return;
      try { n.style.setProperty('background-color', ebTint(c), 'important'); } catch {}
    });
  }
  function ebRestoreOne(n) {
    var v = n.__jbEb, st = n.style;
    try { n.__jbEb = undefined; } catch {}
    if (v === undefined || !st) return;
    var a = String(v).split('\u0001');
    if (a[0]) st.setProperty('background-color', a[0], a[1] || ''); else st.removeProperty('background-color');
    if (!st.cssText && n.hasAttribute('style')) n.removeAttribute('style');
  }
  function ebRestoreAll() {
    var root = docEl();
    if (!root) return;
    if (root.__jbEb !== undefined) ebRestoreOne(root);
    var w, n;
    try { w = D.createTreeWalker(root, 1, null); } catch { return; }
    while ((n = w.nextNode())) if (n.__jbEb !== undefined) ebRestoreOne(n);
  }
  function ebStart() {
    if (ebOn) return;
    ebOn = true;
    ebMap = new Map();
    ebOne(docEl());
    ebOne(bodyEl());
    ebScan();
    if (D.readyState === 'loading') once(D, 'DOMContentLoaded', ebScan);
    else once(W, 'load', ebScan);
    moSync();
  }
  function ebStop() {
    if (!ebOn) return;
    ebOn = false;
    if (ebT) { clearTimeout(ebT); ebT = 0; }
    if (ebRaf) { cancelAnimationFrame(ebRaf); ebRaf = 0; }
    ebPend.length = 0;
    ebRestoreAll();
    ebMap = null;
    moSync();
  }
  function ebActive() { return on('eyebg') || autoIs('eb'); }
  function ebSync() {
    if (!ebActive() || !docEl() || !(bodyEl() || adKnown === 1) || invActive() || (cfg.skipEb !== false && adSiteDark())) { ebStop(); return; }
    ebStart();
  }
  function visSync() {
    var rdy = !!bodyEl() || adKnown === 1;
    var inv = invActive(), eb = !inv && ebActive() && rdy && !!docEl() && !(cfg.skipEb !== false && adSiteDark()), bgr = !inv && !eb && bgActive() && rdy && !!docEl() && !(cfg.skipBg !== false && adSiteDark());
    if (!eb && ebOn) ebStop();
    if (!bgr && bgOn) bgStop();
    if (eb) {
      if (!ebOn) ebStart();
      else { ebOne(docEl()); ebOne(bodyEl()); }
      var rd = docEl();
      if (rd) rd.classList.remove('jb-inv');
      invSkip = 1;
    } else invSync();
    if (bgr) {
      if (!bgOn) bgStart();
      else if (bodyEl()) bgRoot();
    }
    applyCss();
  }

  var lazySet = null;
  function lazyMark(img) {
    if (!img || img.tagName !== 'IMG' || img.hasAttribute('loading')) return;
    if (img.getAttribute('fetchpriority') === 'high') return;
    img.setAttribute('loading', 'lazy');
    lazySet.add(img);
  }

  function lazyPick(list) {
    if (!lazySet) return;
    var lim = (W.innerHeight || 800) * 2, pick = [], q, im, n = Math.min(list.length, 240), top;
    for (q = 0; q < n; q++) {
      im = list[q];
      if (!im || im.tagName !== 'IMG') continue;
      if (im.hasAttribute('loading') || im.getAttribute('fetchpriority') === 'high') continue;
      try { top = im.getBoundingClientRect().top; } catch { continue; }
      if (top >= lim) pick.push(im);
    }
    for (q = 0; q < pick.length; q++) lazyMark(pick[q]);
  }
  function lazyScan(root) {
    if (!lazySet) return;
    var scope = root || D, list;
    if (scope.nodeType === 1) {
      if (scope.tagName === 'IMG') { lazyPick([scope]); return; }
    }
    try { list = scope.querySelectorAll ? scope.querySelectorAll('img') : null; } catch { return; }
    if (list && list.length) lazyPick(list);
  }
  var lazyPend = [], lazyImgs = [], lazyT = 0;
  function lazyFlush() {
    lazyT = 0;
    if (!lazySet) { lazyPend.length = 0; lazyImgs.length = 0; return; }
    if (hidTab()) { lazyT = setTimeout(lazyFlush, 700); return; }
    if (pfBusy()) { lazyT = pfWait(lazyFlush); return; }
    if (lazyImgs.length) lazyPick(lazyImgs.splice(0, 300));
    var end = performance.now() + 6;
    while (lazyPend.length && performance.now() < end) lazyScan(lazyPend.shift());
    if (lazyPend.length || lazyImgs.length) lazyT = setTimeout(lazyFlush, 120);
  }
  function lazyQueue(root) {
    if (!lazySet || !root || root.nodeType !== 1) return;
    if (root.tagName === 'IMG') {
      if (lazyImgs.length >= 600) lazyImgs.length = 0;
      lazyImgs.push(root);
    } else {
      try { if (!root.querySelector('img')) return; } catch { return; }
      if (lazyPend.length >= 24) { lazyPend.length = 0; lazyPend.push(D); }
      else lazyPend.push(root);
    }
    if (!lazyT) lazyT = setTimeout(lazyFlush, 120);
  }
  var lazyScanT = 0;
  function lazyRescan() {
    if (lazyScanT || !lazySet) return;
    lazyScanT = setTimeout(function () { lazyScanT = 0; if (lazySet) lazyScan(D); }, 80);
  }
  function lazyStart() {
    if (lazySet) return;
    lazySet = new Set();
    if (D.readyState === 'loading') once(D, 'DOMContentLoaded', lazyRescan);
    else lazyRescan();
  }
  function lazyStop() {
    if (lazyT) { clearTimeout(lazyT); lazyT = 0; }
    if (lazyScanT) { clearTimeout(lazyScanT); lazyScanT = 0; }
    lazyPend.length = 0;
    lazyImgs.length = 0;
    if (!lazySet) return;
    lazySet.forEach(function (im) { if (im.isConnected && im.hasAttribute('loading')) im.removeAttribute('loading'); });
    lazySet.clear();
    lazySet = null;
  }
  function lazySync() { if (on('lazy')) lazyStart(); else lazyStop(); }

  var MO = null, moOn = false, moTgt = null;

  function pushTree(pend, n, tagm) {
    if (tagm[n.tagName]) pend.push(n);
    var ch = n.children, len = ch.length < 10 ? ch.length : 10, c, e, g, d, dl;
    for (c = 0; c < len; c++) {
      e = ch[c];
      if (tagm[e.tagName]) pend.push(e);
      d = e.children; dl = d.length < 8 ? d.length : 8;
      for (g = 0; g < dl; g++) if (tagm[d[g].tagName]) pend.push(d[g]);
    }
  }
  function pushTree2(n, tgA, pa, tgB, pb) {
    var t = n.tagName;
    if (tgA[t]) pa.push(n);
    if (tgB[t]) pb.push(n);
    var ch = n.children, len = ch.length < 10 ? ch.length : 10, c, e, g, d, dl;
    for (c = 0; c < len; c++) {
      e = ch[c]; t = e.tagName;
      if (tgA[t]) pa.push(e);
      if (tgB[t]) pb.push(e);
      d = e.children; dl = d.length < 8 ? d.length : 8;
      for (g = 0; g < dl; g++) {
        t = d[g].tagName;
        if (tgA[t]) pa.push(d[g]);
        if (tgB[t]) pb.push(d[g]);
      }
    }
  }
  function onMuts(list) {
    if (!list || !list.length) return;
    if (D.visibilityState === 'hidden') return;
    var loading = D.readyState === 'loading';
    var doBg = on('bg') && bgOn, doLz = on('lazy') && !!lazySet, doF = fWant() && !loading;
    var doNs = nsOn, doFd = fadeOn, doEb = ebOn, fFresh = fWant();
    var fBud = fFresh ? (loading ? 96 : 120) : 0;
    if (!doBg && !doLz && !doF && !doNs && !doFd && !doEb && !fFresh) return;
    for (var a = 0; a < list.length; a++) {
      var added = list[a].addedNodes;
      if (!added || !added.length) continue;
      for (var b = 0; b < added.length; b++) {
        var n = added[b];
        if (!n) continue;
        if (n.id && n.id.indexOf('jxb-') === 0) continue;
        if (uiOpen && n.closest && n.closest(UI_SKIP_SEL)) continue;
        if (n.tagName === 'STYLE') icDirty = 1;
        else if (n.tagName === 'LINK') { if (!n.hasAttribute('data-jxb-pf') && !n.hasAttribute('data-jxb-dns')) icDirty = 1; }
        if (vhZ > 0 && n.nodeType === 1) vhQueue(n);
        if (fFresh && fBud > 0 && n.nodeType === 1) fBud -= fMarkNear(n, fBud);
        if (doF && n.nodeType === 1) fQueue(n);
        else if (doF && n.nodeType === 3 && F_SP.test(n.nodeValue || '')) {
          var tp = n.parentNode;
          if (tp && tp.nodeType === 1 && !tp.hasAttribute('data-jxb-tx') && !tp.hasAttribute('data-jxb-ic')) fQueue(tp, 1);
        }
        if (n.nodeType !== 1) continue;
        if (doNs) {
          if (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || (n.hasAttribute && n.hasAttribute('contenteditable'))) spellOne(n);
          else if (n.firstElementChild) nsQueue(n);
        }
        if (doFd) {
          if (n.tagName === 'IMG') fadeImg(n);
          else if (n.firstElementChild) fdQueue(n);
        }
        if (doLz) {
          if (n.tagName === 'IMG') lazyQueue(n);
          else if (n.firstElementChild) lazyQueue(n);
        }
        if (doBg && doEb) pushTree2(n, BG_TAG, bgPend, EB_TAG, ebPend);
        else if (doBg) pushTree(bgPend, n, BG_TAG);
        else if (doEb) pushTree(ebPend, n, EB_TAG);
      }
    }
    if (bgPend.length > 400) bgPend.splice(0, bgPend.length - 400);
    if (doBg && bgPend.length) bgQueue();
    if (ebPend.length > 400) ebPend.splice(0, ebPend.length - 400);
    if (doEb && ebPend.length) ebQueue();
  }
  var moPend = null, moRaf = 0, moTml = 0;
  function flushMo() {
    if (moRaf) { cancelAnimationFrame(moRaf); moRaf = 0; }
    if (moTml) { clearTimeout(moTml); moTml = 0; }
    var l = moPend;
    moPend = null;
    if (l && l.length) onMuts(l);
  }
  function moCb(list) {
    if (!list || !list.length) return;
    if (!moPend) moPend = [];
    for (var q = 0; q < list.length; q++) moPend.push(list[q]);
    if (moPend.length >= 600) { flushMo(); return; }
    if (!moRaf) { moRaf = requestAnimationFrame(flushMo); moTml = setTimeout(flushMo, 250); }
  }
  function moSync() {
    var need = !!bgOn || !!lazySet || ebOn || fWant() || nsOn || fadeOn;
    if (need) {
      var moTarget = docEl();
      if (!MO) { try { MO = new MutationObserver(moCb); } catch { return; } }
      if (!moTarget) return;
      if (!moOn || moTgt !== moTarget) {
        try { MO.disconnect(); MO.observe(moTarget, { childList: true, subtree: true }); moTgt = moTarget; moOn = true; } catch {}
      }
    } else if (moOn) { MO.disconnect(); moOn = false; moTgt = null; if (moPend) flushMo(); }
  }
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState === 'hidden') {
      if (MO && moOn) { MO.disconnect(); moOn = false; moTgt = null; }
      if (moPend) flushMo();
    } else {
      moSync();
      adWake();
      if (fWant()) { if (fPend.length || fDefer.length) fFlush(); fSweep(false, 8, 0); }
    }
  }, { passive: true });

  var ulOn = false, ulS = null, ulC = null, ulCp = null;
  function ulSkip(t) {
    if (!t || t.nodeType !== 1) return false;
    if (t.isContentEditable) return true;
    var tag = t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (!t.closest) return false;
    try { return !!t.closest('[contenteditable=""],[contenteditable="true"],[role="textbox"],.ace_editor,.CodeMirror,.monaco-editor'); } catch { return false; }
  }
  function ulStart() {
    if (ulOn) return;
    ulOn = true;
    ulS = function (e) { if (ulSkip(e.target)) return; e.stopImmediatePropagation(); };
    ulC = function (e) { if (ulSkip(e.target)) return; e.stopImmediatePropagation(); };
    ulCp = function (e) {
      if (ulSkip(e.target)) return;
      setTimeout(function () {
        var mine = cpDone;
        cpDone = 0;
        if (!e.defaultPrevented || mine) return;
        var t = String(W.getSelection ? W.getSelection() : '');
        if (t && navigator.clipboard && navigator.clipboard.writeText) {
          try { navigator.clipboard.writeText(t).catch(noop); } catch (er) {}
        }
      }, 0);
    };
    W.addEventListener('selectstart', ulS, true);
    W.addEventListener('contextmenu', ulC, true);
    W.addEventListener('copy', ulCp, true);
  }
  function ulStop() {
    if (!ulOn) return;
    ulOn = false;
    W.removeEventListener('selectstart', ulS, true);
    W.removeEventListener('contextmenu', ulC, true);
    W.removeEventListener('copy', ulCp, true);
  }
  function ulSync() { if (on('unlock')) ulStart(); else ulStop(); }

  var sbHot = false, sbOn = false, sbRaf = 0, sbX = 0, sbY = 0, sbTgt = null, sbTimer = 0;
  var sbT0 = 0, sbPend = 0;
  var SB_NEAR = 16;
  var SB_HIT_GAP = 55;
  var SB_DELAY = 5000;
  function sbSet(v) {
    if (v === sbHot) return;
    sbHot = v;
    var d = docEl();
    if (d) { try { d.classList.toggle('jb-sbhot', v); } catch {} }
  }
  function sbApply(v) {
    if (v) {
      if (sbTimer) { clearTimeout(sbTimer); sbTimer = 0; }
      sbSet(true);
      return;
    }
    if (!sbHot || sbTimer) return;
    sbTimer = setTimeout(function () {
      sbTimer = 0;
      if (!sbOn) return;
      sbSet(false);
    }, SB_DELAY);
  }
  function sbNearEl(n, x, y) {
    var r;
    try { r = n.getBoundingClientRect(); } catch { return false; }
    if (r.width < 24 || r.height < 24) return false;
    if (n.offsetWidth - n.clientWidth > 4 && x >= r.right - SB_NEAR && x <= r.right + 2 && y >= r.top && y <= r.bottom) return true;
    if (n.offsetHeight - n.clientHeight > 4 && y >= r.bottom - SB_NEAR && y <= r.bottom + 2 && x >= r.left && x <= r.right) return true;
    return false;
  }
  var sbChKey = null, sbChAt = 0, sbChArr = null;
  function sbChain(t) {
    var now = performance.now();
    if (t === sbChKey && sbChArr && now - sbChAt < 1000) return sbChArr;
    var out = [], se = D.scrollingElement || docEl(), bd = bodyEl(), n, q, cs, oy, ox;
    for (n = t, q = 0; n && n.nodeType === 1 && q < 10; n = n.parentElement, q++) {
      if (n === se || n === docEl() || n === bd) break;
      try { cs = getComputedStyle(n); } catch { continue; }
      if (!cs) continue;
      oy = cs.overflowY;
      ox = cs.overflowX;
      if (oy === 'auto' || oy === 'scroll' || oy === 'overlay' || ox === 'auto' || ox === 'scroll' || ox === 'overlay') out.push(n);
    }
    sbChKey = t;
    sbChAt = now;
    sbChArr = out;
    return out;
  }
  function sbHit(x, y, t) {
    var se = D.scrollingElement || docEl(), q, n, ch;
    var near = 0;
    if (x >= (W.innerWidth || 0) - SB_NEAR) near |= 1;
    if (y >= (W.innerHeight || 0) - SB_NEAR) near |= 2;
    if (se && near) {
      if ((near & 1) && se.scrollHeight > se.clientHeight + 1) return true;
      if ((near & 2) && se.scrollWidth > se.clientWidth + 1) return true;
    }
    if (!t || t.nodeType !== 1) return false;
    ch = sbChain(t);
    for (q = 0; q < ch.length; q++) {
      n = ch[q];
      if (!n.isConnected) continue;
      if (sbNearEl(n, x, y)) return true;
    }
    return false;
  }
  function sbHitNow() {
    sbT0 = performance.now();
    if (!sbOn) { sbApply(false); return; }
    sbApply(sbHit(sbX, sbY, sbTgt));
  }
  function sbRun() {
    sbRaf = 0;
    if (!sbOn) { sbApply(false); return; }
    if (performance.now() - sbT0 < SB_HIT_GAP) {
      if (!sbPend) sbPend = setTimeout(function () { sbPend = 0; if (!sbRaf) sbRaf = requestAnimationFrame(sbRun); }, SB_HIT_GAP);
      return;
    }
    sbHitNow();
  }
  function sbMove(e) {
    sbX = e.clientX; sbY = e.clientY; sbTgt = e.target;
    if (sbRaf || sbPend) return;
    var now = performance.now();
    if (now - sbT0 < SB_HIT_GAP) {
      sbPend = setTimeout(function () { sbPend = 0; if (!sbRaf && sbOn) sbRaf = requestAnimationFrame(sbRun); }, SB_HIT_GAP - (now - sbT0) + 2);
      return;
    }
    sbRaf = requestAnimationFrame(sbRun);
  }
  function sbLeave(e) { if (!e.relatedTarget) sbApply(false); }
  function sbWatch(v) {
    if (v) {
      if (sbOn) return;
      sbOn = true;
      W.addEventListener('mousemove', sbMove, { passive: true, capture: true });
      D.addEventListener('mouseleave', sbLeave, { passive: true });
    } else {
      if (sbTimer) { clearTimeout(sbTimer); sbTimer = 0; }
      if (sbPend) { clearTimeout(sbPend); sbPend = 0; }
      if (!sbOn) { sbSet(false); return; }
      sbOn = false;
      W.removeEventListener('mousemove', sbMove, true);
      D.removeEventListener('mouseleave', sbLeave);
      if (sbRaf) { cancelAnimationFrame(sbRaf); sbRaf = 0; }
      sbSet(false);
    }
  }

  function sbSync() {
    var d = docEl();
    if (!d) return;
    try {
      d.classList.toggle('jb-sbhide', on('sbhide'));
      d.classList.toggle('jb-sbcss', on('sbcss'));
    } catch {}
    var smart = on('sbsmart');
    try { d.classList.toggle('jb-sbsmart', smart); } catch {}
    sbWatch(smart);
  }

  var nlOn = false, nlPropOk = false, nlPropD = null;
  function nlBlock(e) {
    if (!nlOn) return;
    try { e.stopImmediatePropagation(); } catch {}
  }
  function nlStart() {
    if (nlOn) return;
    nlOn = true;
    try { W.addEventListener('beforeunload', nlBlock, true); } catch { nlOn = false; return; }
    try {
      try { nlPropD = Object.getOwnPropertyDescriptor(W, 'onbeforeunload') || null; } catch { nlPropD = null; }
      Object.defineProperty(W, 'onbeforeunload', {
        configurable: true, enumerable: false,
        get: function () { return null; },
        set: function () {}
      });
      nlPropOk = true;
    } catch {}
  }
  function nlStop() {
    if (!nlOn) return;
    nlOn = false;
    try { W.removeEventListener('beforeunload', nlBlock, true); } catch {}
    if (nlPropOk) {
      if (nlPropD) { try { Object.defineProperty(W, 'onbeforeunload', nlPropD); } catch {} }
      else { try { delete W.onbeforeunload; } catch {} }
      nlPropD = null;
      nlPropOk = false;
    }
  }
  function nlSync() { if (on('noleave')) nlStart(); else nlStop(); }

  var nnOn = false, nnOrig = null;
  function nnStart() {
    if (nnOn) return;
    var N, rp;
    try { N = W.Notification; } catch { return; }
    if (!N || typeof N.requestPermission !== 'function') return;
    rp = N.requestPermission;
    try {
      N.requestPermission = function () { return Promise.resolve('denied'); };
      nnOrig = rp;
      try { N.__jxbOrig = rp; } catch {}
      nnOn = true;
    } catch {}
  }
  function nnStop() {
    if (!nnOn) return;
    nnOn = false;
    try {
      var N = W.Notification;
      if (N && nnOrig) {
        N.requestPermission = nnOrig;
        try { delete N.__jxbOrig; } catch {}
      }
    } catch {}
    nnOrig = null;
  }
  function nnSync() { if (on('nonotify')) nnStart(); else nnStop(); }

  var nvOn = false, nvOrig = null;
  function nvStart() {
    if (nvOn) return;
    var v;
    try { v = navigator.vibrate; } catch { return; }
    if (typeof v !== 'function') return;
    try {
      navigator.vibrate = function () { return false; };
      nvOrig = v;
      nvOn = true;
    } catch {}
  }
  function nvStop() {
    if (!nvOn) return;
    nvOn = false;
    try { if (nvOrig) navigator.vibrate = nvOrig; } catch {}
    nvOrig = null;
  }
  function nvSync() { if (on('novibrate')) nvStart(); else nvStop(); }
  var nrOn = false, nrY = 0, nrTS = null, nrMV = null, nrArm = 0;
  function nrScrolled(el) {
    var sc = D.scrollingElement || docEl();
    if (sc && sc.scrollTop > 0) return true;
    var e = el;
    for (var n = 0; e && e.nodeType === 1 && n < 40; n++) {
      if (e.scrollTop > 0) return true;
      e = e.parentNode;
    }
    return false;
  }
  function nrStart() {
    if (nrOn) return;
    nrOn = true;
    nrTS = function (e) {
      var t = e.touches && e.touches[0];
      nrY = t ? t.clientY : 0;
      nrArm = 0;
      if (!t || !e.touches || e.touches.length !== 1) return;
      var sc = D.scrollingElement || docEl();
      if (!sc || sc.scrollHeight <= sc.clientHeight + 4) return;
      if (sc.scrollTop > 0 || nrScrolled(e.target)) return;
      nrArm = 1;
    };
    nrMV = function (e) {
      if (!nrOn || !nrArm || !e.cancelable) return;
      var ts = e.touches;
      if (!ts || ts.length !== 1) { nrArm = 0; return; }
      if (ts[0].clientY - nrY <= 0) return;
      nrArm = 0;
      e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
    };
    try {
      W.addEventListener('touchstart', nrTS, { passive: true, capture: true });
      W.addEventListener('touchmove', nrMV, { passive: false, capture: true });
    } catch {}
  }
  function nrStop() {
    if (!nrOn) return;
    nrOn = false;
    try {
      if (nrTS) W.removeEventListener('touchstart', nrTS, true);
      if (nrMV) W.removeEventListener('touchmove', nrMV, true);
    } catch {}
    nrTS = null; nrMV = null;
  }
  function nrSync() { if (on('norefresh')) nrStart(); else nrStop(); }

  var nsOn = false, nsSet = null;
  var NS_TYPE_SKIP = { password: 1, hidden: 1, checkbox: 1, radio: 1, submit: 1, button: 1, reset: 1, file: 1, range: 1, color: 1, image: 1 };
  function spellOne(el) {
    if (!nsOn || !el || el.nodeType !== 1) return;
    var t = el.tagName;
    if (t !== 'INPUT' && t !== 'TEXTAREA') {
      if (!el.hasAttribute('contenteditable') || el.getAttribute('contenteditable') === 'false') return;
    }
    if (t === 'INPUT') {
      var ty = (el.getAttribute('type') || 'text').toLowerCase();
      if (NS_TYPE_SKIP[ty]) return;
    }
    if (el.hasAttribute('spellcheck')) return;
    try { el.setAttribute('spellcheck', 'false'); nsSet.add(el); } catch {}
    if (nsSet.size > 1500) nsSet.forEach(function (x) { if (!x.isConnected) nsSet.delete(x); });
  }
  function spellScan(root) {
    if (!nsOn) return;
    var scope = root || D, list;
    try { list = scope.querySelectorAll('input,textarea,[contenteditable]:not([contenteditable="false"])'); } catch { return; }
    for (var q = 0; q < list.length; q++) spellOne(list[q]);
    if (scope.nodeType === 1) spellOne(scope);
  }
  var nsPend = [], nsT = 0;
  function nsBatch() {
    nsT = 0;
    if (!nsOn) { nsPend.length = 0; return; }
    if (hidTab()) { nsT = setTimeout(nsBatch, 700); return; }
    if (pfBusy()) { nsT = pfWait(nsBatch); return; }
    var end = performance.now() + 6;
    while (nsPend.length && performance.now() < end) spellScan(nsPend.pop());
    if (nsPend.length) nsT = setTimeout(nsBatch, 120);
  }
  function nsQueue(root) {
    if (!nsOn) return;
    if (nsPend.length >= 40) nsPend.length = 0;
    nsPend.push(root);
    if (!nsT) nsT = setTimeout(nsBatch, 120);
  }
  var nsScanT = 0;
  function spellRescan() {
    if (nsScanT || !nsOn) return;
    nsScanT = setTimeout(function () { nsScanT = 0; if (nsOn) spellScan(D); }, 80);
  }
  function spellStart() {
    if (nsOn) return;
    nsOn = true;
    nsSet = new Set();
    if (D.readyState === 'loading') once(D, 'DOMContentLoaded', spellRescan);
    else idle(function () { if (nsOn) spellScan(D); });
  }
  function spellStop() {
    if (!nsOn) return;
    nsOn = false;
    if (nsT) { clearTimeout(nsT); nsT = 0; }
    if (nsScanT) { clearTimeout(nsScanT); nsScanT = 0; }
    nsPend.length = 0;
    if (nsSet) {
      nsSet.forEach(function (el) {
        if (el.isConnected && el.getAttribute('spellcheck') === 'false') { try { el.removeAttribute('spellcheck'); } catch {} }
      });
      nsSet.clear();
      nsSet = null;
    }
  }
  function spellSync() { if (on('nospell')) spellStart(); else spellStop(); }

  var FADE_SKIP = '#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-eye-mix,#jxb-bar,#jxb-toast,#jxb-tm-pop,#jxb-mt-pv';
  var fadeOn = false, fadeIO = null, fadeSet = null, fadeMQ = null, fadeMQFn = null, fadeReduce = false;
  var fdPend = [], fdT = 0;
  function onFadeHit(es) {
    for (var q = 0; q < es.length; q++) {
      var en = es[q], im = en.target;
      if (!en.isIntersecting || !im) continue;
      try { fadeIO.unobserve(im); } catch {}
      if (im.__jbFd !== 1) continue;
      if (im.complete) continue;
      im.style.transition = 'opacity .25s ease,box-shadow .31s ease';
      im.style.opacity = '0';
      im.addEventListener('load', onFadeLoad, { once: true });
      im.addEventListener('error', onFadeLoad, { once: true });
      if (im.complete) im.style.opacity = '1';
    }
  }
  function onFadeLoad(e) {
    var im = e.currentTarget;
    if (im && im.style) im.style.opacity = '1';
    if (fadeIO && im) { try { fadeIO.unobserve(im); } catch {} }
  }
  function fadeImg(img) {
    if (!fadeOn || !img || img.tagName !== 'IMG' || img.__jbFd === 1) return;
    if (fadeReduce || on('noanim') || !W.IntersectionObserver) return;
    try { if (img.closest && img.closest(FADE_SKIP)) return; } catch {}
    if (img.complete) return;
    img.__jbFd = 1;
    fadeSet.add(img);
    if (fadeSet.size > 800) fadeSet.forEach(function (x) { if (!x.isConnected) fadeSet.delete(x); });
    if (!fadeIO) { try { fadeIO = new W.IntersectionObserver(onFadeHit, { rootMargin: '50px' }); } catch { fadeIO = null; } }
    if (fadeIO) { try { fadeIO.observe(img); } catch {} }
    else { img.__jbFd = 0; fadeSet.delete(img); }
  }
  function fadeScan(root) {
    if (!fadeOn) return;
    var scope = root || D, list;
    try { list = scope.querySelectorAll('img'); } catch { return; }
    var n = list.length < 120 ? list.length : 120;
    for (var q = 0; q < n; q++) fadeImg(list[q]);
  }
  function fdBatch() {
    fdT = 0;
    if (!fadeOn) { fdPend.length = 0; return; }
    if (hidTab()) { fdT = setTimeout(fdBatch, 700); return; }
    if (pfBusy()) { fdT = pfWait(fdBatch); return; }
    var end = performance.now() + 5;
    while (fdPend.length && performance.now() < end) fadeScan(fdPend.pop());
    if (fdPend.length) fdT = setTimeout(fdBatch, 120);
  }
  function fdQueue(root) {
    if (!fadeOn) return;
    if (fdPend.length >= 40) fdPend.length = 0;
    fdPend.push(root);
    if (!fdT) fdT = setTimeout(fdBatch, 120);
  }
  function fadeStart() {
    if (fadeOn) return;
    fadeOn = true;
    fadeSet = new Set();
    try {
      fadeReduce = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (W.matchMedia) {
        fadeMQ = W.matchMedia('(prefers-reduced-motion: reduce)');
        fadeMQFn = function () { fadeReduce = !!fadeMQ.matches; };
        if (fadeMQ.addEventListener) fadeMQ.addEventListener('change', fadeMQFn);
        else if (fadeMQ.addListener) fadeMQ.addListener(fadeMQFn);
      }
    } catch { fadeReduce = false; }
  }
  function fadeStop() {
    if (!fadeOn) return;
    fadeOn = false;
    if (fdT) { clearTimeout(fdT); fdT = 0; }
    fdPend.length = 0;
    if (fadeIO) { try { fadeIO.disconnect(); } catch {} fadeIO = null; }
    if (fadeMQ && fadeMQFn) {
      if (fadeMQ.removeEventListener) fadeMQ.removeEventListener('change', fadeMQFn);
      else if (fadeMQ.removeListener) fadeMQ.removeListener(fadeMQFn);
    }
    fadeMQ = null; fadeMQFn = null;
    if (fadeSet) {
      fadeSet.forEach(function (im) {
        if (!im || !im.style) return;
        im.style.opacity = '';
        im.style.transition = '';
        if (!im.style.cssText && im.hasAttribute('style')) im.removeAttribute('style');
        im.__jbFd = 0;
      });
      fadeSet.clear();
    }
    fadeSet = null;
  }
  function fadeSync() { if (on('imgfade')) fadeStart(); else fadeStop(); }

  var adTimer = 0, adMq = null, adMqFn = null, adHook = 0, adMo = null;
  function adTimeOn() {
    var now = new Date(), cur = now.getHours() * 60 + now.getMinutes();
    var st = toMin(cfg.autoDarkStart, 1140), en = toMin(cfg.autoDarkEnd, 420);
    if (st !== en && (st < en ? (cur >= st && cur < en) : (cur >= st || cur < en))) return true;
    if (cfg.autoDarkFollowSystem !== false) {
      try { if (W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches) return true; } catch {}
    }
    return false;
  }
  var adSiteDarkC = null, adKnown = 0, adProC = null, adProT = 0, adMemoV = -1, AD_DARK_LUM = 120, AD_PROM_MS = 250, AD_MEMO_TTL = 43200000, AD_MEMO_MAX = 16;
  var AD_RGBA = /rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?/;
  function adForget() { adSiteDarkC = null; adKnown = 0; adProC = null; }
  function adSt() {
    try { if (W.localStorage) return W.localStorage; } catch {}
    try { if (W.sessionStorage) return W.sessionStorage; } catch {}
    return null;
  }
  function adKey() {
    var h = '', p = '/';
    try { h = location.hostname || ''; p = location.pathname || '/'; } catch {}
    if (p.length > 48) p = p.slice(0, 48);
    return h + '|' + p;
  }
  function adMemoRead(k) {
    var s = adSt(), raw, o, q;
    if (!s || !k) return null;
    try { raw = s.getItem('jxb-sd-v1'); } catch { return null; }
    if (!raw) return null;
    try { o = JSON.parse(raw); } catch { return null; }
    if (!o || !o.k || !o.k.length) return null;
    for (q = 0; q < o.k.length; q++) {
      if (o.k[q] && o.k[q].k === k) return (Date.now() - (o.k[q].t || 0) > AD_MEMO_TTL) ? null : o.k[q].v === 1;
    }
    return null;
  }
  function adMemoSave(k, v) {
    var s = adSt(), raw, o, arr = [], q, hit = 0;
    if (!s || !k) return;
    try { raw = s.getItem('jxb-sd-v1'); } catch {}
    if (raw) { try { o = JSON.parse(raw); if (o && o.k) arr = o.k; } catch {} }
    for (q = 0; q < arr.length; q++) {
      if (arr[q] && arr[q].k === k) { arr[q].v = v ? 1 : 0; arr[q].t = Date.now(); hit = 1; }
    }
    if (!hit) arr.push({ k: k, v: v ? 1 : 0, t: Date.now() });
    arr.sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    if (arr.length > AD_MEMO_MAX) arr.length = AD_MEMO_MAX;
    try { s.setItem('jxb-sd-v1', JSON.stringify({ k: arr })); } catch {}
  }
  function adSetDark(v) {
    adSiteDarkC = v;
    adKnown = 1;
    adProC = null;
    var key = adKey();
    if (adMemoV !== (v ? 1 : 0)) { adMemoV = v ? 1 : 0; adMemoSave(key, v); }
  }
  function adBgLum(cs) {
    if (!cs) return -1;
    var m = AD_RGBA.exec(cs.backgroundColor || '');
    if (!m) return -1;
    if (m[4] !== undefined && parseFloat(m[4]) < .2) return -1;
    return (+m[1]) * .299 + (+m[2]) * .587 + (+m[3]) * .114;
  }
  function adSettle() {
    if (!bodyEl()) return false;
    if (D.readyState !== 'loading') return true;
    try {
      var ls = D.querySelectorAll('link[rel~="stylesheet"]'), q;
      for (q = 0; q < ls.length && q < 8; q++) if (!ls[q].sheet) return false;
    } catch {}
    return true;
  }
  function adSiteDark(f) {
    if (!f && adSiteDarkC !== null) return adSiteDarkC === true;
    if (!f) {
      var mv = adMemoRead(adKey());
      if (mv !== null) { adSiteDarkC = mv; adKnown = 1; return mv; }
      var t = performance.now ? performance.now() : Date.now();
      if (adProC !== null && t - adProT < AD_PROM_MS) return adProC;
    }
    if (adMetaDark()) { adSetDark(true); return true; }
    try {
      var b = bodyEl(), r = docEl(), cs, l, out = 0;
      if (b) {
        l = adBgLum(getComputedStyle(b));
        if (l >= 0) { if (l < AD_DARK_LUM) { adSetDark(true); return true; } out = 1; }
      }
      if (r && !r.classList.contains('jb-inv') && r.__jbEb === undefined && !(bgSet && bgSet.has(r))) {
        cs = getComputedStyle(r);
        if (!out) {
          l = adBgLum(cs);
          if (l >= 0) { if (l < AD_DARK_LUM) { adSetDark(true); return true; } out = 1; }
        }
        var sc = cs.colorScheme || '';
        if (sc.indexOf('dark') !== -1 && sc.indexOf('light') === -1) { adSetDark(true); return true; }
      }
      if (out || adSettle()) { adSetDark(false); return false; }
    } catch { adSetDark(false); return false; }
    adProC = false; adProT = t;
    return false;
  }
  var adMetaC = -1;
  function adMetaDark() {
    if (adMetaC === 1) return true;
    adMetaC = 0;
    try {
      var ml = D.querySelectorAll('meta[name="color-scheme"],meta[name="supported-color-schemes"]'), q, cv;
      for (q = 0; q < ml.length; q++) {
        cv = String(ml[q].getAttribute('content') || '').toLowerCase();
        if (cv.indexOf('dark') !== -1 && cv.indexOf('light') === -1) { adMetaC = 1; break; }
      }
    } catch {}
    return adMetaC === 1;
  }
  var adWant = false;
  function adHookup() {
    if (adHook || D.readyState !== 'loading' || !docEl()) return;
    adHook = 1;
    once(D, 'DOMContentLoaded', adDone);
    once(W, 'load', adDone);
    try {
      adMo = new MutationObserver(function () {
        if (!bodyEl()) return;
        adDone();
      });
      adMo.observe(docEl(), { childList: true });
    } catch { adMo = null; }
  }
  function adDone() {
    if (adMo) { try { adMo.disconnect(); } catch {} adMo = null; }
    adForget();
    if (on('autodark')) adApply(1);
    else visSync();
  }
  function adApply(f) {
    var was = adWant;
    adWant = on('autodark') && adTimeOn();
    adForget();
    if (adWant && skipOf(autoPick())) adSiteDark(f ? 1 : 0);
    visSync();
    if (!on('autodark') || adWant === was || D.readyState === 'loading') return;
    if (adWant) toast(autoSkip() ? '此站已是深色，自动模式已跳过' : '自动模式：已启用「' + autoName() + '」');
    else toast('已退出自动模式，恢复原样');
  }
  function adDelay() {
    var now = new Date(), cur = now.getHours() * 60 + now.getMinutes(), sec = now.getSeconds();
    var t1 = toMin(cfg.autoDarkStart, 1140), t2 = toMin(cfg.autoDarkEnd, 420), best = 86400000;
    var arr = [t1, t2];
    for (var q = 0; q < 2; q++) {
      var d = (arr[q] - cur) * 60000 - sec * 1000;
      if (d <= 0) d += 86400000;
      if (d < best) best = d;
    }
    return Math.min(best + 300, 1800000);
  }
  function adSchedule() {
    if (adTimer) { clearTimeout(adTimer); adTimer = 0; }
    if (!on('autodark')) return;
    adTimer = setTimeout(function () { adTimer = 0; adApply(); adSchedule(); }, adDelay());
  }
  function adSync() {
    if (on('autodark')) {
      adApply();
      adSchedule();
      adHookup();
      if (!adMq) {
        try {
          adMq = W.matchMedia('(prefers-color-scheme: dark)');
          adMqFn = function () { adApply(); };
          if (adMq.addEventListener) adMq.addEventListener('change', adMqFn);
          else if (adMq.addListener) adMq.addListener(adMqFn);
        } catch { adMq = null; }
      }
    } else {
      if (adTimer) { clearTimeout(adTimer); adTimer = 0; }
      if (adMo) { try { adMo.disconnect(); } catch {} adMo = null; }
      if (adMq && adMqFn) {
        if (adMq.removeEventListener) adMq.removeEventListener('change', adMqFn);
        else if (adMq.removeListener) adMq.removeListener(adMqFn);
      }
      adMq = null; adMqFn = null;
      adApply();
    }
  }
  function adWake() {
    adForget();
    if (on('autodark')) { adApply(); adSchedule(); }
    else visSync();
  }

  var ACCEL = (function () {
    var P = 'accel_', C = Object.create(null);
    function g(kk) {
      if (kk in C) return C[kk];
      var v;
      try { v = GM_getValue(P + kk); } catch { v = undefined; }
      C[kk] = v;
      return v;
    }
    function s(kk, v) { C[kk] = v; try { GM_setValue(P + kk, v); } catch {} }
    var DEF = {
      allow_external: true, allow_query: true, animation: true, delay_hover: 65, hints: true,
      exclude_keyword: 'account\nadmin\naudit\nattach\nauth\nbuy\ncart\nchat\ncheckout\nconfirm\ncreate\ndelete\ndownload\ndoubleclick\nexit\nexport\nfollow\ngoogleads\nlogin\nlogout\nmanage\nmessage\npassword\npay\npayment\nprofile\npublish\npurchase\nregister\nremove\nreset\nsave\nsettings\nshare\nsignin\nsignout\nsignup\nsubmit\nupload'
    };
    if (g('__sd') !== 1) { for (var dk in DEF) if (g(dk) === undefined) s(dk, DEF[dk]); s('__sd', 1); }
    var DL = { pdf: 1, zip: 1, rar: 1, '7z': 1, exe: 1, dmg: 1, apk: 1, mp4: 1, mp3: 1, iso: 1, torrent: 1, doc: 1, docx: 1, xls: 1, xlsx: 1, ppt: 1, pptx: 1, csv: 1, gz: 1, tar: 1, wav: 1, flac: 1, mkv: 1, avi: 1 };
    var started = false, cur = null;
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    function escRe(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function canPF() { try { return D.createElement('link').relList.supports('prefetch'); } catch { return false; } }

    function hints() {
      var head = headEl();
      if (!head) return;
      var links = D.querySelectorAll('a[href]'), n = Math.min(links.length, 300);
      var cnt = Object.create(null), order = [], q, a;
      for (q = 0; q < n; q++) {
        a = links[q];
        if (a.protocol !== 'http:' && a.protocol !== 'https:') continue;
        if (a.origin === location.origin) continue;
        if (cnt[a.origin]) cnt[a.origin]++; else { cnt[a.origin] = 1; order.push(a.origin); }
      }
      order.sort(function (x, y) { return cnt[y] - cnt[x]; });
      var pick = order.slice(0, 3);
      for (q = 0; q < pick.length; q++) {
        var l = D.createElement('link');
        l.dataset.jxbDns = '1';
        l.rel = (q === 0 && cnt[pick[0]] > 2) ? 'preconnect' : 'dns-prefetch';
        l.href = pick[q];
        head.appendChild(l);
      }
      var imgs = D.querySelectorAll('img[src]:not([decoding])'), m = Math.min(imgs.length, 300);
      for (q = 0; q < m; q++) { imgs[q].setAttribute('decoding', 'async'); imgs[q].dataset.jxbDec = '1'; }
    }
    function clearHints() {
      var a = D.querySelectorAll('link[data-jxb-dns]');
      for (var q = 0; q < a.length; q++) a[q].remove();
      var b = D.querySelectorAll('img[data-jxb-dec]');
      for (var r = 0; r < b.length; r++) { b[r].removeAttribute('decoding'); b[r].removeAttribute('data-jxb-dec'); }
    }

    function make() {
      var M = {}, offs = [], dec = new WeakMap(), done = new Set(), pend = new Map(), pool = [];
      function bind(t, ty, fn, o) { try { t.addEventListener(ty, fn, o); offs.push([t, ty, fn, o]); } catch {} }
      M.re = null; M.kws = []; M.allowExt = true; M.allowQ = true; M.anim = true; M.delay = 65;
      M.thr = 0; M.last = 0; M.lastTouch = 0; M.hT = 0; M.hA = null;
      M.whitelist = false; M.mousedown = false; M.mousedownOnly = false; M.shortcut = false; M.viewport = false;
      M.vo = null; M.vm = null; M.mt = 0;

      M.can = function (a) {
        var href = a.href;
        if (!href || (a.protocol !== 'http:' && a.protocol !== 'https:')) return false;
        var ds = a.dataset;
        if (ds.noInstant || ds.filename) return false;
        if (a.hash && (a.pathname + a.search) === (location.pathname + location.search)) return false;
        var low = href.toLowerCase();
        if (M.re) { if (M.re.test(low)) return false; }
        else { for (var q = 0; q < M.kws.length; q++) if (low.indexOf(M.kws[q]) !== -1) return false; }
        if (!M.allowQ && a.search && !ds.instant) return false;
        if (!M.allowExt && a.origin !== location.origin && !ds.instant) return false;
        if (M.whitelist && !ds.instant) return false;
        var end = href.length, qi = href.indexOf('?'), hi = href.indexOf('#');
        if (qi !== -1 && qi < end) end = qi;
        if (hi !== -1 && hi < end) end = hi;
        var dot = href.lastIndexOf('.', end - 1);
        if (dot !== -1 && end - dot <= 7 && DL[href.slice(dot + 1, end).toLowerCase()]) return false;
        return true;
      };
      M.link = function (t) {
        var n = t && t.nodeType === 1 ? t : (t && t.parentElement);
        if (!n || !n.closest) return null;
        var a = n.closest('a');
        if (!a || !a.href) return null;
        var c = dec.get(a);
        if (c && c.h === a.href) return c.ok ? a : null;
        var ok = M.can(a);
        dec.set(a, { ok: ok, h: a.href });
        return ok ? a : null;
      };
      M.preload = function (a) {
        if (M.thr) { var now = performance.now(); if (now - M.last < M.thr) return; M.last = now; }
        var url = a.href;
        if (done.has(url)) return;
        if (done.size >= 400) {
          var first = done.values().next().value;
          done.delete(first);
          var old = pend.get(first);
          if (old && old.parentNode) old.parentNode.removeChild(old);
          pend.delete(first);
        }
        var link = pool.pop();
        if (!link) {
          link = D.createElement('link');
          link.rel = 'prefetch';
          link.as = 'document';
          link.dataset.jxbPf = '1';
        }
        link.href = url;
        cssRoot().appendChild(link);
        done.add(url);
        pend.set(url, link);
        var rel = function () {
          if (pend.get(url) !== link) return;
          pend.delete(url);
          if (link.parentNode) link.parentNode.removeChild(link);
          if (pool.length < 6) { link.removeAttribute('href'); pool.push(link); }
        };
        link.addEventListener('load', rel, { once: true });
        link.addEventListener('error', rel, { once: true });
        setTimeout(rel, 2500);
        if (M.anim && a.animate && !on('noanim')) {
          try { a.animate([{ opacity: 1 }, { opacity: .4 }, { opacity: .9 }], { duration: 600 }); } catch {}
        }
      };
      M.onTouch = function (e) { M.lastTouch = performance.now(); var a = M.link(e.target); if (a) M.preload(a); };
      M.onOver = function (e) {
        if (performance.now() - M.lastTouch < 1100) return;
        var a = M.link(e.target);
        if (!a) {
          if (M.hT) { clearTimeout(M.hT); M.hT = 0; }
          M.hA = null;
          return;
        }
        if (M.hA === a) return;
        M.hA = a;
        if (M.hT) clearTimeout(M.hT);
        M.hT = setTimeout(function () {
          M.hT = 0;
          if (M.hA === a) { M.hA = null; M.preload(a); }
        }, M.delay);
      };
      M.onDown = function (e) {
        if (M.hT) { clearTimeout(M.hT); M.hT = 0; }
        M.hA = null;
        var a = M.link(e.target);
        if (a) M.preload(a);
      };
      M.onShortcut = function (e) {
        if (performance.now() - M.lastTouch < 1100 || e.button > 0 || e.metaKey || e.ctrlKey) return;
        var a = M.link(e.target);
        if (!a) return;
        a.addEventListener('click', function (ev) { if (ev.detail !== 1337) ev.preventDefault(); }, { capture: true, once: true });
        a.dispatchEvent(new MouseEvent('click', { view: W, bubbles: true, cancelable: true, detail: 1337 }));
      };
      var onHide = function () { if (M.hT) { clearTimeout(M.hT); M.hT = 0; } M.hA = null; };

      function setupViewport() {
        if (!('IntersectionObserver' in W)) return;
        var ob = new IntersectionObserver(function (es) {
          for (var q = 0; q < es.length; q++) {
            var en = es[q];
            if (!en.isIntersecting) continue;
            ob.unobserve(en.target);
            if (M.can(en.target)) M.preload(en.target);
          }
        }, { rootMargin: '80px', threshold: .01 });
        M.vo = ob;
        var snap = null, sIdx = 0;
        var scan = function () {
          if (cur !== M || !M.vo) return;
          if (!snap) {
            try { snap = D.querySelectorAll('a:not([data-inst])'); } catch { return; }
            sIdx = 0;
          }
          var t0 = performance.now();
          while (sIdx < snap.length && performance.now() - t0 < 5) {
            var a = snap[sIdx++];
            a.setAttribute('data-inst', '1');
            if (M.can(a)) ob.observe(a);
          }
          if (sIdx < snap.length) { idle(scan); return; }
          snap = null;
        };
        idle(scan);
        var mo = new MutationObserver(function () {
          if (M.mt) clearTimeout(M.mt);
          M.mt = setTimeout(function () { M.mt = 0; if (cur === M && M.vo) scan(); }, 400);
        });
        M.vm = mo;
        if (bodyEl()) mo.observe(bodyEl(), { childList: true, subtree: true });
        bind(D, 'visibilitychange', function () {
          if (!M.vm) return;
          if (D.visibilityState === 'hidden') M.vm.disconnect();
          else if (bodyEl()) M.vm.observe(bodyEl(), { childList: true, subtree: true });
        }, { passive: true });
      }

      M.init = function () {
        if (W.__jxbIP) return;
        W.__jxbIP = 1;
        var rawK = g('exclude_keyword') || '';
        M.kws = rawK.split('\n').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
        if (M.kws.length) { try { M.re = new RegExp(M.kws.map(escRe).join('|')); } catch { M.re = null; } }
        M.allowExt = g('allow_external') !== false;
        M.allowQ = g('allow_query') !== false;
        M.anim = g('animation') !== false;
        M.delay = Math.max(30, g('delay_hover') | 0);
        if (conn) {
          var et = conn.effectiveType;
          M.thr = et === '3g' ? 250 : et === '2g' ? 600 : 0;
        }
        var bEl = bodyEl();
        var ds = (bEl && bEl.dataset) || {};
        if ('instantIntensity' in ds) {
          var v = ds.instantIntensity;
          if (v.indexOf('mousedown') === 0) { M.mousedown = true; M.mousedownOnly = v === 'mousedown-only'; }
          else if (v.indexOf('viewport') === 0) {
            var de = docEl();
            M.viewport = !M.thr && (v === 'viewport-all' || (v === 'viewport' && de && de.clientWidth * de.clientHeight < 450000));
          }
          else if (!isNaN(parseInt(v, 10))) M.delay = parseInt(v, 10);
        }
        if ('instantAllowQueryString' in ds) M.allowQ = true;
        if ('instantAllowExternalLinks' in ds) M.allowExt = true;
        if ('instantWhitelist' in ds) M.whitelist = true;
        if ('instantMousedownShortcut' in ds) M.shortcut = true;

        if (!M.mousedownOnly) bind(D, 'touchstart', M.onTouch, { capture: true, passive: true });
        if (!M.mousedown) bind(D, 'mouseover', M.onOver, { capture: true, passive: true });
        else bind(D, 'mousedown', M.onDown, { capture: true, passive: true });
        if (M.shortcut) bind(D, 'mousedown', M.onShortcut, { capture: true, passive: true });
        bind(D, 'visibilitychange', onHide, { passive: true });
        bind(W, 'pagehide', onHide, { passive: true });

        if (M.viewport) idle(function () { if (cur === M) setupViewport(); });
        if (g('hints') !== false) idle(function () { if (cur === M) hints(); });
      };
      M.destroy = function () {
        for (var q = 0; q < offs.length; q++) {
          var o = offs[q];
          try { o[0].removeEventListener(o[1], o[2], o[3]); } catch {}
        }
        offs.length = 0;
        if (M.hT) { clearTimeout(M.hT); M.hT = 0; }
        if (M.mt) { clearTimeout(M.mt); M.mt = 0; }
        if (M.vo) { try { M.vo.disconnect(); } catch {} M.vo = null; }
        if (M.vm) { try { M.vm.disconnect(); } catch {} M.vm = null; }
        var ls = D.querySelectorAll('link[data-jxb-pf]');
        for (var r = 0; r < ls.length; r++) ls[r].remove();
        clearHints();
        done.clear(); pend.clear(); pool.length = 0;
        W.__jxbIP = false;
      };
      return M;
    }

    function start() {
      if (started) return;
      if (conn && (conn.saveData || conn.effectiveType === 'slow-2g')) return;
      if (!navigator.onLine || !canPF()) return;
      started = true;
      var inst = make();
      cur = inst;
      var run = function () {
        if (cur !== inst) return;
        if (!on('accel')) { stop(); return; }
        inst.init();
      };
      if (D.readyState === 'loading') { once(D, 'DOMContentLoaded', run); }
      else idle(run);
    }
    function stop() {
      started = false;
      var m = cur;
      cur = null;
      if (m) m.destroy();
    }
    function get() {
      return {
        allow_external: g('allow_external'), allow_query: g('allow_query'), animation: g('animation'),
        delay_hover: Math.max(30, g('delay_hover') | 0), hints: g('hints') !== false, exclude_keyword: g('exclude_keyword') || ''
      };
    }
    function set(v) {
      s('allow_external', !!v.allow_external);
      s('allow_query', !!v.allow_query);
      s('animation', !!v.animation);
      s('delay_hover', Math.max(30, Math.min(1000, parseInt(v.delay_hover, 10) || 65)));
      s('hints', v.hints !== false);
      s('exclude_keyword', v.exclude_keyword || '');
    }
    return { start: start, stop: stop, get: get, set: set };
  })();
  function accelSync() { if (on('accel')) ACCEL.start(); else ACCEL.stop(); }

  var scrollLocked = false, svBody = '', svHtml = '';
  function lockScroll() {
    if (scrollLocked) return;
    var r = docEl(), b = bodyEl();
    if (r) { svHtml = r.style.overflow; r.style.overflow = 'hidden'; }
    if (b) { svBody = b.style.overflow; b.style.overflow = 'hidden'; }
    scrollLocked = true;
  }
  function unlockScroll() {
    if (!scrollLocked) return;
    var b = bodyEl();
    if (b) b.style.overflow = svBody;
    var rd = docEl();
    if (rd) rd.style.overflow = svHtml;
    svBody = ''; svHtml = '';
    scrollLocked = false;
  }
  var NEED_LOAD = { bar: 1 };
  var rePending = false;
  function reloadPage(kk, msg) {
    if (rePending) return;
    rePending = true;
    try { toast(msg || ('「' + (F[kk] ? F[kk].n : '当前设置') + '」需要整页重新加载才能生效，正在刷新…')); } catch {}
    setTimeout(function () { try { W.location.reload(); } catch { rePending = false; } }, 1000);
    setTimeout(function () { rePending = false; }, 2200);
  }
  function skipTip(kk) {
    if (kk !== 'bg' && kk !== 'eyebg') return '';
    if (!on(kk) || (kk === 'bg' ? cfg.skipBg === false : cfg.skipEb === false) || !adSiteDark()) return '';
    return '此站已是深色，已自动跳过「' + F[kk].n + '」';
  }
  function syncOne(kk) {
    try {
      if (CSS_SET[kk] === 1) applyCss();
      if (kk === 'font' || kk === 'mactype') {
        if (fWant()) { fRcN = 0; fSweep(true, 24, 0, 0, 1); fShRescan(); } else fShOff();
        moSync();
      }
      if (kk === 'mactype') mtVars();
      if (kk === 'bg') { invSync(); moSync(); }
      else if (kk === 'invdark') { adForget(); invSync(); moSync(); }
      else if (kk === 'lazy') { lazySync(); moSync(); }
      else if (kk === 'bar') barSync();
      else if (kk === 'accel') accelSync();
      else if (kk === 'unlock') ulSync();
      else if (kk === 'cpclean' || kk === 'urlclean') cpSync();
      else if (kk === 'sbhide' || kk === 'gdt' || kk === 'sbsmart' || kk === 'sbcss') sbSync();
      else if (kk === 'eyebg') ebSync();
      else if (kk === 'noleave') nlSync();
      else if (kk === 'nonotify') nnSync();
      else if (kk === 'novibrate') nvSync();
      else if (kk === 'norefresh') nrSync();
      else if (kk === 'nospell') { spellSync(); moSync(); }
      else if (kk === 'imgfade') { fadeSync(); moSync(); }
      else if (kk === 'autodark') adSync();
    } catch { reloadPage(kk, '「' + F[kk].n + '」切换异常，正在刷新页面恢复到干净状态…'); }
  }
  function syncAll() {
    try {
      applyCss();
      barSync();
      visSync();
      lazySync();
      moSync();
      cpSync();
      ulSync();
      sbSync();
      nlSync();
      nnSync();
      nvSync();
      nrSync();
      spellSync();
      fadeSync();
      adSync();
      accelSync();
    } catch { reloadPage(null, '功能切换异常，正在刷新页面恢复到干净状态…'); }
  }

  var menuEl = null, eyePop = null, eyeOut = null, escFn = null, ovMO = null;
  var rows = null, mG = null, mP = null, eyeBtns = null, accOpen = false, adOpen = false, mtOpen = false, preOpen = false, cfgOpen = false, thOpen = false, filterTx = '', mixEl = null, qiT = 0;
  var ordCache = null;
  var toastEl = null, toastT = 0;
  var MENU_STYLE = 'jxb-menu-css';

  function ensureMenuCss() {
    if (!MENU_CSS || D.getElementById(MENU_STYLE)) return;
    var st = el('style', null, null, MENU_STYLE);
    st.textContent = MENU_CSS;
    cssRoot().appendChild(st);
  }

  function toast(msg) {
    ensureMenuCss();
    if (!toastEl) toastEl = el('div', null, null, 'jxb-toast');
    if (!toastEl.isConnected) { try { mountEl().appendChild(toastEl); } catch { return; } }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); toastT = 0; }, 1700);
  }

  var MENU_CSS = 'html{--jbm-ov:rgba(10,6,18,.62);--jbm-ovglow:rgba(168,85,247,.34);--jbm-g1:#15101f;--jbm-g2:#191224;--jbm-g3:#1d1529;--jbm-bd:#3a2a55;--jbm-sh:rgba(0,0,0,.62);--jbm-hd:#181122}'
    + 'html{--jbm-tx:#e6dcf7;--jbm-tx2:#9d8bb8;--jbm-ph:#6b5a86;--jbm-lb:#a291bd;--jbm-nm:#d6c8ec;--jbm-nmh:#ffd6ee;--jbm-hot1:#2c1b40;--jbm-hot2:#221733;--jbm-hov:#241a33;--jbm-trk:#3a2b52;--jbm-trkh:#4a3768;--jbm-knob:#f6efff}'
    + 'html{--jbm-a1:#ff3d9a;--jbm-a2:#8b5cf6;--jbm-acc:#ff4fa3;--jbm-soft:#2b1c3e;--jbm-card:#211730;--jbm-card2:#1e1629;--jbm-gt:#c084fc;--jbm-ttl1:#ff4fa3;--jbm-ttl2:#8b5cf6;--jbm-focus:rgba(255,79,163,.28);--jbm-sel:#ff3d9a;--jbm-bar1:#ff3d9a;--jbm-bar2:#8b5cf6}'
    + 'html.jb-th-night{--jbm-ov:rgba(10,6,18,.62);--jbm-ovglow:rgba(168,85,247,.34);--jbm-g1:#15101f;--jbm-g2:#191224;--jbm-g3:#1d1529;--jbm-bd:#3a2a55;--jbm-sh:rgba(0,0,0,.62);--jbm-hd:#181122}'
    + 'html.jb-th-night{--jbm-tx:#e6dcf7;--jbm-tx2:#9d8bb8;--jbm-ph:#6b5a86;--jbm-lb:#a291bd;--jbm-nm:#d6c8ec;--jbm-nmh:#ffd6ee;--jbm-hot1:#2c1b40;--jbm-hot2:#221733;--jbm-hov:#241a33;--jbm-trk:#3a2b52;--jbm-trkh:#4a3768;--jbm-knob:#f6efff}'
    + 'html.jb-th-night{--jbm-a1:#ff3d9a;--jbm-a2:#8b5cf6;--jbm-acc:#ff4fa3;--jbm-soft:#2b1c3e;--jbm-card:#211730;--jbm-card2:#1e1629;--jbm-gt:#c084fc;--jbm-ttl1:#ff4fa3;--jbm-ttl2:#8b5cf6;--jbm-focus:rgba(255,79,163,.28);--jbm-sel:#ff3d9a;--jbm-bar1:#ff3d9a;--jbm-bar2:#8b5cf6}'
    + 'html.jb-th-violet{--jbm-ov:rgba(46,26,70,.46);--jbm-ovglow:rgba(196,181,253,.5);--jbm-g1:#fdfbff;--jbm-g2:#f5efff;--jbm-g3:#efe6ff;--jbm-bd:#ddd0ff;--jbm-sh:rgba(109,40,217,.32);--jbm-hd:#fbf8ff}'
    + 'html.jb-th-violet{--jbm-tx:#4a3563;--jbm-tx2:#a08cbe;--jbm-ph:#bda9dc;--jbm-lb:#8f74b3;--jbm-nm:#5b4380;--jbm-nmh:#6d28d9;--jbm-hot1:#efe6ff;--jbm-hot2:#faf6ff;--jbm-hov:#f5edff;--jbm-trk:#e4d7ff;--jbm-trkh:#d7c4ff;--jbm-knob:#fff}'
    + 'html.jb-th-violet{--jbm-a1:#a78bfa;--jbm-a2:#7c3aed;--jbm-acc:#7c3aed;--jbm-soft:#efe4ff;--jbm-card:#fff;--jbm-card2:#f6f0ff;--jbm-gt:#7c3aed;--jbm-ttl1:#7c3aed;--jbm-ttl2:#db2777;--jbm-focus:rgba(124,58,237,.22);--jbm-sel:#a78bfa;--jbm-bar1:#8b5cf6;--jbm-bar2:#c4b5fd}'
    + 'html.jb-th-graf{--jbm-ov:rgba(17,24,39,.5);--jbm-ovglow:rgba(191,219,254,.32);--jbm-g1:#ffffff;--jbm-g2:#fafbfc;--jbm-g3:#f4f6f8;--jbm-bd:#e3e7ee;--jbm-sh:rgba(15,23,42,.2);--jbm-hd:#ffffff}'
    + 'html.jb-th-graf{--jbm-tx:#2c333c;--jbm-tx2:#8b95a4;--jbm-ph:#b3bcc8;--jbm-lb:#7c8797;--jbm-nm:#3f4854;--jbm-nmh:#1d4ed8;--jbm-hot1:#eff5ff;--jbm-hot2:#f9fbff;--jbm-hov:#f3f6fa;--jbm-trk:#e6eaf0;--jbm-trkh:#dbe1e9;--jbm-knob:#fff}'
    + 'html.jb-th-graf{--jbm-a1:#60a5fa;--jbm-a2:#2563eb;--jbm-acc:#2563eb;--jbm-soft:#eaf1fe;--jbm-card:#fff;--jbm-card2:#f7f9fc;--jbm-gt:#3b82f6;--jbm-ttl1:#1d4ed8;--jbm-ttl2:#6366f1;--jbm-focus:rgba(37,99,235,.18);--jbm-sel:#93c5fd;--jbm-bar1:#3b82f6;--jbm-bar2:#93c5fd}'
    + 'html.jb-th-cyber{--jbm-ov:rgba(4,10,20,.64);--jbm-ovglow:rgba(34,211,238,.3);--jbm-g1:#0a1220;--jbm-g2:#0c1728;--jbm-g3:#0e1a2d;--jbm-bd:#1e3a55;--jbm-sh:rgba(0,0,0,.62);--jbm-hd:#0b1424}'
    + 'html.jb-th-cyber{--jbm-tx:#d8ecff;--jbm-tx2:#7f9cb8;--jbm-ph:#567690;--jbm-lb:#8fb0c9;--jbm-nm:#c9e2f7;--jbm-nmh:#7ef0ff;--jbm-hot1:#12293d;--jbm-hot2:#0e1f30;--jbm-hov:#102236;--jbm-trk:#1b3550;--jbm-trkh:#24466a;--jbm-knob:#eaf7ff}'
    + 'html.jb-th-cyber{--jbm-a1:#22d3ee;--jbm-a2:#3b82f6;--jbm-acc:#22d3ee;--jbm-soft:#102a3d;--jbm-card:#0e1e30;--jbm-card2:#0d1a29;--jbm-gt:#38bdf8;--jbm-ttl1:#22d3ee;--jbm-ttl2:#a78bfa;--jbm-focus:rgba(34,211,238,.28);--jbm-sel:#22d3ee;--jbm-bar1:#22d3ee;--jbm-bar2:#3b82f6}'
    + 'html.jb-th-vapor{--jbm-ov:rgba(58,26,64,.44);--jbm-ovglow:rgba(255,183,197,.5);--jbm-g1:#fff6fb;--jbm-g2:#ffeef7;--jbm-g3:#f2f0ff;--jbm-bd:#f5c9e0;--jbm-sh:rgba(147,51,234,.26);--jbm-hd:#fff8fd}'
    + 'html.jb-th-vapor{--jbm-tx:#4b2c52;--jbm-tx2:#a77fae;--jbm-ph:#cfa9d4;--jbm-lb:#a678ad;--jbm-nm:#6b3c73;--jbm-nmh:#b4267a;--jbm-hot1:#ffe6f4;--jbm-hot2:#f7f2ff;--jbm-hov:#fdeeff;--jbm-trk:#f6d7ea;--jbm-trkh:#efc6e0;--jbm-knob:#fff}'
    + 'html.jb-th-vapor{--jbm-a1:#ff8fb1;--jbm-a2:#b48bff;--jbm-acc:#e5399b;--jbm-soft:#fbe4f3;--jbm-card:#fff;--jbm-card2:#fdf1fa;--jbm-gt:#b4267a;--jbm-ttl1:#ff5fa2;--jbm-ttl2:#7c5cff;--jbm-focus:rgba(229,57,155,.2);--jbm-sel:#ffb3d0;--jbm-bar1:#ff7fa8;--jbm-bar2:#b48bff}'
    + 'html.jb-th-lime{--jbm-ov:rgba(22,60,26,.42);--jbm-ovglow:rgba(190,242,100,.5);--jbm-g1:#fbfff4;--jbm-g2:#f4fce8;--jbm-g3:#ecf9dc;--jbm-bd:#d3eab4;--jbm-sh:rgba(77,124,15,.2);--jbm-hd:#fafff2}'
    + 'html.jb-th-lime{--jbm-tx:#3b4a24;--jbm-tx2:#87996a;--jbm-ph:#b3c795;--jbm-lb:#7d9160;--jbm-nm:#4a5f2c;--jbm-nmh:#4d7c0f;--jbm-hot1:#eefcd8;--jbm-hot2:#f8fff0;--jbm-hov:#f3fce6;--jbm-trk:#ddf0c4;--jbm-trkh:#cde8ad;--jbm-knob:#fff}'
    + 'html.jb-th-lime{--jbm-a1:#a3e635;--jbm-a2:#65a30d;--jbm-acc:#4d7c0f;--jbm-soft:#ecfbd6;--jbm-card:#fff;--jbm-card2:#f8ffef;--jbm-gt:#4d7c0f;--jbm-ttl1:#65a30d;--jbm-ttl2:#14b8a6;--jbm-focus:rgba(101,163,13,.2);--jbm-sel:#bef264;--jbm-bar1:#84cc16;--jbm-bar2:#bef264}'
    + 'html.jb-th-gold{--jbm-ov:rgba(12,10,6,.66);--jbm-ovglow:rgba(250,204,21,.26);--jbm-g1:#17150f;--jbm-g2:#1b1811;--jbm-g3:#201c14;--jbm-bd:#40371f;--jbm-sh:rgba(0,0,0,.66);--jbm-hd:#191610}'
    + 'html.jb-th-gold{--jbm-tx:#f2e8d0;--jbm-tx2:#a89b7a;--jbm-ph:#6f6448;--jbm-lb:#b5a680;--jbm-nm:#e6d9b8;--jbm-nmh:#ffd76a;--jbm-hot1:#2a2416;--jbm-hot2:#221d12;--jbm-hov:#241f13;--jbm-trk:#3a321e;--jbm-trkh:#4b4026;--jbm-knob:#fff8e6}'
    + 'html.jb-th-gold{--jbm-a1:#fbbf24;--jbm-a2:#d97706;--jbm-acc:#fbbf24;--jbm-soft:#2b2415;--jbm-card:#1f1a11;--jbm-card2:#1c1810;--jbm-gt:#fbbf24;--jbm-ttl1:#fde68a;--jbm-ttl2:#f59e0b;--jbm-focus:rgba(251,191,36,.26);--jbm-sel:#fbbf24;--jbm-bar1:#fbbf24;--jbm-bar2:#f59e0b}'
    + '#jxb-ov{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:18px;'
    + 'background:radial-gradient(760px 420px at 50% -12%,var(--jbm-ovglow),transparent 64%),var(--jbm-ov);'
    + 'font-family:"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif;animation:jxbFade .12s ease}'
    + '#jxb-ov.pick{background:transparent!important;pointer-events:none!important}'
    + '#jxb-ov,#jxb-ov *{font-family:"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif!important;font-weight:400!important}'
    + '#jxb-ov img{border-radius:0!important;box-shadow:none!important;filter:none!important}'
    + '#jxb-ov a{text-decoration:none!important;background:none!important}'
    + '#jxb-ov ::selection{background:var(--jbm-sel)!important;color:#fff!important}'
    + '#jxb-ov.pick #jxb-menu{display:none}'
    + '@keyframes jxbFade{from{opacity:0}to{opacity:1}}'
    + '@keyframes jxbPop{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}'
    + '@keyframes jxbMixIn{from{opacity:0;transform:translate(-50%,-50%) scale(.96)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}'
    + '@keyframes jxbSlide{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}'
    + '#jxb-menu{position:relative;width:min(1080px,100%);max-width:100%;box-sizing:border-box;max-height:90vh;overflow-y:auto;overscroll-behavior:contain;'
    + 'padding:0 22px 15px;border-radius:20px;color:var(--jbm-tx);'
    + 'background:linear-gradient(180deg,var(--jbm-g1) 0%,var(--jbm-g2) 46%,var(--jbm-g3) 100%);'
    + 'border:1px solid var(--jbm-bd);box-shadow:0 26px 54px -28px var(--jbm-sh);'
    + 'animation:jxbPop .16s ease-out;user-select:none}'
    + '#jxb-menu,#jxb-ov{scrollbar-width:thin!important;scrollbar-color:var(--jbm-a1) transparent!important;-ms-overflow-style:auto!important}'
    + '#jxb-menu::-webkit-scrollbar{width:9px!important;height:9px!important;display:block!important;background:transparent!important}'
    + '#jxb-menu::-webkit-scrollbar-button,#jxb-menu::-webkit-scrollbar-corner,#jxb-menu::-webkit-resizer{display:none!important;width:0!important;height:0!important;background:transparent!important}'
    + '#jxb-menu::-webkit-scrollbar-track,#jxb-menu::-webkit-scrollbar-track-piece{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:99px!important}'
    + '#jxb-menu::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--jbm-a1),var(--jbm-a2))!important;border-radius:99px!important;border:2px solid transparent!important;background-clip:padding-box!important;box-shadow:none!important}'
    + '#jxb-menu::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,var(--jbm-a2),var(--jbm-acc))!important;border:2px solid transparent!important;background-clip:padding-box!important}'
    + '#jxb-menu::-webkit-scrollbar-thumb:horizontal{background-color:var(--jbm-a1)!important}'
    + '#jxb-menu :is(input,textarea,select,[contenteditable]){user-select:text!important;-webkit-user-select:text!important}'
    + '.jb-hd{position:sticky;top:0;z-index:9;display:flex;align-items:center;gap:10px;margin:0 -22px 9px;padding:12px 22px 9px;border-radius:20px 20px 0 0;'
    + 'background:var(--jbm-hd);border-bottom:1px solid var(--jbm-bd)}'
    + '.jb-hd::after{content:"";position:absolute;left:22px;right:22px;bottom:-1px;height:2px;border-radius:2px;'
    + 'background:linear-gradient(90deg,var(--jbm-a1),var(--jbm-soft),transparent)}'
    + '#jxb-menu h2{flex:0 0 auto;min-width:0;margin:0;font-size:17.5px;line-height:1.25;letter-spacing:.4px;font-weight:800!important;'
    + 'background:linear-gradient(100deg,var(--jbm-ttl1),var(--jbm-a1) 46%,var(--jbm-ttl2));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}'
    + '#jxb-menu h2 .jb-em{background:none!important;background-clip:border-box!important;-webkit-background-clip:border-box!important;-webkit-text-fill-color:var(--jbm-acc)!important}'
    + '.jb-sub{flex:0 0 auto;font-size:10.5px;letter-spacing:.3px;color:var(--jbm-tx2);white-space:nowrap;display:flex;align-items:center;gap:3px}'
    + '.jb-sub b{color:var(--jbm-acc);font-weight:700!important;font-size:11.5px}'
    + '.jb-x{flex:0 0 auto;width:30px;height:30px;border-radius:10px;border:1px solid var(--jbm-bd);background:var(--jbm-card);'
    + 'color:var(--jbm-nm);font-size:14px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .18s}'
    + '.jb-x:hover{background:var(--jbm-soft);border-color:var(--jbm-a1);color:var(--jbm-acc);transform:rotate(90deg)}'
    + '.jb-mrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 13px;margin-bottom:9px;border-radius:12px;'
    + 'background:linear-gradient(115deg,var(--jbm-hot1),var(--jbm-hot2));border:1px solid var(--jbm-bd)}'
    + '.jb-mname{display:flex;align-items:center;gap:7px;font-size:13.5px;letter-spacing:.2px;color:var(--jbm-nmh);font-weight:800!important}'
    + '.jb-gd{display:grid;grid-template-columns:repeat(auto-fit,minmax(278px,1fr));gap:2px 16px;align-items:start}'
    + '.jb-gt{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:9px 0 3px;font-size:11px;letter-spacing:1px;color:var(--jbm-gt);font-weight:700!important}'
    + '.jb-gt::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--jbm-a1),transparent)}'
    + '.jb-row{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 9px;border-radius:9px;'
    + 'border:1px solid transparent}'
    + '.jb-row:hover{background:var(--jbm-hov)}'
    + '.jb-row.hot{background:linear-gradient(100deg,var(--jbm-hot1),var(--jbm-hot2) 72%,var(--jbm-g1));border-color:var(--jbm-bd)}'
    + '.jb-row.hot::before{content:"";position:absolute;left:0;top:4px;bottom:4px;width:3px;border-radius:3px;'
    + 'background:linear-gradient(180deg,var(--jbm-bar1),var(--jbm-bar2))}'
    + '.jb-row.off{opacity:.45}'
    + '.jb-nm{display:flex;align-items:center;gap:7px;min-width:0;white-space:nowrap;font-size:13px;color:var(--jbm-nm);cursor:help}'
    + '.jb-row.hot .jb-nm{color:var(--jbm-nmh);font-weight:600!important}'
    + '.jb-dot{flex:0 0 auto;width:6px;height:6px;border-radius:50%;background:var(--jbm-trk)}'
    + '.jb-dot.on{background:var(--jbm-acc);box-shadow:0 0 0 3px var(--jbm-focus)}'
    + '.jb-sw{display:flex;align-items:center;gap:6px;flex:0 0 auto}'
    + '.jb-lb{font-size:10px;letter-spacing:.3px;color:var(--jbm-lb)}'
    + '.jb-tg{position:relative;flex:0 0 auto;width:37px;height:21px;padding:0;border:0;border-radius:99px;cursor:pointer;outline:0;'
    + 'background:var(--jbm-trk);box-shadow:inset 0 1px 2px rgba(0,0,0,.16)}'
    + '.jb-tg:hover{background:var(--jbm-trkh)}'
    + '.jb-tg::after{content:"";position:absolute;top:3px;left:3px;width:15px;height:15px;border-radius:50%;background:var(--jbm-knob);'
    + 'box-shadow:0 1px 4px rgba(0,0,0,.28);transition:transform .18s cubic-bezier(.3,1.3,.5,1)}'
    + '.jb-tg.on{background:linear-gradient(135deg,var(--jbm-a1),var(--jbm-a2))}'
    + '.jb-tg.on::after{transform:translateX(16px)}'
    + '.jb-tg.pg.on{background:linear-gradient(135deg,var(--jbm-a1),var(--jbm-a2));opacity:.72}'
    + '.jb-tg.ms.on{background:linear-gradient(135deg,var(--jbm-ttl1),var(--jbm-ttl2))}'
    + '.jb-tg.ms.pg.on{background:linear-gradient(135deg,var(--jbm-ttl1),var(--jbm-ttl2));opacity:.72}'
    + '.jb-tg:disabled{opacity:.35;cursor:not-allowed}'
    + '.jb-acc{display:none;grid-column:1/-1;margin:2px 0 7px 8px;padding:11px 13px;border-radius:12px;'
    + 'background:var(--jbm-card2);border:1px solid var(--jbm-bd)}'
    + '.jb-acc.open{display:block;animation:jxbSlide .14s ease}'
    + '.jb-arow{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:12px;row-gap:6px;margin:6px 0;font-size:12px;line-height:1.45;color:var(--jbm-tx)}'
    + '.jb-arow.col{grid-template-columns:minmax(0,1fr)}'
    + '.jb-arow label{min-width:0;cursor:pointer;overflow-wrap:break-word}'
    + '.jb-arow.wide{display:flex;flex-wrap:wrap;align-items:center;column-gap:12px;row-gap:6px}'
    + '.jb-arow.wide>label{flex:1 1 auto;min-width:8em}'
    + '.jb-arow.wide>.jb-mgrp{flex:0 1 auto;width:min(286px,100%);min-width:0}'
    + '.jb-arow.wide.col{flex-flow:column nowrap;align-items:stretch}'
    + '.jb-arow.wide.col>*:not(label){width:100%}'
    + '.jb-sec{display:flex;align-items:center;gap:6px;margin:13px 0 3px;padding-top:10px;border-top:1px solid var(--jbm-bd);font-size:11px;font-weight:700;letter-spacing:.5px;color:var(--jbm-nmh);line-height:1}'
    + '.jb-sec:first-child{margin-top:0;padding-top:0;border-top:0}'
    + '.jb-sec::before{content:"";flex:0 0 auto;width:3px;height:10px;border-radius:2px;background:linear-gradient(180deg,var(--jbm-a1),var(--jbm-a2))}'
    + '.jb-grp{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(430px,100%),1fr));column-gap:22px;row-gap:0;'
    + 'background:var(--jbm-card);border:1px solid var(--jbm-bd);border-radius:12px;padding:1px 12px 3px;margin:9px 0 0}'
    + '.jb-grp>.jb-sec{grid-column:1/-1;margin:9px 0 3px;padding:0;border:0}'
    + '.jb-grp>.jb-arow{margin:6px 0}'
    + '.jb-grp>.jb-arow.col{grid-column:1/-1}'
    + '#jxb-panel-accel.open{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(430px,100%),1fr));column-gap:22px}'
    + '#jxb-panel-accel>.jb-arow{margin:6px 0}'
    + '#jxb-panel-accel>.jb-arow.col,#jxb-panel-accel>.jb-btns,#jxb-panel-accel>.jb-note{grid-column:1/-1}'
    + '.jb-arow input[type=checkbox]{width:15px;height:15px;accent-color:var(--jbm-a2);cursor:pointer}'
    + '.jb-arow input[type=number]{width:72px}'
    + '.jb-arow input[type=time]{width:112px}'
    + '.jb-tgrp{display:flex!important;align-items:center;gap:6px;flex:0 0 auto;max-width:100%;visibility:visible!important;opacity:1!important}'
    + '.jb-tv{display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto!important;'
    + 'min-width:70px!important;width:70px!important;height:28px!important;margin:0!important;padding:0 8px!important;box-sizing:border-box!important;'
    + 'border:1px solid var(--jbm-bd)!important;border-radius:9px!important;background:var(--jbm-card)!important;color:var(--jbm-nm)!important;'
    + 'font:700 12.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;letter-spacing:.7px!important;'
    + 'text-indent:0!important;text-align:center!important;text-transform:none!important;text-shadow:none!important;'
    + 'visibility:visible!important;opacity:1!important;position:static!important;float:none!important;transform:none!important;filter:none!important;'
    + 'clip:auto!important;clip-path:none!important;overflow:visible!important;white-space:nowrap!important;'
    + '-webkit-text-fill-color:currentColor!important;cursor:pointer;transition:border-color .12s,box-shadow .12s}'
    + '.jb-tv:hover{border-color:var(--jbm-acc)!important;box-shadow:0 0 0 3px var(--jbm-focus)!important}'
    + '.jb-tv .jb-ti{display:block!important;width:100%!important;min-width:52px!important;height:22px!important;margin:0!important;padding:0!important;'
    + 'box-sizing:border-box!important;border:0!important;background:transparent!important;color:inherit!important;font:inherit!important;letter-spacing:inherit!important;'
    + 'text-align:center!important;text-indent:0!important;outline:0!important;box-shadow:none!important;-webkit-text-fill-color:currentColor!important}'
    + '.jb-tsep{font-size:12px;color:var(--jbm-tx2);flex:0 0 auto}'
    + '.jb-arow input[type=number],.jb-arow input[type=time],.jb-arow textarea{border-radius:8px;border:1px solid var(--jbm-bd);background:var(--jbm-card);color:var(--jbm-tx);outline:0;padding:4px 7px;font-family:inherit;font-size:12px;transition:box-shadow .12s}'
    + '.jb-arow input:focus,.jb-arow textarea:focus{border-color:var(--jbm-a1);box-shadow:0 0 0 3px var(--jbm-focus)}'
    + '.jb-arow textarea{width:100%;height:104px;margin:0;line-height:1.5;resize:vertical;box-sizing:border-box}'
    + '.jb-arow textarea.jb-ta-s{height:62px}'
    + '.jb-mcol{display:flex;flex-direction:column;gap:6px;width:100%;min-width:0}'
    + '.jb-mrow2{display:flex;align-items:center;gap:6px;width:100%;min-width:0}'
    + '.jb-arow select,.jb-arow input[type=text]{min-width:0;padding:5px 7px;border-radius:8px;border:1px solid var(--jbm-bd);'
    + 'background:var(--jbm-card);color:var(--jbm-tx);font-size:12px;outline:0;box-sizing:border-box;cursor:pointer}'
    + '.jb-arow input[type=text]{flex:1 1 auto;width:100%;cursor:text}'
    + '.jb-arow select{flex:1 1 auto;width:100%}'
    + '.jb-arow select:focus,.jb-arow input[type=text]:focus{border-color:var(--jbm-a1);box-shadow:0 0 0 3px var(--jbm-focus)}'
    + '.jb-mbtn{flex:0 0 auto;padding:5px 9px;border-radius:8px;border:1px solid var(--jbm-bd);background:var(--jbm-card);'
    + 'color:var(--jbm-nmh);font-size:11.5px;cursor:pointer;white-space:nowrap}'
    + '.jb-mbtn:hover{border-color:var(--jbm-a1);background:var(--jbm-hov)}'
    + '.jb-mbtn:disabled{opacity:.55;cursor:progress}'
    + '.jb-mgrp{display:flex!important;align-items:center;gap:9px;flex:0 0 auto;width:286px;max-width:100%}'
    + '.jb-mgrp .jb-tg{margin-left:1px}'
    + '.jb-mgrp.off input[type=range]{opacity:.3;pointer-events:none}'
    + '.jb-mgrp.off .jb-mval{opacity:.5}'
    + '.jb-mgrp input[type=range]{-webkit-appearance:none;appearance:none;flex:1 1 auto;min-width:0;width:100%;height:5px;margin:0;'
    + 'border-radius:99px;background:linear-gradient(90deg,var(--jbm-soft),var(--jbm-a1) 60%,var(--jbm-a2));outline:0}'
    + '.jb-mgrp input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;border:0;border-radius:50%;'
    + 'background:var(--jbm-knob);box-shadow:0 1px 5px var(--jbm-sh),0 0 0 2px var(--jbm-focus);cursor:pointer}'
    + '.jb-mgrp input[type=range]::-moz-range-thumb{width:15px;height:15px;border:0;border-radius:50%;background:var(--jbm-knob);cursor:pointer}'
    + '.jb-mval{flex:0 0 auto;min-width:44px;text-align:right;font:700 11.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--jbm-nmh);font-variant-numeric:tabular-nums}'
    + '.jb-arow input[type=color]{flex:0 0 auto;width:52px;height:28px;padding:2px;border:1px solid var(--jbm-bd);border-radius:8px;background:var(--jbm-card);cursor:pointer}'
    + '#jxb-ov #jxb-mt-pv{margin-top:9px;padding:9px 10px;border-radius:9px;text-align:center;background:var(--jbm-card);border:1px dashed var(--jbm-bd);'
    + 'color:var(--jbm-tx);font-size:14px;line-height:1.6;word-break:break-word;'
    + '-webkit-text-stroke:var(--jbm-mt-sw,0px) currentColor!important;text-shadow:var(--jbm-mt-sd,none)!important;'
    + 'font-family:var(--jbm-mt-pvp,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif)!important}'
    + '.jb-btns{display:flex;gap:8px;margin-top:10px}'
    + '.jb-save{flex:1;padding:8px 0;border:0;border-radius:10px;background:linear-gradient(135deg,var(--jbm-a1),var(--jbm-a2) 58%,var(--jbm-ttl1));color:#fff;'
    + 'font-size:12.5px;font-weight:700!important;letter-spacing:.3px;cursor:pointer;box-shadow:0 8px 16px -10px var(--jbm-acc);transition:filter .12s,transform .12s}'
    + '.jb-save:hover{filter:brightness(1.06);transform:translateY(-1px)}'
    + '.jb-save:active{transform:translateY(0) scale(.99)}'
    + '.jb-reset{border:0;border-radius:10px;background:var(--jbm-soft);color:var(--jbm-nmh);font-size:12.5px;font-weight:600!important;cursor:pointer;transition:filter .12s}'
    + '.jb-reset:hover{background:var(--jbm-soft);filter:brightness(.96)}'
    + '#jxb-panel-mactype .jb-btns{margin-top:12px}'
    + '#jxb-panel-mactype .jb-reset{flex:1 1 0;padding:8px 0;font-size:12.5px}'
    + '#jxb-panel-mactype>.jb-sec{margin-top:14px}'
    + '.jb-note{font-size:10.5px;line-height:1.5;color:var(--jbm-tx2);text-align:center;margin-top:6px}'
    + '#jxb-eye-pop{position:fixed;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;margin:0!important;z-index:2147483647;width:300px!important;max-width:92vw;box-sizing:border-box;padding:16px;border-radius:16px;display:flex!important;flex-direction:column;gap:11px;'
    + 'background:linear-gradient(180deg,var(--jbm-g1) 0%,var(--jbm-g2) 100%)!important;border:1px solid var(--jbm-bd)!important;box-shadow:0 24px 54px -20px var(--jbm-sh);color:var(--jbm-tx)}'
    + '#jxb-eye-pop .r{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;font-weight:700!important;color:var(--jbm-nm)}'
    + '#jxb-eye-pop input[type=color]{width:62px;height:36px;padding:2px;border:1px solid var(--jbm-bd)!important;border-radius:9px;background:var(--jbm-card);cursor:pointer}'
    + '#jxb-eye-pop .h{font-size:10.5px;line-height:1.5;color:var(--jbm-tx2)}'
    + '#jxb-tm-pop{position:fixed;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;z-index:2147483647;width:252px!important;max-width:94vw;box-sizing:border-box;padding:14px 14px 12px;border-radius:16px;display:flex;flex-direction:column;gap:8px;'
    + 'background:linear-gradient(180deg,var(--jbm-g1) 0%,var(--jbm-g2) 100%)!important;border:1px solid var(--jbm-bd)!important;box-shadow:0 26px 56px -20px var(--jbm-sh);color:var(--jbm-tx)}'
    + '#jxb-tm-pop .jb-tm-hd{display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:700!important;color:var(--jbm-nm)}'
    + '#jxb-tm-pop .jb-tm-x{width:22px;height:22px;padding:0;border:0;border-radius:7px;background:var(--jbm-soft);color:var(--jbm-nmh);font-size:11px;line-height:1;cursor:pointer}'
    + '#jxb-tm-pop .jb-tm-pv{text-align:center;font:800 26px/1.18 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;letter-spacing:1.5px;color:var(--jbm-nmh)}'
    + '#jxb-tm-pop .jb-tm-lb{font-size:10px;line-height:1.3;letter-spacing:.4px;color:var(--jbm-tx2)}'
    + '#jxb-tm-pop .jb-tm-gd{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}'
    + '#jxb-tm-pop .jb-tm-c{height:23px;padding:0;border:1px solid var(--jbm-bd);border-radius:7px;background:var(--jbm-card);color:var(--jbm-nm);font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;cursor:pointer;transition:none}'
    + '#jxb-tm-pop .jb-tm-c:hover{border-color:var(--jbm-acc)!important;background:var(--jbm-hot1)}'
    + '#jxb-tm-pop .jb-tm-c.on{background:linear-gradient(135deg,var(--jbm-a1),var(--jbm-a2))!important;border-color:transparent!important;color:#fff!important}'
    + '#jxb-tm-pop .jb-btns{margin-top:3px;gap:7px}'
    + '.jb-empty{grid-column:1/-1;padding:30px 12px;text-align:center;color:var(--jbm-tx2);font-size:12.5px;line-height:1.9}'
    + '.jb-empty b{color:var(--jbm-acc)}'
    + '.jb-sp{flex:1 1 0;min-width:8px}'
    + '.jb-fb{font-size:11px;line-height:1.55;color:var(--jbm-tx2);padding:1px 2px 7px}'
    + '.jb-qw{position:relative;flex:0 1 400px;min-width:160px;margin:0}'
    + '.jb-q{width:100%;height:32px;box-sizing:border-box;padding:0 30px 0 28px;border-radius:9px;border:1px solid var(--jbm-bd);'
    + 'background:var(--jbm-card);color:var(--jbm-tx);font-size:12px;outline:0;transition:box-shadow .12s}'
    + '.jb-q::placeholder{color:var(--jbm-ph)}'
    + '.jb-q:focus{border-color:var(--jbm-a1);box-shadow:0 0 0 3px var(--jbm-focus)}'
    + '.jb-q::-webkit-search-cancel-button{-webkit-appearance:none;display:none}'
    + '.jb-qw .ic{position:absolute;left:8px;top:50%;transform:translateY(-50%);font-size:11px;opacity:.65;pointer-events:none}'
    + '.jb-qc{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:21px;height:21px;border:0;border-radius:6px;'
    + 'background:var(--jbm-soft);color:var(--jbm-nm);font-size:11px;line-height:1;cursor:pointer;display:none;align-items:center;justify-content:center}'
    + '.jb-qc.on{display:flex}'
    + '.jb-qc:hover{background:var(--jbm-soft);color:var(--jbm-acc)}'
    + '.jb-nm.clk{cursor:pointer}'
    + '.jb-nm.clk:hover{color:var(--jbm-acc);text-decoration:underline dotted var(--jbm-a1);text-underline-offset:3px}'
    + '#jxb-eye-mix{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483647;width:296px;max-width:92vw;padding:16px 16px 12px;border-radius:16px;'
    + 'background:var(--jbm-g1);border:1px solid var(--jbm-bd);color:var(--jbm-tx);box-shadow:0 22px 46px -20px var(--jbm-sh);animation:jxbMixIn .18s ease-out;user-select:none}'
    + '#jxb-eye-mix .t{font-size:12.5px;letter-spacing:.3px;color:var(--jbm-nm)}'
    + '#jxb-eye-mix .num{margin:6px 0 2px;font-size:25px;font-weight:800!important;letter-spacing:.4px;'
    + 'background:linear-gradient(100deg,var(--jbm-ttl1),var(--jbm-a1) 55%,var(--jbm-ttl2));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}'
    + '#jxb-eye-mix .h{font-size:10.5px;line-height:1.55;color:var(--jbm-tx2);margin-top:6px}'
    + '#jxb-eye-mix input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:6px;margin:10px 0 2px;border-radius:99px;'
    + 'background:linear-gradient(90deg,var(--jbm-soft),var(--jbm-a1) 55%,var(--jbm-a2));outline:0}'
    + '#jxb-eye-mix input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:17px;height:17px;border:0;border-radius:50%;background:var(--jbm-knob);'
    + 'box-shadow:0 1px 6px var(--jbm-sh),0 0 0 3px var(--jbm-focus);cursor:pointer}'
    + '#jxb-eye-mix input[type=range]::-moz-range-thumb{width:17px;height:17px;border:0;border-radius:50%;background:var(--jbm-knob);cursor:pointer}'
    + '#jxb-eye-mix .jb-btns{margin-top:12px}'
    + '#jxb-eye-mix .jb-reset{flex:0 0 auto;padding:8px 11px;font-size:11.5px}'
    + '#jxb-eye-mix .jb-save{padding:8px 0;font-size:12px}'
    + '.jb-ecb{width:14px;height:14px;flex:0 0 auto;margin-left:2px;padding:0;border-radius:50%;border:2px solid var(--jbm-card);cursor:pointer;'
    + 'box-shadow:0 0 0 1px var(--jbm-bd),0 1px 3px var(--jbm-sh);transition:transform .12s,box-shadow .12s}'
    + '.jb-ecb:hover{transform:scale(1.2);box-shadow:0 0 0 1px var(--jbm-a1),0 0 0 4px var(--jbm-focus)}'
    + '.jb-ecb:disabled{opacity:.45;cursor:not-allowed;filter:grayscale(.5)}'
    + '.jb-ecb:disabled:hover{transform:none;box-shadow:0 0 0 1px var(--jbm-bd),0 1px 3px var(--jbm-sh)}'
    + '.jb-sk{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;margin-left:3px;padding:1px 7px;border-radius:99px;'
    + 'border:1px solid var(--jbm-bd);background:var(--jbm-card);color:var(--jbm-tx2);font-size:10px;line-height:16px;'
    + 'cursor:pointer;white-space:nowrap;transition:background .12s,border-color .12s}'
    + '.jb-sk:hover{border-color:var(--jbm-a1);background:var(--jbm-hov)}'
    + '.jb-sk i{font-style:normal;font-size:11px;line-height:1;color:var(--jbm-gt);opacity:.62}'
    + '.jb-sk.on{border-color:var(--jbm-a2);background:var(--jbm-soft);color:var(--jbm-nmh);font-weight:700!important}'
    + '.jb-sk.on i{font-size:12px;color:var(--jbm-acc);opacity:1}'
    + '.jb-tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;padding-top:11px;border-top:1px solid var(--jbm-bd)}'
    + '.jb-tb{flex:1 1 118px;padding:8px 10px;border-radius:9px;border:1px solid var(--jbm-bd);background:var(--jbm-card);'
    + 'color:var(--jbm-nmh);font-size:12px;cursor:pointer;transition:transform .12s}'
    + '.jb-tb:hover{background:var(--jbm-hov);border-color:var(--jbm-a1)}'
    + '.jb-tb:active{transform:scale(.99)}'
    + '.jb-tb.on{border-color:var(--jbm-a2);background:var(--jbm-soft);color:var(--jbm-nmh);font-weight:700!important}'
    + '.jb-tb.pri{background:linear-gradient(135deg,var(--jbm-a1),var(--jbm-a2) 58%,var(--jbm-ttl1));border-color:transparent;color:#fff;font-weight:700!important;'
    + 'box-shadow:0 8px 16px -10px var(--jbm-acc)}'
    + '.jb-pnl{display:none;margin-top:10px;padding:12px 13px;border-radius:12px;background:var(--jbm-card2);border:1px solid var(--jbm-bd)}'
    + '.jb-pnl.open{display:block;animation:jxbSlide .14s ease}'
    + '.jb-pt{display:flex;align-items:center;gap:7px;margin-bottom:9px;font-size:12px;letter-spacing:.4px;color:var(--jbm-gt);font-weight:700!important}'
    + '.jb-pt::before{content:"";width:3px;height:13px;border-radius:2px;background:linear-gradient(180deg,var(--jbm-bar1),var(--jbm-bar2))}'
    + '.jb-chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(136px,1fr));gap:7px}'
    + '.jb-chip{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;border:1px solid var(--jbm-bd);'
    + 'background:var(--jbm-card);color:var(--jbm-nm);font-size:12px;cursor:pointer;'
    + 'text-align:left;transition:transform .12s}'
    + '.jb-chip:hover{transform:translateY(-1px);border-color:var(--jbm-a1);background:var(--jbm-hov)}'
    + '.jb-ci{font-size:15px;line-height:1}'
    + '.jb-cn{letter-spacing:.2px}'
    + '.jb-thc{position:relative}'
    + '.jb-ths{flex:0 0 auto;width:26px;height:15px;border-radius:5px;box-shadow:inset 0 0 0 1px rgba(128,128,128,.28)}'
    + '.jb-thc.on{border-color:var(--jbm-a2);background:var(--jbm-soft)}'
    + '.jb-thc.on::after{content:"✓";position:absolute;right:7px;top:50%;transform:translateY(-50%);font-size:11px;color:var(--jbm-acc);font-weight:700}'
    + '.jb-ac{border-color:var(--jbm-bd)}'
    + '.jb-tgt{position:relative!important;display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;padding:8px 28px!important;gap:0!important}'
    + '.jb-tgt>.jb-tn{flex:1 1 auto;min-width:0;text-align:center!important;text-indent:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;letter-spacing:.2px;color:inherit!important;font:inherit!important}'
    + '.jb-tgt>.jb-mk{position:absolute!important;right:8px!important;top:50%!important;margin:0!important;transform:translateY(-50%)!important;line-height:1!important}'
    + '.jb-mk{margin-left:3px;font-size:11px;line-height:1;letter-spacing:0;color:var(--jbm-gt);opacity:.62}'
    + '.jb-ac.on{border-color:var(--jbm-a2);background:var(--jbm-soft);color:var(--jbm-nmh);font-weight:700!important}'
    + '.jb-ac.on .jb-mk{font-size:13px;color:var(--jbm-acc);opacity:1;font-weight:700!important}'
    + '.jb-ta{width:100%;height:96px;margin-top:8px;padding:8px 9px;border-radius:10px;border:1px solid var(--jbm-bd);'
    + 'background:var(--jbm-card);color:var(--jbm-tx);font-size:11px;line-height:1.5;resize:vertical;outline:0;box-sizing:border-box;'
    + 'font-family:Consolas,Menlo,monospace;transition:border-color .12s,box-shadow .12s}'
    + '.jb-ta:focus{border-color:var(--jbm-a1);box-shadow:0 0 0 3px var(--jbm-focus)}'
    + '.jb-cbtns{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}'
    + '.jb-cbtns .jb-tb{flex:1 1 92px;padding:7px 5px;font-size:11.5px}'
    + '#jxb-toast{position:fixed;left:50%;bottom:3.2%;z-index:2147483647;padding:10px 18px;border-radius:99px;'
    + 'background:var(--jbm-g1);color:var(--jbm-nmh);font-size:12.5px;letter-spacing:.2px;border:1px solid var(--jbm-bd);'
    + 'box-shadow:0 14px 30px -16px var(--jbm-sh);opacity:0;pointer-events:none;'
    + 'transform:translate(-50%,12px);transition:opacity .16s,transform .16s}'
    + '#jxb-toast.on{opacity:1;transform:translate(-50%,0)}'
    + '@media(max-width:760px){#jxb-ov{padding:8px}#jxb-menu{padding:0 14px 13px;border-radius:16px}.jb-hd{margin:0 -14px 8px;padding:11px 14px 8px;border-radius:16px 16px 0 0}'
    + '.jb-grp{grid-template-columns:minmax(0,1fr)}#jxb-panel-accel.open{grid-template-columns:minmax(0,1fr)}'
    + '#jxb-menu h2{font-size:15.5px}.jb-gd{grid-template-columns:1fr;gap:1px}.jb-nm{font-size:12.5px}.jb-sub{display:none}#jxb-menu{max-height:94vh}.jb-qw{display:none}}'
    + '@media(max-width:640px){.jb-arow{gap:5px}.jb-arow.wide>label{flex:1 1 100%;min-width:0}'
    + '.jb-arow.wide>.jb-mgrp{width:100%!important;min-width:0}.jb-row{flex-wrap:wrap;padding:4px 7px}'
    + '.jb-nm{white-space:normal;overflow-wrap:anywhere}.jb-grp{padding:1px 10px 3px}.jb-x{width:28px;height:28px}'
    + '.jb-tb{flex:1 1 45%;font-size:11.5px}}'
    + '@media(prefers-reduced-motion:reduce){#jxb-ov,#jxb-menu,.jb-acc.open,.jb-pnl.open,#jxb-eye-pop,#jxb-eye-mix{animation:none!important}}';

  var PRESETS = [
    { n: '阅读增强', i: '📖', on: ['gdt', 'wb', 'font', 'round', 'lazy', 'smooth'] },
    { n: '夜间护眼', i: '🌙', on: ['gdt', 'wb', 'eye', 'round', 'lazy'] },
    { n: '极简无扰', i: '🧹', on: ['gdt', 'unlock', 'noanim'] },
    { n: '看图漫画', i: '🖼', on: ['gdt', 'round', 'lazy', 'hover'] },
    { n: '极速加载', i: '⚡', on: ['gdt', 'lazy', 'noanim', 'accel'] },
    { n: '全部关闭', i: '⏸', master: false, on: [] }
  ];

  function mkTg(cls, active, type, key, dis) {
    var b = el('button', 'jb-tg' + (cls ? ' ' + cls : '') + (active ? ' on' : ''));
    b.type = 'button';
    b.dataset.type = type;
    b.dataset.key = key;
    if (dis) { b.disabled = true; b.title = '总开关已关闭，此开关暂不生效'; }
    return b;
  }
  function mkRow(label, ctrl, cls) {
    var cl = ctrl && ctrl.classList, wide = false;
    if (cl) wide = cl.contains('jb-mgrp') || cl.contains('jb-mcol') || cl.contains('jb-tgrp');
    if (!wide && ctrl && ctrl.tagName === 'TEXTAREA') wide = true;
    var d = el('div', 'jb-arow' + (wide ? ' wide' : '') + (cls ? ' ' + cls : ''));
    var l = el('label', null, label);
    if (ctrl.id) l.htmlFor = ctrl.id;
    d.append(l, ctrl);
    return d;
  }
  function mkSec(t) { return el('div', 'jb-sec', t); }
  function mkGrp(t, rows) {
    var d = el('div', 'jb-grp');
    d.appendChild(mkSec(t));
    for (var q = 0; q < rows.length; q++) d.appendChild(rows[q]);
    return d;
  }

  var MT_KEEP = '（保留网页原字体）';
  var MT_PAIRS = [
    ['DengXian', '等线'],
    ['FangSong', '仿宋'],
    ['SimHei', '黑体'],
    ['KaiTi', '楷体'],
    ['SimSun', '宋体'],
    ['NSimSun', '新宋体'],
    ['Microsoft YaHei', '微软雅黑'],
    ['Microsoft JhengHei', '微軟正黑體'],
    ['MingLiU-ExtB', '細明體-ExtB'],
    ['PMingLiU-ExtB', '新細明體-ExtB'],
    ['MingLiU_HKSCS-ExtB', '細明體_HKSCS-ExtB'],
    ['LXGW WenKai', '霞鹜文楷'],
    ['LXGW WenKai Mono', '霞鹜文楷等宽'],
    ['Yuppy SC', '雅痞-简'],
    ['MF LangQian (Noncommercial)', '造字工房朗倩（非商用）']
  ];
  var MT_CN = {}, MT_EN = {};
  (function () {
    for (var q = 0; q < MT_PAIRS.length; q++) {
      MT_CN[MT_PAIRS[q][0].toLowerCase()] = MT_PAIRS[q][1];
      MT_EN[MT_PAIRS[q][1]] = MT_PAIRS[q][0];
    }
  })();
  function mtCanon(nm) {
    var v = String(nm == null ? '' : nm).replace(/\s+/g, ' ').trim();
    return MT_CN[v.toLowerCase()] || v;
  }
  function mtLabel(nm) {
    var en = MT_EN[nm];
    return en ? nm + '（' + en + '）' : nm;
  }
  var MT_PROBE = ['微软雅黑', 'Microsoft YaHei', 'Microsoft YaHei UI', '微软雅黑 Light', '宋体', 'SimSun', '新宋体', 'NSimSun',
    '黑体', 'SimHei', '等线', 'DengXian', '等线 Light', '楷体', 'KaiTi', '仿宋', 'FangSong', '幼圆', 'YouYuan', '隶书', 'LiSu',
    '华文细黑', 'STXihei', '华文楷体', 'STKaiti', '华文宋体', 'STSong', '华文中宋', 'STZhongsong', '华文琥珀', 'STHupo', '华文彩云', 'STCaiyun',
    '华文仿宋', 'STFangsong', '华文行楷', 'STXingkai', '华文新魏', 'STXinwei', '华文隶书', 'STLiti',
    '方正舒体', 'FZShuTi', '方正姚体', 'FZYaoTi', '思源黑体', 'Source Han Sans SC', '思源宋体', 'Source Han Serif SC', 'Noto Sans SC', 'Noto Serif SC',
    'Noto Sans CJK SC', 'Noto Serif CJK SC', 'Source Han Sans', 'Source Han Serif',
    '霞鹜文楷', 'LXGW WenKai', '更纱黑体 SC', 'Sarasa Gothic SC', 'HarmonyOS Sans SC', 'HarmonyOS Sans', 'MiSans', 'Alibaba PuHuiTi',
    '阿里巴巴普惠体', 'OPPO Sans', '得意黑', 'Smiley Sans', '仓耳今楷', '汉仪旗黑', 'HYQiHei', '方正兰亭黑', 'FZLanTingHeiS',
    '苹方', 'PingFang SC', '冬青黑体', 'Hiragino Sans GB', '华文黑体', 'STHeiti',
    'Microsoft JhengHei', '微软正黑体', 'MingLiU', 'PMingLiU', '细明体', 'DFKai-SB', '标楷体',
    'Segoe UI', 'Segoe UI Variable', 'Segoe UI Semibold', 'Segoe UI Light', 'Arial', 'Arial Black', 'Tahoma', 'Verdana',
    'Georgia', 'Times New Roman', 'Cambria', 'Calibri', 'Calibri Light', 'Consolas', 'Courier New', 'Helvetica Neue', 'Trebuchet MS',
    'Palatino Linotype', 'Book Antiqua', 'Garamond', 'Candara', 'Corbel', 'Lucida Console', 'Lucida Sans Unicode',
    'MS Gothic', 'MS Mincho', 'Yu Gothic', 'Yu Mincho', 'Meiryo', 'Segoe Print', 'Segoe Script', 'Ink Free',
    'Comic Sans MS', 'Impact', 'Franklin Gothic Medium', 'Century Gothic', 'Constantia', 'Rockwell', 'Tahoma Bold',
    'Cascadia Code', 'Cascadia Mono', 'JetBrains Mono', 'Fira Code', 'Source Code Pro', 'Roboto', 'Open Sans', 'Noto Sans', 'Inter',
    '微软雅黑 UI', '微软雅黑 Semibold', '等线 Bold', '楷体_GB2312', '仿宋_GB2312', '宋体-方正超大字符集',
    '思源柔黑', '思源等宽', '更纱宋体', '更纱黑体 Mono', '霞鹜新晰黑', '霞鹜漫黑', '霞鹜文楷 GB',
    '阿里巴巴普惠体 2.0', '阿里妈妈东方大楷', '阿里妈妈数黑体', '阿里妈妈方圆体', 'MiSans VF', '小米兰亭 Pro',
    '鸿蒙 Sans', 'HarmonyOS Sans', 'OPPO Sans 3.0', 'vivo Sans', '腾讯体', '腾讯新闻体', '抖音美好体',
    '钉钉进步体', '夸克体', '京东朗正体', '美团袋鼠体', '站酷高端黑', '站酷酷黑', '站酷快乐体', '站酷庆科黄油体',
    '站酷文艺体', '包图小白体', '庞门正道标题体', '庞门正道粗书体', '优设标题黑', '优设好字体', '江西拙楷',
    '京華老宋体', '寒蝉手札', '寒蝉正楷体', '演示春风楷', '演示秋鸿楷', '悠然小楷', '三极行楷', '三极昌平体',
    '钟齐志莽行书', '钟齐马善政毛笔楷书', '汉仪润圆', '汉仪旗黑 55S', '方正悠黑', '方正书宋', '方正仿宋',
    '方正黑体', '方正楷体', '方正兰亭圆', '方正清刻本悦宋', '华文宋体 Bold', '文泉驿微米黑', '文泉驿正黑',
    '经典行楷', '经典中圆简', '经典粗黑简', '汉仪中黑简', '汉仪书宋简', '汉仪楷体简', '汉仪菱心体简',
    '崋康POP体', '崋康少女文字', '张海山锐线体', '锐字真言体', '锐字潮牌真言体', '沐瑶随心手写体',
    '清松手写体', '莫大毛笔体', '钟齐流江毛草', '李旭科书法', '极影毁片圆', '极影毁片辉宋',
    '中国龙行书', '中国龙新魏碑', '联合黑体', '金桥简', '汉真广标', '方正大黑', '方正小标宋'];
  var MT_GENERIC = {
    serif: 1, 'sans-serif': 1, monospace: 1, cursive: 1, fantasy: 1, 'system-ui': 1,
    'ui-serif': 1, 'ui-sans-serif': 1, 'ui-monospace': 1, 'ui-rounded': 1, 'emoji': 1, 'math': 1, 'fangsong': 1,
    '-apple-system': 1, 'blinkmacsystemfont': 1, 'inherit': 1, 'initial': 1, 'unset': 1, 'revert': 1, 'revert-layer': 1,
    'default': 1, 'text': 1, 'caption': 1, 'icon': 1, 'menu': 1, 'message-box': 1, 'small-caption': 1, 'status-bar': 1
  };

  function mtNum(v, min, max, dv) {
    v = typeof v === 'number' && isFinite(v) ? v : dv;
    if (v < min) v = min;
    if (v > max) v = max;
    return v;
  }
  function mtSanName(n) {
    return String(n == null ? '' : n).replace(/["'\\;{}<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
  }
  function mtSort(a) {
    try { a.sort(function (x, y) { return x.localeCompare(y, 'zh-Hans-CN'); }); } catch {}
    return a;
  }
  var mtFamSig = '\u0001', mtFamTxt = '';
  function mtFam() {
    if (!cfg) return '';
    var f = mtSanName(cfg.mtFont);
    if (f === mtFamSig) return mtFamTxt;
    mtFamSig = f;
    mtFamTxt = f ? '"' + f + '",system-ui,-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif,' + EMOJI_FF : '';
    return mtFamTxt;
  }
  var MT_DEF = (function () {
    var ua = (navigator.userAgent || '').toString();
    if (/Firefox|FxiOS/i.test(ua)) return { stroke: .03, shadow: .55 };
    if (/Macintosh|Mac OS X/i.test(ua) && /AppleWebKit/i.test(ua) && !/Chrome|Chromium|Edg\//i.test(ua)) return { stroke: .05, shadow: .45 };
    return { stroke: .015, shadow: .75 };
  })();
  function mtShadowColor() {
    var c = cfg && cfg.mtShadowColor;
    if (!c || !/^#[0-9a-fA-F]{6}$/.test(c) || c.toLowerCase() === '#7c7ccd') return '#7c7ccd99';
    return c;
  }
  function mtShadowVal() {
    if (!cfg || cfg.mtShadowOn === false) return 'none';
    var s = mtNum(cfg.mtShadow, 0, 2, MT_DEF.shadow);
    if (s <= 0) return 'none';
    return '0 0 ' + s.toFixed(2) + 'px ' + mtShadowColor();
  }
  function mtStrokeVal() {
    if (!cfg || cfg.mtStrokeOn === false) return '0px';
    return mtNum(cfg.mtStroke, 0, 1.5, MT_DEF.stroke).toFixed(2) + 'px';
  }
  var MT_DEEP = ['Arial', 'Arial Black', 'Helvetica', 'Helvetica Neue', 'Verdana', 'Tahoma', 'Trebuchet MS',
    'Georgia', 'Times New Roman', 'Times', 'Cambria', 'Calibri', 'Segoe UI', 'Roboto', 'Open Sans', 'Inter', 'Lato',
    'Noto Sans', 'Noto Serif', 'Source Han Sans SC', 'Noto Sans CJK SC', 'Microsoft YaHei', 'Microsoft YaHei UI',
    'Microsoft JhengHei', 'PingFang SC', 'PingFang TC', 'Hiragino Sans GB', 'SimSun', '宋体', 'SimHei', '黑体',
    'KaiTi', '楷体', 'FangSong', '仿宋', 'DengXian', '等线'];
  var mtHasC = Object.create(null);
  function mtHasFont(nm) {
    var k = String(nm || '').toLowerCase();
    if (k in mtHasC) return mtHasC[k];
    var ok = false, ctx = mtCtxGet();
    if (ctx && k) {
      var t = 'mmmmmmmmmmlliWQ中', bases = ['monospace', 'serif', 'sans-serif'], ref = [], q, w;
      try {
        for (q = 0; q < bases.length; q++) { ctx.font = '64px ' + bases[q]; ref[q] = ctx.measureText(t).width; }
        var nn = String(nm).replace(/["\\\r\n\t]/g, '');
        for (q = 0; q < bases.length; q++) {
          ctx.font = '64px "' + nn + '",' + bases[q];
          w = ctx.measureText(t).width;
          if (Math.abs(w - ref[q]) > .01) { ok = true; break; }
        }
      } catch (e) { ok = false; }
    }
    mtHasC[k] = ok;
    return ok;
  }
  function mtDeepCss() {
    if (!cfg || cfg.mtDeep !== true || cfg.mtRewrite === false) return '';
    var f = mtSanName(cfg.mtFont);
    if (!f || !mtHasFont(f)) return '';
    var out = '', q, nm, k = f.toLowerCase();
    for (q = 0; q < MT_DEEP.length; q++) {
      nm = MT_DEEP[q];
      if (nm.toLowerCase() === k || ICON_FF.test(nm)) continue;
      out += '@font-face{font-family:"' + nm + '";src:local("' + f + '")}';
    }
    return out;
  }
  var MT_ZOOM_SKIP = ':not(#jxb-ov):not(#jxb-menu):not(#jxb-bar):not(#jxb-toast):not(#jxb-tm-pop):not(#jxb-eye-pop)';
  function mtZoomCss() {
    if (!cfg || cfg.mtZoomOn === false) return '';
    var z = mtNum(cfg.mtZoom, .8, 1.4, 1);
    if (z === 1) return '';
    return '@supports(zoom:100%){html[data-jxb-wb] body > *' + MT_ZOOM_SKIP + '{zoom:' + z.toFixed(2) + '!important}}';
  }
  function mtAllSel() { return 'html[data-jxb-wb] body,html[data-jxb-wb] body *:not(' + F_NOSEL + mtExSel() + ')'; }
  var MT_GUARD = 'html[data-jxb-wb][data-jxb-wb] body :is(pre,pre *,code,code *,kbd,kbd *,samp,samp *,tt,tt *,var,var *,'
    + 'textarea,input,select,option,optgroup,button,button *,img,svg,svg *,canvas,video,audio,iframe,'
    + '[data-jxb-ic],[data-jxb-ic] *,[class*="ico"],[class*="ico"] *,[class*="fa-"],[class*="fa-"] *,'
    + '[class*="glyph"],[class*="glyph"] *,[class*="emoji"],[class*="emoji"] *,[class*="sym"],[class*="sym"] *)';
  var MT_BOLD_TAGS = 'b,strong,h1,h2,h3,h4,h5,h6,th,dt';
  var MT_BOLD_SEL = 'html[data-jxb-wb][data-jxb-wb] body :is(' + MT_BOLD_TAGS + '),'
    + 'html[data-jxb-wb][data-jxb-wb] body :is(' + MT_BOLD_TAGS + ') *,'
    + 'html[data-jxb-wb][data-jxb-wb] body [data-jxb-b]';
  function mtBase(sfx) {
    var d = '-webkit-text-stroke:var(--jbm-mt-sw,0px) currentColor' + sfx + ';'
      + 'text-shadow:var(--jbm-mt-sd,none)' + sfx + ';';
    if (cfg.mtSmooth !== false) d += '-webkit-font-smoothing:antialiased' + sfx + ';-moz-osx-font-smoothing:grayscale' + sfx + ';'
      + 'font-smooth:always' + sfx + ';text-rendering:optimizeLegibility' + sfx + ';'
      + 'font-kerning:auto' + sfx + ';font-optical-sizing:auto' + sfx + ';';
    if (cfg.mtPalt === true) d += 'font-feature-settings:"palt" 1,"kern" 1' + sfx + ';';
    return d;
  }
  function mtFf(sfx) {
    return (cfg.mtRewrite !== false && mtFam()) ? 'font-family:var(--jbm-mt-ff)' + sfx + ';' : '';
  }
  function mtCore(sfx) { return mtBase(sfx) + mtFf(sfx); }
  var mtSig = '', mtTxt = '', mtShSig = '', mtShTxt = '';
  function mtSigNow() {
    return (cfg.mtRewrite !== false ? 1 : 0) + '|' + mtSanName(cfg.mtFont) + '|' + (cfg.mtSmooth !== false ? 1 : 0)
      + '|' + (cfg.mtPalt === true ? 1 : 0) + '|' + (cfg.mtDeep === true ? 1 : 0) + '|' + (cfg.formFx !== false ? 1 : 0)
      + '|' + mtNum(cfg.mtZoom, .8, 1.4, 1).toFixed(2) + '|' + (cfg.mtZoomOn === false ? 0 : 1) + '|' + mtExSel();
  }
  function mtCss() {
    if (!cfg) return '';
    var sig = mtSigNow();
    if (sig === mtSig) return mtTxt;
    mtSig = sig;
    var ff = mtFf('!important');
    var s = mtZoomCss() + mtDeepCss() + mtAllSel() + '{' + mtBase('!important') + ff + '}'
      + (ff ? UI_FONT_RST : '')
      + MT_GUARD + '{-webkit-text-stroke:0!important;text-shadow:none!important;text-rendering:auto!important}'
      + MT_BOLD_SEL + '{-webkit-text-stroke:0px currentColor!important;font-synthesis:weight style!important}'
      + 'html[data-jxb-wb] ::selection{text-shadow:none!important;-webkit-text-stroke:0px transparent!important}'
      + '#jxb-ov,#jxb-ov *,#jxb-toast,#jxb-tm-pop,#jxb-tm-pop *,#jxb-eye-pop,#jxb-eye-pop *,#jxb-eye-mix,#jxb-eye-mix *,'
      + '#jxb-bar,#jxb-bar *{'
      + '-webkit-text-stroke:0!important;text-shadow:none!important}';
    if (ff && cfg.formFx !== false) {
      s += 'html[data-jxb-wb] :is(' + FORM_FF + '),html[data-jxb-wb] ::placeholder,html[data-jxb-wb] ::-webkit-input-placeholder'
        + '{' + ff + 'font-weight:normal!important;-webkit-text-stroke:0!important;text-shadow:none!important}'
        + UI_FONT_RST;
    }
    mtTxt = s;
    return s;
  }
  function mtShCss() {
    if (!cfg) return '';
    var sig = mtSigNow();
    if (sig === mtShSig) return mtShTxt;
    mtShSig = sig;
    mtShTxt = '[data-jxb-tx]{' + mtCore('') + '}'
      + '[data-jxb-ic],[data-jxb-ic] *{-webkit-text-stroke:0;text-shadow:none}'
      + ':is(' + MT_BOLD_TAGS + '),:is(' + MT_BOLD_TAGS + ') *,[data-jxb-b]{-webkit-text-stroke:0px currentColor!important;font-synthesis:weight style!important}'
      + '::selection{text-shadow:none;-webkit-text-stroke:0px transparent}';
    return mtShTxt;
  }
  var mtVarSig = '', mtVarEl = null, mtAutoTried = 0;
  function mtVars() {
    var r = docEl();
    if (!r || !cfg) return;
    var fam = (cfg.mtRewrite !== false && mtFam()) ? mtFam() : '';
    var sig = mtStrokeVal() + '|' + mtShadowVal() + '|' + fam;
    if (sig === mtVarSig && r === mtVarEl) return;
    mtVarSig = sig;
    mtVarEl = r;
    try {
      r.style.setProperty('--jbm-mt-sw', mtStrokeVal());
      r.style.setProperty('--jbm-mt-sd', mtShadowVal());
      r.style.setProperty('--jbm-mt-ff', fam || 'inherit');
      r.style.setProperty('--jbm-mt-pvp', fam || '"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif');
    } catch {}
  }

  var CNV_FONT = /^((?:(?:normal|italic|oblique|small-caps|bold|bolder|lighter|[1-9]00)\s+)*)((?:[0-9.]+)(?:px|pt|em|rem|%|ex|ch)(?:\s*\/\s*[^\s]+)?\s*)(.+)$/i;
  var cnvP = null, cnvOF = null, cnvOS = null, cnvOn = 0, cnvSig = null, cnvTxt = '';
  function cnvFam() {
    var s = (!cfg || cfg.mtCanvas !== true || cfg.mtRewrite === false || !on('mactype')) ? '' : mtSanName(cfg.mtFont);
    if (s === cnvSig) return cnvTxt;
    cnvSig = s;
    cnvTxt = s;
    return s;
  }
  function cnvFix(f, fam) {
    var m = CNV_FONT.exec(String(f || ''));
    if (!m || !fam) return '';
    if (m[3].indexOf(fam) > -1) return '';
    return m[1] + m[2] + '"' + fam + '",' + m[3];
  }
  function cnvDeploy() {
    var P = W.CanvasRenderingContext2D && W.CanvasRenderingContext2D.prototype;
    if (!P || typeof P.fillText !== 'function' || cnvP) return;
    cnvP = P;
    cnvOF = P.fillText;
    cnvOS = P.strokeText;
    try {
      P.fillText = function (t) {
        if (cnvOn && typeof t === 'string' && t) {
          if (this.font !== this.__jbF) {
            var nf = cnvFix(this.font, cnvFam());
            if (nf) { try { this.font = nf; } catch {} }
            this.__jbF = this.font;
          }
        }
        return cnvOF.apply(this, arguments);
      };
    } catch {}
    if (typeof cnvOS === 'function') {
      try {
        P.strokeText = function (t) {
          if (cnvOn && typeof t === 'string' && t) {
            if (this.font !== this.__jbF) {
              var nf = cnvFix(this.font, cnvFam());
              if (nf) { try { this.font = nf; } catch {} }
              this.__jbF = this.font;
            }
          }
          return cnvOS.apply(this, arguments);
        };
      } catch {}
    }
  }
  function mtCanvasSync() {
    if (!cnvFam()) { cnvOn = 0; return; }
    cnvDeploy();
    cnvOn = cnvP ? 1 : 0;
  }

  var VH_UNIT = 'vh|vw|vmin|vmax|dvh|dvw|dvmin|dvmax|svh|svw|svmin|svmax|lvh|lvw|lvmin|lvmax';
  var VH_RE = new RegExp('(\\d*\\.?\\d+)(' + VH_UNIT + ')', 'gi');
  var VH_SEL = '[style*="vh"],[style*="vw"],[style*="vmin"],[style*="vmax"],[style*="dvh"],[style*="dvw"],[style*="svh"],[style*="svw"],[style*="lvh"],[style*="lvw"]';
  var vhZ = 0, vhSty = [];
  function vhDecl(t, z) {
    if (!t || z <= 0 || (t.indexOf('v') < 0 && t.indexOf('V') < 0)) return t;
    var parts = t.split(/(url\([^)]*\)|"[^"]*"|'[^']*')/i), i, seg;
    for (i = 0; i < parts.length; i++) {
      if (i & 1) continue;
      seg = parts[i];
      if (seg.indexOf('v') < 0 && seg.indexOf('V') < 0) continue;
      VH_RE.lastIndex = 0;
      parts[i] = seg.replace(VH_RE, function (all, num, unit) { return 'calc(' + num + unit + '/' + z + ')'; });
    }
    return parts.join('');
  }
  function vhCss(txt, z) {
    if (!txt || z <= 0 || txt.indexOf('v') < 0) return txt;
    var out = '', buf = '', depth = 0, i = 0, n = txt.length, ch, e2, q = '', pd = 0;
    while (i < n) {
      ch = txt.charAt(i);
      if (q) {
        buf += ch;
        if (ch === '\\') { buf += txt.charAt(i + 1); i += 2; continue; }
        if (ch === q) q = '';
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") { q = ch; buf += ch; i++; continue; }
      if (ch === '/' && txt.charAt(i + 1) === '*') {
        e2 = txt.indexOf('*/', i + 2);
        if (e2 < 0) { buf += txt.slice(i); break; }
        buf += txt.slice(i, e2 + 2);
        i = e2 + 2;
        continue;
      }
      if (ch === '(') { pd++; buf += ch; i++; continue; }
      if (ch === ')') { if (pd) pd--; buf += ch; i++; continue; }
      if (!pd && ch === '{') { out += buf + ch; buf = ''; depth++; i++; continue; }
      if (!pd && (ch === '}' || ch === ';')) {
        out += (depth > 0 ? vhDecl(buf, z) : buf) + ch;
        buf = '';
        if (ch === '}') depth--;
        i++;
        continue;
      }
      buf += ch;
      i++;
    }
    if (buf) out += depth > 0 ? vhDecl(buf, z) : buf;
    return out;
  }
  function vhStyleEl(s, z) {
    if (!s || s.nodeType !== 1 || s.tagName !== 'STYLE') return;
    if (s.id && s.id.indexOf('jxb-') === 0) return;
    var cur = s.textContent || '', nw;
    if (s.__jbOut != null && cur !== s.__jbOut) { s.__jbSrc = cur; s.__jbOut = null; s.__jbRes = null; s.__jbZ = 0; }
    if (z <= 0) {
      if (s.__jbSrc != null && s.__jbOut != null && s.__jbSrc !== cur) { try { s.textContent = s.__jbSrc; } catch {} }
      s.__jbSrc = null;
      s.__jbOut = null;
      s.__jbRes = null;
      s.__jbZ = 0;
      return;
    }
    if (s.__jbSrc == null) { s.__jbSrc = cur; s.__jbRes = null; s.__jbZ = 0; }
    if (s.__jbZ === z && s.__jbRes != null) nw = s.__jbRes;
    else { nw = vhCss(s.__jbSrc, z); s.__jbRes = nw; s.__jbZ = z; }
    if (nw === cur) { s.__jbOut = cur; return; }
    try { s.textContent = nw; s.__jbOut = nw; } catch {}
  }
  function vhInline(e, z) {
    if (!e || e.nodeType !== 1 || !e.getAttribute) return;
    var at = e.getAttribute('style') || '', nw;
    if (!at) return;
    if (e.__jbOw != null && at !== e.__jbOw) { e.__jbSw = at; e.__jbOw = null; }
    if (z <= 0) {
      if (e.__jbSw != null && e.__jbOw != null && e.__jbSw !== at) { try { e.setAttribute('style', e.__jbSw); } catch {} }
      e.__jbSw = null;
      e.__jbOw = null;
      return;
    }
    if (e.__jbSw == null) e.__jbSw = at;
    if (!/\d\s*(vh|vw|vmin|vmax|dvh|dvw|svh|svw|lvh|lvw)/i.test(e.__jbSw)) { e.__jbOw = at; return; }
    nw = vhDecl(e.__jbSw, z);
    if (nw === at) { e.__jbOw = at; return; }
    try { e.setAttribute('style', nw); e.__jbOw = nw; } catch {}
  }
  function vhNode(n) {
    if (!n || vhZ <= 0) return;
    if (n.nodeType === 3) {
      var tp = n.parentNode;
      if (tp && tp.tagName === 'STYLE') vhStyleEl(tp, vhZ);
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.id && n.id.indexOf('jxb-') === 0) return;
    if (n.tagName === 'STYLE') vhStyleEl(n, vhZ);
    vhInline(n, vhZ);
    if (!n.firstElementChild) return;
    var i, st = n.getElementsByTagName ? n.getElementsByTagName('style') : null;
    if (st) for (i = 0; i < st.length; i++) vhStyleEl(st[i], vhZ);
    try {
      var list = n.querySelectorAll(VH_SEL);
      for (i = 0; i < list.length; i++) vhInline(list[i], vhZ);
    } catch {}
  }
  var vhQ = [], vhQT = 0, vhFull = 0;
  function vhQueue(n) {
    if (!n || vhZ <= 0) return;
    if (vhQ.length > 600) { vhQ.length = 0; vhFull = 1; }
    vhQ.push(n);
    if (!vhQT) vhQT = setTimeout(vhRun, 60);
  }
  function vhRun() {
    vhQT = 0;
    if (vhZ <= 0) { vhQ.length = 0; return; }
    if (hidTab()) { vhQT = setTimeout(vhRun, 700); return; }
    if (pfBusy()) { vhQT = pfWait(vhRun); return; }
    var end = performance.now() + 4, i = 0;
    while (i < vhQ.length) {
      vhNode(vhQ[i]);
      i++;
      if (!(i & 15) && performance.now() > end) break;
    }
    if (i < vhQ.length) { vhQ.splice(0, i); vhQT = setTimeout(vhRun, 60); }
    else vhQ.length = 0;
    if (vhFull && !vhQT) { vhFull = 0; if (bodyEl()) vhScan(); }
  }
  function vhScan() {
    var i, st = D.getElementsByTagName('style'), list;
    vhSty.length = 0;
    for (i = 0; i < st.length; i++) {
      vhStyleEl(st[i], vhZ);
      if (st[i].__jbSrc != null) vhSty.push(st[i]);
    }
    try { list = D.querySelectorAll(VH_SEL); } catch { list = null; }
    if (list) for (i = 0; i < list.length; i++) vhInline(list[i], vhZ);
  }
  function vhSync() {
    var z = 0, v, i, list;
    if (cfg && on('mactype') && cfg.mtZoomOn !== false && cfg.mtZoomFix !== false) {
      v = mtNum(cfg.mtZoom, .8, 1.4, 1);
      if (v !== 1) z = v;
    }
    if (z === vhZ) return;
    if (vhZ > 0) {
      for (i = 0; i < vhSty.length; i++) vhStyleEl(vhSty[i], 0);
      try { list = D.querySelectorAll(VH_SEL); } catch { list = null; }
      if (list) for (i = 0; i < list.length; i++) vhInline(list[i], 0);
      vhSty.length = 0;
    }
    vhQ.length = 0;
    vhFull = 0;
    vhZ = z;
    if (z > 0 && bodyEl()) vhScan();
  }

  var mtCtx = null, mtCtxDone = false;
  function mtCtxGet() {
    if (mtCtxDone) return mtCtx;
    mtCtxDone = true;
    try { mtCtx = D.createElement('canvas').getContext('2d'); } catch { mtCtx = null; }
    return mtCtx;
  }
  function mtProbePool() {
    var out = [], seen = Object.create(null), q, s, q2, rules, txt, m, parts, p2, nm;
    function add(v) {
      nm = mtSanName(v);
      if (!nm || nm.length > 40) return;
      var k = nm.toLowerCase();
      if (MT_GENERIC[k] || seen[k]) return;
      if (k.indexOf('var(') === 0 || k.indexOf('__') === 0) return;
      seen[k] = 1;
      out.push(nm);
    }
    var t0 = performance.now();
    try {
      var ss = D.styleSheets, re = /font-family\s*:\s*([^;}]+)/gi;
      for (s = 0; s < ss.length && s < 160; s++) {
        try { rules = ss[s].cssRules; } catch { continue; }
        if (!rules) continue;
        for (q2 = 0; q2 < rules.length && q2 < 3000; q2++) {
          txt = rules[q2].cssText;
          if (!txt || txt.indexOf('font-family') === -1) continue;
          re.lastIndex = 0;
          while ((m = re.exec(txt))) {
            parts = m[1].split(',');
            for (p2 = 0; p2 < parts.length; p2++) add(parts[p2].replace(/["']/g, ''));
          }
        }
        if (performance.now() - t0 > 60) break;
      }
    } catch {}
    var bs = bodyEl(), dr = docEl();
    try {
      if (bs) { var bf = getComputedStyle(bs).fontFamily || ''; var bp = bf.split(','); for (q = 0; q < bp.length; q++) add(bp[q].replace(/["']/g, '')); }
      if (dr) { var df = getComputedStyle(dr).fontFamily || ''; var dp = df.split(','); for (q = 0; q < dp.length; q++) add(dp[q].replace(/["']/g, '')); }
    } catch {}
    for (q = 0; q < MT_PROBE.length; q++) add(MT_PROBE[q]);
    return out;
  }
  function mtProbe(list) {
    var ctx = mtCtxGet(), out = [], q, b, nm, nn, hit;
    if (!ctx || !list) return out;
    var test = 'mmmmmmmmmmlliW MQ@#中文字体测试';
    var bases = ['monospace', 'serif', 'sans-serif'], ref = [];
    try {
      for (b = 0; b < bases.length; b++) { ctx.font = '64px ' + bases[b]; ref[b] = ctx.measureText(test).width; }
      for (q = 0; q < list.length; q++) {
        nm = list[q];
        nn = String(nm).replace(/["\\\r\n\t]/g, '');
        if (!nn) continue;
        hit = false;
        for (b = 0; b < bases.length; b++) {
          ctx.font = '64px "' + nn + '",' + bases[b];
          if (Math.abs(ctx.measureText(test).width - ref[b]) > .01) { hit = true; break; }
        }
        if (hit) out.push(nm);
      }
    } catch {}
    return out;
  }
  var MT_ERR = '';
  function mtWorlds() {
    var ws = [];
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow && unsafeWindow !== W) ws.push(unsafeWindow); } catch {}
    ws.push(W);
    return ws;
  }
  function mtApiQuery() {
    var ws = mtWorlds(), q, w, p, nf;
    for (q = 0; q < ws.length; q++) {
      w = ws[q];
      if (!w) continue;
      p = null;
      try { if (typeof w.queryLocalFonts === 'function') p = w.queryLocalFonts(); } catch (e) { MT_ERR = (e && e.name) || 'Error'; }
      if (!p || typeof p.then !== 'function') {
        p = null;
        try {
          nf = w.navigator && w.navigator.fonts;
          if (nf && typeof nf.query === 'function') p = nf.query();
        } catch (e2) { MT_ERR = MT_ERR || (e2 && e2.name) || 'Error'; }
      }
      if (p && typeof p.then === 'function') return p;
    }
    return null;
  }
  var MT_PC = null;
  function mtProbeScan() { return MT_PC || (MT_PC = mtSort(mtProbe(mtProbePool()))); }
  function mtNameTable(v, ab, faceOff) {
    if (faceOff + 12 > ab.byteLength) return null;
    var num = v.getUint16(faceOff + 4), nameOff = -1, q, p, tag;
    for (q = 0; q < num; q++) {
      p = faceOff + 12 + q * 16;
      if (p + 16 > ab.byteLength) break;
      tag = String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3));
      if (tag === 'name') { nameOff = v.getUint32(p + 8); break; }
    }
    if (nameOff < 0 || nameOff + 6 > ab.byteLength) return null;
    var count = v.getUint16(nameOff + 2), strOff = nameOff + v.getUint16(nameOff + 4);
    var rec = {}, q2, s, i;
    for (q2 = 0; q2 < count; q2++) {
      p = nameOff + 6 + q2 * 12;
      if (p + 12 > ab.byteLength) break;
      var plat = v.getUint16(p), enc = v.getUint16(p + 2), lang = v.getUint16(p + 4);
      var nid = v.getUint16(p + 6), len = v.getUint16(p + 8), off = v.getUint16(p + 10);
      if (!len || strOff + off + len > ab.byteLength) continue;
      s = '';
      try {
        if (plat === 3 && (enc === 1 || enc === 10)) {
          for (i = 0; i + 1 < len; i += 2) s += String.fromCharCode(v.getUint16(strOff + off + i));
        } else if (plat === 1 && enc === 0) {
          for (i = 0; i < len; i++) s += String.fromCharCode(v.getUint8(strOff + off + i));
        } else continue;
      } catch (e) { continue; }
      s = s.replace(/\u0000/g, '').trim();
      if (!s) continue;
      var k = plat + '|' + nid + '|' + lang;
      if (!rec[k]) rec[k] = s;
    }
    return rec;
  }
  function mtPickName(rec, ids, langs) {
    var a, b, v;
    for (a = 0; a < ids.length; a++) {
      for (b = 0; b < langs.length; b++) {
        v = rec['3|' + ids[a] + '|' + langs[b]] || rec['1|' + ids[a] + '|' + langs[b]];
        if (v) return v;
      }
    }
    return '';
  }
  function mtNamesFromBuf(ab, ps) {
    if (!ab || ab.byteLength < 12) return null;
    var v = new DataView(ab);
    var sig = String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3));
    var offs = [0], q;
    if (sig === 'ttcf') {
      var n = v.getUint32(8);
      offs = [];
      for (q = 0; q < n && q < 64; q++) offs.push(v.getUint32(12 + q * 4));
    }
    var best = null, first = null, item;
    for (q = 0; q < offs.length; q++) {
      var rec = mtNameTable(v, ab, offs[q]);
      if (!rec) continue;
      var zh = mtPickName(rec, [16, 1], [2052, 1028, 3076, 3072]) || mtPickName(rec, [4], [2052, 1028, 3076]);
      var en = mtPickName(rec, [16, 1], [1033]) || mtPickName(rec, [4], [1033]);
      var p = mtPickName(rec, [6], [1033, 2052]);
      item = { zh: zh, en: en, ps: p };
      if (!first) first = item;
      if (ps && p && p.toLowerCase() === String(ps).toLowerCase()) { best = item; break; }
      if (!best && zh && zh !== en) best = item;
    }
    return best || first;
  }
  function mtReadName(fd) {
    return new Promise(function (resolve) {
      try {
        if (!fd || typeof fd.blob !== 'function') return resolve(null);
        fd.blob().then(function (b) {
          if (!b || typeof b.arrayBuffer !== 'function') return resolve(null);
          b.arrayBuffer().then(function (ab) {
            var r = null;
            try { r = mtNamesFromBuf(ab, fd.postscriptName); } catch (e) { r = null; }
            resolve(r);
          }, function () { resolve(null); });
        }, function () { resolve(null); });
      } catch (e) { resolve(null); }
    });
  }
  function mtReadAll(list, cb) {
    var out = [], i = 0, BATCH = 4;
    var src = list.length > 400 ? list.slice(0, 400) : list;
    function step() {
      if (i >= src.length) { cb(out); return; }
      var jobs = [], q;
      for (q = i; q < src.length && q < i + BATCH; q++) jobs.push(mtReadName(src[q]));
      i += jobs.length;
      Promise.all(jobs).then(function (res) {
        for (var k = 0; k < res.length; k++) out.push(res[k]);
        setTimeout(step, 0);
      }, function () { cb(out); });
    }
    step();
  }
  function mtFinish(out) {
    var has = Object.create(null), fpSet = Object.create(null), q, nm, f, k, need = false;
    for (q = 0; q < out.length; q++) has[out[q].toLowerCase()] = 1;
    var probe = mtProbeScan();
    for (q = 0; q < probe.length; q++) if (!has[probe[q].toLowerCase()]) { need = true; break; }
    if (!need) return mtSort(out);
    for (q = 0; q < out.length; q++) { f = mtFp(out[q]); if (f) fpSet[f] = 1; }
    for (q = 0; q < probe.length; q++) {
      nm = probe[q]; k = nm.toLowerCase();
      if (has[k]) continue;
      f = mtFp(nm);
      if (!f || f === mtFpFallback() || fpSet[f]) continue;
      fpSet[f] = 1; has[k] = 1;
      out.push(nm);
    }
    return mtSort(out);
  }
  var mtFpCv = null, mtFpCtx = null, MT_FP_BASE = '';
  var MT_FP_TEXT = '永字八法 Aa8@中';
  var MT_FP_W = 320, MT_FP_H = 48;
  function mtFp(name) {
    if (!mtFpCtx) {
      try {
        mtFpCv = D.createElement('canvas');
        mtFpCv.width = MT_FP_W; mtFpCv.height = MT_FP_H;
        mtFpCtx = mtFpCv.getContext('2d', { willReadFrequently: true }) || mtFpCv.getContext('2d');
      } catch (e) { mtFpCtx = null; }
      if (!mtFpCtx) return '';
    }
    try {
      var c = mtFpCtx, d, h = 5381, i, a;
      c.clearRect(0, 0, MT_FP_W, MT_FP_H);
      c.fillStyle = '#000';
      c.textBaseline = 'top';
      c.font = '32px "' + String(name).replace(/["\\\r\n\t]/g, '') + '",monospace';
      c.fillText(MT_FP_TEXT, 0, 0);
      d = c.getImageData(0, 0, MT_FP_W, MT_FP_H).data;
      for (i = 3; i < d.length; i += 4) { a = d[i]; if (a) h = ((h * 33) ^ a) >>> 0; }
      return h.toString(36) + '.' + Math.round(c.measureText(MT_FP_TEXT).width * 100);
    } catch (e2) { return ''; }
  }
  function mtFpFallback() {
    if (!MT_FP_BASE) MT_FP_BASE = mtFp('jxb-no-such-font-zzz');
    return MT_FP_BASE;
  }
  function mtBuild(api) {
    var base = mtFpFallback(), q, i, f, nm, k, arr;
    var fpApi = Object.create(null), fpDone = Object.create(null), used = Object.create(null);
    var out = [], has = Object.create(null);
    if (!base) return mtSort(mtMerge(api, mtProbeScan()));
    for (q = 0; q < api.length; q++) {
      f = mtFp(api[q]);
      if (!f || f === base) continue;
      arr = fpApi[f] || (fpApi[f] = []);
      arr.push(api[q]);
    }
    for (q = 0; q < MT_PROBE.length; q++) {
      nm = MT_PROBE[q];
      k = nm.toLowerCase();
      if (has[k]) continue;
      f = mtFp(nm);
      if (!f || f === base || fpDone[f]) continue;
      fpDone[f] = 1; has[k] = 1;
      out.push(nm);
      arr = fpApi[f];
      if (arr) for (i = 0; i < arr.length; i++) used[arr[i].toLowerCase()] = 1;
    }
    for (q = 0; q < api.length; q++) {
      nm = api[q];
      if (used[nm.toLowerCase()]) continue;
      nm = mtCanon(nm);
      k = nm.toLowerCase();
      if (has[k]) continue;
      has[k] = 1;
      out.push(nm);
    }
    return mtSort(out);
  }
  function mtMerge(a, b) {
    var seen = Object.create(null), out = [], q, v, k;
    for (q = 0; q < a.length; q++) { v = a[q]; k = v.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(v); } }
    for (q = 0; q < b.length; q++) { v = b[q]; k = v.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(v); } }
    return out;
  }
  function mtScan(cb) {
    MT_PC = null;
    MT_ERR = '';
    var p = mtApiQuery();
    if (!p) { cb(mtProbeScan(), 'unsupported'); return; }
    p.then(function (list) {
      list = list || [];
      if (!list.length) { cb(mtProbeScan(), 'empty'); return; }
      mtReadAll(list, function (infos) {
        var out = [], seen = Object.create(null), api = [], ok = 0, q2, fd, info, zh, en, fam, k, raw;
        for (q2 = 0; q2 < list.length; q2++) {
          fd = list[q2];
          info = infos[q2];
          raw = mtSanName(fd && (fd.family || fd.fullName));
          if (raw) api.push(raw);
          if (info && (info.zh || info.en)) ok++;
          zh = info && info.zh ? mtSanName(info.zh) : '';
          en = info && info.en ? mtSanName(info.en) : '';
          fam = zh || en || raw;
          if (!fam) continue;
          if (zh && en && zh !== en) { MT_EN[zh] = en; MT_CN[en.toLowerCase()] = zh; }
          k = fam.toLowerCase();
          if (seen[k]) continue;
          seen[k] = 1;
          out.push(fam);
        }
        if (ok) { cb(mtFinish(out), 'api'); return; }
        var built = api.length ? mtBuild(api) : [];
        if (built.length) cb(built, 'fprint');
        else cb(mtProbeScan(), 'empty');
      });
    }, function (err) {
      var n = (err && err.name) || MT_ERR || '';
      cb(mtProbeScan(), (n === 'NotAllowedError' || n === 'SecurityError' || n === 'AbortError') ? 'denied' : 'fail:' + n);
    });
  }
  function mtFonts() {
    if (mtFl) return mtFl;
    var a = null;
    try { var v = GM_getValue(KEY_F, ''); if (v) a = typeof v === 'string' ? JSON.parse(v) : v; } catch {}
    if (!Array.isArray(a)) a = [];
    var out = [];
    for (var q = 0; q < a.length && out.length < 3000; q++) if (typeof a[q] === 'string' && a[q]) out.push(a[q]);
    mtFl = out;
    return out;
  }
  function mtFontSave(list) {
    var out = [], q;
    for (q = 0; q < list.length && out.length < 3000; q++) if (typeof list[q] === 'string' && list[q]) out.push(list[q]);
    mtFl = out;
    try { GM_setValue(KEY_F, JSON.stringify(out)); } catch {}
    return out;
  }
  function mtFillSel(sel, list) {
    while (sel.firstChild) sel.removeChild(sel.firstChild);
    var o0 = el('option', null, MT_KEEP), frag = null, q, o;
    o0.value = '';
    try { frag = D.createDocumentFragment(); } catch { frag = null; }
    (frag || sel).appendChild(o0);
    for (q = 0; q < list.length; q++) {
      o = el('option', null, mtLabel(list[q]));
      o.value = list[q];
      (frag || sel).appendChild(o);
    }
    if (frag) sel.appendChild(frag);
    var cur = mtSanName(cfg.mtFont);
    sel.value = cur && list.indexOf(cur) !== -1 ? cur : '';
  }
  function mkMgrp(id, min, max, step, val, fmt) {
    var box = el('div', 'jb-mgrp');
    var rg = el('input');
    rg.type = 'range';
    rg.id = id;
    rg.min = String(min); rg.max = String(max); rg.step = String(step);
    rg.value = String(mtNum(val, min, max, min));
    var lb = el('span', 'jb-mval');
    function paint() { lb.textContent = fmt(parseFloat(rg.value)); }
    paint();
    box.append(rg, lb);
    return { box: box, rg: rg, paint: paint, val: function () { var v = parseFloat(rg.value); return isFinite(v) ? v : min; } };
  }

  function mkMtTg(id, on, title) {
    var b = el('button', 'jb-tg' + (on ? ' on' : ''));
    b.type = 'button';
    if (id) b.id = id;
    if (title) b.title = title;
    return b;
  }
  function tgOff(box, on) {
    if (!box) return;
    if (on) box.classList.remove('off');
    else box.classList.add('off');
  }

  function buildMtPanel() {
    var p = el('div', 'jb-acc' + (mtOpen ? ' open' : ''), null, 'jxb-panel-mactype');

    var fcol = el('div', 'jb-mcol');
    var sel = el('select');
    sel.id = 'jb-i-mtf';
    mtFillSel(sel, mtFonts());
    var line = el('div', 'jb-mrow2');
    var tin = el('input');
    tin.type = 'text';
    tin.id = 'jb-i-mtin';
    tin.placeholder = '或手动输入字体名，如 霞鹜文楷';
    tin.setAttribute('autocomplete', 'off');
    var bScan = el('button', 'jb-mbtn', '扫描本机字体');
    bScan.type = 'button';
    bScan.title = "读取本机已安装字体：优先直接解析字体文件的名称表（中文名最准），不行再用渲染指纹配对（首次会弹一次授权）";
    line.append(tin, bScan);
    fcol.append(sel, line);
    p.appendChild(mkGrp('字体', [mkRow('本机已装字体', fcol, 'col')]));
    if (!mtFonts().length && !mtAutoTried) {
      mtAutoTried = 1;
      mtScan(function (list, src) {
        if (src !== 'api' || !list.length || mtFonts().length) return;
        mtFontSave(list.slice(0, 3000));
        mtFillSel(sel, mtFonts());
        sel.value = cfg.mtFont || '';
      });
    }

    var sw1 = el('button', 'jb-tg' + (cfg.mtRewrite !== false ? ' on' : ''));
    sw1.type = 'button';
    sw1.id = 'jb-i-mtrw';
    var sw2 = el('button', 'jb-tg' + (cfg.mtSmooth !== false ? ' on' : ''));
    sw2.type = 'button';
    sw2.id = 'jb-i-mtsm';
    var sw3 = el('button', 'jb-tg' + (cfg.mtDeep === true ? ' on' : ''));
    sw3.type = 'button';
    sw3.id = 'jb-i-mtdp';
    sw3.title = '给 Arial、雅黑、宋体等常见字族发 @font-face 别名，站点把它们写死也能换成所选字体；所选字体没装时自动跳过，不会把站点字体弄丢';
    var sw4 = el('button', 'jb-tg' + (cfg.formFx !== false ? ' on' : ''));
    sw4.type = 'button';
    sw4.id = 'jb-i-mtfm';
    sw4.title = '输入框、下拉框、按钮与 placeholder 也换成美化字体（「字体美化」同样生效）';
    var sw7 = el('button', 'jb-tg' + (cfg.mtCanvas === true ? ' on' : ''));
    sw7.type = 'button';
    sw7.id = 'jb-i-mtcv';
    sw7.title = '把 canvas 里绘制的文字（图表、签名、昵称、验证码）也换成所选字体；只换字族，不加描边与阴影';
    p.appendChild(mkGrp('渲染', [
      mkRow('字体重写（强制用所选字体）', sw1),
      mkRow('字体平滑（抗锯齿）', sw2),
      mkRow('深度替换（站点指定字体也换）', sw3),
      mkRow('表单控件也换字体', sw4),
      mkRow('画布文字也换（canvas）', sw7)
    ]));

    var sw5 = el('button', 'jb-tg' + (cfg.mtPalt === true ? ' on' : ''));
    sw5.type = 'button';
    sw5.id = 'jb-i-mtpa';
    sw5.title = 'font-feature-settings:"palt"：中文全角标点收紧，段落更紧凑；字体不支持时无效果';
    var zm = mkMgrp('jb-i-mtzo', .8, 1.4, .05, cfg.mtZoom, function (v) { return v.toFixed(2) + '×'; });
    var zoOn = mkMtTg('jb-i-mtzg', cfg.mtZoomOn !== false, '字号缩放总开关，关掉后整条 zoom 规则不注入');
    zm.box.appendChild(zoOn);
    tgOff(zm.box, cfg.mtZoomOn !== false);
    var sw8 = el('button', 'jb-tg' + (cfg.mtZoomFix !== false ? ' on' : ''));
    sw8.type = 'button';
    sw8.id = 'jb-i-mtzf';
    sw8.title = '字号缩放时，把页面里写死的 vh/vw/vmin/vmax 按缩放比例折算回来，避免 100vh 满屏区块被撑高；只处理 style 标签与内联 style';
    p.appendChild(mkGrp('细节', [
      mkRow('中文标点压缩（palt）', sw5),
      mkRow('字号缩放', zm.box),
      mkRow('缩放时修正 vh/vw', sw8)
    ]));

    var sw6 = el('button', 'jb-tg' + (cfg.mtLiga === true ? ' on' : ''));
    sw6.type = 'button';
    sw6.id = 'jb-i-mtlg';
    sw6.title = '默认关掉连字，避免 != / -> / === 被合成单个字形；开了按字体自身连字显示';
    var ex = el('textarea', 'jb-ta-s');
    ex.id = 'jb-i-mtex';
    ex.rows = 2;
    ex.value = cfg.mtEx || '';
    ex.placeholder = '一行一个选择器，如：.my-code\n#main-title\n.sidebar';
    ex.setAttribute('autocomplete', 'off');
    ex.setAttribute('spellcheck', 'false');

    var sw = mkMgrp('jb-i-mtst', 0, 1.5, .005, cfg.mtStroke == null ? MT_DEF.stroke : cfg.mtStroke, function (v) { return v.toFixed(2); });
    var sh = mkMgrp('jb-i-mtsh', 0, 2, .05, cfg.mtShadow == null ? MT_DEF.shadow : cfg.mtShadow, function (v) { return v.toFixed(2); });
    var stOn = mkMtTg('jb-i-mtsw', cfg.mtStrokeOn !== false, '描边总开关，关掉后等于 0px，不动滑块值');
    var sdOn = mkMtTg('jb-i-mtsd', cfg.mtShadowOn !== false, '阴影总开关，关掉后阴影与阴影颜色都不生效');
    sw.box.appendChild(stOn);
    sh.box.appendChild(sdOn);
    tgOff(sw.box, cfg.mtStrokeOn !== false);
    tgOff(sh.box, cfg.mtShadowOn !== false);
    var cc = el('input');
    cc.type = 'color';
    cc.id = 'jb-i-mtc';
    cc.value = /^#[0-9a-fA-F]{6}/.test(cfg.mtShadowColor) ? cfg.mtShadowColor.slice(0, 7) : '#7c7ccd';
    p.appendChild(mkGrp('描边与阴影', [
      mkRow('字体描边粗细', sw.box),
      mkRow('字体阴影大小', sh.box),
      mkRow('字体阴影颜色', cc)
    ]));

    p.appendChild(mkGrp('代码与排除', [
      mkRow('代码保留连字', sw6),
      mkRow('额外排除选择器（不换字体/不加描边）', ex, 'col')
    ]));

    p.appendChild(mkSec('预览'));
    p.appendChild(el('div', null, '永字八法 Aa Bb 0123 中文字体渲染', 'jxb-mt-pv'));

    function pickFont(v) {
      cfg.mtFont = mtCanon(mtSanName(v));
      var list = mtFonts();
      if (cfg.mtFont && list.indexOf(cfg.mtFont) === -1) {
        while (list.length >= 3000) list.pop();
        list.push(cfg.mtFont);
        mtSort(list);
        list = mtFontSave(list);
        mtFillSel(sel, list);
        sel.value = cfg.mtFont;
      } else if (sel.value !== cfg.mtFont) {
        sel.value = cfg.mtFont || '';
      }
    }
    function readCfg() {
      cfg.mtRewrite = sw1.classList.contains('on');
      cfg.mtSmooth = sw2.classList.contains('on');
      cfg.mtDeep = sw3.classList.contains('on');
      cfg.formFx = sw4.classList.contains('on');
      cfg.mtPalt = sw5.classList.contains('on');
      cfg.mtLiga = sw6.classList.contains('on');
      cfg.mtZoom = zm.val();
      cfg.mtEx = String(ex.value || '').slice(0, 4000);
      cfg.mtStroke = sw.val();
      cfg.mtShadow = sh.val();
      cfg.mtShadowColor = cc.value || '#7c7ccd';
      cfg.mtZoomOn = zoOn.classList.contains('on');
      cfg.mtStrokeOn = stOn.classList.contains('on');
      cfg.mtShadowOn = sdOn.classList.contains('on');
      cfg.mtCanvas = sw7.classList.contains('on');
      cfg.mtZoomFix = sw8.classList.contains('on');
      tgOff(zm.box, cfg.mtZoomOn);
      tgOff(sw.box, cfg.mtStrokeOn);
      tgOff(sh.box, cfg.mtShadowOn);
      sw.paint();
      sh.paint();
      zm.paint();
      save();
    }
    function live() {
      readCfg();
      mtVars();
    }
    function liveCss() {
      readCfg();
      mtVars();
      applyCss();
    }
    var rafPend = 0;
    function liveRaf() {
      if (rafPend) return;
      rafPend = 1;
      requestAnimationFrame(function () { rafPend = 0; live(); });
    }
    sel.addEventListener('change', function () {
      tin.value = '';
      pickFont(sel.value);
      liveCss();
    });
    tin.addEventListener('change', function () {
      var v = mtSanName(tin.value);
      if (!v) return;
      pickFont(v);
      tin.value = '';
      liveCss();
    });
    tin.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tin.blur(); }
    });
    bScan.addEventListener('click', function () {
      bScan.disabled = true;
      bScan.textContent = '扫描中…';
      mtScan(function (list, src) {
        bScan.disabled = false;
        bScan.textContent = '扫描本机字体';
        if (!list.length) { toast('没读到字体列表，可直接手输字体名'); return; }
        mtFontSave(list.slice(0, 3000));
        cfg.mtFont = mtCanon(cfg.mtFont);
        save();
        mtFillSel(sel, mtFonts());
        sel.value = cfg.mtFont;
        var s = String(src || ''), msg;
        if (s === 'api') msg = '已读到 ' + list.length + ' 个字体（直接解析字体文件，中文名准确）';
        else if (s === 'fprint') msg = '读不到字体文件，已用渲染指纹配对，共 ' + list.length + ' 个字体';
        else if (s === 'denied') msg = '字体权限被拒：再点一次「扫描本机字体」，在弹窗里点「允许」；若弹窗不再出现，点地址栏左侧图标→网站设置→字体→允许';
        else if (s === 'unsupported') msg = '没有字体枚举接口（手机浏览器/非 Chromium 内核），只探测到 ' + list.length + ' 个常见字体，其余可手动输入';
        else msg = '读取系统字体失败' + (s.indexOf('fail:') === 0 ? '（' + s.slice(5) + '）' : '（清单为空）') + '，只探测到 ' + list.length + ' 个常见字体，可手动输入';
        if (!/^https:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname || ''))
          msg = '非 https 页面无法枚举字体；' + msg;
        toast(msg);
      });
    });
    function tog(b) {
      return function (e) { e.preventDefault(); b.classList.toggle('on'); liveCss(); };
    }
    sw1.addEventListener('click', tog(sw1));
    sw2.addEventListener('click', tog(sw2));
    sw3.addEventListener('click', tog(sw3));
    sw4.addEventListener('click', tog(sw4));
    sw5.addEventListener('click', tog(sw5));
    sw6.addEventListener('click', tog(sw6));
    zoOn.addEventListener('click', tog(zoOn));
    stOn.addEventListener('click', tog(stOn));
    sdOn.addEventListener('click', tog(sdOn));
    sw7.addEventListener('click', tog(sw7));
    sw8.addEventListener('click', tog(sw8));
    sw.rg.addEventListener('input', liveRaf);
    sh.rg.addEventListener('input', liveRaf);
    cc.addEventListener('input', liveRaf);
    zm.rg.addEventListener('input', function () { readCfg(); mtVars(); });
    zm.rg.addEventListener('change', function () { readCfg(); mtVars(); applyCss(); });
    var exT = 0;
    ex.addEventListener('input', function () {
      if (exT) clearTimeout(exT);
      exT = setTimeout(function () { exT = 0; liveCss(); }, 420);
    });

    var acts = el('div', 'jb-btns');
    var rst = el('button', 'jb-reset', '恢复默认');
    rst.type = 'button';
    rst.addEventListener('click', function () {
      sw1.classList.add('on');
      sw2.classList.add('on');
      sw3.classList.add('on');
      sw4.classList.add('on');
      sw5.classList.remove('on');
      sw6.classList.remove('on');
      zoOn.classList.add('on');
      stOn.classList.add('on');
      sdOn.classList.add('on');
      sw7.classList.remove('on');
      sw8.classList.add('on');
      sw.rg.value = String(MT_DEF.stroke);
      sh.rg.value = String(MT_DEF.shadow);
      zm.rg.value = '1';
      cc.value = '#7c7ccd';
      ex.value = '';
      sel.value = '';
      tin.value = '';
      cfg.mtFont = '';
      liveCss();
      toast('MacType 参数已恢复默认');
    });
    var sv = el('button', 'jb-save', '保存并生效');
    sv.type = 'button';
    sv.addEventListener('click', function () {
      var needOn = !on('mactype');
      live();
      flush();
      mtOpen = false;
      p.classList.remove('open');
      if (needOn) { enableKey('mactype', '并已收起设置'); return; }
      applyCss();
      updateRows();
      toast('MacType 设置已保存');
    });
    acts.append(rst, sv);
    p.appendChild(acts);
    p.appendChild(el('div', 'jb-note', null));
    return p;
  }

  function buildAccPanel() {
    var p = el('div', 'jb-acc' + (accOpen ? ' open' : ''), null, 'jxb-panel-accel');
    var s = ACCEL.get();
    var c1 = el('input'); c1.type = 'checkbox'; c1.id = 'jb-i-ext'; c1.checked = !!s.allow_external;
    var c2 = el('input'); c2.type = 'checkbox'; c2.id = 'jb-i-q'; c2.checked = !!s.allow_query;
    var c3 = el('input'); c3.type = 'checkbox'; c3.id = 'jb-i-an'; c3.checked = !!s.animation;
    var c4 = el('input'); c4.type = 'checkbox'; c4.id = 'jb-i-hi'; c4.checked = s.hints !== false;
    var n1 = el('input'); n1.type = 'number'; n1.id = 'jb-i-dl'; n1.min = 30; n1.max = 1000; n1.value = s.delay_hover;
    var ta = el('textarea'); ta.id = 'jb-i-ek'; ta.value = s.exclude_keyword || '';
    p.append(
      mkRow('加速外部链接', c1), mkRow('加速含参数链接', c2), mkRow('预加载动画效果', c3),
      mkRow('DNS预解析解码', c4), mkRow('悬停延时 (ms)', n1), mkRow('排除关键词（一行一个）', ta, 'col')
    );
    var acts = el('div', 'jb-btns');
    var sv = el('button', 'jb-save', '保存并生效');
    sv.type = 'button';
    sv.addEventListener('click', function () {
      var needOn = !on('accel');
      ACCEL.set({
        allow_external: c1.checked, allow_query: c2.checked, animation: c3.checked,
        hints: c4.checked, delay_hover: n1.value, exclude_keyword: ta.value
      });
      flush();
      ACCEL.stop();
      accelSync();
      accOpen = false;
      p.classList.remove('open');
      if (needOn) { enableKey('accel', '并已收起设置'); return; }
      toast('加速设置已生效');
    });
    acts.appendChild(sv);
    p.appendChild(acts);
    p.appendChild(el('div', 'jb-note', '修改后立即生效，会重新初始化预加载（无需刷新页面）'));
    return p;
  }

  var tmPop = null, tmOut = null;
  function closeTmQuick() {
    if (tmPop) { tmPop.remove(); tmPop = null; }
    if (tmOut) { D.removeEventListener('click', tmOut, true); tmOut = null; }
  }
  function timeQuick(cur, cb, manual) {
    closeTmQuick();
    var base = normHM(cur, '19:00');
    var hh = base.slice(0, 2), mi = base.slice(3);
    var pop = el('div', null, null, 'jxb-tm-pop');
    tmPop = pop;
    var hd = el('div', 'jb-tm-hd');
    var x = el('button', 'jb-tm-x', '✕');
    x.type = 'button';
    x.title = '关闭（Esc）';
    x.addEventListener('click', function () { closeTmQuick(); });
    hd.append(el('span', null, '选择时间'), x);
    pop.appendChild(hd);
    var pv = el('div', 'jb-tm-pv', base);
    pop.appendChild(pv);
    pop.appendChild(el('div', 'jb-tm-lb', '时'));
    var gh = el('div', 'jb-tm-gd');
    var gm = el('div', 'jb-tm-gd');
    var hBtns = [], mBtns = [];
    function paint() {
      pv.textContent = hh + ':' + mi;
      for (var a = 0; a < hBtns.length; a++) hBtns[a].classList.toggle('on', hBtns[a].dataset.v === hh);
      for (var b = 0; b < mBtns.length; b++) mBtns[b].classList.toggle('on', mBtns[b].dataset.v === mi);
    }
    function cell(v) {
      var c = el('button', 'jb-tm-c', v);
      c.type = 'button';
      c.dataset.v = v;
      return c;
    }
    for (var h = 0; h < 24; h++) {
      (function (v) {
        var c = cell(v);
        c.addEventListener('click', function (e) { e.stopPropagation(); hh = v; paint(); });
        hBtns.push(c);
        gh.appendChild(c);
      })((h < 10 ? '0' : '') + h);
    }
    for (var m = 0; m < 60; m += 5) {
      (function (v) {
        var c = cell(v);
        c.addEventListener('click', function (e) { e.stopPropagation(); mi = v; paint(); });
        mBtns.push(c);
        gm.appendChild(c);
      })((m < 10 ? '0' : '') + m);
    }
    pop.appendChild(gh);
    pop.appendChild(el('div', 'jb-tm-lb', '分（5 分钟一档，要精确到分用「手动输入」）'));
    pop.appendChild(gm);
    var ft = el('div', 'jb-btns');
    var man = el('button', 'jb-reset', '手动输入');
    man.type = 'button';
    man.style.cssText = 'flex:0 0 auto;padding:8px 11px;font-size:11.5px';
    man.addEventListener('click', function () { closeTmQuick(); manual(); });
    var ok = el('button', 'jb-save', '确定');
    ok.type = 'button';
    ok.addEventListener('click', function () { closeTmQuick(); cb(hh + ':' + mi); });
    var cc = el('button', 'jb-reset', '取消');
    cc.type = 'button';
    cc.style.cssText = 'flex:0 0 auto;padding:8px 11px;font-size:11.5px';
    cc.addEventListener('click', function () { closeTmQuick(); });
    ft.append(man, cc, ok);
    pop.appendChild(ft);
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    paint();
    mountEl().appendChild(pop);
    setTimeout(function () {
      tmOut = function (e) {
        if (tmPop && !tmPop.contains(e.target)) closeTmQuick();
      };
      D.addEventListener('click', tmOut, true);
    }, 0);
  }
  function mkTime(id, val) {
    var state = { v: val };
    var btn = el('button', 'jb-tv', val);
    btn.type = 'button';
    btn.id = id;
    btn.title = '点击快速选择时间（也可手动输入）';
    function openEdit() {
      if (btn.firstElementChild) return;
      var inp = el('input', 'jb-ti');
      inp.type = 'text';
      inp.maxLength = 5;
      inp.value = state.v;
      inp.setAttribute('inputmode', 'numeric');
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('aria-label', '时间（时:分）');
      inp.spellcheck = false;
      btn.textContent = '';
      btn.appendChild(inp);
      try { inp.focus(); inp.select(); } catch (e2) {}
      var fin = false;
      function end(ok) {
        if (fin) return;
        fin = true;
        if (ok) state.v = parseHM(inp.value, state.v);
        btn.textContent = state.v;
      }
      inp.addEventListener('blur', function () { end(true); });
      inp.addEventListener('keydown', function (e2) {
        if (e2.key === 'Enter') { e2.preventDefault(); end(true); inp.blur(); }
        else if (e2.key === 'Escape') { e2.preventDefault(); end(false); inp.blur(); }
      });
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (btn.firstElementChild) return;
      timeQuick(state.v, function (v) {
        state.v = v;
        btn.textContent = v;
      }, function () { setTimeout(openEdit, 0); });
    });
    return { btn: btn, get: function () { return state.v; } };
  }

  function buildAdPanel() {
    var p = el('div', 'jb-acc' + (adOpen ? ' open' : ''), null, 'jxb-panel-autodark');
    var t1 = mkTime('jb-i-tm1', normHM(cfg.autoDarkStart, '19:00'));
    var t2 = mkTime('jb-i-tm2', normHM(cfg.autoDarkEnd, '07:00'));
    var c = el('input'); c.type = 'checkbox'; c.id = 'jb-i-sys'; c.checked = cfg.autoDarkFollowSystem !== false;
    var grp = el('div', 'jb-tgrp');
    grp.append(t1.btn, el('span', 'jb-tsep', '→'), t2.btn);
    var chips = el('div', 'jb-chips'), chipEls = [], q;
    function pickChip(k) {
      for (var n = 0; n < chipEls.length; n++) {
        var e = chipEls[n], sel = e.dataset.tk === k, mk = e.querySelector('.jb-mk');
        e.classList.toggle('on', sel);
        if (mk) mk.textContent = sel ? '✓' : '✗';
      }
    }
    for (q = 0; q < AUTO_OPT.length; q++) {
      (function (o) {
        var sel = autoPick() === o[0];
        var b = el('button', 'jb-chip jb-ac jb-tgt' + (sel ? ' on' : ''));
        b.type = 'button';
        b.dataset.tk = o[0];
        b.append(el('span', 'jb-tn', o[1]), el('span', 'jb-mk', sel ? '✓' : '✗'));
        b.addEventListener('click', function () {
          cfg.autoTarget = o[0];
          pickChip(o[0]);
          save();
          flush();
          adApply();
          toast('自动模式：到点将启用「' + o[1] + '」');
        });
        chipEls.push(b);
        chips.appendChild(b);
      })(AUTO_OPT[q]);
    }
    p.append(el('div', 'jb-pt', '到点自动启用'), chips, mkRow('时段（起 → 止）', grp), mkRow('跟随系统深色主题', c));
    var acts = el('div', 'jb-btns');
    var sv = el('button', 'jb-save', '保存并生效');
    sv.type = 'button';
    sv.addEventListener('click', function () {
      var st = t1.get(), en = t2.get();
      if (!st || !en) { toast('时间格式不对，请按 19:00 / 07:30 这样填写'); return; }
      if (st === en) { toast('开始与结束时间不能相同'); return; }
      var needOn = !on('autodark');
      cfg.autoDarkStart = st;
      cfg.autoDarkEnd = en;
      cfg.autoDarkFollowSystem = c.checked;
      save();
      flush();
      adOpen = false;
      p.classList.remove('open');
      adApply();
      adSchedule();
      if (needOn) { enableKey('autodark', '并已收起设置'); return; }
      toast('自动模式设置已保存');
    });
    acts.appendChild(sv);
    p.appendChild(acts);
    p.appendChild(el('div', 'jb-note', '默认自动反色模式；是否在站点自带深色主题时跳过，由该模式行上的「暗站跳过」单独决定（默认开）。点时间可直接改，支持跨天（如 22:00 → 07:00），保存后立即按新时段判定'));
    return p;
  }

  function buildThemePanel() {
    var p = el('div', 'jb-pnl' + (thOpen ? ' open' : ''), null, 'jxb-theme-panel');
    p.appendChild(el('div', 'jb-pt', '面板主题（只换配色，不动效）'));
    var list = el('div', 'jb-chips');
    for (var q = 0; q < THEMES.length; q++) {
      (function (t) {
        var chip = el('button', 'jb-chip jb-thc' + (themeKey() === t.k ? ' on' : ''));
        chip.type = 'button';
        chip.dataset.th = t.k;
        var sw = el('span', 'jb-ths');
        sw.style.background = 'linear-gradient(135deg,' + t.p[0] + ' 0%,' + t.p[1] + ' 55%,' + t.p[2] + ' 100%)';
        chip.append(sw, el('span', 'jb-cn', t.n));
        chip.addEventListener('click', function () { setTheme(t.k); });
        list.appendChild(chip);
      })(THEMES[q]);
    }
    p.appendChild(list);
    p.appendChild(el('div', 'jb-note', '只影响控制面板本身的配色，与网页美化效果无关；点一下立即生效并记住'));
    return p;
  }

  function setTheme(k) {
    if (!TH_KEYS[k]) return;
    cfg.menuTheme = k;
    applyTheme();
    save();
    var pnl = D.getElementById('jxb-theme-panel');
    if (pnl) {
      var cs = pnl.querySelectorAll('.jb-thc');
      for (var q = 0; q < cs.length; q++) cs[q].classList.toggle('on', cs[q].dataset.th === k);
    }
    for (var w = 0; w < THEMES.length; w++) if (THEMES[w].k === k) { toast('面板主题已换成「' + THEMES[w].n + '」'); break; }
  }

  function buildPresetPanel() {
    var p = el('div', 'jb-pnl' + (preOpen ? ' open' : ''), null, 'jxb-preset-panel');
    p.appendChild(el('div', 'jb-pt', '预设方案（一键套用到全局）'));
    var list = el('div', 'jb-chips');
    for (var q = 0; q < PRESETS.length; q++) {
      (function (ps) {
        var chip = el('button', 'jb-chip');
        chip.type = 'button';
        chip.append(el('span', 'jb-ci', ps.i), el('span', 'jb-cn', ps.n));
        chip.addEventListener('click', function () { applyPreset(ps); });
        list.appendChild(chip);
      })(PRESETS[q]);
    }
    p.appendChild(list);
    p.appendChild(el('div', 'jb-note', '预设只写全局开关；本页单独设置过（蓝色开关）的项仍以本页为准，可点「重置本页」清除'));
    return p;
  }

  function applyPreset(ps) {
    if (IS_MOB) { toast('手机端不支持预设方案，请逐项开关'); return; }
    cfg.global.master = ps.master !== false;
    for (var q = 0; q < KEYS.length; q++) { if (locked(KEYS[q])) continue; cfg.global[KEYS[q]] = ps.on.indexOf(KEYS[q]) !== -1; }
    enforceVisAll();
    enforcePair();
    enforcePairs();
    rebuild();
    save();
    flush();
    syncAll();
    refreshRows();
    toast('已套用预设：' + ps.n);
  }

  function exportCfg() {
    return JSON.stringify({
      __jxb: 1, exportedAt: new Date().toISOString(),
      global: cfg.global, pages: cfg.pages, eyeColor: cfg.eyeColor, eyeBgColor: cfg.eyeBgColor, eyeAlpha: cfg.eyeAlpha,
      menuTheme: cfg.menuTheme,
      autoDarkStart: cfg.autoDarkStart, autoDarkEnd: cfg.autoDarkEnd, autoDarkFollowSystem: cfg.autoDarkFollowSystem,
      autoTarget: cfg.autoTarget,
      skipInv: cfg.skipInv, skipEb: cfg.skipEb, skipBg: cfg.skipBg,
      mtFont: cfg.mtFont, mtRewrite: cfg.mtRewrite, mtSmooth: cfg.mtSmooth, mtStroke: cfg.mtStroke,
      mtShadow: cfg.mtShadow, mtShadowColor: cfg.mtShadowColor, mtFonts: mtFonts(),
      mtDeep: cfg.mtDeep, formFx: cfg.formFx, mtLiga: cfg.mtLiga, mtPalt: cfg.mtPalt, mtEx: cfg.mtEx,
      mtZoom: cfg.mtZoom, mtZoomOn: cfg.mtZoomOn, mtStrokeOn: cfg.mtStrokeOn, mtShadowOn: cfg.mtShadowOn
    }, null, 2);
  }

  function copyText(txt) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(noop);
        return true;
      }
    } catch {}
    try {
      var ta = el('textarea');
      ta.value = txt;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      mountEl().appendChild(ta);
      ta.select();
      var ok = D.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  }

  function downloadCfg() {
    try {
      var url = URL.createObjectURL(new Blob([exportCfg()], { type: 'application/json' }));
      var a = el('a');
      a.href = url;
      a.download = 'jxb-web-beautify-config.json';
      mountEl().appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      return true;
    } catch { return false; }
  }

  function sanitizePages(pages) {
    var out = {};
    if (!pages || typeof pages !== 'object') return out;
    var hosts = Object.keys(pages), hi, h, pv;
    for (hi = 0; hi < hosts.length; hi++) {
      h = hosts[hi];
      pv = pages[h];
      if (h === '__proto__' || h === 'constructor' || h === 'prototype') continue;
      if (!pv || typeof pv !== 'object') continue;
      var clean = {};
      if (typeof pv.master === 'boolean') clean.master = pv.master;
      for (var q = 0; q < KEYS.length; q++) if (typeof pv[KEYS[q]] === 'boolean') clean[KEYS[q]] = pv[KEYS[q]];
      if (Object.keys(clean).length) out[h] = clean;
    }
    return out;
  }

  function doImport(text, merge) {
    var obj;
    try { obj = JSON.parse(text); } catch { toast('JSON 解析失败，请检查内容'); return; }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) { toast('配置格式不正确'); return; }
    var src = (obj.global && typeof obj.global === 'object') ? obj.global : obj;
    var pages = sanitizePages(obj.pages), q;
    if (merge) {
      if (typeof src.master === 'boolean') cfg.global.master = src.master;
      for (q = 0; q < KEYS.length; q++) if (typeof src[KEYS[q]] === 'boolean') cfg.global[KEYS[q]] = src[KEYS[q]];
      for (var h in pages) cfg.pages[h] = Object.assign({}, cfg.pages[h] || {}, pages[h]);
    } else {
      cfg.global = { master: typeof src.master === 'boolean' ? src.master : true };
      for (q = 0; q < KEYS.length; q++) cfg.global[KEYS[q]] = typeof src[KEYS[q]] === 'boolean' ? src[KEYS[q]] : false;
      cfg.pages = pages;
    }
    if (typeof obj.eyeColor === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(obj.eyeColor)) cfg.eyeColor = obj.eyeColor;
    if (typeof obj.eyeBgColor === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(obj.eyeBgColor)) cfg.eyeBgColor = obj.eyeBgColor;
    else if (typeof obj.eyeColor === 'string') cfg.eyeBgColor = cfg.eyeColor;
    if (typeof obj.menuTheme === 'string' && TH_KEYS[obj.menuTheme]) { cfg.menuTheme = obj.menuTheme; applyTheme(); }
    if (typeof obj.eyeAlpha === 'number' && isFinite(obj.eyeAlpha)) {
      var ea = obj.eyeAlpha < 1 ? obj.eyeAlpha : obj.eyeAlpha / 100;
      cfg.eyeAlpha = ea < .1 ? .1 : (ea > 1 ? 1 : ea);
    }
    if (typeof obj.autoDarkStart === 'string') cfg.autoDarkStart = normHM(obj.autoDarkStart, cfg.autoDarkStart);
    if (typeof obj.autoDarkEnd === 'string') cfg.autoDarkEnd = normHM(obj.autoDarkEnd, cfg.autoDarkEnd);
    if (typeof obj.autoDarkFollowSystem === 'boolean') cfg.autoDarkFollowSystem = obj.autoDarkFollowSystem;
    if (typeof obj.autoTarget === 'string' && AUTO_T[obj.autoTarget] === 1 && (!IS_MOB || AUTO_MOB[obj.autoTarget] === 1)) cfg.autoTarget = obj.autoTarget;
    if (typeof obj.skipInv === 'boolean') cfg.skipInv = obj.skipInv;
    if (typeof obj.skipEb === 'boolean') cfg.skipEb = obj.skipEb;
    if (typeof obj.skipBg === 'boolean') cfg.skipBg = obj.skipBg;
    if (typeof obj.mtFont === 'string') cfg.mtFont = mtSanName(obj.mtFont);
    if (typeof obj.mtRewrite === 'boolean') cfg.mtRewrite = obj.mtRewrite;
    if (typeof obj.mtSmooth === 'boolean') cfg.mtSmooth = obj.mtSmooth;
    if (typeof obj.mtStroke === 'number' && isFinite(obj.mtStroke)) cfg.mtStroke = mtNum(obj.mtStroke, 0, 1.5, .2);
    if (typeof obj.mtShadow === 'number' && isFinite(obj.mtShadow)) cfg.mtShadow = mtNum(obj.mtShadow, 0, 2, .35);
    if (typeof obj.mtShadowColor === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(obj.mtShadowColor)) cfg.mtShadowColor = obj.mtShadowColor;
    if (typeof obj.mtDeep === 'boolean') cfg.mtDeep = obj.mtDeep;
    if (typeof obj.formFx === 'boolean') cfg.formFx = obj.formFx;
    if (typeof obj.mtLiga === 'boolean') cfg.mtLiga = obj.mtLiga;
    if (typeof obj.mtPalt === 'boolean') cfg.mtPalt = obj.mtPalt;
    if (typeof obj.mtEx === 'string') cfg.mtEx = String(obj.mtEx).slice(0, 4000);
    if (typeof obj.mtZoom === 'number' && isFinite(obj.mtZoom)) cfg.mtZoom = mtNum(obj.mtZoom, .8, 1.4, 1);
    if (typeof obj.mtZoomOn === 'boolean') cfg.mtZoomOn = obj.mtZoomOn;
    if (typeof obj.mtStrokeOn === 'boolean') cfg.mtStrokeOn = obj.mtStrokeOn;
    if (typeof obj.mtShadowOn === 'boolean') cfg.mtShadowOn = obj.mtShadowOn;
    if (Array.isArray(obj.mtFonts)) {
      var mf = [];
      for (q = 0; q < obj.mtFonts.length && mf.length < 3000; q++) {
        var mn = mtSanName(obj.mtFonts[q]);
        if (mn && mf.indexOf(mn) === -1) mf.push(mn);
      }
      mtFontSave(mf);
    }
    var onList = VIS.filter(function (x) { return cfg.global[x] !== false; });
    if (onList.length > 1) enforceVisAll();
    enforcePair();
    enforcePairs();
    rebuild();
    eyeVar();
    save();
    flush();
    syncAll();
    refreshRows();
    toast(merge ? '配置已合并导入' : '配置已覆盖导入');
  }

  function buildCfgPanel() {
    var p = el('div', 'jb-pnl' + (cfgOpen ? ' open' : ''), null, 'jxb-config-panel');
    p.appendChild(el('div', 'jb-pt', '配置导入 / 导出'));
    var ta = el('textarea', 'jb-ta');
    ta.spellcheck = false;
    ta.placeholder = '点「导出」把当前配置写入此处；也可粘贴配置 JSON（或选择 .json 文件）后导入';
    p.appendChild(ta);
    var acts = el('div', 'jb-cbtns');
    function tb(txt) { var b = el('button', 'jb-tb', txt); b.type = 'button'; return b; }
    var b1 = tb('导出'), b2 = tb('复制'), b3 = tb('下载 JSON'), b4 = tb('合并导入'), b5 = tb('覆盖导入'), b6 = tb('选择文件');
    acts.append(b1, b2, b3, b4, b5, b6);
    p.appendChild(acts);
    var fi = el('input');
    fi.type = 'file';
    fi.accept = '.json,application/json';
    fi.style.display = 'none';
    p.appendChild(fi);
    b1.addEventListener('click', function () { ta.value = exportCfg(); toast('已导出到文本框'); });
    b2.addEventListener('click', function () {
      if (!ta.value.trim()) ta.value = exportCfg();
      toast(copyText(ta.value) ? '已复制到剪贴板' : '复制失败，请手动全选复制');
    });
    b3.addEventListener('click', function () { toast(downloadCfg() ? '已开始下载配置文件' : '下载失败'); });
    b4.addEventListener('click', function () {
      if (!ta.value.trim()) { toast('请先粘贴或选择配置'); return; }
      doImport(ta.value, true);
    });
    b5.addEventListener('click', function () {
      if (!ta.value.trim()) { toast('请先粘贴或选择配置'); return; }
      doImport(ta.value, false);
    });
    b6.addEventListener('click', function () { fi.click(); });
    fi.addEventListener('change', function () {
      var f = fi.files && fi.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () { ta.value = String(rd.result || ''); doImport(ta.value, false); };
      rd.onerror = function () { toast('文件读取失败'); };
      rd.readAsText(f);
      fi.value = '';
    });
    return p;
  }

  function updateMaster() {
    if (!menuEl) return;
    if (mG) mG.classList.toggle('on', cfg.global.master !== false);
    if (mP) mP.classList.toggle('on', pageMaster());
  }
  function updateRow(kk, pg) {
    if (!menuEl || !rows) return;
    var r = rows[kk];
    if (!r) return;
    var mo = cMaster;
    r.r.classList.toggle('off', !mo);
    r.r.classList.toggle('hot', on(kk));
    r.d.classList.toggle('on', on(kk));
    var gv = cfg.global[kk] !== false;
    if (!pg) pg = pageOv();
    var pv = pg[kk] !== undefined ? pg[kk] : gv;
    r.g.classList.toggle('on', gv);
    r.p.classList.toggle('on', pv);
    r.g.disabled = !mo;
    r.p.disabled = !mo;
    if (r.cb) {
      var cbOn = on(kk) && mo;
      r.cb.disabled = !cbOn;
      r.cb.title = cbOn ? (r.cb.dataset.tip || '') : '先开启「' + F[kk].n + '」才能调整颜色';
    }
    if (r.nm && kk === 'eye') {
      var mixable = on(kk) && mo;
      r.nm.classList.toggle('clk', mixable);
      r.nm.title = (F.eye.t || F.eye.n) + (mixable ? '；点名称可即时调节浓度' : '；开启后可点名称调浓度');
    }
    if (mo) { r.g.removeAttribute('title'); r.p.removeAttribute('title'); }
    else { r.g.title = '总开关已关闭，此开关暂不生效'; r.p.title = '总开关已关闭，此开关暂不生效'; }
  }
  function updateRows() {
    if (!menuEl) return;
    updateMaster();
    var pg = pageOv();
    for (var q = 0; q < KEYS.length; q++) updateRow(KEYS[q], pg);
    var st = D.getElementById('jxb-stat');
    if (st) {
      var n = 0;
      for (q = 0; q < VKEYS.length; q++) if (on(VKEYS[q])) n++;
      st.textContent = '';
      var hostTxt = HOST.length > 20 ? HOST.slice(0, 20) + '…' : HOST;
      st.append(D.createTextNode('已开启 '), el('b', null, String(n)), D.createTextNode(' / ' + VKEYS.length + ' 项 · ' + (IS_MOB ? '手机端' : hostTxt)));
    }
  }

  function onMenuClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var ecb = t.closest('.jb-ecb');
    if (ecb) { e.stopPropagation(); if (ecb.disabled) return; eyePicker(ecb, ecb.dataset.ck || 'eyeColor'); return; }

    var skb = t.closest('.jb-sk');
    if (skb) {
      e.stopPropagation();
      var skc = skb.dataset.sk;
      if (!skc) return;
      var skOn = cfg[skc] = cfg[skc] === false;
      save();
      flush();
      skb.classList.toggle('on', skOn);
      var skI = skb.querySelector('i');
      if (skI) skI.textContent = skOn ? '✓' : '✗';
      var skN = F[skb.dataset.kn] ? F[skb.dataset.kn].n : '该模式';
      adForget();
      syncAll();
      updateRows();
      toast('「' + skN + '」站点已自带深色主题时：' + (skOn ? '自动跳过' : '不再跳过'));
      return;
    }

    var nmx = t.closest('[data-mix]');
    if (nmx) {
      e.stopPropagation();
      if (!eyeActive() || !cMaster) { toast('先开启「护眼模式」才能调节浓度'); return; }
      eyeMix();
      return;
    }

    var btn = t.closest('.jb-tg');
    if (btn && !btn.disabled) {
      e.stopPropagation();
      var type = btn.dataset.type, key = btn.dataset.key;
      if (!type || !key) return;
      var vis = VIS.indexOf(key) !== -1;
      var prevOn = on(key);
      if (type === 'mg') {
        cfg.global.master = !(cfg.global.master !== false);
        rebuild(); save(); flush();
        syncAll(); updateRows();
        return;
      }
      if (type === 'mp') {
        setPg('master', !pageMaster());
        flush();
        syncAll(); updateRows();
        return;
      }
      var sbKeys = { gdt: 1, sbhide: 1, sbsmart: 1, sbcss: 1 };
      var closed = [], closedVis = [], closedMt = [];
      if (type === 'g') {
        var nv = !(cfg.global[key] !== false);
        if (nv && sbKeys[key] === 1) sbClose(key, closed);
        cfg.global[key] = nv;
        if (nv && PAIRS[key]) pairOff(key, closedMt);
        if (nv && vis) enforceVis(key, closedVis);
        rebuild(); save(); flush();
      } else {
        var cur = pageOv()[key] !== undefined ? pageOv()[key] : (cfg.global[key] !== false);
        if (!cur && sbKeys[key] === 1) sbClosePg(key, closed);
        if (!cur && PAIRS[key]) pairOffPg(key, closedMt);
        setPg(key, !cur);
        if (!cur && vis) visClosePg(key, closedVis);
        flush();
      }
      var nowOn = on(key), sk = nowOn ? skipTip(key) : '';
      if (closed.length) toast('已自动关闭「' + closed.join(' / ') + '」：滚动条相关功能互斥');
      else if (closedVis.length) toast('已自动关闭「' + closedVis.join(' / ') + '」：视觉模式只能同时开一个');
      else if (closedMt.length) toast('已自动关闭「' + closedMt.join(' / ') + '」：与「' + F[key].n + '」互斥，只能开一个');
      else if (sk) toast(sk);
      if (vis) syncAll(); else syncOne(key);
      if (nowOn && !prevOn && key === 'norefresh' && PTR_SHELL) {
        toast('已开启。但该浏览器的下拉刷新在 App 外壳里实现，网页脚本未必拦得住；若仍会刷新，请到浏览器设置里关掉，或换 Chrome/Edge 验证');
      }
      updateRows();
      if (nowOn && !prevOn && NEED_LOAD[key] && D.readyState === 'complete') reloadPage(key);
      return;
    }

    var pr = t.closest('[data-panel]');
    if (pr) {
      var pk = pr.dataset.panel;
      var pn = D.getElementById('jxb-panel-' + pk);
      if (pn) {
        var open = pn.classList.toggle('open');
        if (pk === 'accel') accOpen = open;
        else if (pk === 'autodark') adOpen = open;
        else if (pk === 'mactype') mtOpen = open;
        if (open) {
          var mm = D.getElementById('jxb-menu');
          if (mm) {
            var pb = pn.getBoundingClientRect().bottom, mb = mm.getBoundingClientRect().bottom;
            if (pb > mb - 8) mm.scrollTop += pb - mb + 18;
          }
        }
      }
      e.stopPropagation();
    }
  }

  function eyePicker(anchor, ck) {
    if (ck !== 'eyeColor' && ck !== 'eyeBgColor') ck = 'eyeColor';
    closeEye();
    pickOn(true);
    var pop = el('div', null, null, 'jxb-eye-pop');
    eyePop = pop;

    var row = el('div', 'r');
    var input = el('input');
    input.type = 'color';
    input.value = cfg[ck] || EYE_DEF;
    input.addEventListener('input', function () { setEye(ck, input.value, false); });
    input.addEventListener('change', function () { setEye(ck, input.value, true); });
    row.append(el('span', null, ck === 'eyeColor' ? '护眼色' : '背景色'), input);
    pop.appendChild(row);
    pop.appendChild(el('div', 'h', (ck === 'eyeColor' ? '正在调「护眼模式」的颜色' : '正在调「护眼背景」的颜色') + '：已隐藏遮罩，可直接用取色器吸网页颜色；点“完成”或外部区域结束'));

    var acts = el('div', 'jb-btns');
    var rst = el('button', 'jb-reset', '恢复默认');
    rst.type = 'button';
    rst.style.cssText = 'flex:0 0 auto;padding:8px 12px;font-size:12px';
    rst.addEventListener('click', function () { input.value = EYE_DEF; setEye(ck, EYE_DEF, true); });
    var ok = el('button', 'jb-save', '完成');
    ok.type = 'button';
    ok.addEventListener('click', function () {
      var fk = ck === 'eyeColor' ? 'eye' : 'eyebg';
      var wasOff = !on(fk);
      setEye(ck, input.value, true);
      closeEye();
      if (wasOff) enableKey(fk);
    });
    acts.append(rst, ok);
    pop.appendChild(acts);
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    mountEl().appendChild(pop);
    uiOpen++;

    setTimeout(function () {
      eyeOut = function (e) {
        if (!pop.contains(e.target) && e.target !== anchor) closeEye();
      };
      D.addEventListener('click', eyeOut, true);
    }, 0);
  }
  function enableKey(fk, tail) {
    var vis = VIS.indexOf(fk) !== -1, closed = [], closedMt = [];
    if (cfg.global.master === false) cfg.global.master = true;
    if (pageMaster() === false) setPg('master', true);
    cfg.global[fk] = true;
    if (PAIRS[fk]) pairOff(fk, closedMt);
    if (vis) enforceVis(fk, closed);
    rebuild(); save();
    if (!on(fk)) { setPg(fk, true); flush(); }
    if (vis) syncAll(); else syncOne(fk);
    updateRows();
    flush();
    var t = tail || '并应用所选颜色';
    var mtTip = closedMt.length ? '；同时关闭「' + closedMt.join(' / ') + '」（与「' + F[fk].n + '」互斥）' : '';
    var sk = skipTip(fk);
    if (closed.length) toast('已开启「' + F[fk].n + '」' + t + '；同时关闭「' + closed.join(' / ') + '」：视觉模式只能同时开一个');
    else toast('已开启「' + F[fk].n + '」' + t + mtTip + (sk ? '；' + sk : ''));
  }
  function setEye(ck, color, now) {
    if (ck !== 'eyeColor' && ck !== 'eyeBgColor') ck = 'eyeColor';
    cfg[ck] = color || EYE_DEF;
    if (ck === 'eyeColor') eyeVar();
    save();
    if (now) flush();
    if (eyeBtns) for (var q = 0; q < eyeBtns.length; q++) {
      var b = eyeBtns[q];
      if (!b || b.k !== ck) continue;
      try { b.el.style.background = cfg[ck]; } catch {}
    }
    if (ck === 'eyeBgColor') ebRetint();
  }
  function pickOn(v) {
    var ov = menuEl || D.getElementById('jxb-ov');
    if (ov) ov.classList.toggle('pick', !!v);
  }
  function closeEye() {
    var p = eyePop || D.getElementById('jxb-eye-pop');
    if (p) { p.remove(); if (uiOpen > 0) uiOpen--; }
    eyePop = null;
    if (eyeOut) { D.removeEventListener('click', eyeOut, true); eyeOut = null; }
    pickOn(false);
  }
  function detachEsc() { if (escFn) { D.removeEventListener('keydown', escFn, true); escFn = null; } }
  function closeMix() {
    var p = mixEl || D.getElementById('jxb-eye-mix');
    if (p) { p.remove(); if (uiOpen > 0) uiOpen--; }
    mixEl = null;
    pickOn(false);
    save();
  }
  function eyeMix() {
    if (mixEl) { closeMix(); return; }
    ensureMenuCss();
    closeEye();
    pickOn(true);
    var box = el('div', null, null, 'jxb-eye-mix');
    mixEl = box;
    var t = el('div', 't', '护眼浓度 · 混入页面的比例');
    var num = el('div', 'num', Math.round(eyeAlpha() * 100) + '%');
    var rg = el('input');
    rg.type = 'range'; rg.min = '10'; rg.max = '100'; rg.step = '1';
    rg.value = String(Math.round(eyeAlpha() * 100));
    rg.title = '左右拖动即时调节护眼遮罩浓度';
    rg.addEventListener('input', function () {
      var v = parseInt(rg.value, 10) || 60;
      if (v < 10) v = 10;
      if (v > 100) v = 100;
      cfg.eyeAlpha = v / 100;
      num.textContent = v + '%';
      eyeVar();
    });
    var hint = el('div', 'h', '拖动即时生效：只改遮罩浓度，颜色仍用上面的护眼色。60% 就是原来的默认观感，Esc 或「完成」结束。');
    var acts = el('div', 'jb-btns');
    var rst = el('button', 'jb-reset', '恢复 60%');
    rst.type = 'button';
    rst.addEventListener('click', function () {
      rg.value = '60'; cfg.eyeAlpha = .6; num.textContent = '60%'; eyeVar();
    });
    var ok = el('button', 'jb-save', '完成');
    ok.type = 'button';
    ok.addEventListener('click', function () {
      var v = Math.round(eyeAlpha() * 100);
      closeMix();
      toast('护眼浓度已设为 ' + v + '%');
    });
    acts.append(rst, ok);
    box.append(t, num, rg, hint, acts);
    mountEl().appendChild(box);
    uiOpen++;
    try { rg.focus({ preventScroll: true }); } catch {}
  }
  function closeMenu() {
    var ov = menuEl || D.getElementById('jxb-ov');
    if (!ov) return;
    if (ovMO) { try { ovMO.disconnect(); } catch {} ovMO = null; }
    if (qiT) { clearTimeout(qiT); qiT = 0; }
    closeMix();
    closeEye();
    pickOn(false);
    ov.remove();
    if (uiOpen > 0) uiOpen--;
    menuEl = null;
    rows = null; mG = null; mP = null; eyeBtns = null;
    gridBox = null; accPanel = null; adPanel = null; mtPanel = null; filterTx = '';
    unlockScroll();
    detachEsc();
    popFilter();
  }

  var gridBox = null, accPanel = null, adPanel = null, mtPanel = null;

  function byName(a, b) {
    var x = F[a].n, y = F[b].n;
    try { return x.localeCompare(y, 'zh-Hans-CN'); } catch { return x < y ? -1 : (x > y ? 1 : 0); }
  }
  function sortGroup(list) {
    var hot = [], cold = [], q;
    for (q = 0; q < list.length; q++) {
      if (locked(list[q])) continue;
      (on(list[q]) ? hot : cold).push(list[q]);
    }
    hot.sort(byName);
    cold.sort(byName);
    return hot.concat(cold);
  }

  function txParts() { return filterTx ? filterTx.split(/\s+/).filter(Boolean) : []; }
  function hitText(s, parts) {
    s = String(s || '').toLowerCase();
    for (var i = 0; i < parts.length; i++) if (s.indexOf(parts[i]) === -1) return false;
    return true;
  }
  function nameHit(k, parts) {
    var f = F[k] || {};
    return hitText((f.n || '') + ' ' + k, parts);
  }
  function tipHit(k, parts) {
    var f = F[k] || {};
    return hitText(f.t || '', parts);
  }
  function applyFilter() {
    if (!menuEl || !gridBox) return;
    renderGrid();
    updateRows();
    var m = D.getElementById('jxb-menu');
    if (m) m.scrollTop = 0;
  }
  function clearFilter() {
    filterTx = '';
    if (qiT) { clearTimeout(qiT); qiT = 0; }
    var qi = D.getElementById('jxb-q'), qc = D.getElementById('jxb-qc');
    if (qi) qi.value = '';
    if (qc) qc.classList.remove('on');
    applyFilter();
  }
  function renderGrid() {
    if (!gridBox) return;
    var ov = pageOv(), gi, q, key, ft, row, nm, dot, sw, gT, pT, pv, cb, ks, ck, vis, sk, picked = 0;
    var parts = txParts(), nameMode = false, gHit = false, q2;
    if (parts.length) {
      for (gi = 0; gi < GROUPS.length && !nameMode; gi++) {
        if (hitText(GROUPS[gi].n, parts)) { nameMode = true; break; }
        ks = GROUPS[gi].k;
        for (q2 = 0; q2 < ks.length; q2++) if (nameHit(ks[q2], parts)) { nameMode = true; break; }
      }
    }
    while (gridBox.firstChild) gridBox.removeChild(gridBox.firstChild);
    rows = Object.create(null);
    eyeBtns = [];
    accPanel = null; adPanel = null; mtPanel = null;
    for (gi = 0; gi < GROUPS.length; gi++) {
      if (!ordCache) ordCache = [];
      ks = ordCache[gi] || (ordCache[gi] = sortGroup(GROUPS[gi].k));
      if (!ks.length) continue;
      gHit = !!parts.length && hitText(GROUPS[gi].n, parts);
      vis = [];
      for (q = 0; q < ks.length; q++) {
        if (!parts.length || gHit || nameHit(ks[q], parts) || (!nameMode && tipHit(ks[q], parts))) vis.push(ks[q]);
      }
      if (!vis.length) continue;
      gridBox.appendChild(el('div', 'jb-gt', GROUPS[gi].n));
      for (q = 0; q < vis.length; q++) {
        key = vis[q];
        picked++;
        ft = F[key];
        row = el('div', 'jb-row' + (on(key) ? ' hot' : '') + (cMaster ? '' : ' off'));
        if (key === 'accel' || key === 'autodark' || key === 'mactype') row.dataset.panel = key;

        nm = el('div', 'jb-nm');
        nm.title = ft.t || ft.n;
        dot = el('span', 'jb-dot' + (on(key) ? ' on' : ''));
        nm.appendChild(dot);
        nm.appendChild(D.createTextNode(ft.n));
        if (key === 'eye') nm.dataset.mix = '1';
        cb = null;
        if (key === 'eye' || key === 'eyebg') {
          ck = key === 'eye' ? 'eyeColor' : 'eyeBgColor';
          cb = el('button', 'jb-ecb');
          eyeBtns.push({ el: cb, k: ck });
          cb.type = 'button';
          cb.dataset.ck = ck;
          cb.style.background = cfg[ck] || EYE_DEF;
          cb.dataset.tip = (key === 'eye' ? '选择护眼模式的颜色' : '选择护眼背景的颜色') + '（原生取色器；两个颜色各记一份，互不影响）';
          cb.title = on(key) && cMaster ? cb.dataset.tip : '先开启「' + ft.n + '」才能调整颜色';
          cb.disabled = !(on(key) && cMaster);
          nm.appendChild(cb);
        }
        if (key === 'invdark' || key === 'eyebg' || key === 'bg') {
          var skc = key === 'invdark' ? 'skipInv' : (key === 'eyebg' ? 'skipEb' : 'skipBg');
          var skOn = cfg[skc] !== false;
          sk = el('button', 'jb-sk' + (skOn ? ' on' : ''), '暗站跳过');
          sk.type = 'button';
          sk.dataset.sk = skc;
          sk.dataset.kn = key;
          sk.appendChild(el('i', null, skOn ? '✓' : '✗'));
          sk.title = '站点已自带深色主题时，自动跳过「' + ft.n + '」（默认开，点一下切换）';
          nm.appendChild(sk);
        } else sk = null;
        row.appendChild(nm);

        sw = el('div', 'jb-sw');
        gT = mkTg('', cfg.global[key] !== false, 'g', key, !cMaster);
        pv = ov[key] !== undefined ? ov[key] : (cfg.global[key] !== false);
        pT = mkTg('pg', pv, 'p', key, !cMaster);
        sw.append(el('span', 'jb-lb', '全局'), gT, el('span', 'jb-lb', '本页'), pT);
        row.appendChild(sw);
        gridBox.appendChild(row);
        rows[key] = { r: row, d: dot, g: gT, p: pT, cb: cb || null, nm: nm };

        if (key === 'accel') { if (!accPanel) accPanel = buildAccPanel(); gridBox.appendChild(accPanel); }
        else if (key === 'autodark') { if (!adPanel) adPanel = buildAdPanel(); gridBox.appendChild(adPanel); }
        else if (key === 'mactype') { if (!mtPanel) mtPanel = buildMtPanel(); gridBox.appendChild(mtPanel); }
      }
    }
    if (parts.length && !nameMode && picked) {
      var fb = el('div', 'jb-fb', '名称里没有「' + filterTx + '」，以下是说明中提到它的功能');
      gridBox.insertBefore(fb, gridBox.firstChild);
    }
    if (!picked) {
      var emp = el('div', 'jb-empty'), eb = el('b', null, filterTx);
      emp.append(D.createTextNode('没有匹配「'), eb, D.createTextNode('」的功能'), el('br'), D.createTextNode('换个关键词试试，或按 Esc 清空搜索'));
      gridBox.appendChild(emp);
    }
  }

  function refreshRows() {
    if (!menuEl) return;
    var m = D.getElementById('jxb-menu'), y = m ? m.scrollTop : 0;
    renderGrid();
    updateRows();
    if (m) m.scrollTop = y;
  }

  function buildMenu(menu) {
    ordCache = null;
    filterTx = '';
    var f = D.createDocumentFragment();
    var hd = el('div', 'jb-hd');
    var h2 = el('h2');
    h2.innerHTML = '<span class="jb-em">✨</span> 美化控制面板';
    var sub = el('div', 'jb-sub');
    sub.id = 'jxb-stat';
    var bx = el('button', 'jb-x', '✕');
    bx.type = 'button';
    bx.title = '关闭面板（Esc）';
    bx.addEventListener('click', function (e) { e.stopPropagation(); closeMenu(); });
    hd.append(h2, el('span', 'jb-sp'));
    if (!IS_MOB) {
      var qw = el('div', 'jb-qw');
      var qi = el('input', 'jb-q');
      qi.id = 'jxb-q';
      qi.type = 'search';
      qi.placeholder = '搜索功能…（名称优先，如 图片 / 护眼 / 懒载）';
      qi.setAttribute('autocomplete', 'off');
      qi.setAttribute('spellcheck', 'false');
      var qc = el('button', 'jb-qc', '✕');
      qc.id = 'jxb-qc';
      qc.type = 'button';
      qc.title = '清空搜索（Esc）';
      qi.addEventListener('input', function () {
        var v = String(qi.value || '').trim().toLowerCase();
        qc.classList.toggle('on', !!qi.value);
        if (v === filterTx) return;
        filterTx = v;
        if (qiT) clearTimeout(qiT);
        qiT = setTimeout(function () { qiT = 0; applyFilter(); }, 130);
      });
      qc.addEventListener('click', function (e) { e.stopPropagation(); clearFilter(); try { qi.focus(); } catch {} });
      qw.append(el('span', 'ic', '🔍'), qi, qc);
      hd.append(qw, el('span', 'jb-sp'));
    }
    hd.append(sub, bx);
    f.appendChild(hd);


    var mrow = el('div', 'jb-mrow');
    var mname = el('div', 'jb-mname');
    mname.innerHTML = '<span>⚡</span>脚本总开关';
    mname.title = '关闭后本脚本所有功能暂时失效';
    var msw = el('div', 'jb-sw');
    mG = mkTg('ms', cfg.global.master !== false, 'mg', 'master', false);
    mP = mkTg('ms pg', pageMaster(), 'mp', 'master', false);
    msw.append(el('span', 'jb-lb', '全局'), mG, el('span', 'jb-lb', '本页'), mP);
    mrow.append(mname, msw);
    f.appendChild(mrow);

    gridBox = el('div', 'jb-gd');
    accPanel = null; adPanel = null; mtPanel = null;
    renderGrid();
    f.appendChild(gridBox);

    var tools = el('div', 'jb-tools');
    var bThm = el('button', 'jb-tb', '🎨 切换主题');
    var bPre = IS_MOB ? null : el('button', 'jb-tb', '🎚 预设方案');
    var bCfg = el('button', 'jb-tb', '📦 导入导出');
    var bRst = el('button', 'jb-tb', '↺ 重置本页');
    var bCls = el('button', 'jb-tb pri', '✔ 关闭菜单');
    [bThm, bPre, bCfg, bRst, bCls].forEach(function (b) { if (b) b.type = 'button'; });
    if (thOpen) bThm.classList.add('on');
    tools.append(bThm);
    if (bPre) tools.append(bPre);
    tools.append(bCfg, bRst, bCls);
    f.appendChild(tools);

    var thmPanel = buildThemePanel();
    var prePanel = bPre ? buildPresetPanel() : null;
    var cfgPanel = buildCfgPanel();
    f.appendChild(thmPanel);
    if (prePanel) f.append(prePanel, cfgPanel); else f.appendChild(cfgPanel);

    function closePnl(keep) {
      if (keep !== 'th') { thmPanel.classList.remove('open'); thOpen = false; bThm.classList.remove('on'); }
      if (keep !== 'pre' && prePanel) { prePanel.classList.remove('open'); preOpen = false; }
      if (keep !== 'cfg') { cfgPanel.classList.remove('open'); cfgOpen = false; }
    }
    bThm.addEventListener('click', function () {
      var v = !thOpen;
      closePnl('th');
      thOpen = v;
      thmPanel.classList.toggle('open', thOpen);
      bThm.classList.toggle('on', thOpen);
    });

    if (bPre) bPre.addEventListener('click', function () {
      var v = !preOpen;
      closePnl('pre');
      preOpen = v;
      prePanel.classList.toggle('open', preOpen);
    });
    bCfg.addEventListener('click', function () {
      var v = !cfgOpen;
      closePnl('cfg');
      cfgOpen = v;
      cfgPanel.classList.toggle('open', cfgOpen);
    });
    bRst.addEventListener('click', function () {
      if (cfg.pages[HOST]) {
        delete cfg.pages[HOST];
        rebuild(); save(); flush();
        syncAll(); refreshRows();
        toast('已重置本页设置');
      } else toast('本页没有单独设置');
    });
    bCls.addEventListener('click', closeMenu);
    menu.appendChild(f);
  }

  function openMenu() {
    if (menuEl || D.getElementById('jxb-ov')) { closeMenu(); return; }
    ensureMenuCss();
    applyTheme();
    accOpen = false; adOpen = false; mtOpen = false; preOpen = false; cfgOpen = false; thOpen = false;
    pushFilter(); lockScroll();
    escFn = function (e) {
      if (e.key !== 'Escape') return;
      if (tmPop) closeTmQuick();
      else if (mixEl) closeMix();
      else if (eyePop) closeEye();
      else if (filterTx) clearFilter();
      else closeMenu();
    };
    D.addEventListener('keydown', escFn, true);

    var ov = el('div', null, null, 'jxb-ov');
    menuEl = ov;
    ov.addEventListener('click', function (e) { if (e.target === ov) closeMenu(); else onMenuClick(e); });
    var menu = el('div', null, null, 'jxb-menu');
    buildMenu(menu);
    ov.appendChild(menu);
    mountEl().appendChild(ov);
    uiOpen++;
    updateRows();
    try {
      ovMO = new MutationObserver(function () {
        if (menuEl && !menuEl.isConnected) closeMenu();
      });
      ovMO.observe(mountEl(), { childList: true });
    } catch {}
  }
  function bootTail() {
    try {
      lazySync();
      moSync();
      cpSync();
      ulSync();
      sbSync();
      nlSync();
      nnSync();
      nvSync();
      nrSync();
      spellSync();
      fadeSync();
      adSync();
      accelSync();
    } catch {}
  }
  var fFirst = 0;
  function fFirstSweep(bud) {
    if (fFirst) return;
    fFirst = 1;
    if (!fWant() || fDoneFull || (fRun === 1 && fRunF === 1)) return;
    fSweep(true, bud, 0, 0, 1);
  }
  function boot() {
    var mark = docEl();
    if (mark && !mark.hasAttribute('data-jxb-wb')) { try { mark.setAttribute('data-jxb-wb', ''); } catch {} }
    if (on('autodark')) { adWant = adTimeOn(); adHookup(); }
    applyTheme();
    eyeVar();
    applyCss();
    barSync();
    visSync();
    soon(bootTail);
    if (D.readyState === 'loading') {
      once(D, 'DOMContentLoaded', function () {
        var head = headEl();
        if (head) {
          var list = D.querySelectorAll('style[id^="jxb-"]');
          for (var q = 0; q < list.length; q++) if (list[q].parentNode !== head) head.appendChild(list[q]);
        }
        watchHead();
        keepLast();
        if (vhZ > 0) vhScan();
        if (fWant()) idle(function () { fSweep(true, 12, 0, 0, 1); });
      });
      once(W, 'load', function () { idle(function () { fFirstSweep(12); if (vhZ > 0) vhScan(); }); });
      setTimeout(function () { fFirstSweep(12); }, 3000);
    } else {
      fFirstSweep(14);
    }
    try {
      if (mark) {
        var bodySeen = 0;
        var dmo = new MutationObserver(function () {
          if (headEl() && bodyEl()) { try { dmo.disconnect(); } catch {} }
          if (!bodySeen && bodyEl()) { bodySeen = 1; visSync(); if (ebOn) ebScan(); if (bgOn) bgScan(); }
          watchHead();
        });
        dmo.observe(mark, { childList: true });
      }
    } catch {}
    try {
      if (D.fonts && D.fonts.addEventListener) {
        D.fonts.addEventListener('loadingdone', function () { if (fWant()) fRecheck(); });
      }
    } catch {}
    once(W, 'load', function () { watchHead(); keepLast(); });
  }
  if (docEl() || headEl()) boot();
  else {
    var retry = 0;
    (function again() {
      if (docEl() || headEl()) { boot(); return; }
      if (retry++ > 300) return;
      setTimeout(again, 8);
    })();
  }

  if (typeof GM_registerMenuCommand === 'function') {
    try { GM_registerMenuCommand('🎨 打开美化控制面板', openMenu); } catch {}
  }
})();