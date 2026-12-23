/*
 * 手机端设计稿视图脚本（mobile-design.js）
 * ============================================================================
 * 【本文件负责什么】
 *   在 ≤850px 的手机视口下，把 750px 宽的设计稿视图（.mobile-design）变成可交互页面：
 *     1. 画布等比缩放 + 文字宽度校准（保证与设计稿一致的居中与字宽）；
 *     2. 页尾导航文字 → 可点击链接；
 *     3. 全站导航浮层（按设计稿 p4 样式）+ 每页顶部 MENU 按钮 / 电话热区；
 *     4. FAQ 页分类 TAB 切换；
 *     5. CONTACT 页真实可输入表单（与桌面端字段一致）；
 *     6. COMPANY 页谷歌地图（iframe + 静态图兜底）；
 *     7. 设计稿按钮 → 可点击链接（首页 / WORKS / 其它页面）；
 *     8. 首页 WORKS 案例横向轮播；
 *     9. 页尾青色「返回顶部」按钮。
 *
 * 【本文件不负责什么】
 *   - 外观样式 → assets/css/mobile-design.css
 *   - 桌面端（>850px）的一切交互 → 其它脚本
 *
 * 【加载前提】
 *   页面必须存在 .mobile-design 容器，否则脚本直接退出（桌面端页面安全跳过）。
 *
 * 【页面判断方式】
 *   用 location.pathname 判断当前页（index / works / faq / contact / company）。
 *   新增页面若需要同类增强，请在这里加对应分支。
 * ============================================================================
 */
