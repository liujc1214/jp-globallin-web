/*
 * WORKS 案例渲染脚本（works-cases-render.js）
 * ============================================================================
 * 【本文件负责什么】
 *   读取 works-cases-data.js，把案例截图、标题、标签和「詳しく見る」蓝色按钮
 *   渲染到 works.html 的 1280px 画布里。
 *
 * 【增删改案例】
 *   只需编辑 assets/js/works-cases-data.js：
 *   - WORKS_BIZ_CASES：业务软件案例（对应 #works-biz-cases）
 *   - WORKS_WEB_CASES：Web 网站案例（对应 #works-web-cases）
 *   每个案例的 img / titles / tags / button 都是设计稿坐标，改数据即可。
 *   本文件无需改动。
 *
 * 【外观】
 *   样式见 assets/css/works.css 的「案例容器」。
 * ============================================================================
 */
(function () {
  'use strict';

  // HTML 转义，防止数据里的特殊字符破坏结构。
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // 设计稿里标题 / 标签的 y 是「基线」位置，这里换算成绝对定位的 top。
  var BASELINE_RATIO = 0.78;

  /** 生成单个案例的 HTML：截图 + 标题 + 标签 + 按钮。 */
  function renderCase(c) {
    var html = '';
    var img = c.img || {};
    var firstTitle = (c.titles && c.titles[0] && c.titles[0].text) || '';

    // 案例截图。
    html += '<img class="works-case-image" src="' + esc(c.image) + '" alt="' + esc(firstTitle) + 'の事例画像"';
    html += ' style="left:' + (img.x || 0) + 'px;top:' + (img.y || 0) + 'px;width:' + (img.w || 0) + 'px;height:' + (img.h || 0) + 'px;">';

    // 标题（可能有多个）。
    (c.titles || []).forEach(function (t) {
      var top = t.y - t.size * BASELINE_RATIO;
      html += '<span class="works-case-title" style="left:' + t.x + 'px;top:' + top + 'px;font-size:' + t.size + 'px;">' + esc(t.text) + '</span>';
    });

    // 标签胶囊。
    (c.tags || []).forEach(function (t) {
      var top = t.y - (t.size || 12) * BASELINE_RATIO - 5;
      html += '<span class="works-case-tag" style="left:' + t.x + 'px;top:' + top + 'px;">' + esc(t.text) + '</span>';
    });

    // 「詳しく見る」按钮：没配 url 时回退到首页咨询区；外部链接新窗口打开。
    var b = c.button || {};
    var url = b.url || '';
    var href = url ? esc(url) : 'index.html#desktop-contact';
    var target = /^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
    var label = esc(b.text || '詳しく見る');
    html += '<a class="works-case-button" href="' + href + '"' + target + ' aria-label="' + label + '"';
    html += ' style="left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px;">';
    html += '<span>' + label + '</span><span aria-hidden="true">&#128269;</span></a>';
    return html;
  }

  /** 把一组案例渲染进指定容器。 */
  function fill(id, cases) {
    var box = document.getElementById(id);
    if (box && Array.isArray(cases)) box.innerHTML = cases.map(renderCase).join('');
  }

  fill('works-biz-cases', window.WORKS_BIZ_CASES);
  fill('works-web-cases', window.WORKS_WEB_CASES);
})();
