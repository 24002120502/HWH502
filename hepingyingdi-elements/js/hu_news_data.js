/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 资讯数据加载：优先请求后端 /api/news，失败时回退到本地 JSON
 */
(function () {
  'use strict';

  let hu_news_promise;

  function hu_api_base() {
    if (window.hu_api_config && window.hu_api_config.base_url) {
      return window.hu_api_config.base_url;
    }
    const hu_host = window.location.hostname || 'localhost';
    return 'http://' + hu_host + ':8502';
  }

  function hu_normalize_item(hu_item) {
    const hu_parse_array = hu_value => {
      if (Array.isArray(hu_value)) return hu_value;
      if (typeof hu_value !== 'string' || !hu_value) return [];
      try {
        const hu_parsed = JSON.parse(hu_value);
        return Array.isArray(hu_parsed) ? hu_parsed : [];
      } catch (hu_error) {
        return [];
      }
    };
    return {
      id: hu_item.id,
      title: hu_item.title,
      category: hu_item.category,
      author: hu_item.author,
      publishedAt: hu_item.publishedAt || hu_item.published_at || '',
      summary: hu_item.summary,
      thumbnailText: hu_item.thumbnailText || hu_item.thumbnail_text || '',
      cover: hu_item.cover || '',
      readCount: hu_item.readCount || hu_item.read_count || '',
      searchTerms: hu_item.searchTerms || hu_item.search_terms || '',
      topics: hu_parse_array(hu_item.topics),
      feeds: hu_parse_array(hu_item.feeds),
      content: hu_parse_array(hu_item.content)
    };
  }

  function hu_validate_items(hu_items) {
    const hu_valid = hu_items.every(hu_item =>
      hu_item &&
      typeof hu_item.id === 'string' &&
      typeof hu_item.title === 'string' &&
      typeof hu_item.summary === 'string' &&
      Array.isArray(hu_item.content)
    );
    if (!hu_valid) throw new Error('资讯数据字段不完整');
    return hu_items;
  }

  async function hu_fetch_api_list() {
    const hu_response = await window.fetch(hu_api_base() + '/api/news?pageSize=100');
    if (!hu_response.ok) throw new Error('资讯接口请求失败，HTTP ' + hu_response.status);
    const hu_payload = await hu_response.json();
    if (!hu_payload || hu_payload.code !== 0 || !hu_payload.data || !Array.isArray(hu_payload.data.list)) {
      throw new Error('资讯接口数据格式不正确');
    }
    return hu_validate_items(hu_payload.data.list.map(hu_normalize_item));
  }

  async function hu_fetch_local_list() {
    const hu_response = await window.fetch('../data/hu_news.json');
    if (!hu_response.ok) throw new Error('资讯数据请求失败，HTTP ' + hu_response.status);
    const hu_payload = await hu_response.json();
    if (!hu_payload || hu_payload.code !== 0 || !Array.isArray(hu_payload.data)) {
      throw new Error('资讯数据格式不正确');
    }
    return hu_validate_items(hu_payload.data.map(hu_normalize_item));
  }

  async function hu_load_news() {
    if (!hu_news_promise) {
      hu_news_promise = hu_fetch_api_list()
        .catch(hu_error => {
          console.warn('资讯接口不可用，回退本地 JSON。', hu_error.message);
          return hu_fetch_local_list();
        })
        .catch(hu_error => {
          hu_news_promise = null;
          throw hu_error;
        });
    }
    return hu_news_promise;
  }

  async function hu_search_news(hu_keyword) {
    const hu_query = String(hu_keyword || '').trim();
    if (!hu_query) return [];
    try {
      const hu_response = await window.fetch(
        hu_api_base() + '/api/news/search?keyword=' + encodeURIComponent(hu_query)
      );
      if (!hu_response.ok) throw new Error('搜索接口请求失败，HTTP ' + hu_response.status);
      const hu_payload = await hu_response.json();
      if (!hu_payload || hu_payload.code !== 0 || !hu_payload.data || !Array.isArray(hu_payload.data.list)) {
        throw new Error('搜索接口数据格式不正确');
      }
      return hu_validate_items(hu_payload.data.list.map(hu_normalize_item));
    } catch (hu_error) {
      console.warn('搜索接口不可用，回退本地过滤。', hu_error.message);
      const hu_items = await hu_load_news();
      const hu_lower = hu_query.toLowerCase();
      return hu_items.filter(hu_item =>
        [hu_item.title, hu_item.summary, hu_item.searchTerms, hu_item.category, hu_item.author]
          .join(' ')
          .toLowerCase()
          .includes(hu_lower)
      );
    }
  }

  async function hu_fetch_detail(hu_id) {
    const hu_response = await window.fetch(
      hu_api_base() + '/api/news/' + encodeURIComponent(hu_id)
    );
    if (!hu_response.ok) throw new Error('资讯详情接口请求失败，HTTP ' + hu_response.status);
    const hu_payload = await hu_response.json();
    if (!hu_payload || hu_payload.code !== 0 || !hu_payload.data) {
      throw new Error((hu_payload && hu_payload.msg) || '资讯详情数据格式不正确');
    }
    return hu_validate_items([hu_normalize_item(hu_payload.data)])[0];
  }

  window.hu_news_data = Object.freeze({
    load: hu_load_news,
    search: hu_search_news,
    detail: hu_fetch_detail
  });
})();
