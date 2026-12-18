/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-18 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 对话接口地址，默认指向本机 http://localhost:8502，可用 window.HU_API_BASE 覆盖
 */
(function () {
  'use strict';

  function hu_resolve_api_base() {
    const hu_manual = typeof window.HU_API_BASE === 'string' ? window.HU_API_BASE.trim() : '';
    if (hu_manual) return hu_manual.replace(/\/+$/, '');
    return 'http://localhost:8502';
  }

  window.hu_ai_config = Object.freeze({
    chat_stream_url: hu_resolve_api_base() + '/api/ai/chat/stream'
  });
})();
