(function () {
  'use strict';

  const hu_messages = document.querySelector('.hu_ai_messages');
  const hu_form = document.querySelector('.hu_ai_form');
  const hu_input = document.querySelector('.hu_ai_input');
  const hu_send = document.querySelector('.hu_ai_send');
  const hu_intro = document.querySelector('.hu_ai_intro');
  const hu_suggestions = document.querySelector('.hu_ai_suggestions');
  const hu_new_chat = document.querySelector('.hu_ai_new');
  const hu_api_url = window.hu_ai_config && window.hu_ai_config.chat_stream_url;
  let hu_conversation_id = null;
  let hu_is_sending = false;

  class HuAiRequestError extends Error {}

  function hu_scroll_to_bottom() {
    hu_messages.scrollTop = hu_messages.scrollHeight;
  }

  function hu_set_send_state() {
    hu_send.disabled = hu_is_sending || !hu_input.value.trim();
    hu_new_chat.disabled = hu_is_sending;
  }

  function hu_add_message(text, is_user, loading) {
    const hu_message = document.createElement('div');
    hu_message.className = 'hu_ai_message' + (is_user ? ' hu_ai_message_user' : '') + (loading ? ' hu_ai_message_loading' : '');
    hu_message.textContent = text;
    hu_messages.appendChild(hu_message);
    hu_scroll_to_bottom();
    return hu_message;
  }

  function hu_set_error(hu_message, message, question, partial_reply) {
    hu_message.classList.remove('hu_ai_message_loading');
    hu_message.classList.add('hu_ai_message_error');
    hu_message.replaceChildren(document.createTextNode(partial_reply ? partial_reply + '\n\n' + message : message));
    const hu_retry = document.createElement('button');
    hu_retry.type = 'button';
    hu_retry.className = 'hu_ai_retry';
    hu_retry.textContent = '重试';
    hu_retry.addEventListener('click', () => hu_send_message(question, false));
    hu_message.appendChild(hu_retry);
    hu_scroll_to_bottom();
  }

  function hu_rate_limit_message() {
    return '请求频繁，请稍后再试。';
  }

  async function hu_read_error_message(hu_response) {
    if (hu_response.status === 429) return hu_rate_limit_message();
    const hu_body = await hu_response.text();
    let hu_payload;
    try {
      hu_payload = JSON.parse(hu_body);
    } catch (error) {
      return 'AI 服务暂时不可用，请稍后重试。';
    }
    if (hu_payload.code === 429) return hu_rate_limit_message();
    return hu_payload.code !== undefined && hu_payload.code !== 0
      ? 'AI 服务暂时不可用，请稍后重试。'
      : '网络异常，请检查网络连接后重试。';
  }

  function hu_handle_event(hu_event, hu_message, hu_state) {
    if (hu_event.type === 'meta') {
      if (hu_event.conversationId !== undefined && hu_event.conversationId !== null) {
        hu_conversation_id = hu_event.conversationId;
      }
      return;
    }
    if (hu_event.type === 'delta' && typeof hu_event.content === 'string') {
      hu_state.reply += hu_event.content;
      hu_message.classList.remove('hu_ai_message_loading');
      hu_message.textContent = hu_state.reply;
      hu_scroll_to_bottom();
      return;
    }
    if (hu_event.type === 'done') {
      if (typeof hu_event.conversationId === 'number' || typeof hu_event.conversationId === 'string') {
        hu_conversation_id = hu_event.conversationId;
      }
      if (typeof hu_event.reply === 'string') hu_state.reply = hu_event.reply;
      hu_message.classList.remove('hu_ai_message_loading');
      hu_message.textContent = hu_state.reply || '已完成。';
      hu_state.done = true;
      hu_scroll_to_bottom();
      return;
    }
    if (hu_event.type === 'error') {
      const hu_error_message = hu_event.code === 429
        ? hu_rate_limit_message()
        : (typeof hu_event.msg === 'string' && hu_event.msg.trim()
          ? hu_event.msg
          : 'AI 服务暂时不可用，请稍后重试。');
      throw new HuAiRequestError(hu_error_message);
    }
    if (!hu_event.type) {
      throw new HuAiRequestError('AI 服务返回了无法识别的响应，请稍后重试。');
    }
  }

  function hu_process_sse_block(hu_block, hu_message, hu_state) {
    const hu_data = hu_block
      .split(/\r\n|\n|\r/)
      .filter(line => line.startsWith('data:'))
      .map(line => line.slice(5).replace(/^ /, ''))
      .join('\n');
    if (!hu_data) return;
    let hu_event;
    try {
      hu_event = JSON.parse(hu_data);
    } catch (error) {
      throw new HuAiRequestError('AI 回复格式异常，请稍后重试。');
    }
    hu_handle_event(hu_event, hu_message, hu_state);
  }

  async function hu_read_stream(hu_response, hu_message, hu_state) {
    if (!hu_response.body || !hu_response.body.getReader) {
      throw new HuAiRequestError('当前浏览器不支持流式回复，请更新浏览器后重试。');
    }

    const hu_reader = hu_response.body.getReader();
    const hu_decoder = new TextDecoder();
    let hu_buffer = '';
    try {
      while (true) {
        const hu_chunk = await hu_reader.read();
        hu_buffer += hu_decoder.decode(hu_chunk.value || new Uint8Array(), { stream: !hu_chunk.done });
        let hu_separator;
        while ((hu_separator = hu_buffer.match(/\r\n\r\n|\n\n|\r\r/)) !== null) {
          const hu_block = hu_buffer.slice(0, hu_separator.index);
          hu_buffer = hu_buffer.slice(hu_separator.index + hu_separator[0].length);
          hu_process_sse_block(hu_block, hu_message, hu_state);
        }
        if (hu_chunk.done) break;
      }
    } finally {
      hu_reader.releaseLock();
    }

    if (hu_buffer.trim()) hu_process_sse_block(hu_buffer, hu_message, hu_state);
    if (!hu_state.done) {
      throw new HuAiRequestError('网络异常，连接中断；已收到的回复内容已保留。');
    }
  }

  async function hu_request_reply(hu_question, hu_message) {
    if (!hu_api_url) throw new HuAiRequestError('AI 服务配置缺失，请联系管理员。');

    const hu_body = { message: hu_question };
    if (hu_conversation_id !== null) hu_body.conversationId = hu_conversation_id;

    const hu_response = await fetch(hu_api_url, {
      method: 'POST',
      headers: {
        'Accept': 'text/event-stream',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(hu_body)
    });

    if (!hu_response.ok) {
      throw new HuAiRequestError(await hu_read_error_message(hu_response));
    }

    const hu_content_type = hu_response.headers.get('content-type') || '';
    if (!hu_content_type.includes('text/event-stream')) {
      const hu_body_text = await hu_response.text();
      let hu_payload;
      try {
        hu_payload = JSON.parse(hu_body_text);
      } catch (error) {
        throw new HuAiRequestError('AI 服务返回异常，请稍后重试。');
      }
      if (hu_payload.code === 429) throw new HuAiRequestError(hu_rate_limit_message());
      throw new HuAiRequestError(hu_payload.msg || 'AI 服务暂时不可用，请稍后重试。');
    }

    const hu_state = { reply: '', done: false };
    await hu_read_stream(hu_response, hu_message, hu_state);
  }

  async function hu_send_message(text, add_user_message) {
    const hu_question = text.trim();
    if (!hu_question || hu_is_sending) return;

    hu_intro.hidden = true;
    hu_suggestions.hidden = true;
    if (add_user_message !== false) hu_add_message(hu_question, true, false);
    const hu_reply = hu_add_message('正在思考…', false, true);
    hu_input.value = '';
    hu_input.style.height = 'auto';
    hu_is_sending = true;
    hu_set_send_state();

    try {
      await hu_request_reply(hu_question, hu_reply);
    } catch (error) {
      const hu_message = error instanceof HuAiRequestError
        ? error.message
        : '网络异常，暂时无法连接 AI 助手。请确认后端服务已启动，并检查设备网络。';
      const hu_partial_reply = hu_reply.classList.contains('hu_ai_message_loading') ? '' : hu_reply.textContent;
      hu_set_error(hu_reply, hu_message, hu_question, hu_partial_reply);
    } finally {
      hu_is_sending = false;
      hu_set_send_state();
      hu_input.focus();
    }
  }

  hu_input.addEventListener('input', () => {
    hu_input.style.height = 'auto';
    hu_input.style.height = Math.min(hu_input.scrollHeight, 88) + 'px';
    hu_set_send_state();
  });

  hu_form.addEventListener('submit', event => {
    event.preventDefault();
    hu_send_message(hu_input.value, true);
  });

  hu_suggestions.addEventListener('click', event => {
    const hu_suggestion = event.target.closest('.hu_ai_suggestion');
    if (hu_suggestion) hu_send_message(hu_suggestion.dataset.prompt, true);
  });

  hu_new_chat.addEventListener('click', () => {
    if (hu_is_sending) return;
    hu_messages.querySelectorAll('.hu_ai_message').forEach(message => message.remove());
    hu_intro.hidden = false;
    hu_suggestions.hidden = false;
    hu_conversation_id = null;
    hu_input.value = '';
    hu_input.style.height = 'auto';
    hu_set_send_state();
    hu_messages.scrollTop = 0;
  });

  document.querySelector('.hu_ai_back').addEventListener('click', () => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'hu_app_navigate', key: 'news' }, '*');
      return;
    }
    window.location.href = 'hu_news_page.html';
  });

  hu_set_send_state();
})();
