/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-18 | 大模型：DeepSeek-V4.1-Flash
 *
 * 主题样式加载：从后端 GET /api/theme 读取 CSS 变量并写入 :root
 * 读取失败时保持 CSS 中的默认值，不影响页面显示
 */
(function () {
  'use strict';

  function hu_theme_base() {
    const hu_manual = typeof window.HU_API_BASE === 'string' ? window.HU_API_BASE.trim() : '';
    if (hu_manual) return hu_manual.replace(/\/+$/, '');
    if (window.hu_api_config && window.hu_api_config.base_url) return window.hu_api_config.base_url;
    return 'http://localhost:8502';
  }

  window.fetch(hu_theme_base() + '/api/theme', { cache: 'no-store' })
    .then(function (hu_response) {
      return hu_response.json();
    })
    .then(function (hu_payload) {
      if (!hu_payload || hu_payload.code !== 0 || !hu_payload.data || !hu_payload.data.vars) return;
      const hu_root = document.documentElement;
      Object.keys(hu_payload.data.vars).forEach(function (hu_name) {
        const hu_value = hu_payload.data.vars[hu_name];
        if (hu_name.indexOf('--') === 0 && hu_value) {
          hu_root.style.setProperty(hu_name, String(hu_value));
        }
      });
    })
    .catch(function () {
      /* 接口不可用时使用 CSS 默认主题 */
    });
})();
