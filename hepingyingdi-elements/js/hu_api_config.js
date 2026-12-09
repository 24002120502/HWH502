/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash
 *
 * 前后端分离部署时的接口基地址（后端端口 8502）
 */
(function () {
  'use strict';

  const hu_host = window.location.hostname || 'localhost';

  window.hu_api_config = Object.freeze({
    base_url: 'http://' + hu_host + ':8502'
  });
})();
