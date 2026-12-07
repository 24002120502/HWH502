/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-06 | 大模型：Copilot SDK（具体型号未向会话提供）
 */
(function () {
  'use strict';

  let hu_news_promise;

  async function hu_load_news() {
    if (!hu_news_promise) {
      hu_news_promise = window.fetch('../data/hu_news.json')
        .then(hu_response => {
          if (!hu_response.ok) throw new Error('资讯数据请求失败，HTTP ' + hu_response.status);
          return hu_response.json();
        })
        .then(hu_payload => {
          if (!hu_payload || hu_payload.code !== 0 || !Array.isArray(hu_payload.data)) {
            throw new Error('资讯数据格式不正确');
          }
          const hu_valid_items = hu_payload.data.every(hu_item =>
            hu_item &&
            typeof hu_item.id === 'string' &&
            typeof hu_item.title === 'string' &&
            typeof hu_item.summary === 'string' &&
            Array.isArray(hu_item.content)
          );
          if (!hu_valid_items) throw new Error('资讯数据字段不完整');
          return hu_payload.data;
        })
        .catch(hu_error => {
          hu_news_promise = null;
          throw hu_error;
        });
    }
    return hu_news_promise;
  }

  window.hu_news_data = Object.freeze({ load: hu_load_news });
})();
