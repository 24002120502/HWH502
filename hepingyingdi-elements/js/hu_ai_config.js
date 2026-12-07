(function () {
  'use strict';

  const hu_host = window.location.hostname || 'localhost';

  window.hu_ai_config = Object.freeze({
    chat_stream_url: 'http://' + hu_host + ':8502/api/ai/chat/stream'
  });
})();
