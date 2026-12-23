/*
 * Google Analytics 4 统计脚本（google-analytics.js）
 * ============================================================================
 * 【怎么启用】
 *   1. 登录 https://analytics.google.com/ 创建 GA4 媒体资源，取得「衡量 ID」（形如 G-XXXXXXXXXX）；
 *   2. 把下方 GA4_ID 改成你的衡量 ID；
 *   3. 无需改动任何 HTML —— 14 个页面都已经引用本文件。
 *
 * 【没填 ID 时会怎样】
 *   脚本检测到 GA4_ID 仍是占位值就立刻退出，不会加载任何 Google 脚本、
 *   不会发出任何网络请求，对页面速度和外观没有任何影响。
 *
 * 【统计什么】
 *   - 页面浏览（PV）、来源渠道、访问设备与地区；
 *   - 关键事件：点击电话（tel:）、点击咨询按钮、提交咨询表单。
 *   这些事件可在 GA4 后台「事件」里查看，用于判断哪些页面真正带来咨询。
 *
 * 【隐私】
 *   不采集任何用户输入的表单内容，只记录「发生了点击 / 提交」这一事实。
 * ============================================================================
 */
(function () {
  'use strict';

  // ↓↓↓ 把你自己的 GA4 衡量 ID 填在这里 ↓↓↓
  var GA4_ID = 'G-XXXXXXXXXX';

  // 未配置（或仍是占位值）时直接退出，不产生任何网络请求。
  if (!/^G-[A-Z0-9]{6,}$/i.test(GA4_ID) || GA4_ID === 'G-XXXXXXXXXX') return;

  // 官方 gtag.js：必须在 </head> 之前或用 defer 加载，这里用异步方式插入，不阻塞渲染。
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('js', new Date());
  // anonymize_ip：匿名化 IP，符合日本个人信息保护法的最小必要原则。
  gtag('config', GA4_ID, { anonymize_ip: true });

  // --------------------------------------------------------------------------
  // 关键事件：电话点击 / 咨询按钮点击 / 表单提交
  // --------------------------------------------------------------------------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';

    // 点击电话号码。
    if (href.indexOf('tel:') === 0) {
      gtag('event', 'phone_click', { link_url: href, page_path: location.pathname });
      return;
    }

    // 点击「お問い合わせ」类按钮（PC 端导航 / 页尾 / 手机端浮层）。
    if (/contact\.html/.test(href)) {
      gtag('event', 'contact_click', { link_url: href, page_path: location.pathname });
    }
  }, true);

  // 表单提交：PC 端 #contact-form 与手机端 #contact-form-m 共用同一事件名。
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.id) return;
    if (form.id === 'contact-form' || form.id === 'contact-form-m') {
      gtag('event', 'form_submit', { form_id: form.id, page_path: location.pathname });
    }
  }, true);
})();
