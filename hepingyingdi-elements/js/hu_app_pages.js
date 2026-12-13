/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-04 | 大模型：Copilot SDK（具体型号未向会话提供）
 */
(function () {
  'use strict';

  const hu_page_links = {
    splash: 'hu_splash_page.html',
    login: 'hu_login_page.html',
    register: 'hu_register_page.html',
    news: 'hu_news_page.html',
    search: 'hu_search_page.html',
    community: 'hu_post_card.html',
    settings: 'hu_settings_page.html'
  };
  let hu_mobile_shell = false;

  window.addEventListener('message', event => {
    if (event.source === window.parent && event.data?.type === 'hu_app_shell') {
      hu_mobile_shell = event.data.mobile === true;
    }
  });

  function hu_navigate(hu_key) {
    const hu_filename = hu_page_links[hu_key];
    if (!hu_filename) return;
    if (window.parent !== window && hu_mobile_shell) {
      window.parent.postMessage({ type: 'hu_app_navigate', key: hu_key }, '*');
      return;
    }
    window.location.href = hu_filename;
  }
  window.hu_app_navigate = hu_navigate;

  document.querySelectorAll('[data-hu-back]').forEach(hu_element => {
    hu_element.addEventListener('click', () => {
      const hu_fallback_key = hu_element.dataset.huBack || 'news';
      if (window.parent !== window && hu_mobile_shell) {
        window.parent.postMessage({ type: 'hu_app_back', fallbackKey: hu_fallback_key }, '*');
      } else if (window.history.length > 1) {
        window.history.back();
      } else {
        hu_navigate(hu_fallback_key);
      }
    });
  });

  document.querySelectorAll('[data-hu-navigate]').forEach(hu_element => {
    hu_element.addEventListener('click', () => hu_navigate(hu_element.dataset.huNavigate));
    if (hu_element.tagName !== 'BUTTON' && hu_element.tagName !== 'A') {
      hu_element.addEventListener('keydown', hu_event => {
        if (hu_event.key === 'Enter' || hu_event.key === ' ') {
          hu_event.preventDefault();
          hu_navigate(hu_element.dataset.huNavigate);
        }
      });
    }
  });

  const hu_login_feedback = document.querySelector('.hu_login_feedback');
  const hu_login_sheet = document.querySelector('.hu_login_sheet');
  const hu_login_sheet_feedback = document.querySelector('.hu_login_sheet_feedback');

  function hu_set_login_sheet(hu_open) {
    if (!hu_login_sheet) return;
    hu_login_sheet.hidden = !hu_open;
    if (hu_open && hu_identifier_input) {
      window.setTimeout(() => hu_identifier_input.focus(), 60);
    }
  }

  document.querySelectorAll('[data-login-phone]').forEach(hu_button => {
    hu_button.addEventListener('click', () => {
      if (hu_login_feedback) hu_login_feedback.textContent = '';
      if (hu_login_sheet_feedback) hu_login_sheet_feedback.textContent = '';
      hu_set_login_sheet(true);
    });
  });
  document.querySelectorAll('[data-login-close]').forEach(hu_element => {
    hu_element.addEventListener('click', () => hu_set_login_sheet(false));
  });
  window.addEventListener('keydown', hu_event => {
    if (hu_event.key === 'Escape') hu_set_login_sheet(false);
  });

  const hu_phone_login_form = document.querySelector('.hu_login_phone_form');
  const hu_identifier_input = hu_phone_login_form ? hu_phone_login_form.elements.identifier : null;
  if (hu_phone_login_form) {
    const hu_password_input = hu_phone_login_form.elements.password;
    const hu_submit_button = hu_phone_login_form.querySelector('.hu_login_submit');
    const hu_form_feedback = hu_login_sheet_feedback || hu_login_feedback;

    hu_phone_login_form.addEventListener('submit', async event => {
      event.preventDefault();
      const hu_identifier = hu_identifier_input.value.trim();
      const hu_password = hu_password_input.value;
      if (!/^1\d{10}$/.test(hu_identifier) && !/^[A-Za-z0-9_]{3,20}$/.test(hu_identifier)) {
        hu_form_feedback.textContent = '请输入有效手机号或 3-20 位用户名';
        hu_identifier_input.focus();
        return;
      }
      if (!hu_password) {
        hu_form_feedback.textContent = '请输入密码';
        hu_password_input.focus();
        return;
      }

      hu_submit_button.disabled = true;
      hu_form_feedback.textContent = '正在登录…';
      try {
        await window.hu_app_auth.loginWithIdentifier(hu_identifier, hu_password);
        hu_form_feedback.textContent = '登录成功，正在进入首页';
        window.setTimeout(() => hu_navigate('news'), 500);
      } catch (hu_error) {
        hu_form_feedback.textContent = hu_error.message;
      } finally {
        hu_submit_button.disabled = false;
      }
    });
  }

  document.querySelectorAll('[data-login-provider]').forEach(hu_button => {
    hu_button.addEventListener('click', () => {
      window.hu_app_auth.login(hu_button.dataset.loginProvider);
      hu_login_feedback.textContent = hu_button.dataset.loginProvider + '模拟登录成功（仅本机演示，未接入授权服务）';
      window.setTimeout(() => hu_navigate('news'), 500);
    });
  });
  document.querySelectorAll('.hu_login_agreement a').forEach(hu_link => {
    hu_link.addEventListener('click', event => {
      event.preventDefault();
      if (hu_login_feedback) hu_login_feedback.textContent = hu_link.textContent + '仅作页面演示，尚未提供正式文档';
    });
  });

  const hu_qr_toggle = document.querySelector('[data-login-qr]');
  const hu_qr_panel = document.querySelector('.hu_login_qr_panel');
  if (hu_qr_toggle && hu_qr_panel) {
    const hu_qr_label = hu_qr_toggle.querySelector('.hu_login_qr_label') || hu_qr_toggle;
    hu_qr_toggle.addEventListener('click', () => {
      const hu_visible = hu_qr_panel.classList.toggle('hu_login_qr_visible');
      hu_qr_label.textContent = hu_visible ? '收起扫码登录' : '扫码登录';
      if (hu_login_feedback) hu_login_feedback.textContent = hu_visible ? '此二维码为页面示意，扫码服务尚未接入' : '';
    });
  }

  const hu_search_form = document.querySelector('.hu_search_form');
  if (!hu_search_form) return;

  const hu_search_input = document.querySelector('.hu_search_input');
  const hu_search_history = document.querySelector('.hu_search_history');
  const hu_search_clear_input = document.querySelector('.hu_search_clear_input');
  const hu_search_results = document.querySelector('.hu_search_results');
  const hu_search_content = document.querySelector('.hu_search_content');
  const hu_search_storage_key = 'hu_app_search_history';
  let hu_search_items = [];
  let hu_history = [];

  try {
    const hu_saved_history = window.localStorage.getItem(hu_search_storage_key);
    if (hu_saved_history) {
      const hu_parsed_history = JSON.parse(hu_saved_history);
      if (Array.isArray(hu_parsed_history)) {
        hu_history = hu_parsed_history.filter(item => typeof item === 'string').slice(0, 8);
      }
    }
  } catch (hu_error) {
  console.warn('无法读取搜索历史，将在本次页面访问中使用临时记录。', hu_error);
  }

  function hu_save_history() {
    try {
      window.localStorage.setItem(hu_search_storage_key, JSON.stringify(hu_history));
    } catch (hu_error) {
      console.warn('无法保存搜索历史。', hu_error);
    }
  }

  function hu_render_history() {
    hu_search_history.replaceChildren();
    if (!hu_history.length) {
      const hu_empty = document.createElement('p');
      hu_empty.className = 'hu_search_empty';
      hu_empty.textContent = '暂无搜索记录';
      hu_search_history.appendChild(hu_empty);
      return;
    }
    hu_history.forEach(hu_query => {
      const hu_chip = document.createElement('button');
      hu_chip.className = 'hu_search_chip';
      hu_chip.type = 'button';
      hu_chip.textContent = hu_query;
      hu_chip.addEventListener('click', () => hu_search(hu_query));
      hu_search_history.appendChild(hu_chip);
    });
  }

  function hu_render_results(hu_query) {
    const hu_normalized = hu_query.toLowerCase();
    const hu_matches = hu_search_items.filter(hu_item => {
      const hu_searchable_text = [
        hu_item.title,
        hu_item.category,
        hu_item.author,
        hu_item.summary,
        hu_item.searchTerms
      ].join(' ').toLowerCase();
      return hu_searchable_text.includes(hu_normalized);
    });
    hu_search_results.replaceChildren();
    hu_search_content.querySelectorAll('.hu_search_section').forEach(section => {
      section.hidden = true;
    });
    hu_search_results.classList.add('hu_search_results_visible');

    const hu_heading = document.createElement('div');
    hu_heading.className = 'hu_search_section_head';
    const hu_title = document.createElement('h2');
    hu_title.textContent = '搜索结果';
    hu_heading.appendChild(hu_title);
    hu_search_results.appendChild(hu_heading);

    if (!hu_matches.length) {
      const hu_empty = document.createElement('p');
      hu_empty.className = 'hu_search_empty';
      hu_empty.textContent = '没有找到相关内容，试试其他关键词';
      hu_search_results.appendChild(hu_empty);
      return;
    }

    hu_matches.forEach(hu_item => {
      const hu_result = document.createElement('a');
      hu_result.className = 'hu_search_result';
      hu_result.href = 'hu_detail_page.html?id=' + encodeURIComponent(hu_item.id);
      const hu_result_title = document.createElement('h3');
      hu_result_title.textContent = hu_item.title;
      const hu_result_category = document.createElement('p');
      hu_result_category.textContent = hu_item.category;
      hu_result.append(hu_result_title, hu_result_category);
      hu_search_results.appendChild(hu_result);
    });
  }

  async function hu_search(hu_raw_query) {
    const hu_query = hu_raw_query.trim();
    if (!hu_query) {
      hu_search_input.focus();
      return;
    }
    hu_search_input.value = hu_query;
    hu_search_clear_input.classList.toggle('hu_search_clear_visible', Boolean(hu_query));
    hu_history = [hu_query, ...hu_history.filter(item => item !== hu_query)].slice(0, 8);
    hu_save_history();
    hu_render_history();
    hu_search_results.replaceChildren();
    const hu_loading = document.createElement('p');
    hu_loading.className = 'hu_search_empty';
    hu_loading.textContent = '正在搜索…';
    hu_search_results.appendChild(hu_loading);
    hu_search_results.classList.add('hu_search_results_visible');
    hu_search_input.blur();
    try {
      hu_search_items = await window.hu_news_data.search(hu_query);
      hu_render_results(hu_query);
    } catch (hu_error) {
      console.error('搜索资讯数据加载失败。', hu_error);
      hu_search_results.replaceChildren();
      const hu_error_message = document.createElement('p');
      hu_error_message.className = 'hu_search_empty';
      hu_error_message.textContent = '搜索服务暂不可用，请稍后重试';
      hu_search_results.appendChild(hu_error_message);
    }
  }

  hu_search_form.addEventListener('submit', hu_event => {
    hu_event.preventDefault();
    hu_search(hu_search_input.value);
  });
  hu_search_input.addEventListener('input', () => {
    hu_search_clear_input.classList.toggle('hu_search_clear_visible', Boolean(hu_search_input.value));
    if (!hu_search_input.value) {
      hu_search_results.classList.remove('hu_search_results_visible');
      hu_search_content.querySelectorAll('.hu_search_section').forEach(section => {
        section.hidden = false;
      });
    }
  });
  hu_search_clear_input.addEventListener('click', () => {
    hu_search_input.value = '';
    hu_search_clear_input.classList.remove('hu_search_clear_visible');
    hu_search_results.classList.remove('hu_search_results_visible');
    hu_search_content.querySelectorAll('.hu_search_section').forEach(section => {
      section.hidden = false;
    });
    hu_search_input.focus();
  });
  document.querySelector('[data-clear-history]').addEventListener('click', () => {
    hu_history = [];
    hu_save_history();
    hu_render_history();
  });
  document.querySelectorAll('[data-search-query]').forEach(hu_button => {
    hu_button.addEventListener('click', () => hu_search(hu_button.dataset.searchQuery));
    if (hu_button.tagName !== 'BUTTON' && hu_button.tagName !== 'A') {
      hu_button.addEventListener('keydown', hu_event => {
        if (hu_event.key === 'Enter' || hu_event.key === ' ') {
          hu_event.preventDefault();
          hu_search(hu_button.dataset.searchQuery);
        }
      });
    }
  });

  hu_render_history();
})();
