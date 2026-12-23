/*
 * 首页 WORKS 轮播渲染脚本（works-carousel.js）
 * ============================================================================
 * 【本文件负责什么】
 *   读取 works-data.js 里的 WORKS_ITEMS，自动生成首页桌面端的轮播卡片，
 *   并把「一组卡片的宽度」写入 CSS 变量 --works-shift，让滚动动画距离
 *   随案例数量自动变化。
 *
 * 【增删轮播图】
 *   只需编辑 assets/js/works-data.js 的 WORKS_ITEMS 数组：
 *   - 增加：复制一个对象，改 image / name / tags / link；
 *   - 删除：删掉对应对象。
 *   保存刷新即可，桌面端与手机端同步更新，本文件无需改动。
 *
 * 【外观】
 *   卡片样式（宽 286px、图片区 286×354、标签胶囊）见 assets/css/style.css
 *   的「5. 桌面端首页 WORKS 自动轮播」。卡片下方的公司名与标签是独立 HTML，
 *   不烘焙在图片里，改文字只改 works-data.js 的 name / tags。
 * ============================================================================
 */
(function () {
  'use strict';

  var items = Array.isArray(window.WORKS_ITEMS) ? window.WORKS_ITEMS : [];
  if (!items.length) return;

  // 桌面卡片宽度与间距，需与 style.css 的 .desktop-work-card / gap 保持一致。
  var DESKTOP_CARD_W = 286;
  var DESKTOP_GAP = 20;

  var track = document.querySelector('.desktop-works-track');
  if (!track) return;   // 非首页（或未放置轮播容器）时安全跳过

  /** HTML 转义，防止数据里的特殊字符破坏结构。 */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /** 卡片链接：优先用数据里的 link，没有则回退到图片文件本身。 */
  function itemHref(item) {
    return esc(item.link || item.image);
  }

  function tagsHTML(tags) {
    return (tags || []).map(function (tag) {
      return '<span>' + esc(tag) + '</span>';
    }).join('');
  }

  /**
   * 生成一张卡片。
   * @param {Object}  item   案例数据
   * @param {boolean} clone  是否为「克隆组」里的卡片（对屏幕阅读器隐藏，且不可聚焦）
   */
  function desktopCard(item, clone) {
    var aria = clone
      ? ' tabindex="-1" aria-hidden="true"'
      : ' aria-label="' + esc(item.name) + 'の事例画像"';
    var imgAlt = clone ? '' : esc(item.name + ' の事例画像');
    return '' +
      '<a class="desktop-work-card" href="' + itemHref(item) + '"' + aria + '>' +
        '<span class="desktop-work-image"><img src="' + esc(item.image) + '" alt="' + imgAlt + '"></span>' +
        '<span class="desktop-work-info">' +
          '<span class="desktop-work-name">' + esc(item.name) + '</span>' +
          '<span class="desktop-work-tags">' + tagsHTML(item.tags) + '</span>' +
        '</span>' +
      '</a>';
  }

  // 渲染三组相同卡片实现无缝循环：
  // 第一组可交互，后两组为克隆（aria-hidden），仅用于视觉衔接。
  var groupA = '<div class="desktop-works-group">' +
    items.map(function (i) { return desktopCard(i, false); }).join('') + '</div>';
  var groupB = '<div class="desktop-works-group" aria-hidden="true">' +
    items.map(function (i) { return desktopCard(i, true); }).join('') + '</div>';
  var groupC = '<div class="desktop-works-group" aria-hidden="true">' +
    items.map(function (i) { return desktopCard(i, true); }).join('') + '</div>';
  track.innerHTML = groupA + groupB + groupC;

  // 滚动距离 = 卡片数 × (卡片宽 + 间距)，写入 CSS 变量供 @keyframes 使用。
  var groupWidth = items.length * (DESKTOP_CARD_W + DESKTOP_GAP);
  document.documentElement.style.setProperty('--works-shift', groupWidth + 'px');
})();
