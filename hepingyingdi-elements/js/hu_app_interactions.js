/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-06 | 大模型：Copilot SDK（具体型号未向会话提供）
 */
(function () {
  'use strict';

  let hu_toast_timer;

  window.hu_app_notify = function (message) {
    let hu_toast = document.querySelector('.hu_app_toast');
    if (!hu_toast) {
      hu_toast = document.createElement('div');
      hu_toast.className = 'hu_app_toast';
      hu_toast.setAttribute('role', 'status');
      hu_toast.setAttribute('aria-live', 'polite');
      hu_toast.style.cssText = 'position:fixed;left:50%;bottom:calc(82px + env(safe-area-inset-bottom));z-index:1000;max-width:min(86vw,360px);padding:10px 15px;border-radius:10px;background:rgba(35,39,44,.92);color:#fff;font-size:13px;text-align:center;line-height:1.5;opacity:0;pointer-events:none;transform:translate(-50%,8px);transition:opacity .18s,transform .18s';
      document.body.appendChild(hu_toast);
    }
    hu_toast.textContent = message;
    hu_toast.style.opacity = '1';
    hu_toast.style.transform = 'translate(-50%,0)';
    window.clearTimeout(hu_toast_timer);
    hu_toast_timer = window.setTimeout(() => {
      hu_toast.style.opacity = '0';
      hu_toast.style.transform = 'translate(-50%,8px)';
    }, 2200);
  };

  window.hu_app_copy = async function (text, success_message) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const hu_copy_input = document.createElement('textarea');
        hu_copy_input.value = text;
        hu_copy_input.setAttribute('readonly', '');
        hu_copy_input.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(hu_copy_input);
        hu_copy_input.select();
        const hu_copied = document.execCommand('copy');
        hu_copy_input.remove();
        if (!hu_copied) throw new Error('浏览器拒绝复制');
      }
      window.hu_app_notify(success_message || '已复制到剪贴板');
    } catch (hu_error) {
      console.warn('复制到剪贴板失败。', hu_error);
      window.hu_app_notify('复制失败，请检查浏览器剪贴板权限');
    }
  };

  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const hu_button = event.target.closest('[role="button"]');
    if (!hu_button || hu_button.matches('button, a') || hu_button.dataset.huNavigate !== undefined || hu_button.dataset.searchQuery !== undefined) return;
    event.preventDefault();
    hu_button.click();
  });
})();
