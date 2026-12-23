/*
 * FAQ 渲染脚本（faq-render.js）
 * ============================================================================
 * 【本文件负责什么】
 *   读取 faq-data.js，在 #faq-app 容器里生成「分类 TAB 栏 + 每个分类一个问答版面」，
 *   并处理 TAB 点击切换（切换的是整个版面，不是滚动定位）。
 *   页面高度由内容自然撑开，CONTACT 区与页尾自动跟随在下方。
 *
 * 【增删改问答】
 *   只需编辑 assets/js/faq-data.js：
 *   - FAQ_CATEGORIES：分类名称与顺序（同时决定 TAB 数量与位置）；
 *   - FAQ_ITEMS：问答数组，每项含 category / q / a。
 *   本文件无需改动。注意 TAB 的横向位置由下方 TAB_X 数组按分类序号决定，
 *   若分类数量超过 3 个，需要同步补充 TAB_X。
 *
 * 【外观】
 *   样式见 assets/css/faq.css 的「4. 问答区」。
 * ============================================================================
 */
(function () {
  'use strict';

  var app = document.getElementById('faq-app');
  var categories = window.FAQ_CATEGORIES || [];
  var items = Array.isArray(window.FAQ_ITEMS) ? window.FAQ_ITEMS : [];
  if (!app || !items.length) return;

  // HTML 转义，防止数据里的特殊字符破坏结构。
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // 三个分类 TAB 的横向位置（1280px 画布坐标），与设计稿一致。
  var TAB_X = [279, 527, 775];

  /** 生成 TAB 栏与各分类版面，写入 #faq-app。 */
  function render() {
    var html = '';
    // 分类按钮栏：始终固定在问答区顶部。
    html += '<div class="faq-tab-bar">';
    categories.forEach(function (cat, i) {
      var active = i === 0 ? ' faq-active' : '';
      html += '<button type="button" class="faq-tab' + active + '" data-index="' + i + '" style="left:' + TAB_X[i] + 'px;top:25px;">' +
        '<span class="faq-tab-label">' + esc(cat) + '</span>' +
        '<span class="faq-tab-caret">' + (i === 0 ? '⌄' : '⌃') + '</span></button>';
    });
    html += '</div>';

    // 每个分类一个独立版面，问答卡片紧凑排列；默认只显示第一个分类。
    categories.forEach(function (cat, ci) {
      var group = items.filter(function (it) { return it.category === cat; });
      html += '<div class="faq-content' + (ci === 0 ? ' show' : '') + '" data-index="' + ci + '">';
      group.forEach(function (item) {
        html += '<article class="faq-card">' +
          '<div class="faq-q">' +
            '<span class="faq-badge q">Q</span>' +
            '<span class="faq-q-text">' + esc(item.q || '') + '</span>' +
          '</div>' +
          '<div class="faq-a">' +
            '<span class="faq-badge a">A</span>' +
            '<span class="faq-a-text">' + esc(item.a || '') + '</span>' +
          '</div>' +
        '</article>';
      });
      html += '</div>';
    });
    app.innerHTML = html;
  }

  render();

  // 点击分类按钮：切换到对应版面，并同步 TAB 选中态与箭头方向。
  app.addEventListener('click', function (event) {
    var tab = event.target.closest('.faq-tab');
    if (!tab) return;
    var index = Number(tab.getAttribute('data-index'));
    app.querySelectorAll('.faq-tab').forEach(function (t, i) {
      var active = i === index;
      t.classList.toggle('faq-active', active);
      t.querySelector('.faq-tab-caret').textContent = active ? '⌄' : '⌃';
    });
    app.querySelectorAll('.faq-content').forEach(function (panel, i) {
      panel.classList.toggle('show', i === index);
    });
  });
})();
