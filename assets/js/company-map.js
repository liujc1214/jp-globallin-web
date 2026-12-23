/*
 * 谷歌地图嵌入脚本（中文注释）
 * 读取 company-data.js 的 COMPANY_CONFIG.map，把谷歌地图以 iframe 直接嵌入页面。
 * 修改地址只需编辑 company-data.js，本文件无需改动。
 */
(function () {
  'use strict';

  var frame = document.getElementById('company-map-frame');
  var config = window.COMPANY_CONFIG || {};
  var settings = config.map || {};
  if (!frame) return;

  var query = settings.query || '';
  var embedUrl = settings.embedUrl || '';
  if (!embedUrl && query) {
    // output=embed 生成可直接嵌入 iframe 的谷歌地图页面。
    embedUrl = 'https://www.google.com/maps?q=' + encodeURIComponent(query) + '&output=embed';
  }
  if (embedUrl) frame.src = embedUrl;
})();
