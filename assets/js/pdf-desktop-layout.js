/*
 * 桌面端「PDF 坐标版」布局脚本（pdf-desktop-layout.js）
 * ============================================================================
 * 【本文件负责什么】
 *   1. 画布等比缩放：把 1280px 固定画布按容器实际宽度整体缩放，
 *      保证 851px~1279px 的桌面窗口下绝对定位的文字不会错位；
 *   2. 文字宽度校准：用 scaleX 把每段文字的宽度校准到设计稿宽度，
 *      让不同字体环境下的排版与设计稿一致；
 *   3. 桌面端页尾青色「返回顶部」箭头：点击立即回到页面顶部。
 *
 * 【本文件不负责什么】
 *   - 手机端（≤850px）视图 → assets/js/mobile-design.js
 *   - 外观样式 → assets/css/style.css
 *
 * 【什么时候需要改这里】
 *   只有在更换设计稿基准宽度（当前 1280px）时才需要调整 BASE_WIDTH。
 * ============================================================================
 */
(function () {
  'use strict';

  // 设计稿基准宽度：画布与所有 .pdf-text 坐标都基于这个宽度。
  const BASE_WIDTH = 1280;

  const page = document.getElementById('desktop-page');
  const canvas = document.getElementById('desktop-canvas-inner');
  if (!page || !canvas) return;   // 非桌面坐标版页面时安全跳过

  /**
   * 文字宽度校准。
   * 只在文字内容仍与 data-original-text 完全一致时才校准；
   * 一旦有人改过文案，就恢复自然宽度，避免把新文案硬压成旧文案的长度。
   */
  function fitOriginalTextWidth() {
    document.querySelectorAll('.pdf-text[data-width]').forEach((el) => {
      const original = el.getAttribute('data-original-text');
      const targetWidth = Number(el.getAttribute('data-width'));
      if (!Number.isFinite(targetWidth) || targetWidth <= 0 || el.textContent !== original) {
        el.style.transform = 'none';
        return;
      }
      const naturalWidth = el.offsetWidth;
      if (naturalWidth > 0) {
        el.style.transform = `scaleX(${targetWidth / naturalWidth})`;
      }
    });
  }

  /**
   * 画布等比缩放。
   * 容器宽度由 CSS 的 width:min(100%, 1280px) 决定，最大不会超过设计稿宽度，
   * 因此 scale 恒 ≤ 1，画布不会被放大。
   */
  function updateCanvasScale() {
    const width = page.clientWidth || BASE_WIDTH;
    canvas.style.setProperty('--pdf-page-scale', String(width / BASE_WIDTH));
  }

  // 容器宽度变化时重算缩放（优先用 ResizeObserver，旧浏览器降级为 resize 事件）。
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateCanvasScale).observe(page);
  } else {
    window.addEventListener('resize', updateCanvasScale);
  }

  updateCanvasScale();
  fitOriginalTextWidth();
  // 字体加载完成后字宽会变化，需要再校准一次。
  window.addEventListener('load', fitOriginalTextWidth, { once: true });

  // --------------------------------------------------------------------------
  // 桌面端页尾青色「返回顶部」箭头
  // --------------------------------------------------------------------------
  // 使用 instant 而非 smooth：全局设置了 scroll-behavior:smooth，
  // 长页面平滑滚动耗时过久，这里需要立即回到顶部。
  const desktopBackToTop = document.querySelector('.desktop-back-to-top-hotspot');
  if (desktopBackToTop) {
    desktopBackToTop.addEventListener('click', (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      // 同步地址栏锚点，方便复制链接或使用浏览器返回。
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '#desktop-home');
      }
    });
  }
})();
