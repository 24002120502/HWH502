/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-18 | 大模型：DeepSeek-V4.1-Flash
 */
(function () {
  'use strict';

  const hu_demo_storage_key = 'hu_app_demo_login_provider';
  const hu_session_storage_key = 'hu_app_auth_session';

  // 接口基地址：默认本机 http://localhost:8502，可用 window.HU_API_BASE 覆盖
  function hu_resolve_api_base() {
    const hu_manual = typeof window.HU_API_BASE === 'string' ? window.HU_API_BASE.trim() : '';
    if (hu_manual) return hu_manual.replace(/\/+$/, '');
    return 'http://localhost:8502';
  }

  function hu_connection_hint() {
    const hu_base = hu_resolve_api_base();
    if (window.location.protocol === 'https:') {
      return '当前页面是 HTTPS，浏览器会拦截 http 接口（' + hu_base + '）。请改用 http 或本地文件方式打开。';
    }
    return '无法连接账户服务（' + hu_base + '），请确认后端已启动。';
  }

  async function hu_auth_request(hu_path, hu_body) {
    let hu_response;
    try {
      hu_response = await window.fetch(hu_resolve_api_base() + '/api/auth/' + hu_path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hu_body)
      });
    } catch (hu_error) {
      throw new Error(hu_connection_hint());
    }

    let hu_payload;
    try {
      hu_payload = await hu_response.json();
    } catch (hu_error) {
      throw new Error('账户服务响应异常，请稍后重试。');
    }

    if (!hu_response.ok || !hu_payload || hu_payload.code !== 0) {
      throw new Error(hu_payload && hu_payload.msg ? hu_payload.msg : '账户请求失败，请稍后重试。');
    }
    if (!hu_payload.data || typeof hu_payload.data.token !== 'string' || !hu_payload.data.user) {
      throw new Error('账户服务返回的数据不完整，请稍后重试。');
    }
    return hu_payload.data;
  }

  function hu_store_session(hu_data) {
    window.localStorage.removeItem(hu_demo_storage_key);
    window.localStorage.setItem(hu_session_storage_key, JSON.stringify({
      token: hu_data.token,
      user: hu_data.user
    }));
    return hu_data.user;
  }

  function hu_read_session() {
    const hu_stored_session = window.localStorage.getItem(hu_session_storage_key);
    if (!hu_stored_session) return null;

    try {
      const hu_session = JSON.parse(hu_stored_session);
      if (hu_session && typeof hu_session.token === 'string' && hu_session.user) return hu_session;
    } catch (hu_error) {
      console.warn('登录状态数据无效，已清除本机登录记录。', hu_error);
    }

    window.localStorage.removeItem(hu_session_storage_key);
    return null;
  }

  window.hu_app_auth = {
    getUser() {
      const hu_session = hu_read_session();
      if (hu_session) {
        const hu_user = hu_session.user;
        const hu_account_key = hu_user.id != null
          ? 'user:' + hu_user.id
          : 'username:' + (hu_user.username || hu_user.nickname || 'user');
        return {
          accountKey: hu_account_key,
          username: hu_user.username || '',
          displayName: hu_user.nickname || hu_user.username || '用户',
          provider: '手机号登录',
          isDemo: false
        };
      }

      const hu_provider = window.localStorage.getItem(hu_demo_storage_key);
      if (!hu_provider) return null;
      return { accountKey: 'demo:' + hu_provider, displayName: '可以', provider: hu_provider, isDemo: true };
    },
    getToken() {
      const hu_session = hu_read_session();
      return hu_session ? hu_session.token : null;
    },
    async loginWithIdentifier(hu_identifier, hu_password) {
      const hu_is_phone = /^1\d{10}$/.test(hu_identifier);
      const hu_body = hu_is_phone
        ? { phone: hu_identifier, password: hu_password }
        : { username: hu_identifier, password: hu_password };
      return hu_store_session(await hu_auth_request('login', hu_body));
    },
    async register(hu_user) {
      return hu_store_session(await hu_auth_request('register', hu_user));
    },
    login(hu_provider) {
      window.localStorage.removeItem(hu_session_storage_key);
      window.localStorage.setItem(hu_demo_storage_key, hu_provider);
    },
    logout() {
      window.localStorage.removeItem(hu_demo_storage_key);
      window.localStorage.removeItem(hu_session_storage_key);
    }
  };
})();
