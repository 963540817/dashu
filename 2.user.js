// ==UserScript==
// @name         网页个人美化（多功能）
// @description  跨浏览器滚动条美化/图片发光/选中/字体/加载进度/随机背景/网页加速；极速深色(无滤镜)·反色深色·护眼·自动深色·随机背景五选一；解除复制限制/图片圆角/懒加载/链接加强/段落间距/中文排版/锚点偏移/防横溢出/代码块/表格/灯箱/复制净化/链接清洗/控件统一；配置导入导出与预设。样式常驻 head 末位并注入影子根（共享一张构造样式表，不再逐根复制），不再被网页自带样式压掉；字体去掉阴影描边、自动跳过图标字形不再出豆腐块；全部分帧/按空闲时间片执行，深色初始化与图标扫描不再阻塞首屏。
// @author       江小白
// @version      5
// @match        *://*/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @noframes
// @run-at       document-start
// @namespace    https://greasyfork.org/users/694396
// ==/UserScript==

(function () {
  'use strict';

  var W = window, D = document;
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

  var KEY = '功能配置', HOST = location.host || '__local__', EYE_DEF = '#ffe7b3', VER = 12;
  var idle = W.requestIdleCallback
    ? function (f) { W.requestIdleCallback(f, { timeout: 1200 }); }
    : function (f) { setTimeout(f, 16); };
  var noop = function () {};

  function el(tag, cls, txt, id) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (id) e.id = id;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function once(t, ty, fn) { t.addEventListener(ty, fn, { once: true }); }

  var BAR_CSS = '#jxb-bar{position:fixed;top:0;left:0;width:100%;height:3px;z-index:2147483646;pointer-events:none;opacity:0;transform:scaleX(.04);transform-origin:0 50%;transition:opacity .4s,transform .3s}'
    + '#jxb-bar.on{opacity:1;animation:jwt 9s cubic-bezier(.1,.6,.2,1) forwards}'
    + '#jxb-bar i{position:absolute;inset:0;background:linear-gradient(90deg,#8b5cf6,#ec4899,#f59e0b);box-shadow:0 0 8px rgba(139,92,246,.6)}'
    + '@keyframes jwt{0%{transform:scaleX(.04)}12%{transform:scaleX(.32)}35%{transform:scaleX(.62)}60%{transform:scaleX(.82)}100%{transform:scaleX(.94)}}';

  var AD_CSS = 'html.jb-ad{background:#fff!important;filter:invert(1) hue-rotate(180deg)!important}'
    + 'html.jb-ad img,html.jb-ad video,html.jb-ad canvas,html.jb-ad iframe,html.jb-ad embed,html.jb-ad object{filter:invert(1) hue-rotate(180deg)!important}'
    + 'html.jb-ad{--jxb-sbi:none}';

  var BASE_CSS = 'html.jb-open{filter:none!important}';
  var SB_W = 'html[data-jxb-wb]::-webkit-scrollbar,html[data-jxb-wb] ::-webkit-scrollbar';
  var SB_B = 'html[data-jxb-wb]::-webkit-scrollbar-button,html[data-jxb-wb] ::-webkit-scrollbar-button,html[data-jxb-wb]::-webkit-scrollbar-corner,html[data-jxb-wb] ::-webkit-scrollbar-corner,html[data-jxb-wb]::-webkit-resizer,html[data-jxb-wb] ::-webkit-resizer';
  var SB_T = 'html[data-jxb-wb]::-webkit-scrollbar-track,html[data-jxb-wb] ::-webkit-scrollbar-track,html[data-jxb-wb]::-webkit-scrollbar-track-piece,html[data-jxb-wb] ::-webkit-scrollbar-track-piece';
  var SB_H = 'html[data-jxb-wb]::-webkit-scrollbar-thumb,html[data-jxb-wb] ::-webkit-scrollbar-thumb';
  var SB_HZ = 'html[data-jxb-wb]::-webkit-scrollbar-thumb:horizontal,html[data-jxb-wb] ::-webkit-scrollbar-thumb:horizontal';
  var SB_HH = 'html[data-jxb-wb]::-webkit-scrollbar-thumb:hover,html[data-jxb-wb] ::-webkit-scrollbar-thumb:hover';
  var SB_HA = 'html[data-jxb-wb]::-webkit-scrollbar-thumb:active,html[data-jxb-wb] ::-webkit-scrollbar-thumb:active';

  var F = {
    gdt: {
      n: '滚动美化', t: '美化浏览器滚动条：无箭头按钮、圆角渐变滑块，悬停变红、按下变绿。Chrome/Edge/Safari/国产 Chromium 与 Firefox 走 ::-webkit- 伪元素，纯 Gecko 再叠加标准 scrollbar-width 细条，旧版 Edge/IE 自动隐藏',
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
    tp: {
      n: '图片发光', t: '鼠标悬停图片时显示绿色外发光，自动排除图标/头像/按钮等小图',
      c: '@media(hover:hover){img{transition:box-shadow .31s!important}'
        + 'img:hover:not([class*="icon" i]):not([class*="logo" i]):not([class*="btn" i]):not([class*="submit" i]):not([class*="captcha" i]):not([class*="verify" i]):not([class*="avatar" i]):not([class*="emoji" i]){box-shadow:0 0 4px 4px rgba(130,190,10,.6)!important}}'
    },
    wb: { n: '选中美化', t: '文本选中时使用深灰底 + 亮绿字，提升对比度', c: '::selection{background:#333!important;color:#0f0!important}::-moz-selection{background:#333!important;color:#0f0!important}' },
    font: {
      n: '字体美化', t: '统一正文为衬线字体（Georgia/苹方/雅黑）并覆盖后代自带的字体声明；加粗到每个文本元素、关闭字形连字与微调（笔画更黑、字距更实）；自动跳过图标字形（伪元素内容是私有区字符的元素），放行代码、表单控件与等宽标签',
      c: 'html[data-jxb-wb],html[data-jxb-wb] body,html[data-jxb-wb] body *:not(:is(i,em,code,pre,kbd,samp,tt,var,textarea,input,select,option,optgroup,button)):not([data-jxb-ic]):not([class*="ico" i]):not([class*="fa-" i]):not([class*="glyph" i]):not([class*="emoji" i]):not([class*="sym" i]){font-family:Georgia,"PingFang SC","Microsoft YaHei",serif!important;font-weight:bold;text-rendering:optimizeSpeed}'
        + 'code,pre,kbd,samp,tt,textarea,input,select,option,optgroup,button{font-weight:normal}'
    },
    bar: { n: '加载进度', t: '页面顶部显示彩色加载进度条，加载完成后自动淡出', c: BAR_CSS },
    bg: { n: '随机背景', t: '把页面白色背景替换为随机浅色背景。与深色/护眼互斥', c: 'a:visited{color:green!important}a:visited:hover{color:purple!important}' },
    dark: {
      n: '极速深色', t: '不套整页滤镜：批量把「白色表面」压暗、把「深色文字」调亮，一次性算完，此后零开销。滚动、视频、图片完全不受影响（图片/视频原色保留）。还原度略低于反色，复杂站点可能只暗一部分，不满意可改用「反色深色」。与其它视觉模式互斥',
      c: 'html.jb-dk{color-scheme:dark!important;background:#111318!important;color:#d6d8de!important;--jxb-sb:#3d434e;--jxb-sbi:none;--jxb-sbh:#596170;--jxb-sba:#4f8a56}'
        + 'html.jb-dk body{background-color:#15181e!important;color:#d6d8de!important}'
        + 'html.jb-dk a:hover{text-decoration:underline!important;text-underline-offset:2px}'
        + 'html.jb-dk input:not([type=submit]):not([type=button]):not([type=reset]):not([type=checkbox]):not([type=radio]):not([type=image]):not([type=color]):not([type=range]):not([type=file]),'
        + 'html.jb-dk textarea,html.jb-dk select{background-color:#1b1f26!important;color:#d6d8de!important;border-color:#3a414c!important}'
        + 'html.jb-dk ::placeholder{color:#8b909b!important;opacity:1}'
        + 'html.jb-dk option,html.jb-dk optgroup{background-color:#1b1f26!important;color:#d6d8de!important}'
        + 'html.jb-dk ::selection{background:#3c4b6d;color:#fff}'
        + 'html.jb-dk :focus-visible{outline:2px solid #6f9bff!important;outline-offset:1px}'
        + 'html.jb-dk :disabled,html.jb-dk [aria-disabled=true]{color:#8b909b!important}'
        + 'html.jb-dk hr{border:0;border-top:1px solid #2c323b!important}'
        + 'html.jb-dk mark{background-color:#4a4022!important;color:#f0e6c8!important}'
        + 'html.jb-dk ::-webkit-scrollbar-thumb{background-color:var(--jxb-sb)}'
        + 'html.jb-dk ::-webkit-scrollbar-thumb:hover{background-color:var(--jxb-sbh)}'
    },
    invdark: {
      n: '极速反色', t: '整页 invert+hue-rotate，还原最彻底，但会给 <html> 挂整页合成层：position:fixed 失效、文字失去彩边、视频与多图页面掉帧、滚动要重绘整页。只建议在极速深色失效的站点单独开启。与其它视觉模式互斥',
      c: AD_CSS
    },
    eye: { n: '护眼模式', t: '叠加自定义护眼色滤层，保护眼睛。点击色块可调用浏览器原生取色器吸取网页颜色' },
    link: { n: '外链高亮', t: '所有 http/https 链接加虚线点状下划线，便于区分可点击链接', c: 'a[href^=http]{text-decoration:underline dotted!important}' },
    smooth: { n: '平滑滚动', t: '页面滚动与锚点跳转使用平滑动画，滚动更顺滑', c: 'html{scroll-behavior:smooth!important}' },
    noanim: {
      n: '减少动效', t: '关闭全站 CSS 动画与过渡，降低眩晕与耗电（不影响控制面板与灯箱）',
      c: '*{animation-duration:0s!important;animation-iteration-count:1!important;transition-duration:0s!important}'
        + 'html{scroll-behavior:auto!important}'
        + ':is(#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-toast,#jxb-bar,#jxb-zoom),:is(#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-toast,#jxb-bar,#jxb-zoom) *{animation-duration:initial!important;transition-duration:initial!important}'
    },
    round: { n: '图片圆角', t: '给非图标/头像/Logo 图片加 8px 圆角，视觉更柔和', c: 'img:not([class*=icon]):not([class*=avatar]):not([class*=logo]):not([class*=Logo]){border-radius:8px!important}' },
    unlock: {
      n: '解除限制', t: '解除站点禁止复制、选择文本、右键菜单的限制（编辑器、输入框内不干预）',
      c: '*{user-select:text!important;-webkit-user-select:text!important}'
        + '#jxb-ov,#jxb-ov *,#jxb-zoom,#jxb-zoom *{user-select:none!important;-webkit-user-select:none!important}'
        + '#jxb-ov :is(input,textarea,select){user-select:text!important;-webkit-user-select:text!important}'
    },
    lazy: { n: '图片懒载', t: '为图片添加浏览器原生 loading="lazy"，节省流量与内存' },
    hover: { n: '悬停加强', t: '鼠标悬停链接时加淡色背景与强制下划线，密集链接更易辨认', c: 'a:hover{background:rgba(59,130,246,.12)!important;text-decoration:underline!important;border-radius:3px;transition:background .15s}' },
    space: {
      n: '间距优化', t: '增大段落与列表项行高、段距，提升长文阅读舒适度',
      c: 'p{line-height:1.85!important;margin:1.05em 0!important}li{line-height:1.8!important;margin:.35em 0!important}ul,ol{padding-left:1.6em!important}'
    },
    accel: { n: '网页加速', t: '悬停/触摸链接时预加载页面，点击更快。点击本行展开详细设置' },
    cjk: {
      n: '中文排版', t: '段落首行缩进 2 字、数字统一等宽对齐、中文断行按严格规则避开行首行尾标点，长文更接近纸面排版（默认关闭）',
      c: 'p{text-indent:2em!important}'
        + 'p,li,td,th,dd,blockquote{font-variant-numeric:tabular-nums}'
        + 'p,li,dd,blockquote{line-break:strict}'
        + '#jxb-ov p,#jxb-ov li,#jxb-toast{text-indent:0!important}'
    },
    anchor: {
      n: '锚点偏移', t: '从目录、标题链接跳转时，目标标题不再被吸顶导航盖住；给锚点留出 84px 顶部安全距离（默认关闭）',
      c: 'html{scroll-padding-top:84px!important}'
    },
    wrap: {
      n: '防横溢出', t: '长链接、长英文串、代码把页面撑出横向滚动条时强制断行，手机和窄窗口下不再左右晃动（默认关闭）',
      c: 'a,pre,code,td,th,p,li,dd,blockquote,figcaption{overflow-wrap:anywhere}'
        + 'pre code{overflow-wrap:normal}'
    },
    codeblk: {
      n: '代码美化', t: '代码块统一深色底、等宽字体、圆角与横向滚动，行内代码加淡色底（默认关闭）',
      c: 'pre{background:#1e1e2e!important;color:#e4e4e7!important;border-radius:10px!important;padding:14px 16px!important;overflow:auto!important;line-height:1.65!important;tab-size:4}'
        + 'pre code{background:none!important;border:0!important;font-family:"JetBrains Mono",Consolas,Menlo,monospace!important;font-size:13px!important;white-space:pre!important;color:inherit!important}'
        + ':not(pre)>code{background:rgba(127,127,127,.16)!important;border-radius:4px!important;padding:.12em .4em!important;font-family:Consolas,Menlo,monospace!important;font-size:.92em!important}'
    },
    tbl: {
      n: '表格美化', t: '表格斑马纹、单元格内边距、表头吸顶，长表格更易读（默认关闭）',
      c: 'table{border-collapse:separate!important;border-spacing:0!important}'
        + 'th,td{border-bottom:1px solid rgba(127,127,127,.22)!important;padding:8px 10px!important;vertical-align:top}'
        + 'tbody tr:nth-child(even)>*{background:rgba(127,127,127,.06)!important}'
        + 'thead th{position:sticky!important;top:0!important;z-index:2;background:rgba(127,127,127,.14)!important}'
    },
    zoom: { n: '图片放大', t: '点击图片全屏查看，滚轮缩放，Esc 或点击空白关闭；链接图片不受影响（默认关闭）' },
    cpclean: { n: '复制净化', t: '复制正文时清掉「本文来自××、责任编辑、扫码关注」等尾巴、行尾空格与多余空行，并把被 HTML 折行切断的中文句子重新接上；代码块、输入框内不处理（默认关闭）' },
    urlclean: { n: '链接清洗', t: '去掉网址里的 utm_*、spm、vd_source、fbclid、gclid、share_* 等跟踪参数：打开页面时静默修正地址栏，复制含链接的文本时一并清理（默认关闭）' },
    ui: {
      n: '手感统一', t: '把全站按钮、输入框、下拉框、文本域的圆角统一成 8px，键盘聚焦时显示统一的蓝色外环（深色模式下自动换成偏冷的蓝），杂站的外观也更整齐（默认关闭）',
      c: 'button,[role="button"],input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea{border-radius:8px!important}'
        + 'input[type="checkbox"],input[type="radio"],input[type="range"],progress{accent-color:#3b82f6!important}'
        + 'button,[role="button"],a,input,select,textarea,summary{outline-color:#3b82f6!important}'
        + 'button:focus-visible,[role="button"]:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid #3b82f6!important;outline-offset:2px!important}'
    },
    autodark: { n: '自动深色', t: '到设定时间自动进入极速深色，白天自动恢复；可自定义起止时间、可跟随系统深色（默认关闭，点本行展开设置）' }
  };

  var GROUPS = [
    { n: '🎨 视觉美化', k: ['gdt', 'tp', 'wb', 'font', 'round', 'hover', 'link', 'bar'] },
    { n: '📖 阅读体验', k: ['space', 'cjk', 'anchor', 'wrap', 'codeblk', 'tbl', 'zoom', 'smooth', 'unlock'] },
    { n: '🧰 实用工具', k: ['cpclean', 'urlclean', 'ui'] },
    { n: '🌗 视觉模式', k: ['dark', 'invdark', 'eye', 'autodark', 'bg'] },
    { n: '⚡ 性能增强', k: ['accel', 'lazy', 'noanim'] }
  ];

  var KEYS = [], GIDX = Object.create(null), i, j, k;
  for (i = 0; i < GROUPS.length; i++) for (j = 0; j < GROUPS[i].k.length; j++) { GIDX[GROUPS[i].k[j]] = i; KEYS.push(GROUPS[i].k[j]); }
  var CSS_KEYS = [], CSS_SET = Object.create(null);
  for (i = 0; i < KEYS.length; i++) if (F[KEYS[i]].c) { CSS_KEYS.push(KEYS[i]); CSS_SET[KEYS[i]] = 1; }
  CSS_SET.autodark = 1; CSS_SET.eye = 1; CSS_SET.invdark = 1;
  var DEF_ON = { gdt: 1, tp: 1, wb: 1, font: 1 };
  var VIS = ['bg', 'dark', 'invdark', 'eye', 'autodark'];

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
  if (typeof cfg.autoDarkFollowSystem !== 'boolean') cfg.autoDarkFollowSystem = true;
  cfg.autoDarkStart = normHM(cfg.autoDarkStart, '19:00');
  cfg.autoDarkEnd = normHM(cfg.autoDarkEnd, '07:00');
  for (i = 0; i < KEYS.length; i++) if (typeof cfg.global[KEYS[i]] !== 'boolean') cfg.global[KEYS[i]] = !!DEF_ON[KEYS[i]];

  function normHM(s, d) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(s || '');
    if (!m) return d;
    var h = +m[1], mi = +m[2];
    if (!(h >= 0 && h < 24) || !(mi >= 0 && mi < 60)) return d;
    return (h < 10 ? '0' + h : h) + ':' + (mi < 10 ? '0' + mi : mi);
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
      cOn[kk] = !on ? false : (typeof pg[kk] === 'boolean' ? pg[kk] : (cfg.global[kk] !== false));
    }
  }
  function on(kk) { return cOn[kk] === true; }
  function setPg(kk, v) {
    var ov = cfg.pages[HOST] || {};
    if (v === (cfg.global[kk] !== false)) delete ov[kk]; else ov[kk] = v;
    if (Object.keys(ov).length) cfg.pages[HOST] = ov; else delete cfg.pages[HOST];
    rebuild(); save();
  }
  function enforceVis(kk) {
    var ov = cfg.pages[HOST];
    for (var q = 0; q < VIS.length; q++) {
      var x = VIS[q];
      if (x === kk) continue;
      if (cfg.global[x] !== false) cfg.global[x] = false;
      if (ov && typeof ov[x] === 'boolean') delete ov[x];
    }
    if (ov && !Object.keys(ov).length) delete cfg.pages[HOST];
    rebuild();
  }
  rebuild();

  var cssEl = null, cssTxt = '';
  var shList = [];
  var lastFix = 0, fixT = 0, headMO = null, watchedHead = null, whWait = false;

  function keepLast() {
    var e = cssEl;
    if (!e) return;
    var d = docEl();
    if (d && !d.hasAttribute('data-jxb-wb')) { try { d.setAttribute('data-jxb-wb', ''); } catch {} }
    var h = headEl();
    if (!h) return;
    if (e.isConnected && h.lastElementChild === e) return;
    var now = Date.now(), wait = 320, gap = now - lastFix;
    if (gap < wait) {
      if (!fixT) fixT = setTimeout(function () { fixT = 0; keepLast(); }, wait - gap + 8);
      return;
    }
    lastFix = now;
    try { h.appendChild(e); } catch {}
  }

  function headChanged(recs) {
    for (var q = 0; q < recs.length; q++) {
      var r = recs[q], a = r.addedNodes, b = r.removedNodes, x;
      for (x = 0; x < a.length; x++) {
        var t = a[x].nodeName;
        if (t === 'STYLE' || t === 'LINK') return true;
      }
      for (x = 0; x < b.length; x++) if (b[x] === cssEl) return true;
    }
    return false;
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
      headMO.observe(h, { childList: true });
    } catch { headMO = null; }
    if (cssEl && cssTxt && !cssEl.isConnected) { try { h.appendChild(cssEl); } catch {} }
  }

  var shSheet = null;
  try {
    if (typeof CSSStyleSheet === 'function' && CSSStyleSheet.prototype.replaceSync
      && typeof ShadowRoot === 'function' && 'adoptedStyleSheets' in ShadowRoot.prototype) shSheet = new CSSStyleSheet();
  } catch { shSheet = null; }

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
      if (!rec.live || !rec.ad) continue;
      if (rec.mo) { try { rec.mo.disconnect(); } catch {} }
      if (rec.s && rec.s.isConnected) { try { rec.s.remove(); } catch {} }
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
        if (cssTxt && (!rec.s || !rec.s.isConnected)) shStyle(r, cssTxt);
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
          shTrack(r); shStyle(r, cssTxt);
        } catch {}
        return r;
      };
    }
  } catch {}


  var ICON_PUA = /^["']?[\uE000-\uF8FF]["']?$/;
  var FONT_SKIP_TAG = { I: 1, EM: 1, CODE: 1, PRE: 1, KBD: 1, SAMP: 1, TT: 1, VAR: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, OPTGROUP: 1, BUTTON: 1 };
  var FONT_SKIP_CLS = /ico|fa-|glyph|emoji|sym/;
  var fSweepAt = 0, fRun = 0, fAgain = false, fPend = [], fFlushT = 0, fDrop = 0, fReAt = 0;
  function fMark(e) {
    if (!e || e.nodeType !== 1 || e.__jbCk === 1) return 0;
    if (e.hasAttribute('data-jxb-ic')) { e.__jbCk = 1; return 0; }
    if (FONT_SKIP_TAG[e.tagName] === 1) { e.__jbCk = 1; return 0; }
    if (e.childElementCount > 3) return 0;
    var cl = e.getAttribute('class');
    if (cl && FONT_SKIP_CLS.test(cl.toLowerCase())) { e.__jbCk = 1; return 0; }
    e.__jbCk = 1;
    var t = '';
    try { t = getComputedStyle(e, '::before').content; } catch {}
    if (!t || t === 'none' || t === 'normal' || t === '""') {
      try { t = getComputedStyle(e, '::after').content; } catch {}
    }
    if (t && ICON_PUA.test(t)) { try { e.setAttribute('data-jxb-ic', ''); return 1; } catch {} }
    return 0;
  }

  function fQueue(n) {
    if (!n || n.nodeType !== 1) return;
    if (fPend.length >= 1500) { fDrop++; return; }
    fPend.push(n);
    if (!fFlushT) fFlushT = setTimeout(fFlush, 200);
  }
  function fFlush() {
    fFlushT = 0;
    if (!on('font')) { fPend.length = 0; return; }
    var end = performance.now() + 6, n, q, e2, w, over;
    while (fPend.length && performance.now() < end) {
      n = fPend.pop();
      fMark(n);
      if (!n.isConnected || !n.firstElementChild) continue;
      try { w = D.createTreeWalker(n, 1, null); } catch { continue; }
      q = 0; over = false;
      while (!over && q < 240) {
        e2 = w.nextNode();
        if (!e2) break;
        q++;
        fMark(e2);
        if ((q & 31) === 0 && performance.now() > end + 4) over = true;
      }
      if (over && fPend.length < 1400) fPend.push(n);
    }
    if (fPend.length && on('font')) { fFlushT = setTimeout(fFlush, 120); return; }

    if (fDrop > 150) {
      fDrop = 0;
      var now = Date.now();
      if (now - fReAt > 3000) { fReAt = now; fSweep(true); }
    } else fDrop = 0;
  }
  function fSweep(force) {
    if (!on('font')) return;
    var now = Date.now();
    if (!force && now - fSweepAt < 900) return;
    fSweepAt = now;
    if (fRun) { fAgain = true; return; }
    var root = bodyEl() || docEl();
    if (!root) return;
    var walker;
    try { walker = D.createTreeWalker(root, 1, null); } catch { return; }
    var idx = 0, lim = 20000, t0 = performance.now(), e2, n;
    fRun = 1;
    fMark(root);
    while (idx < lim) {
      e2 = walker.nextNode();
      if (!e2) { idx = lim; break; }
      idx++;
      fMark(e2);
      if ((idx & 31) === 0 && performance.now() - t0 > 5) break;
    }
    if (idx >= lim) { fRun = 0; if (fAgain) { fAgain = false; fSweep(true); } return; }
    idle(function step() {
      if (!on('font') || !fRun) { fRun = 0; return; }
      var s0 = performance.now();
      while (idx < lim) {
        n = walker.nextNode();
        if (!n) { idx = lim; break; }
        idx++;
        fMark(n);
        if ((idx & 31) === 0 && performance.now() - s0 > 6) break;
      }
      if (idx < lim) { idle(step); return; }
      fRun = 0;
      if (fAgain) { fAgain = false; fSweep(true); }
    });
  }

  function hexRGB(h) {
    h = (h || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return [255, 231, 179];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function eyeCss() {
    return 'html::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:2147483645;background:rgba(var(--jxb-eye,255,231,179),.18);contain:strict}';
  }
  function eyeVar() {
    var r = docEl();
    if (!r) return;
    var c = hexRGB(cfg.eyeColor);
    r.style.setProperty('--jxb-eye', c[0] + ',' + c[1] + ',' + c[2]);
  }
  function buildCss() {
    var s = '';
    for (var q = 0; q < CSS_KEYS.length; q++) { var kk = CSS_KEYS[q]; if (cOn[kk] === true) s += F[kk].c; }
    if (cOn.autodark === true && cOn.dark !== true) s += F.dark.c;
    if (cOn.eye === true) s += eyeCss();
    if (cOn.invdark === true) s += BASE_CSS;
    return s;
  }
  function applyCss() {
    watchHead();
    var t = buildCss(), q;
    if (shList.length) shDrop();
    if (!t) {
      if (cssEl) { cssEl.remove(); cssEl = null; }
      cssTxt = '';
      if (shSheet) { try { shSheet.replaceSync(''); } catch {} }
      for (q = 0; q < shList.length; q++) shStyle(shList[q].r, '');
      return;
    }
    if (!cssEl) {
      var r = cssRoot();
      if (!r) return;
      cssEl = el('style', null, null, 'jxb-css');
      r.appendChild(cssEl);
    } else if (!cssEl.isConnected) {
      var r2 = cssRoot();
      if (r2) r2.appendChild(cssEl);
    }
    if (t !== cssTxt) {
      cssTxt = t;
      cssEl.textContent = t;
      if (shSheet) { try { shSheet.replaceSync(t); } catch {} }
      for (q = 0; q < shList.length; q++) shStyle(shList[q].r, t);
    } else if (shSheet) {
      for (q = 0; q < shList.length; q++) if (!shList[q].ad) shStyle(shList[q].r, t);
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
  function barSync() {
    if (!on('bar')) { barEnd(); return; }
    if (barEl || D.readyState === 'complete') return;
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
      if (tx.length > 100 || !CP_TAIL.test(tx) || /^https?:\/\//i.test(tx)) break;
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
    return /\S/.test(res) ? res : t;
  }
  var cpFn = null, urlFixed = false, cpDone = 0;
  function cpOn(e) {
    try {
      var sel = D.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      var txt = sel.toString();
      if (!txt || !/\S/.test(txt)) return;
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
  var bgOn = false, bgPend = [], bgTimer = 0, bgSet = null, bgLim = 480, bgTick = 0, bgIdx = 0;
  function bgOwn(n) {
    if (!bgSet || !n || n.nodeType !== 1 || !n.isConnected) return false;
    if (!BG_TAG[n.tagName]) return false;
    if (bgSet.has(n)) return false;
    if (n.style && n.style.backgroundColor) return false;
    if (n.closest && n.closest('#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-zoom,#jxb-bar')) return false;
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
    if (b) { b.style.backgroundColor = BG_PAL[(bgIdx++) & 7]; bgSet.add(b); }
    if (r) { r.style.backgroundColor = BG_PAL[(bgIdx++) & 7]; bgSet.add(r); }
  }
  function bgScan() {
    var list;
    try { list = D.querySelectorAll(BG_SEL); } catch { return; }
    var idx = 0, total = Math.min(list.length, 3000);
    (function step() {
      if (!bgOn || !bgSet) return;
      var end = performance.now() + 6;
      while (idx < total && bgSet.size < bgLim) {
        bgPend.push(list[idx++]);
        if (bgPend.length >= 128) { bgBatch(); if (performance.now() > end) break; }
      }
      if (bgOn && bgPend.length) bgBatch();
      if (bgOn && idx < total && bgSet.size < bgLim) idle(step);
    })();
  }
  function bgDom() {
    if (!bgOn) return;
    bgRoot();
    bgScan();
  }
  function bgFlush() {
    bgTimer = 0;
    if (!bgOn || !bgSet) { bgPend.length = 0; return; }
    bgBatch();
    if (++bgTick >= 20) {
      bgTick = 0;
      bgSet.forEach(function (x) { if (!x.isConnected) bgSet.delete(x); });
    }
    if (bgPend.length && bgSet.size < bgLim) bgTimer = setTimeout(bgFlush, 90);
  }
  function bgQueue() { if (!bgTimer) bgTimer = setTimeout(bgFlush, 90); }
  function bgStart() {
    if (bgOn) return;
    bgOn = true;
    bgSet = new Set();
    bgRoot();
    if (D.readyState === 'loading') { once(D, 'DOMContentLoaded', bgDom); once(W, 'load', bgDom); }
    else { idle(bgScan); once(W, 'load', bgDom); }
  }
  function bgStop() {
    bgOn = false;
    if (bgTimer) { clearTimeout(bgTimer); bgTimer = 0; }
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
  function bgSync() { if (on('bg') && !darkActive()) bgStart(); else bgStop(); }
  var DK_SEL = 'div,section,article,main,aside,header,footer,nav,ul,ol,li,table,thead,tbody,tfoot,tr,td,th,dl,dt,dd,blockquote,p,h1,h2,h3,h4,h5,h6,form,fieldset,legend,figure,figcaption,details,summary,pre,address';
  var DK_BOX = tagMap(DK_SEL);
  var DK_SKIP_TAG = tagMap('script,style,noscript,title,meta,link,br,hr,img,video,audio,canvas,iframe,svg,path,use,source,picture,object,embed,template');
  var DK_SKIP_SEL = '#jxb-ov,#jxb-menu,#jxb-eye-pop,#jxb-zoom,#jxb-bar,#jxb-toast';
  var DK_TXT = 'rgb(214,216,222)';
  var DK_MID = 'rgb(190,192,198)';
  var DK_FG = 158, DK_BG = 178;
  var DK_TEXT_RE = /[^\s\u3000\u200b\u200c\u200d]/;
  var dkOn = false, dkWork = null, dkSeen = null, dkOps = null, dkBgC = null;
  var dkIdx = 0, dkCount = 0, dkRaf = 0, dkSweepT = 0, dkLim = 40000, dkTimer = 0, dkSeenN = 0, dkBgN = 0;
  var uiOpen = 0;
  function dkLum(r, g, b) { return r * .299 + g * .587 + b * .114; }
  function dkRGB(s) {
    if (!s) return null;
    var m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?/.exec(s);
    if (!m) return null;
    if (m[4] !== undefined && parseFloat(m[4]) < .5) return null;
    return [+m[1], +m[2], +m[3]];
  }
  function dkShade(c) {
    return 'rgb(' + Math.round(c[0] * .13 + 16) + ',' + Math.round(c[1] * .13 + 18) + ',' + Math.round(c[2] * .13 + 22) + ')';
  }
  function dkLight(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = 0, nl = .78, ns, q, p;
    if (mx > mn) {
      d = mx - mn;
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    if (!(s > .14) || !isFinite(h)) return dkLum(c[0], c[1], c[2]) <= 90 ? DK_TXT : DK_MID;
    ns = s > .68 ? .68 : s;
    q = nl < .5 ? nl * (1 + ns) : nl + ns - nl * ns;
    p = 2 * nl - q;
    function hue(t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < .5) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    return 'rgb(' + Math.round(hue(h + 1 / 3) * 255) + ',' + Math.round(hue(h) * 255) + ',' + Math.round(hue(h - 1 / 3) * 255) + ')';
  }
  function dkGradText(cs) { return cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text'; }
  function dkNote(n) {
    var st = n.style;
    if (!st) return 7;
    var f = n.__jbF;
    if (f !== undefined) return f;
    var b = st.getPropertyValue('background-color'), c = st.getPropertyValue('color'), t = st.getPropertyValue('-webkit-text-fill-color');
    try {
      n.__jbS = (b || c || t) ? b + '\u0001' + st.getPropertyPriority('background-color') + '\u0001' + c + '\u0001' + st.getPropertyPriority('color') + '\u0001' + t + '\u0001' + st.getPropertyPriority('-webkit-text-fill-color') : '';
      n.__jbF = 0;
    } catch { return 7; }
    dkCount++;
    return 0;
  }
  function dkPush(n) {
    if (!dkOn || dkCount >= dkLim || !n || n.nodeType !== 1 || !n.isConnected) return;
    if (DK_SKIP_TAG[n.tagName] || dkSeen.has(n)) return;
    if (uiOpen && n.closest && n.closest(DK_SKIP_SEL)) return;
    if (dkSeenN > 40000) { dkSeen = new WeakSet(); dkSeenN = 0; }
    dkSeen.add(n); dkSeenN++;
    dkWork.push(n);
  }
  function dkScope(root) {
    if (!dkOn || !root || root.nodeType !== 1) return;
    if (DK_SKIP_TAG[root.tagName]) return;
    dkPush(root);
    if (!root.firstChild) return;
    if (dkWork.length > 20000) return;
    var tCap = 6000, eCap = 4000;
    var node, p, cnt = 0, walker;
    try { walker = D.createTreeWalker(root, 4, null); } catch { walker = null; }
    if (walker) {
      while ((node = walker.nextNode())) {
        if (++cnt > tCap) break;
        p = node.parentNode;
        if (!p || p.nodeType !== 1 || DK_SKIP_TAG[p.tagName]) continue;
        if (!DK_TEXT_RE.test(node.nodeValue || '')) continue;
        dkPush(p);
      }
    }
    var list;
    try { list = root.querySelectorAll(DK_SEL); } catch { list = null; }
    if (list) for (var q = 0, len = list.length < eCap ? list.length : eCap; q < len; q++) dkPush(list[q]);
  }

  var dkWalk = null, dkElems = null, dkEIdx = 0, dkColOn = 0;
  function dkColStep() {
    if (!dkOn || !dkColOn) { dkWalk = null; dkElems = null; dkColOn = 0; return; }
    var t0 = performance.now(), node, p, cnt = 0;
    if (dkWalk) {
      while ((node = dkWalk.nextNode())) {
        p = node.parentNode;
        if (p && p.nodeType === 1 && !DK_SKIP_TAG[p.tagName] && DK_TEXT_RE.test(node.nodeValue || '')) dkPush(p);
        if ((++cnt & 63) === 0 && performance.now() - t0 > 4) { setTimeout(dkColStep, 0); return; }
      }
      dkWalk = null;
    }
    if (!dkElems) {
      var root = bodyEl() || docEl();
      if (!root) { dkColOn = 0; return; }
      try { dkElems = root.querySelectorAll(DK_SEL); } catch { dkElems = null; }
      dkEIdx = 0;
    }
    if (dkElems) {
      var len = dkElems.length < 30000 ? dkElems.length : 30000;
      while (dkEIdx < len) {
        dkPush(dkElems[dkEIdx++]);
        if ((dkEIdx & 63) === 0 && performance.now() - t0 > 4) { setTimeout(dkColStep, 0); return; }
      }
    }
    dkElems = null; dkColOn = 0;
    dkKick();
  }
  function dkCollect() {
    if (!dkWork) return;
    var root = bodyEl() || docEl();
    if (!root) return;
    if (dkWork.length > 60000) { dkWork.length = 0; dkIdx = 0; }
    if (dkColOn) return;
    dkColOn = 1;
    dkWalk = null; dkElems = null; dkEIdx = 0;
    if (DK_SKIP_TAG[root.tagName]) { dkColOn = 0; return; }
    dkPush(root);
    try { dkWalk = D.createTreeWalker(root, 4, null); } catch { dkWalk = null; }
    setTimeout(dkColStep, 0);
  }
  function dkEffBg(n, own) {
    var res;
    if (dkBgC.has(n)) return dkBgC.get(n);
    if (own === undefined) { try { own = dkRGB(getComputedStyle(n).backgroundColor); } catch { own = null; } }
    if (own) res = { c: own, light: dkLum(own[0], own[1], own[2]) > DK_BG, owner: n };
    else {
      var p = n.parentElement;
      res = (p && p.nodeType === 1) ? dkEffBg(p) : { c: [17, 19, 24], light: false, owner: null };
    }
    if (dkBgN > 12000) { dkBgC = new WeakMap(); dkBgN = 0; }
    dkBgC.set(n, res); dkBgN++;
    return res;
  }
  function dkRead(n, ops) {
    if (!n || !n.isConnected) return;
    var cs;
    try { cs = getComputedStyle(n); } catch { return; }
    var bg = dkRGB(cs.backgroundColor), fg = dkRGB(cs.color), fill = null, txt = cs.webkitTextFillColor;
    if (txt && txt !== cs.color) fill = dkRGB(txt);
    var grad = dkGradText(cs);
    var bgLight = false, fgDark = false;
    if (bg && dkLum(bg[0], bg[1], bg[2]) > DK_BG) bgLight = true;
    if (!grad) {
      if (fg && dkLum(fg[0], fg[1], fg[2]) < DK_FG) fgDark = true;
      if (!fgDark && fill && dkLum(fill[0], fill[1], fill[2]) < DK_FG) fgDark = true;
    }
    if (!bgLight && !fgDark) return;
    var fgCss = fgDark ? dkLight(fg || fill) : '';
    if (bgLight) { ops.push([n, dkShade(bg), fgCss, fill ? fgCss : '']); return; }
    if (!bg) {
      var up = dkEffBg(n, null);
      if (up && up.light && up.owner && up.owner !== n && up.owner !== docEl() && up.owner !== bodyEl() && DK_BOX[up.owner.tagName] === 1) {
        ops.push([up.owner, dkShade(up.c), '', '']);
      }
    }
    ops.push([n, '', fgCss, fill ? fgCss : '']);
  }
  function dkWrite(op) {
    var n = op[0];
    if (!n || !n.isConnected || !n.style) return;
    var f = dkNote(n);
    if (f === 7) return;
    var st = n.style, did = 0;
    if (op[1] && !(f & 1)) { st.setProperty('background-color', op[1], 'important'); did = 1; }
    if (op[2] && !(f & 2)) { st.setProperty('color', op[2], 'important'); did |= 2; }
    if (op[3] && !(f & 4)) { st.setProperty('-webkit-text-fill-color', op[3], 'important'); did |= 4; }
    if (!did) return;
    try { n.__jbF = f | did; } catch {}
    if (did & 1) { var c = dkRGB(op[1]); if (c) { dkBgC.set(n, { c: c, light: false, owner: n }); dkBgN++; } }
  }
  function dkDrain(budget) {
    if (!dkOn || !dkWork) return;
    if (dkCount >= dkLim) { dkWork.length = 0; dkIdx = 0; if (dkOps) dkOps.length = 0; return; }
    var end = performance.now() + budget, ops = dkOps, n;
    while (dkIdx < dkWork.length && dkCount < dkLim && performance.now() < end) {
      n = dkWork[dkIdx];
      dkWork[dkIdx++] = null;
      dkRead(n, ops);
    }
    if (ops.length) {
      for (var q = 0; q < ops.length; q++) dkWrite(ops[q]);
      ops.length = 0;
    }
    if (dkIdx >= dkWork.length) { dkWork.length = 0; dkIdx = 0; }
  }
  function dkTick() {
    dkRaf = 0;
    if (!dkOn) return;
    dkDrain(D.readyState === 'complete' ? 8 : 5);
    if (dkOn && dkWork && dkIdx < dkWork.length && dkCount < dkLim) {
      if (D.visibilityState === 'hidden') dkLater(); else dkKick();
    } else if (dkTimer) { clearTimeout(dkTimer); dkTimer = 0; }
  }
  function dkLater() {
    if (!dkTimer && dkOn) dkTimer = setTimeout(function () {
      dkTimer = 0;
      if (!dkOn || !dkWork || dkIdx >= dkWork.length) return;
      dkDrain(D.readyState === 'complete' ? 8 : 5);
      if (dkOn && dkWork && dkIdx < dkWork.length && dkCount < dkLim) { dkKick(); dkLater(); }
    }, 32);
  }
  function dkKick() { if (!dkRaf && dkOn && dkWork) dkRaf = requestAnimationFrame(dkTick); }
  function dkSweep(force) {
    if (!dkOn) return;
    if (!force) { if (dkWork && dkIdx < dkWork.length) dkKick(); return; }
    dkCollect();
    dkDrain(D.readyState === 'complete' ? 8 : 5);
    dkKick();
  }
  function dkRestoreOne(n) {
    var st = n.style, v;
    try { v = n.__jbS; n.__jbF = undefined; n.__jbS = undefined; } catch { return; }
    if (!st) return;
    if (!v) {
      st.removeProperty('background-color'); st.removeProperty('color'); st.removeProperty('-webkit-text-fill-color');
      if (!st.cssText && n.hasAttribute('style')) n.removeAttribute('style');
      return;
    }
    var a = v.split('\u0001');
    if (a[0]) st.setProperty('background-color', a[0], a[1] || ''); else st.removeProperty('background-color');
    if (a[2]) st.setProperty('color', a[2], a[3] || ''); else st.removeProperty('color');
    if (a[4]) st.setProperty('-webkit-text-fill-color', a[4], a[5] || ''); else st.removeProperty('-webkit-text-fill-color');
    if (!st.cssText && n.hasAttribute('style')) n.removeAttribute('style');
  }
  function dkRestoreAll() {
    var root = bodyEl() || docEl();
    if (!root) return;
    if (root.__jbF !== undefined) dkRestoreOne(root);
    var w, n;
    try { w = D.createTreeWalker(root, 1, null); } catch { return; }
    while ((n = w.nextNode())) if (n.__jbF !== undefined) dkRestoreOne(n);
  }
  function dkStart() {
    if (dkOn) return;
    dkOn = true;
    dkBgC = new WeakMap();
    dkSeen = new WeakSet();
    dkSeenN = 0; dkBgN = 0;
    dkWork = [];
    dkOps = [];
    dkIdx = 0;
    dkCount = 0;
    var dd = docEl();
    if (dd) dd.classList.add('jb-dk');
    if (D.readyState === 'loading') once(D, 'DOMContentLoaded', function () { dkSweep(true); });
    else dkSweep(true);
    once(W, 'load', function () { dkSweep(); });
    if (dkSweepT) clearTimeout(dkSweepT);
    dkSweepT = setTimeout(function () { dkSweepT = 0; dkSweep(); }, 1600);
  }
  function dkStop() {
    dkOn = false;
    if (dkRaf) { cancelAnimationFrame(dkRaf); dkRaf = 0; }
    if (dkTimer) { clearTimeout(dkTimer); dkTimer = 0; }
    if (dkSweepT) { clearTimeout(dkSweepT); dkSweepT = 0; }
    if (dkWork) dkWork.length = 0;
    if (dkOps) dkOps.length = 0;
    dkSeen = null; dkSeenN = 0;
    dkIdx = 0;
    dkCount = 0;
    var dd2 = docEl();
    if (dd2) dd2.classList.remove('jb-dk');
    dkRestoreAll();
    dkBgC = null; dkSeen = null; dkWork = null; dkOps = null;
    dkColOn = 0; dkWalk = null; dkElems = null;
  }
  function darkActive() { return on('invdark') || on('dark') || (on('autodark') && adWant); }
  function dkSync() {
    var rd = docEl();
    if (rd) rd.classList.toggle('jb-ad', on('invdark'));
    var want = on('dark') || (on('autodark') && adWant);
    if (want !== dkOn) { if (want) dkStart(); else dkStop(); }
    bgSync();
  }

  var lazySet = null;
  function lazyMark(img) {
    if (!img || img.tagName !== 'IMG' || img.hasAttribute('loading')) return;
    if (img.getAttribute('fetchpriority') === 'high') return;
    img.setAttribute('loading', 'lazy');
    lazySet.add(img);
  }
  function lazyOne(img) {
    if (!img || img.hasAttribute('loading') || img.getAttribute('fetchpriority') === 'high') return;
    var top;
    try { top = img.getBoundingClientRect().top; } catch { return; }
    if (top >= (W.innerHeight || 800) * 2) lazyMark(img);
  }
  function lazyScan(root) {
    if (!lazySet) return;
    var scope = root || D, list;
    try { list = scope.querySelectorAll('img'); } catch { return; }
    if (!list.length) return;
    var lim = (W.innerHeight || 800) * 2, pick = [], q, im, n = Math.min(list.length, 400);
    for (q = 0; q < n; q++) {
      im = list[q];
      if (im.hasAttribute('loading') || im.getAttribute('fetchpriority') === 'high') continue;
      var top = 0;
      try { top = im.getBoundingClientRect().top; } catch { continue; }
      if (top >= lim) pick.push(im);
    }
    for (q = 0; q < pick.length; q++) { pick[q].setAttribute('loading', 'lazy'); lazySet.add(pick[q]); }
    if (lazySet.size > 600) lazySet.forEach(function (im) { if (!im.isConnected) lazySet.delete(im); });
  }
  var lazyPend = [], lazyT = 0;
  function lazyFlush() {
    lazyT = 0;
    if (!lazySet) { lazyPend.length = 0; return; }
    var end = performance.now() + 8;
    while (lazyPend.length && performance.now() < end) lazyScan(lazyPend.shift());
    if (lazyPend.length) lazyT = setTimeout(lazyFlush, 120);
  }
  function lazyQueue(root) {
    if (!lazySet) return;
    if (lazyPend.length >= 24) { lazyPend.length = 0; lazyPend.push(D); }
    else lazyPend.push(root);
    if (!lazyT) lazyT = setTimeout(lazyFlush, 120);
  }
  function lazyStart() {
    if (lazySet) return;
    lazySet = new Set();
    lazyScan(D);
    if (D.readyState === 'loading') {
      once(D, 'DOMContentLoaded', function () { if (lazySet) lazyScan(D); });
      once(W, 'load', function () { if (lazySet) lazyScan(D); });
    }
  }
  function lazyStop() {
    if (lazyT) { clearTimeout(lazyT); lazyT = 0; }
    lazyPend.length = 0;
    if (!lazySet) return;
    lazySet.forEach(function (im) { if (im.isConnected && im.hasAttribute('loading')) im.removeAttribute('loading'); });
    lazySet.clear();
    lazySet = null;
  }
  function lazySync() { if (on('lazy')) lazyStart(); else lazyStop(); }

  var MO = null, moOn = false;

  function pushTree(pend, n, tagm) {
    if (tagm[n.tagName]) pend.push(n);
    var ch = n.children, len = ch.length < 6 ? ch.length : 6;
    for (var c = 0; c < len; c++) if (tagm[ch[c].tagName]) pend.push(ch[c]);
  }
  function onMuts(list) {
    var doBg = on('bg') && bgOn, doLz = on('lazy') && !!lazySet, doDk = dkOn, doF = on('font');
    if (!doBg && !doLz && !doDk && !doF) return;
    for (var a = 0; a < list.length; a++) {
      var added = list[a].addedNodes;
      if (!added || !added.length) continue;
      for (var b = 0; b < added.length; b++) {
        var n = added[b];
        if (!n) continue;
        if (doF && n.nodeType === 1) fQueue(n);
        if (doDk) {
          if (n.nodeType === 3) { var pn = n.parentNode; if (pn && pn.nodeType === 1) dkPush(pn); }
          else if (n.nodeType === 1) dkScope(n);
        }
        if (n.nodeType !== 1) continue;
        if (doLz) {
          if (n.tagName === 'IMG') lazyOne(n);
          else if (n.firstElementChild) lazyQueue(n);
        }
        if (doBg) pushTree(bgPend, n, BG_TAG);
      }
    }
    if (bgPend.length > 400) bgPend.splice(0, bgPend.length - 400);
    if (doBg && bgPend.length) bgQueue();
    if (doDk) dkKick();
  }
  function moSync() {
    var need = (on('bg') && !darkActive()) || on('lazy') || on('dark') || on('autodark') || on('font');
    if (need) {
      if (!MO) { try { MO = new MutationObserver(onMuts); } catch { return; } }
      if (!moOn) {
        var moTarget = bodyEl() || docEl();
        if (moTarget) { MO.observe(moTarget, { childList: true, subtree: true }); moOn = true; }
      }
    } else if (moOn) { MO.disconnect(); moOn = false; }
  }
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState === 'hidden') {
      if (MO && moOn) { MO.disconnect(); moOn = false; }
    } else {
      moSync();
      adWake();
      if (dkOn) { dkKick(); dkSweep(); }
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

  var zEl = null, zImg = null, zScale = 1, zBound = false, zKey = null;
  function zClose() {
    if (!zEl) return;
    if (zKey) { D.removeEventListener('keydown', zKey, true); zKey = null; }
    zEl.remove();
    if (uiOpen > 0) uiOpen--;
    zEl = null; zImg = null; zScale = 1;
    popFilter(); unlockScroll();
  }
  function zOpen(src, alt) {
    zClose();
    var box = el('div', null, null, 'jxb-zoom');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(12,12,18,.92);display:flex;align-items:center;justify-content:center;cursor:zoom-out';
    zEl = box;
    pushFilter(); lockScroll();
    var img = el('img');
    zImg = img;
    img.src = src;
    if (alt) img.alt = alt;
    img.style.cssText = 'max-width:94vw;max-height:92vh;border-radius:6px;box-shadow:0 24px 70px rgba(0,0,0,.6);cursor:zoom-out;transition:transform .12s;user-select:none;-webkit-user-drag:none';
    box.appendChild(img);
    box.addEventListener('click', zClose);
    box.addEventListener('wheel', function (e) {
      e.preventDefault();
      zScale = Math.min(5, Math.max(.4, zScale * (e.deltaY < 0 ? 1.12 : .89)));
      img.style.transform = 'scale(' + zScale.toFixed(3) + ')';
    }, { passive: false });
    zKey = function (e) { if (e.key === 'Escape') { e.stopPropagation(); zClose(); } };
    D.addEventListener('keydown', zKey, true);
    mountEl().appendChild(box);
    uiOpen++;
  }
  function zClick(e) {
    if (!on('zoom') || zEl) return;
    var t = e.target;
    var n = t && t.nodeType === 1 ? t : (t && t.parentElement);
    if (!n || !n.closest) return;
    var img = n.closest('img');
    if (!img || img.closest('a')) return;
    if ((img.naturalWidth || 0) < 200) return;
    var src = img.currentSrc || img.src;
    if (!src) return;
    e.preventDefault();
    e.stopPropagation();
    zOpen(src, img.alt);
  }
  function zSync() {
    if (on('zoom')) {
      if (!zBound) { D.addEventListener('click', zClick, true); zBound = true; }
    } else if (zBound) {
      zClose();
      D.removeEventListener('click', zClick, true);
      zBound = false;
    }
  }

  var adTimer = 0, adMq = null, adMqFn = null;
  function adTimeOn() {
    var now = new Date(), cur = now.getHours() * 60 + now.getMinutes();
    var st = toMin(cfg.autoDarkStart, 1140), en = toMin(cfg.autoDarkEnd, 420);
    if (st !== en && (st < en ? (cur >= st && cur < en) : (cur >= st || cur < en))) return true;
    if (cfg.autoDarkFollowSystem !== false) {
      try { if (W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches) return true; } catch {}
    }
    return false;
  }
  var adSiteDarkC = null;
  function adSiteDark() {
    if (dkOn) return adSiteDarkC === true;
    try {
      var t = mountEl(), r = docEl(), m;
      if (!t) return false;
      m = /rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?/i.exec(getComputedStyle(t).backgroundColor || '');
      if (m && (m[4] === undefined || parseFloat(m[4]) >= .2) && ((+m[1]) * .299 + (+m[2]) * .587 + (+m[3]) * .114) < 80) { adSiteDarkC = true; return true; }
      if (r) {
        m = /rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?/i.exec(getComputedStyle(r).backgroundColor || '');
        if (m && (m[4] === undefined || parseFloat(m[4]) >= .2) && ((+m[1]) * .299 + (+m[2]) * .587 + (+m[3]) * .114) < 80) { adSiteDarkC = true; return true; }
        var sc = getComputedStyle(r).colorScheme || '';
        if (sc.indexOf('dark') !== -1 && sc.indexOf('light') === -1) { adSiteDarkC = true; return true; }
      }
      adSiteDarkC = false;
      return false;
    } catch { adSiteDarkC = false; return false; }
  }
  var adWant = false;
  function adApply() {
    adWant = on('autodark') && adTimeOn() && !adSiteDark();
    dkSync();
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
      if (adMq && adMqFn) {
        if (adMq.removeEventListener) adMq.removeEventListener('change', adMqFn);
        else if (adMq.removeListener) adMq.removeListener(adMqFn);
      }
      adMq = null; adMqFn = null;
      adApply();
    }
  }
  function adWake() { if (on('autodark')) { adApply(); adSchedule(); } }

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
    for (var dk in DEF) if (g(dk) === undefined) s(dk, DEF[dk]);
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
        if (M.anim && a.animate) {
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

  var NEED_LOAD = { bar: 1, lazy: 1 };
  var rePending = false;
  function reloadPage(kk, msg) {
    if (rePending) return;
    rePending = true;
    try { toast(msg || ('「' + (F[kk] ? F[kk].n : '当前设置') + '」需要整页重新加载才能生效，正在刷新…')); } catch {}
    setTimeout(function () { try { W.location.reload(); } catch { rePending = false; } }, 1000);
    setTimeout(function () { rePending = false; }, 2200);
  }
  function syncOne(kk) {
    try {
      if (CSS_SET[kk] === 1) applyCss();
      if (kk === 'font') { if (on('font')) fSweep(true); }
      if (kk === 'bg') { bgSync(); moSync(); dkSync(); }
      else if (kk === 'dark' || kk === 'invdark') { dkSync(); moSync(); }
      else if (kk === 'lazy') { lazySync(); moSync(); }
      else if (kk === 'bar') barSync();
      else if (kk === 'accel') accelSync();
      else if (kk === 'unlock') ulSync();
      else if (kk === 'cpclean' || kk === 'urlclean') cpSync();
      else if (kk === 'zoom') zSync();
      else if (kk === 'autodark') adSync();
    } catch { reloadPage(kk, '「' + F[kk].n + '」切换异常，正在刷新页面恢复到干净状态…'); }
  }
  function syncAll() {
    try {
      applyCss();
      barSync();
      bgSync();
      dkSync();
      lazySync();
      moSync();
      cpSync();
      ulSync();
      zSync();
      adSync();
      accelSync();
    } catch { reloadPage(null, '功能切换异常，正在刷新页面恢复到干净状态…'); }
  }

  var menuEl = null, eyePop = null, eyeOut = null, escFn = null;
  var rows = null, mG = null, mP = null, eyeBtn = null, accOpen = false, adOpen = false, preOpen = false, cfgOpen = false;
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
    if (!toastEl) {
      toastEl = el('div', null, null, 'jxb-toast');
      mountEl().appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); toastT = 0; }, 1700);
  }

  var MENU_CSS = '#jxb-ov{position:fixed;inset:0;background:rgba(9,10,14,.8);z-index:2147483647;display:flex;align-items:center;justify-content:center;font-family:"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif;padding:16px;animation:jf .22s ease}'
    + '#jxb-ov.pick{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;pointer-events:none!important}'
    + '#jxb-ov,#jxb-ov *{font-family:"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif!important;font-weight:400!important}'
    + '#jxb-ov img,#jxb-zoom img{border-radius:0!important;box-shadow:none!important}'
    + '#jxb-ov img{filter:none!important}'
    + '#jxb-ov a{text-decoration:none!important;background:none!important}'
    + '#jxb-ov ::selection{background:#3b5f8f!important;color:#fff!important}'
    + '#jxb-ov.pick #jxb-menu{opacity:0;visibility:hidden}'
    + '@keyframes jf{from{opacity:0}to{opacity:1}}'
    + '@keyframes jm{from{opacity:0;transform:scale(.92) translateY(10px)}to{opacity:1;transform:none}}'
    + '#jxb-menu{background:linear-gradient(145deg,#1e1e2e,#2a2a3d);border-radius:24px;padding:24px 24px 20px;width:min(1060px,94vw);max-height:88vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.08);color:#e0e0e0;animation:jm .3s cubic-bezier(.34,1.56,.64,1);user-select:none}'
    + '#jxb-menu::-webkit-scrollbar{width:6px}'
    + '#jxb-menu::-webkit-scrollbar-thumb{background:#555;border-radius:3px}'
    + '@supports not selector(::-webkit-scrollbar){#jxb-menu{scrollbar-width:thin;scrollbar-color:#555 transparent}}'
    + '#jxb-menu h2{margin:0 0 16px;font-size:20px;font-weight:700;text-align:center;background:linear-gradient(135deg,#a8e6cf,#7ec8e3,#d4a5ff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:2px}'
    + '#jxb-menu h2 .jb-em{background:none!important;background-clip:border-box!important;-webkit-background-clip:border-box!important;-webkit-text-fill-color:currentColor!important;color:#e0e0e0}'
    + '.jb-mrow{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;margin-bottom:12px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,.18),rgba(139,92,246,.12));border:1px solid rgba(139,92,246,.25)}'
    + '.jb-mname{font-size:15px;font-weight:700;color:#d4c4ff;display:flex;align-items:center;gap:8px}'
    + '.jb-gd{display:grid;grid-template-columns:repeat(auto-fit,minmax(288px,1fr));gap:0 20px;align-items:start}'
    + '.jb-gt{grid-column:1/-1;margin:10px 0 0;padding-bottom:6px;font-size:12px;font-weight:700;letter-spacing:1px;color:#9aa4ff;border-bottom:1px dashed rgba(255,255,255,.1)}'
    + '.jb-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);transition:opacity .2s}'
    + '.jb-row:last-of-type{border-bottom:0}'
    + '.jb-row.off{opacity:.45}'
    + '.jb-nm{font-size:14px;font-weight:500;color:#c8c8d4;display:flex;align-items:center;gap:6px;cursor:help;min-width:0;white-space:nowrap}'
    + '.jb-dot{width:8px;height:8px;border-radius:50%;background:#555;transition:background .2s,box-shadow .2s;flex:0 0 auto}'
    + '.jb-dot.on{background:#6ee7b7;box-shadow:0 0 8px rgba(110,231,183,.6)}'
    + '.jb-sw{display:flex;align-items:center;gap:8px;flex:0 0 auto}'
    + '.jb-lb{font-size:10px;color:#888;letter-spacing:.3px}'
    + '.jb-tg{position:relative;width:38px;height:22px;border-radius:11px;background:#3a3a4a;cursor:pointer;transition:background .25s;border:0;padding:0;flex:0 0 auto;outline:0}'
    + '.jb-tg::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#aaa;transition:transform .25s,background .25s;box-shadow:0 1px 4px rgba(0,0,0,.3)}'
    + '.jb-tg.on{background:#4caf50}'
    + '.jb-tg.on::after{transform:translateX(16px);background:#fff}'
    + '.jb-tg.pg.on{background:#2196f3}'
    + '.jb-tg.ms.on{background:linear-gradient(135deg,#8b5cf6,#ec4899)}'
    + '.jb-tg.ms.pg.on{background:linear-gradient(135deg,#3b82f6,#06b6d4)}'
    + '.jb-tg:disabled{opacity:.35;cursor:not-allowed}'
    + '.jb-acc{display:none;margin:6px 0 8px 22px;padding:12px 14px;border-radius:14px;background:rgba(6,182,212,.08);border:1px solid rgba(6,182,212,.25);grid-column:1/-1}'
    + '.jb-acc.open{display:block}'
    + '.jb-arow{display:flex;align-items:center;justify-content:space-between;margin:8px 0;font-size:12px;color:#c8c8d4;gap:10px}'
    + '.jb-arow.col{flex-direction:column;align-items:stretch}'
    + '.jb-arow label{flex:1;cursor:pointer}'
    + '.jb-arow input[type=checkbox]{width:16px;height:16px;accent-color:#06b6d4;cursor:pointer}'
    + '.jb-arow input[type=number]{width:72px}'
    + '.jb-arow input[type=time]{width:112px}'
    + '.jb-arow input[type=number],.jb-arow input[type=time],.jb-arow textarea{border-radius:6px;border:1px solid rgba(255,255,255,.15);background:rgba(0,0,0,.25);color:#e0e0e0;outline:0;padding:4px 6px;font-family:inherit}'
    + '.jb-arow textarea{width:100%;height:80px;margin-top:6px;font-size:12px;line-height:1.5;resize:vertical}'
    + '.jb-btns{display:flex;gap:10px;margin-top:10px}'
    + '.jb-save{flex:1;padding:8px 0;border:0;border-radius:10px;background:linear-gradient(135deg,#06b6d4,#3b82f6);color:#fff;font-weight:600;cursor:pointer;font-size:13px}'
    + '.jb-save:hover{filter:brightness(1.1)}'
    + '.jb-reset{border:0;border-radius:12px;background:rgba(255,255,255,.08);color:#ccc;font-size:14px;font-weight:600;cursor:pointer}'
    + '.jb-reset:hover{background:rgba(255,255,255,.14)}'
    + '.jb-note{font-size:11px;color:#7ec8e3;text-align:center;margin-top:6px;line-height:1.5}'
    + '#jxb-eye-pop{position:fixed;z-index:2147483647;background:#242436;border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:12px;box-shadow:0 8px 30px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:10px;width:220px}'
    + '#jxb-eye-pop .r{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;color:#c8c8d4}'
    + '#jxb-eye-pop input[type=color]{width:56px;height:36px;border:1px solid rgba(255,255,255,.2);border-radius:8px;background:transparent;cursor:pointer;padding:2px}'
    + '#jxb-eye-pop .h{font-size:11px;color:#8a8a9c;line-height:1.4}'
    + '.jb-ecb{width:16px;height:16px;border-radius:4px;border:1px solid rgba(255,255,255,.35);cursor:pointer;padding:0;margin-left:4px}'
    + '.jb-tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}'
    + '.jb-tb{flex:1 1 120px;padding:9px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#d8d8e2;font-size:13px;cursor:pointer;transition:background .15s,transform .15s}'
    + '.jb-tb:hover{background:rgba(255,255,255,.12)}'
    + '.jb-tb:active{transform:scale(.97)}'
    + '.jb-tb.pri{background:linear-gradient(135deg,#6366f1,#8b5cf6);border-color:transparent;color:#fff}'
    + '.jb-pnl{display:none;margin-top:12px;padding:12px 14px;border-radius:14px;background:rgba(6,182,212,.08);border:1px solid rgba(6,182,212,.25)}'
    + '.jb-pnl.open{display:block}'
    + '.jb-pt{font-size:13px;font-weight:700;color:#7ec8e3;margin-bottom:8px}'
    + '.jb-chips{display:flex;flex-wrap:wrap;gap:8px}'
    + '.jb-chip{padding:7px 12px;border-radius:999px;border:1px solid rgba(126,200,227,.35);background:rgba(126,200,227,.12);color:#cfe9f5;font-size:12.5px;cursor:pointer}'
    + '.jb-chip:hover{background:rgba(126,200,227,.26)}'
    + '.jb-ta{width:100%;height:108px;margin-top:8px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(0,0,0,.3);color:#dfe3ea;padding:8px;font-size:12px;line-height:1.5;resize:vertical;outline:0;font-family:Consolas,Menlo,monospace;box-sizing:border-box}'
    + '.jb-cbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}'
    + '.jb-cbtns .jb-tb{flex:1 1 100px;font-size:12px;padding:8px 6px}'
    + '#jxb-toast{position:fixed;left:50%;bottom:12%;transform:translate(-50%,12px);z-index:2147483647;padding:10px 18px;border-radius:999px;background:rgba(20,20,30,.94);color:#e8f6ff;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.4);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}'
    + '#jxb-toast.on{opacity:1;transform:translate(-50%,0)}'
    + '@media(max-width:720px){#jxb-menu{padding:18px 14px 16px;width:96vw}.jb-gd{grid-template-columns:1fr}.jb-nm{font-size:13px}}'
    + '@media(max-width:520px){.jb-tb{flex:1 1 46%;font-size:12px}}';

  var PRESETS = [
    { n: '阅读增强', i: '📖', on: ['gdt', 'wb', 'font', 'round', 'space', 'codeblk', 'tbl', 'zoom', 'lazy', 'smooth'] },
    { n: '夜间护眼', i: '🌙', on: ['gdt', 'wb', 'eye', 'round', 'space', 'zoom', 'lazy'] },
    { n: '极简无扰', i: '🧹', on: ['gdt', 'unlock', 'space', 'noanim'] },
    { n: '看图漫画', i: '🖼', on: ['gdt', 'round', 'zoom', 'lazy', 'hover'] },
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
    var d = el('div', 'jb-arow' + (cls ? ' ' + cls : ''));
    var l = el('label', null, label);
    if (ctrl.id) l.htmlFor = ctrl.id;
    d.append(l, ctrl);
    return d;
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
      mkRow('DNS 预解析 / 异步解码', c4), mkRow('悬停延时 (ms)', n1), mkRow('排除关键词（一行一个）', ta, 'col')
    );
    var acts = el('div', 'jb-btns');
    var sv = el('button', 'jb-save', '保存并生效');
    sv.type = 'button';
    sv.addEventListener('click', function () {
      ACCEL.set({
        allow_external: c1.checked, allow_query: c2.checked, animation: c3.checked,
        hints: c4.checked, delay_hover: n1.value, exclude_keyword: ta.value
      });
      flush();
      ACCEL.stop();
      accelSync();
      toast('加速设置已生效');
    });
    acts.appendChild(sv);
    p.appendChild(acts);
    p.appendChild(el('div', 'jb-note', '修改后立即生效，会重新初始化预加载（无需刷新页面）'));
    return p;
  }

  function buildAdPanel() {
    var p = el('div', 'jb-acc' + (adOpen ? ' open' : ''), null, 'jxb-panel-autodark');
    var t1 = el('input'); t1.type = 'time'; t1.id = 'jb-i-ads'; t1.value = cfg.autoDarkStart;
    var t2 = el('input'); t2.type = 'time'; t2.id = 'jb-i-ade'; t2.value = cfg.autoDarkEnd;
    var c = el('input'); c.type = 'checkbox'; c.id = 'jb-i-adf'; c.checked = cfg.autoDarkFollowSystem !== false;
    p.append(mkRow('开始时间', t1), mkRow('结束时间', t2), mkRow('跟随系统深色', c));
    var acts = el('div', 'jb-btns');
    var sv = el('button', 'jb-save', '保存并生效');
    sv.type = 'button';
    sv.addEventListener('click', function () {
      var st = normHM(t1.value, '19:00'), en = normHM(t2.value, '07:00');
      if (st === en) { toast('开始与结束时间不能相同'); return; }
      cfg.autoDarkStart = st;
      cfg.autoDarkEnd = en;
      cfg.autoDarkFollowSystem = c.checked;
      save();
      flush();
      adApply();
      adSchedule();
      toast('自动深色时间已保存');
    });
    acts.appendChild(sv);
    p.appendChild(acts);
    p.appendChild(el('div', 'jb-note', '支持跨天（如 22:00 → 07:00），修改后立即按新时段判定'));
    return p;
  }

  function buildPresetPanel() {
    var p = el('div', 'jb-pnl' + (preOpen ? ' open' : ''), null, 'jxb-preset-panel');
    p.appendChild(el('div', 'jb-pt', '预设方案（一键套用到全局）'));
    var list = el('div', 'jb-chips');
    for (var q = 0; q < PRESETS.length; q++) {
      (function (ps) {
        var chip = el('button', 'jb-chip', ps.i + ' ' + ps.n);
        chip.type = 'button';
        chip.addEventListener('click', function () { applyPreset(ps); });
        list.appendChild(chip);
      })(PRESETS[q]);
    }
    p.appendChild(list);
    p.appendChild(el('div', 'jb-note', '预设只写全局开关；本页单独设置过（蓝色开关）的项仍以本页为准，可点「重置本页」清除'));
    return p;
  }

  function applyPreset(ps) {
    cfg.global.master = ps.master !== false;
    for (var q = 0; q < KEYS.length; q++) cfg.global[KEYS[q]] = ps.on.indexOf(KEYS[q]) !== -1;
    rebuild();
    save();
    flush();
    syncAll();
    updateRows();
    toast('已套用预设：' + ps.n);
  }

  function exportCfg() {
    return JSON.stringify({
      __jxb: 1, version: VER, exportedAt: new Date().toISOString(),
      global: cfg.global, pages: cfg.pages, eyeColor: cfg.eyeColor,
      autoDarkStart: cfg.autoDarkStart, autoDarkEnd: cfg.autoDarkEnd, autoDarkFollowSystem: cfg.autoDarkFollowSystem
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
    if (typeof obj.autoDarkStart === 'string') cfg.autoDarkStart = normHM(obj.autoDarkStart, cfg.autoDarkStart);
    if (typeof obj.autoDarkEnd === 'string') cfg.autoDarkEnd = normHM(obj.autoDarkEnd, cfg.autoDarkEnd);
    if (typeof obj.autoDarkFollowSystem === 'boolean') cfg.autoDarkFollowSystem = obj.autoDarkFollowSystem;
    var onList = VIS.filter(function (x) { return cfg.global[x] !== false; });
    for (q = 1; q < onList.length; q++) cfg.global[onList[q]] = false;
    rebuild();
    eyeVar();
    save();
    flush();
    syncAll();
    updateRows();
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
  function updateRow(kk) {
    if (!menuEl || !rows) return;
    var r = rows[kk];
    if (!r) return;
    var mo = cMaster;
    r.r.classList.toggle('off', !mo);
    r.d.classList.toggle('on', on(kk));
    var gv = cfg.global[kk] !== false;
    var pg = pageOv();
    var pv = pg[kk] !== undefined ? pg[kk] : gv;
    r.g.classList.toggle('on', gv);
    r.p.classList.toggle('on', pv);
    r.g.disabled = !mo;
    r.p.disabled = !mo;
    if (mo) { r.g.removeAttribute('title'); r.p.removeAttribute('title'); }
    else { r.g.title = '总开关已关闭，此开关暂不生效'; r.p.title = '总开关已关闭，此开关暂不生效'; }
  }
  function updateRows() {
    if (!menuEl) return;
    updateMaster();
    for (var q = 0; q < KEYS.length; q++) updateRow(KEYS[q]);
  }

  function onMenuClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var ecb = t.closest('.jb-ecb');
    if (ecb) { e.stopPropagation(); eyePicker(ecb); return; }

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
      if (type === 'g') {
        var nv = !(cfg.global[key] !== false);
        cfg.global[key] = nv;
        if (nv && vis) enforceVis(key);
        rebuild(); save(); flush();
      } else {
        var cur = pageOv()[key] !== undefined ? pageOv()[key] : (cfg.global[key] !== false);
        setPg(key, !cur);
        if (!cur && vis) enforceVis(key);
        flush();
      }
      var nowOn = on(key);
      if (vis) syncAll(); else syncOne(key);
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
        else adOpen = open;
      }
      e.stopPropagation();
    }
  }

  function eyePicker(anchor) {
    closeEye();
    pickOn(true);
    var pop = el('div', null, null, 'jxb-eye-pop');
    eyePop = pop;
    var r = anchor.getBoundingClientRect();
    var left = r.left, top = r.bottom + 6;
    if (left + 220 > W.innerWidth - 8) left = W.innerWidth - 228;
    if (top + 170 > W.innerHeight - 8) top = r.top - 176;
    pop.style.left = Math.max(8, left) + 'px';
    pop.style.top = Math.max(8, top) + 'px';

    var row = el('div', 'r');
    var input = el('input');
    input.type = 'color';
    input.value = cfg.eyeColor || EYE_DEF;
    input.addEventListener('input', function () { setEye(input.value, false); });
    input.addEventListener('change', function () { setEye(input.value, true); });
    row.append(el('span', null, '护眼色'), input);
    pop.appendChild(row);
    pop.appendChild(el('div', 'h', '已隐藏遮罩，可直接使用取色器吸取网页颜色；点击“完成”或外部区域结束'));

    var acts = el('div', 'jb-btns');
    var rst = el('button', 'jb-reset', '恢复默认');
    rst.type = 'button';
    rst.style.cssText = 'flex:0 0 auto;padding:8px 12px;font-size:12px';
    rst.addEventListener('click', function () { input.value = EYE_DEF; setEye(EYE_DEF, true); });
    var ok = el('button', 'jb-save', '完成');
    ok.type = 'button';
    ok.addEventListener('click', function () { setEye(input.value, true); closeEye(); });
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
  function setEye(color, now) {
    cfg.eyeColor = color || EYE_DEF;
    eyeVar();
    save();
    if (now) flush();
    if (eyeBtn) eyeBtn.style.background = cfg.eyeColor;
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
  function closeMenu() {
    var ov = menuEl || D.getElementById('jxb-ov');
    if (!ov) return;
    closeEye();
    pickOn(false);
    ov.remove();
    if (uiOpen > 0) uiOpen--;
    menuEl = null;
    rows = null; mG = null; mP = null; eyeBtn = null;
    unlockScroll();
    detachEsc();
    popFilter();
  }

  function buildMenu(menu) {
    var f = D.createDocumentFragment();
    var h2 = el('h2');
    h2.innerHTML = '<span class="jb-em">✨</span> 美化控制面板 <span class="jb-em">✨</span>';
    f.appendChild(h2);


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

    var grid = el('div', 'jb-gd');
    var lastG = -1, ov = pageOv();
    rows = Object.create(null);
    for (var q = 0; q < KEYS.length; q++) {
      var key = KEYS[q], ft = F[key], gi = GIDX[key];
      if (gi !== lastG) { lastG = gi; grid.appendChild(el('div', 'jb-gt', GROUPS[gi].n)); }

      var row = el('div', 'jb-row' + (cMaster ? '' : ' off'));
      if (key === 'accel' || key === 'autodark') row.dataset.panel = key;

      var nm = el('div', 'jb-nm');
      nm.title = ft.t || ft.n;
      var dot = el('span', 'jb-dot' + (on(key) ? ' on' : ''));
      nm.appendChild(dot);
      nm.appendChild(D.createTextNode(ft.n));
      if (key === 'eye') {
        var cb = el('button', 'jb-ecb');
        eyeBtn = cb;
        cb.type = 'button';
        cb.style.background = cfg.eyeColor || EYE_DEF;
        cb.title = '选择护眼色（浏览器原生取色器）';
        nm.appendChild(cb);
      }
      row.appendChild(nm);

      var sw = el('div', 'jb-sw');
      var gT = mkTg('', cfg.global[key] !== false, 'g', key, !cMaster);
      var pv = ov[key] !== undefined ? ov[key] : (cfg.global[key] !== false);
      var pT = mkTg('pg', pv, 'p', key, !cMaster);
      sw.append(el('span', 'jb-lb', '全局'), gT, el('span', 'jb-lb', '本页'), pT);
      row.appendChild(sw);
      grid.appendChild(row);
      rows[key] = { r: row, d: dot, g: gT, p: pT };

      if (key === 'accel') grid.appendChild(buildAccPanel());
      else if (key === 'autodark') grid.appendChild(buildAdPanel());
    }
    f.appendChild(grid);

    var tools = el('div', 'jb-tools');
    var bPre = el('button', 'jb-tb', '🎚 预设方案');
    var bCfg = el('button', 'jb-tb', '📦 配置导入导出');
    var bRst = el('button', 'jb-tb', '↺ 重置本页');
    var bRld = el('button', 'jb-tb', '🔄 强制刷新');
    var bCls = el('button', 'jb-tb pri', '✔ 关闭菜单');
    [bPre, bCfg, bRst, bRld, bCls].forEach(function (b) { b.type = 'button'; });
    tools.append(bPre, bCfg, bRst, bRld, bCls);
    f.appendChild(tools);

    var prePanel = buildPresetPanel();
    var cfgPanel = buildCfgPanel();
    f.append(prePanel, cfgPanel);

    bPre.addEventListener('click', function () {
      cfgPanel.classList.remove('open'); cfgOpen = false;
      preOpen = !preOpen;
      prePanel.classList.toggle('open', preOpen);
    });
    bCfg.addEventListener('click', function () {
      prePanel.classList.remove('open'); preOpen = false;
      cfgOpen = !cfgOpen;
      cfgPanel.classList.toggle('open', cfgOpen);
    });
    bRst.addEventListener('click', function () {
      if (cfg.pages[HOST]) {
        delete cfg.pages[HOST];
        rebuild(); save(); flush();
        syncAll(); updateRows();
        toast('已重置本页设置');
      } else toast('本页没有单独设置');
    });
    bRld.addEventListener('click', function () {
      flush();
      toast('正在刷新页面…');
      setTimeout(function () { try { W.location.reload(); } catch {} }, 260);
    });
    bCls.addEventListener('click', closeMenu);
    menu.appendChild(f);
  }

  function openMenu() {
    if (menuEl || D.getElementById('jxb-ov')) { closeMenu(); return; }
    ensureMenuCss();
    pushFilter(); lockScroll();
    escFn = function (e) { if (e.key === 'Escape') { if (eyePop) closeEye(); else closeMenu(); } };
    D.addEventListener('keydown', escFn, true);

    var ov = el('div', null, null, 'jxb-ov');
    menuEl = ov;
    ov.addEventListener('click', function (e) { if (e.target === ov) closeMenu(); else onMenuClick(e); });
    var menu = el('div', null, null, 'jxb-menu');
    buildMenu(menu);
    ov.appendChild(menu);
    mountEl().appendChild(ov);
    uiOpen++;
  }

  function boot() {
    var mark = docEl();
    if (mark && !mark.hasAttribute('data-jxb-wb')) { try { mark.setAttribute('data-jxb-wb', ''); } catch {} }
    eyeVar();
    applyCss();
    barSync();
    bgSync();
    dkSync();
    lazySync();
    moSync();
    cpSync();
    ulSync();
    zSync();
    adSync();
    accelSync();
    if (D.readyState === 'loading') {
      once(D, 'DOMContentLoaded', function () {
        var head = headEl();
        if (!head) return;
        var list = D.querySelectorAll('style[id^="jxb-"]');
        for (var q = 0; q < list.length; q++) if (list[q].parentNode !== head) head.appendChild(list[q]);
        watchHead();
        keepLast();
        fSweep(true);
      });
    }
    watchHead();
    if (D.readyState !== 'loading') fSweep(true);
    try {
      if (mark) {
        var dmo = new MutationObserver(function () {
          if (headEl() && bodyEl()) { try { dmo.disconnect(); } catch {} }
          watchHead();
        });
        dmo.observe(mark, { childList: true });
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