/*
 * Global Lin 通用交互脚本（main.js）
 * ============================================================================
 * 【本文件负责什么】
 *   只负责页面底部提示条（.toast）的显示 / 自动隐藏，并暴露给其它脚本复用。
 *
 * 【本文件不负责什么】
 *   - 颜色、字号、间距 → assets/css/style.css
 *   - 显示文字 → 对应的 .html 文件
 *   - 桌面端画布缩放与字宽校准 → assets/js/pdf-desktop-layout.js
 *   - 手机端设计稿视图交互 → assets/js/mobile-design.js
 *   - 移动端汉堡菜单 → 手机端统一由 mobile-design.js 的 .md-nav 提供
 *   - 页脚「プライバシーポリシー」链接 → 已在各 HTML 里直接指向 company.html
 *
 * 【提示条怎么用】
 *   任何脚本都可以复用：window.GlobalLinToast.show('提示文字')
 *   （contact-form.js 的表单校验提示也走这里）。
 * ============================================================================
 */
(() => {
  'use strict';

  // 提示条自动隐藏的延迟（毫秒）。
  const TOAST_DURATION = 4200;

  const toast = document.querySelector('.toast');

  /**
   * 在页面底部显示一条提示，TOAST_DURATION 毫秒后自动隐藏。
   * 页面上没有 .toast 元素时降级为浏览器原生 alert。
   * @param {string} message 提示文字
   */
  function showToast(message) {
    if (!toast) {
      window.alert(message);
      return;
    }
    toast.textContent = message;
    toast.hidden = false;
    // 连续触发时重置计时器，避免上一条提示把这一条提前关掉。
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => { toast.hidden = true; }, TOAST_DURATION);
  }

  // 暴露给其它脚本复用（见文件头说明）。
  window.GlobalLinToast = { show: showToast };

  // 说明：页脚「プライバシーポリシー」链接已统一指向 company.html
  // （隐私政策正文就在该页），不再需要点击拦截与提示逻辑。
})();