(function () {
  'use strict';

  var BASE_W = 750;                                  // 设计稿基准宽度
  var PHONE = '08015823158';                         // 站内统一电话
  var view = document.querySelector('.mobile-design');
  if (!view) return;

  var pages = view.querySelectorAll('.m-page');       // 设计稿的所有版面
  var isPage = function (name) { return location.pathname.indexOf(name) !== -1; };

  /** 当前页面里「不含通用页尾」的内容版面。 */
  function contentPages() {
    var list = [];
    pages.forEach(function (pg) {
      if (!pg.classList.contains('m-footer-common')) list.push(pg);
    });
    return list;
  }

  /** 当前页面类型：优先匹配更具体的名字，避免 plan.html 被 index 误伤。 */
  function pageKey() {
    var order = ['contact', 'company', 'works', 'faq', 'plan', 'index'];
    for (var i = 0; i < order.length; i++) if (isPage(order[i])) return order[i];
    return '';
  }

  /* ========================================================================
     1. 等比缩放 + 文字宽度校准
     ======================================================================== */

  /**
   * 用 scaleX 把文字宽度校准到设计稿宽度。
   * 只有文字内容仍与 data-original-text 一致时才校准；
   * 一旦有人改了文字，就恢复自然宽度，避免新文案被硬压成旧文案的长度。
   */
  function fitText() {
    pages.forEach(function (pg) {
      pg.querySelectorAll('.m-text[data-width]').forEach(function (el) {
        var original = el.getAttribute('data-original-text');
        var target = parseFloat(el.getAttribute('data-width'));
        if (!isFinite(target) || target <= 0 || el.textContent !== original) {
          el.style.transform = 'none';
          return;
        }
        var natural = el.offsetWidth;
        if (natural > 0) el.style.transform = 'scaleX(' + (target / natural) + ')';
      });
    });
  }

  /** 按屏宽等比缩放每个版面；版面高度（data-h）随之收缩，避免出现空白或裁切。 */
  function apply() {
    var avail = document.documentElement.clientWidth || window.innerWidth || BASE_W;
    var scale = Math.min(1, avail / BASE_W);
    pages.forEach(function (pg) {
      var h = parseFloat(pg.getAttribute('data-h'));
      if (!isFinite(h) || h <= 0) return;
      pg.style.transform = 'scale(' + scale + ')';
      pg.style.width = BASE_W + 'px';
      pg.style.height = (h * scale) + 'px';
    });
  }

  function refresh() { apply(); fitText(); }

  // 首次执行；窗口尺寸变化、图片 / 字体加载完成后再重算几次，确保最终状态正确。
  refresh();
  window.addEventListener('resize', refresh);
  window.addEventListener('load', refresh);
  [100, 300, 600, 1000].forEach(function (d) { setTimeout(refresh, d); });

  /* ========================================================================
     2. 页尾导航文字 → 可点击链接
     ======================================================================== */
  var FOOTER_LINKS = {
    'ホーム': 'index.html',
    '会社案内': 'company.html',
    '会社の強み': 'about.html',
    'よくある質問': 'faq.html',
    'サービス内容': 'service.html',
    'お問い合わせ': 'contact.html',
    '開発実績': 'works.html',
    // 隐私政策正文位于会社案内页（company.html）的「プライバシーポリシー」章节。
    'プライバシーポリシー': 'company.html#desktop-privacy'
  };

  pages.forEach(function (pg) {
    pg.querySelectorAll('.m-text[data-original-text]').forEach(function (el) {
      var key = el.getAttribute('data-original-text');
      if (!FOOTER_LINKS[key] || el.tagName === 'A') return;
      // 只转换页尾的白色导航文字；正文里同名的深色文字不处理。
      var color = el.style.color.replace(/\s/g, '').toLowerCase();
      if (color !== 'rgb(255,255,255)' && color !== '#ffffff') return;

      var a = document.createElement('a');
      a.className = 'm-text m-text-link';
      a.href = FOOTER_LINKS[key];
      a.textContent = el.textContent;
      // 复制除 class 外的全部属性（坐标、字号、data-width 等），保持外观不变。
      Array.prototype.forEach.call(el.attributes, function (attr) {
        if (attr.name !== 'class') a.setAttribute(attr.name, attr.value);
      });
      el.parentNode.replaceChild(a, el);
    });
  });
  fitText();

  /* ========================================================================
     3. 全站导航浮层（按设计稿 p4 样式）
     ======================================================================== */
  var NAV_ITEMS = [
    ['index.html', 'ホーム'],
    ['about.html', '会社の強み'],
    ['service.html', 'サービス内容'],
    ['works.html', '開発実績'],
    ['company.html', '会社案内'],
    ['faq.html', 'よくある質問'],
    // 隐私政策正文位于会社案内页（company.html）的「プライバシーポリシー」章节。
    ['company.html#desktop-privacy', 'プライバシーポリシー']
  ];

  var nav = document.createElement('nav');
  nav.className = 'md-nav';
  nav.setAttribute('aria-label', 'モバイルナビゲーション');

  var navHead = document.createElement('div');
  navHead.className = 'md-nav-head';
  navHead.innerHTML =
    '<span class="md-nav-brand">Global Lin</span>' +
    '<button type="button" class="md-close" aria-label="閉じる">' +
    '<span class="md-x">×</span><small>CLOSE</small></button>';
  nav.appendChild(navHead);

  var navList = document.createElement('div');
  navList.className = 'md-nav-list';
  NAV_ITEMS.forEach(function (item) {
    var a = document.createElement('a');
    a.href = item[0];
    a.textContent = item[1];
    navList.appendChild(a);
  });
  nav.appendChild(navList);

  var navFoot = document.createElement('div');
  navFoot.className = 'md-nav-foot';
  navFoot.innerHTML =
    '<a class="md-contact" href="contact.html">お問い合わせ</a>' +
    '<p class="md-tel-label">お電話でのお問い合わせ</p>' +
    '<a class="md-tel" href="tel:' + PHONE + '">080-1582-3158</a>' +
    '<p class="md-tel-note">電話受付：平日 9:00 ～ 18:00</p>';
  nav.appendChild(navFoot);
  document.body.appendChild(nav);

  function openNav() { nav.classList.add('open'); }
  function closeNav() { nav.classList.remove('open'); }

  nav.querySelector('.md-close').addEventListener('click', closeNav);
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* ========================================================================
     4. FAQ 页：分类 TAB 切换
     ------------------------------------------------------------------------
     设计稿把三个分类画成了三页（p23 / p24 / p25）：
       - 第 1 页 = 头部（品牌 / MENU / FAQ 标题）+ 介绍 + TAB + 「WEB サイト」问答；
       - 第 2、3 页 = 只有 TAB + 各自的问答，没有头部和介绍。
     直接整页切换的话，点第 2、3 个 TAB 时页首菜单和介绍会消失，
     所以这里把第 1 页的头部区「搬」到第 2、3 页顶部，并把这三页的内容整体下移，
     让三页的 TAB 落在同一条水平线上，切换时头部与介绍保持不动。

     通用页尾（.m-footer-common）始终显示，不参与切换。
     ======================================================================== */
  if (pageKey() === 'faq') {
    var faqPages = contentPages();
    var FAQ_CATS = ['WEB サイト', 'アプリ開発', '業務システム開発'];

    if (faqPages.length >= 3) {
      var firstPage = faqPages[0];
      var firstLayer = firstPage.querySelector('.m-text-layer');
      var firstBg = firstPage.querySelector('.m-bg');

      // ---- 4a. 计算需要下移的距离：让各页 TAB 对齐到第 1 页 TAB 的位置 ----
      function tabTop(pg) {
        var el = pg.querySelector('.m-text[data-original-text="WEB サイト"]');
        return el ? parseFloat(el.style.top) : NaN;
      }
      var tabY1 = tabTop(firstPage);
      var shift = 0;
      if (isFinite(tabY1)) {
        for (var pi = 1; pi < faqPages.length; pi++) {
          var ty = tabTop(faqPages[pi]);
          if (isFinite(ty)) { shift = tabY1 - ty; break; }
        }
      }

      // ---- 4b. 给第 2、3 页补上头部区（背景 + 文字 + MENU / 电话热区）----
      if (shift > 0 && firstLayer && firstBg) {
        // 头部区 = 第 1 页里位于 TAB 上方的全部文字（品牌、标题、介绍）。
        var headEls = Array.prototype.filter.call(
          firstLayer.querySelectorAll('.m-text'),
          function (el) { return parseFloat(el.style.top) < shift; }
        );
        // 头部背景：直接复用第 1 页底图的上半段，保证与第 1 页完全一致。
        var bgStyle = getComputedStyle(firstBg);
        var bgW = parseFloat(bgStyle.width) || 750;
        var bgH = parseFloat(bgStyle.height) || parseFloat(firstPage.getAttribute('data-h')) || 0;

        faqPages.slice(1).forEach(function (pg) {
          // 头部层：独立于本页原有内容，不随内容一起下移。
          var head = document.createElement('div');
          head.className = 'm-faq-head';
          head.style.cssText =
            'position:absolute;z-index:2;left:0;top:0;width:750px;height:' + shift + 'px;' +
            'background:url(' + firstBg.getAttribute('src') + ') 0 0/' + bgW + 'px ' + bgH + 'px no-repeat;';

          // 头部文字：克隆第 1 页的对应元素（坐标保持原值，无需再偏移）。
          headEls.forEach(function (el) {
            var clone = el.cloneNode(true);
            clone.removeAttribute('data-faq-tab');
            head.appendChild(clone);
          });

          // 头部同样需要 MENU 按钮与电话热区（与第 1 页保持一致）。
          var menuText = head.querySelector('.m-text[data-original-text="MENU"]');
          if (menuText) {
            var menuBtn = document.createElement('button');
            menuBtn.type = 'button';
            menuBtn.className = 'md-menu-btn';
            menuBtn.setAttribute('aria-label', 'メニューを開く');
            menuBtn.style.cssText = 'position:absolute;z-index:8;left:' + (parseFloat(menuText.style.left) - 26) +
              'px;top:' + (parseFloat(menuText.style.top) - 60) + 'px;width:100px;height:96px;border:0;background:transparent;cursor:pointer;';
            menuBtn.addEventListener('click', function (e) { e.stopPropagation(); openNav(); });
            head.appendChild(menuBtn);
          }
          var tel = document.createElement('a');
          tel.className = 'md-phone-hotspot';
          tel.href = 'tel:' + PHONE;
          tel.setAttribute('aria-label', '電話 080-1582-3158');
          tel.style.cssText = 'left:648px;top:14px;width:58px;height:58px;';
          head.appendChild(tel);

          pg.insertBefore(head, pg.firstChild);

          // 本页原有内容整体下移 shift，让 TAB 与第 1 页对齐。
          pg.querySelectorAll(':scope > .m-bg, :scope > .m-img, :scope > .m-text-layer').forEach(function (el) {
            el.style.transform = 'translateY(' + shift + 'px)';
          });

          // 页面高度同步增加（apply() 依据 data-h 计算缩放后的高度）。
          var newH = parseFloat(pg.getAttribute('data-h')) + shift;
          pg.setAttribute('data-h', String(newH));
          pg.style.height = newH + 'px';

          // 标记：第 9 节不再给本页重复添加 MENU 按钮 / 电话热区。
          pg.classList.add('m-faq-shifted');
        });
      }

      function selectFaq(index) {
        faqPages.forEach(function (pg, i) { pg.style.display = (i === index) ? '' : 'none'; });
        // 同步所有分类 TAB 的选中态（样式由 CSS 的 .faq-tab-active 控制）。
        view.querySelectorAll('.m-text[data-faq-tab]').forEach(function (el) {
          var on = el.getAttribute('data-faq-tab') === String(index);
          el.classList.toggle('faq-tab-active', on);
          el.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        // 隐藏的版面无法测量字宽，切换显示后需要重新校准一次。
        apply();
        fitText();
      }

      // 给设计稿自带的分类文字绑定点击（用字号 22px 区分 TAB 与正文里的同名词）。
      view.querySelectorAll('.m-text').forEach(function (el) {
        var idx = FAQ_CATS.indexOf(el.getAttribute('data-original-text'));
        if (idx < 0 || el.style.fontSize !== '22px') return;
        el.setAttribute('data-faq-tab', String(idx));
        el.setAttribute('role', 'tab');
        el.style.cursor = 'pointer';
        el.addEventListener('click', function (e) { e.stopPropagation(); selectFaq(idx); });
      });

      selectFaq(0);
    }
  }

  /* ========================================================================
     5. CONTACT 页：真实可输入表单
     ------------------------------------------------------------------------
     设计稿 p26 只有输入框图形与占位文字，这里叠加真实 input / textarea，
     字段名与桌面端一致，提交逻辑复用 contact-form.js。
     ======================================================================== */
  if (pageKey() === 'contact') {
    // 设计稿 p26 没有顶部导航，补一个与其它页一致的固定头部。
    var chead = document.createElement('header');
    chead.className = 'md-contact-header';
    chead.innerHTML =
      '<a class="md-ch-brand" href="index.html">Global Lin</a>' +
      '<a class="md-ch-phone" href="tel:' + PHONE + '" aria-label="電話">' +
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M6.6 10.8c1.1 2.2 2.9 4 5.1 5.1l1.7-1.7c.2-.2.5-.3.8-.2 1 .3 2 .5 3.1.5.4 0 .7.3.7.7v3.3c0 .4-.3.7-.7.7C9.6 19.2 4.8 14.4 4.6 8.4c0-.4.3-.7.7-.7h3.3c.4 0 .7.3.7.7 0 1 .2 2.1.5 3.1.1.3 0 .6-.2.8l-2 1.5z"/></svg></a>' +
      '<button class="md-ch-menu" type="button" aria-label="メニューを開く" aria-expanded="false">' +
      '<span></span><span></span><span></span><em>MENU</em></button>';
    document.body.insertBefore(chead, document.body.firstChild);
    chead.querySelector('.md-ch-menu').addEventListener('click', function (e) {
      e.stopPropagation();
      openNav();
    });
    // 顶部留出固定头部高度，避免遮挡 CONTACT 标题（背景与头部同色，无缝衔接）。
    view.style.paddingTop = '88px';
    view.style.background = '#e8f6f8';

    var cpage = view.querySelector('.m-page');
    var layer = cpage && cpage.querySelector('.m-text-layer');
    if (layer) {
      // 隐藏设计稿里的占位文字（由真实输入框的 placeholder 取代）。
      ['株式会社〇〇〇〇', '山田　太郎', '〒0000000', '00000000000'].forEach(function (ph) {
        layer.querySelectorAll('.m-text[data-original-text="' + ph + '"]').forEach(function (el) {
          el.style.display = 'none';
        });
      });

      var form = document.createElement('form');
      form.className = 'md-contact-form';
      form.id = 'contact-form-m';
      var desktopContactForm = document.getElementById('contact-form');
      form.setAttribute('data-api-endpoint', desktopContactForm
        ? desktopContactForm.getAttribute('data-api-endpoint') || '/api/contact'
        : '/api/contact');

      // Reuse the removed email-confirmation row for the message field.
      layer.querySelectorAll('.m-text[data-original-text="必須"]').forEach(function (el) {
        var top = parseFloat(el.style.top) || 0;
        if (top >= 1300 && top < 1450) el.textContent = '任意';
        if (top >= 1800 && top < 1840) {
          el.style.left = '299.6px';
          el.style.top = '1586px';
          el.style.background = '#ff5800';
          el.style.borderRadius = '999px';
          el.style.padding = '2px 8px';
          el.style.boxSizing = 'border-box';
        }
      });
      layer.querySelectorAll('.m-text[data-original-text="お問い合せ内容"]').forEach(function (el) {
        el.style.top = '1582.6px';
      });

      // Cover the old confirmation badge embedded in the page artwork. The
      // actual required badge is redrawn beside the message label above.
      var oldConfirmBadge = document.createElement('span');
      oldConfirmBadge.setAttribute('aria-hidden', 'true');
      oldConfirmBadge.style.cssText = 'position:absolute;left:354px;top:1578px;width:58px;height:40px;background:#edf2f6;';
      form.appendChild(oldConfirmBadge);

      // 字段定义：name 与桌面端一致；top 为 750 画布坐标。
      var FIELDS = [
        { name: 'company', top: 416, ph: '株式会社〇〇〇〇' },
        { name: 'name', top: 640, ph: '山田　太郎', required: true },
        { name: 'address', top: 864, ph: '〒0000000' },
        { name: 'address2', top: 964, ph: '住所（番地以降）' },
        { name: 'tel', top: 1189, ph: '00000000000' },
        { name: 'email', top: 1413, ph: 'mail@example.com', type: 'email' }
      ];
      FIELDS.forEach(function (f) {
        var input = document.createElement('input');
        input.type = f.type || 'text';
        input.name = f.name;
        input.placeholder = f.ph;
        if (f.required) input.required = true;
        input.className = 'md-ctl';
        input.style.cssText = 'position:absolute;left:70px;top:' + f.top +
          'px;width:610px;height:84px;padding:0 22px;font-size:28px;box-sizing:border-box;';
        form.appendChild(input);
      });

      var textarea = document.createElement('textarea');
      textarea.name = 'message';
      textarea.placeholder = 'お問い合わせ内容をご入力ください';
      textarea.required = true;
      textarea.className = 'md-ctl';
      textarea.style.cssText = 'position:absolute;left:70px;top:1866px;width:610px;height:260px;padding:20px 22px;font-size:28px;box-sizing:border-box;resize:none;';
      form.appendChild(textarea);

      // 提交按钮：隐藏设计稿按钮文字，用透明真实按钮精确覆盖设计稿橙色底，
      // 避免出现「设计稿按钮 + 真实按钮」两个按钮重影。
      layer.querySelectorAll('.m-text[data-original-text="入力内容を確認する"]').forEach(function (el) {
        el.style.display = 'none';
      });
      var submit = document.createElement('button');
      submit.type = 'submit';
      submit.className = 'md-ctl-submit';
      submit.textContent = '入力内容を確認する';
      submit.style.cssText = 'position:absolute;left:95px;top:2228px;width:560px;height:100px;background:transparent;';
      form.appendChild(submit);

      cpage.appendChild(form);

      // 校验与提交逻辑复用 contact-form.js（脚本顺序变化时由其兜底绑定）。
      if (window.GlobalLinContact) window.GlobalLinContact.bind(form, submit);
    }
  }

  /* ========================================================================
     6. COMPANY 页：真实谷歌地图（参照桌面端）
     ======================================================================== */
  if (pageKey() === 'company') {
    pages.forEach(function (pg) {
      var mapLayer = pg.querySelector('.m-text-layer');
      if (!mapLayer) return;
      var placeholders = mapLayer.querySelectorAll('.m-text[data-original-text="Google マップ"]');
      if (!placeholders.length) return;   // 只在含地图占位文字的版面插入
      placeholders.forEach(function (el) { el.style.display = 'none'; });

      // 静态地图兜底：iframe 未加载 / 无网络时仍显示地图。
      var fallback = document.createElement('img');
      fallback.className = 'md-company-map-fallback';
      fallback.src = 'assets/images/company-map-static.jpg';
      fallback.alt = 'Googleマップ';
      fallback.style.cssText = 'position:absolute;left:70px;top:1910px;width:610px;height:420px;object-fit:cover;';
      pg.appendChild(fallback);

      var map = document.createElement('iframe');
      map.className = 'md-company-map';
      map.title = 'Googleマップ';
      map.src = 'https://www.google.com/maps?q=' + encodeURIComponent('福岡市南区多賀一丁目四番二十五号') + '&output=embed';
      map.style.cssText = 'position:absolute;left:70px;top:1910px;width:610px;height:420px;border:0;';
      map.setAttribute('loading', 'lazy');
      map.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      map.setAttribute('allowfullscreen', '');
      pg.appendChild(map);
    });

    // ---- 6b. 锚点映射：#desktop-privacy → 手机版隐私政策章节 ----
    // 全站「プライバシーポリシー」链接都指向 company.html#desktop-privacy。
    // 该锚点位于 PC 画布内，而手机端隐藏了 PC 画布，浏览器不会滚动到它，
    // 所以这里把同一个锚点映射到手机版设计稿里的「プライバシーポリシー」章节标题。
    // 章节标题字号 44px；页尾导航里的同名链接是 28px，不处理。
    if (location.hash === '#desktop-privacy') {
      var privacyTitle = null;
      view.querySelectorAll('.m-text[data-original-text="プライバシーポリシー"]').forEach(function (el) {
        if (!privacyTitle && el.style.fontSize === '44px') privacyTitle = el;
      });
      if (privacyTitle) {
        // 等版面缩放与字宽校准完成后再滚动，否则位置会偏。
        var scrollToPrivacy = function () { privacyTitle.scrollIntoView({ block: 'start' }); };
        window.addEventListener('load', function () { setTimeout(scrollToPrivacy, 400); });
        setTimeout(scrollToPrivacy, 1200);
      }
    }
  }

  /* ========================================================================
     7. 设计稿按钮 → 可点击链接
     ======================================================================== */

  /** 把一个文字 span 原地替换成同样外观的链接。 */
  function linkify(el, href) {
    if (el.tagName === 'A') return;
    var a = document.createElement('a');
    a.className = el.className;
    a.href = href;
    a.textContent = el.textContent;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    Array.prototype.forEach.call(el.attributes, function (attr) {
      if (attr.name !== 'class') a.setAttribute(attr.name, attr.value);
    });
    el.parentNode.replaceChild(a, el);
  }

  /** 在指定版面按矩形坐标叠加一个透明链接（用于底图里的按钮）。 */
  function overlayLink(pg, rect, href, label, className) {
    var a = document.createElement('a');
    a.className = className;
    a.href = href;
    a.setAttribute('aria-label', label);
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.style.cssText = 'position:absolute;z-index:10;cursor:pointer;left:' + rect[0] + 'px;top:' + rect[1] +
      'px;width:' + (rect[2] - rect[0]) + 'px;height:' + (rect[3] - rect[1]) + 'px;';
    pg.appendChild(a);
  }

  // ---- 7a. 首页：橙色按钮在背景图里，按设计稿坐标叠加透明链接 ----
  if (pageKey() === 'index') {
    var INDEX_BTNS = [
      { pg: 0, rect: [115, 3942, 635, 4042], href: 'service.html', label: '詳しく見る' },
      { pg: 0, rect: [95, 5937, 655, 6037], href: 'contact.html', label: 'お問い合わせ' },
      { pg: 1, rect: [95, 1238, 655, 1338], href: 'about.html', label: '会社の強みを見る' },
      { pg: 1, rect: [95, 2721, 655, 2821], href: 'works.html', label: 'すべての実績を見る' },
      { pg: 2, rect: [95, 5720, 655, 5820], href: 'contact.html', label: 'お問い合わせ' },
      { pg: 2, rect: [95, 5850, 655, 5950], href: 'contact.html', label: 'お願いしたい' }
    ];
    var idxPages = contentPages();
    INDEX_BTNS.forEach(function (b) {
      var pg = idxPages[b.pg];
      if (pg) overlayLink(pg, b.rect, b.href, b.label, 'md-index-btn-link');
    });

    // ---- 7b. 首页 WORKS 案例区：横向轮播（覆盖设计稿里的静态案例图）----
    var worksPage = idxPages[1];
    if (worksPage) {
      var CASES = [
        { img: 'assets/images/case-fukkou.jpg', name: '株式会社 富康 様', tags: ['企業サイト', '障がい者グループホーム'], href: 'https://tomiyasuyu.co.jp/' },
        { img: 'assets/images/case-beladesign.jpg', name: '株式会社belaDESIGN 様', tags: ['企業サイト', 'CAMERICH'], href: 'https://camerich.jp/' },
        { img: 'assets/images/case-kawaga.jpg', name: '川雅株式会社 様', tags: ['企業サイト', 'ペット向けスマートデバイス'], href: 'https://kawaya.co.jp/' },
        { img: 'assets/images/case-furniture.png', name: '家具ブランドサイト', tags: ['企業サイト', 'EC'], href: 'https://camerich.jp/' },
        { img: 'assets/images/case-group-home.png', name: '障がい者グループホーム', tags: ['企業サイト'], href: 'https://tomiyasuyu.co.jp/' }
      ];

      // 遮罩：盖住设计稿里的静态案例图（y1700~2650），避免从轮播卡片间隙露出。
      var mask = document.createElement('div');
      mask.className = 'md-index-carousel-mask';
      mask.style.cssText = 'position:absolute;z-index:4;left:0;top:1700px;width:750px;height:950px;background:#eef3f4;';
      worksPage.appendChild(mask);

      var rail = document.createElement('div');
      rail.className = 'md-index-carousel';
      rail.style.cssText = 'position:absolute;z-index:5;left:0;top:1700px;width:750px;height:950px;';

      var track = document.createElement('div');
      track.className = 'md-index-carousel-track';
      CASES.forEach(function (c) {
        var card = document.createElement('a');
        card.className = 'md-index-carousel-card';
        card.href = c.href;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        var tagHtml = c.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
        card.innerHTML = '<img src="' + c.img + '" alt="' + c.name + 'の事例画像">' +
          '<h3>' + c.name + '</h3><div class="md-ic-tags">' + tagHtml + '</div>';
        track.appendChild(card);
      });
      rail.appendChild(track);
      worksPage.appendChild(rail);

      // ---- 交互控制 ----
      // 卡片宽 460 + 间距 24 = 484，用于按卡片吸附。
      var STEP = 484;
      var paused = false;
      var resumeTimer = null;

      function pauseAuto() {
        paused = true;
        if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; }
      }
      function resumeAutoSoon(delay) {
        if (resumeTimer) clearTimeout(resumeTimer);
        resumeTimer = setTimeout(function () { paused = false; resumeTimer = null; }, delay || 2500);
      }

      // 自动横向滚动；手指触摸 / 鼠标悬停时暂停。
      setInterval(function () {
        if (paused) return;
        var max = rail.scrollWidth - rail.clientWidth;
        rail.scrollLeft = (rail.scrollLeft >= max - 2) ? 0 : rail.scrollLeft + 2;
      }, 30);

      function snapToNearest(dir) {
        var max = rail.scrollWidth - rail.clientWidth;
        var idx = Math.round(rail.scrollLeft / STEP);
        // 只要有明确滑动方向，就至少切换一张卡片，避免小幅滑动被吸附回原位。
        if (dir > 0) idx = Math.max(idx, Math.floor(rail.scrollLeft / STEP) + 1);
        else if (dir < 0) idx = Math.min(idx, Math.ceil(rail.scrollLeft / STEP) - 1);
        var target = Math.max(0, Math.min(idx * STEP, max));
        if (rail.scrollTo) rail.scrollTo({ left: target, behavior: 'smooth' });
        else rail.scrollLeft = target;
      }

      // 触摸滑动：以原生 overflow-x 滚动为主（配合 CSS 的 touch-action:pan-x），
      // 这里只负责暂停自动滚动、记录方向，并在松手后吸附到最近卡片。
      var touchX = null, touchMoved = false, touchDir = 0;
      rail.addEventListener('touchstart', function (e) {
        pauseAuto();
        touchMoved = false; touchDir = 0;
        var t = e.touches && e.touches[0];
        if (t) touchX = t.clientX;
      }, { passive: true });
      rail.addEventListener('touchmove', function (e) {
        if (touchX === null) return;
        var t = e.touches && e.touches[0];
        if (!t) return;
        var dx = t.clientX - touchX;
        if (Math.abs(dx) > 6) { touchMoved = true; touchDir = dx < 0 ? 1 : -1; }
      }, { passive: true });
      rail.addEventListener('touchend', function () {
        if (touchMoved) {
          snapToNearest(touchDir);
          // 滑动结束后短暂拦截 click，避免把拖动误判为点击卡片链接而跳走。
          rail.dataset.swiping = '1';
          setTimeout(function () { rail.dataset.swiping = ''; }, 350);
        }
        touchX = null; touchDir = 0;
        resumeAutoSoon(2500);
      }, { passive: true });
      rail.addEventListener('touchcancel', function () {
        touchX = null; touchDir = 0;
        resumeAutoSoon(2500);
      }, { passive: true });

      // 滑动刚结束时拦截卡片链接点击（捕获阶段），之后恢复正常点击。
      rail.addEventListener('click', function (e) {
        if (rail.dataset.swiping === '1') { e.preventDefault(); e.stopPropagation(); }
      }, true);

      rail.addEventListener('mouseenter', function () { pauseAuto(); });
      rail.addEventListener('mouseleave', function () { paused = false; });
    }
  }

  // ---- 7c. WORKS 页：蓝色按钮是背景图里的胶囊，按矩形坐标叠加透明链接 ----
  // 顺序与桌面端 works-cases-data.js 的案例顺序完全一致（6 业务 + 10 Web）。
  if (pageKey() === 'works') {
    var WORKS_BTN_URLS = [
      // 版面 1：业务系统案例（6 件）
      'oa.html', 'xuetou.html', 'haomibo.html', 'nitang.html', 'mimamori.html', 'lineapp.html',
      // 版面 2：Web 网站案例（10 件）
      'https://tomiyasuyu.co.jp/', 'https://camerich.jp/', 'https://kawaya.co.jp/',
      'https://runfa.co.jp/', 'https://www.meishou.co.jp/', 'https://takuyuu.co.jp/',
      'https://sparkstudio.jp/', 'https://hotel-hananoshou.com/',
      'https://sinoport.co.jp/', 'https://ks0716.co.jp/'
    ];
    // 按钮矩形 [x0, y0, x1, y1]（750 画布坐标），按 y 再按 x 排序 = URL 顺序。
    var WORKS_BTN_RECTS = [
      [40, 2293, 355, 2365], [395, 2293, 710, 2365],
      [40, 3151, 355, 3223], [395, 3151, 710, 3223],
      [40, 4062, 355, 4134], [395, 4062, 710, 4134],
      [40, 761, 355, 833], [395, 761, 710, 833],
      [40, 1421, 355, 1493], [395, 1421, 710, 1493],
      [40, 2053, 355, 2125], [395, 2053, 710, 2125],
      [40, 2714, 355, 2786], [395, 2714, 710, 2786],
      [40, 3454, 355, 3526], [395, 3454, 710, 3526]
    ];

    // 按版面分组：版面 1 = 业务系统案例（6 件），版面 2 = Web 网站案例（10 件）。
    var WORKS_PAGE_RECTS = [WORKS_BTN_RECTS.slice(0, 6), WORKS_BTN_RECTS.slice(6)];
    var WORKS_PAGE_URLS = [WORKS_BTN_URLS.slice(0, 6), WORKS_BTN_URLS.slice(6)];

    contentPages().forEach(function (pg, pi) {
      var rects = WORKS_PAGE_RECTS[pi];
      var urls = WORKS_PAGE_URLS[pi];
      if (!rects || !urls) return;
      // 保留设计稿按钮文字 span，透明链接覆盖其上，外观不变。
      rects.forEach(function (r, i) {
        overlayLink(pg, r, urls[i], '詳しく見る', 'md-works-btn-link');
      });
    });
  } else {
    // ---- 7d. 其它页面：按钮文字是独立 span，直接原地转成链接 ----
    var BUTTON_LINKS = {
      'すべての実績を見る': 'works.html',
      '制作プラン一覧': 'plan.html',
      '会社の強みを見る': 'about.html',
      '他のプランも見る': 'plan.html',
      'アプリ申請についてはこちら': 'contact.html',
      '＞　公開後の運用・保守についてはこちら': 'contact.html',
      'お申し込み': 'contact.html',
      '一覧に戻る': 'works.html'
    };
    pages.forEach(function (pg) {
      pg.querySelectorAll('.m-text[data-original-text]').forEach(function (el) {
        var href = BUTTON_LINKS[el.getAttribute('data-original-text')];
        if (href) linkify(el, href);
      });
    });
  }
  fitText();

  /* ========================================================================
     8. 页尾青色「返回顶部」按钮
     ------------------------------------------------------------------------
     设计稿里的箭头是静态图形（FAQ 页尾原本缺箭头），这里统一叠加一个
     可点击按钮；只在最后一个版面加一个，避免多分页页面出现重复箭头。
     ======================================================================== */
  (function () {
    var lastPage = pages[pages.length - 1];
    if (!lastPage) return;
    var h = parseFloat(lastPage.getAttribute('data-h'));
    if (!isFinite(h)) return;

    var btn = document.createElement('a');
    btn.className = 'md-back-to-top';
    btn.href = '#';
    btn.setAttribute('aria-label', 'ページ上部へ戻る');
    // 设计稿箭头统一位于页尾上方（页面底部 - 约 450）。
    btn.style.cssText = 'position:absolute;z-index:8;left:620px;top:' + (h - 450) +
      'px;width:90px;height:90px;';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    lastPage.appendChild(btn);
  })();

  /* ========================================================================
     9. 每页顶部 MENU 按钮 + 电话热区
     ------------------------------------------------------------------------
     FAQ 页的第 2、3 个分类版面已在第 4 节补过头部（含 MENU 按钮与电话热区），
     这里通过 .m-faq-shifted 标记跳过，避免重复添加导致热区错位。
     ======================================================================== */
  pages.forEach(function (pg) {
    var layer = pg.querySelector('.m-text-layer');
    if (!layer) return;

    if (!pg.classList.contains('m-faq-shifted')) {
      // MENU：点击展开全站导航浮层。
      var menus = layer.querySelectorAll('.m-text[data-original-text="MENU"], a[data-original-text="MENU"]');
      if (menus.length) {
        var m = menus[0];
        var menuBtn = document.createElement('button');
        menuBtn.type = 'button';
        menuBtn.className = 'md-menu-btn';
        menuBtn.setAttribute('aria-label', 'メニューを開く');
        // 热区比文字略大，覆盖设计稿里的汉堡图标区域。
        menuBtn.style.cssText = 'position:absolute;z-index:8;left:' + (parseFloat(m.style.left) - 26) +
          'px;top:' + (parseFloat(m.style.top) - 60) + 'px;width:100px;height:96px;border:0;background:transparent;cursor:pointer;';
        menuBtn.addEventListener('click', function (e) { e.stopPropagation(); openNav(); });
        layer.appendChild(menuBtn);
      }

      // 电话图标：点击拨号。
      var tel = document.createElement('a');
      tel.className = 'md-phone-hotspot';
      tel.href = 'tel:' + PHONE;
      tel.setAttribute('aria-label', '電話 080-1582-3158');
      tel.style.cssText = 'left:648px;top:14px;width:58px;height:58px;';
      layer.appendChild(tel);
    }
  });
})();
