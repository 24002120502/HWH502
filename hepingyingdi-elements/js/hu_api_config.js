/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-18 | 大模型：DeepSeek-V4.1-Flash
 *
 * 前后端分离部署时的接口基地址（后端端口 8502）
 * 默认 http://localhost:8502；手机调试时可先用脚本设置 window.HU_API_BASE 覆盖
 */
(function () {
  'use strict';

  function hu_resolve_api_base() {
    const hu_manual = typeof window.HU_API_BASE === 'string' ? window.HU_API_BASE.trim() : '';
    if (hu_manual) return hu_manual.replace(/\/+$/, '');
    return 'http://localhost:8502';
  }

  window.hu_api_config = Object.freeze({
    base_url: hu_resolve_api_base()
  });
})();
