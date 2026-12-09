(function () {
  'use strict';

  const hu_phone = document.querySelector('.hu_phone');
  if (!hu_phone) return;

  const hu_params = new URLSearchParams(window.location.search);
  const hu_view = hu_params.get('tab') || document.body.dataset.activeTab || 'record';
  hu_phone.classList.toggle('hu_phone_news', hu_view === 'news');
  let hu_mobile_shell = false;
  window.addEventListener('message', event => {
    if (event.source === window.parent && event.data?.type === 'hu_app_shell') {
      hu_mobile_shell = event.data.mobile === true;
      document.body.dataset.mobileShell = String(hu_mobile_shell);
    }
  });

  const hu_nav_items = [
    { key: 'news', label: '资讯', icon: 'hu_zixun', href: 'hu_news_page.html' },
    { key: 'friend', label: '好友', icon: 'hu_haoyou', badge: hu_view === 'community' || hu_view === 'news' ? '6' : '34', href: 'hu_msg_item.html' },
    { key: 'community', label: '社区', icon: 'hu_shequ', href: 'hu_post_card.html?tab=community' },
    { key: 'record', label: '战绩', icon: 'hu_zhanji', href: 'hu_bottom_nav.html' },
    { key: 'me', label: '我', icon: 'hu_wode', href: 'hu_profile_grid.html' }
  ];
  const hu_nav = document.createElement('footer');
  hu_nav.className = 'hu_app_nav';
  hu_nav.setAttribute('aria-label', '主导航');
  const hu_active = hu_view;
  const hu_nav_click_delay = 350;
  let hu_refresh_timeout;

  const hu_refresh = document.createElement('div');
  hu_refresh.className = 'hu_app_refresh';
  hu_refresh.setAttribute('aria-hidden', 'true');
  hu_refresh.innerHTML = '<span class="hu_app_refresh_spinner">↻</span>';
  const hu_news_tabs = hu_phone.querySelector('.hu_news_top_tabs');
  if (hu_view === 'news' && hu_news_tabs) {
    hu_phone.prepend(hu_news_tabs);
    hu_news_tabs.after(hu_refresh);
  } else {
    hu_phone.appendChild(hu_refresh);
  }

  function hu_show_refresh() {
    window.clearTimeout(hu_refresh_timeout);
    hu_phone.classList.add('hu_phone_refreshing');
    if (hu_view === 'news') hu_phone.classList.add('hu_phone_news_refreshing');
    document.dispatchEvent(new CustomEvent('hu_app_refresh'));
    hu_refresh_timeout = window.setTimeout(() => {
      hu_phone.classList.remove('hu_phone_refreshing');
      hu_phone.classList.remove('hu_phone_news_refreshing');
    }, 1200);
  }

  document.addEventListener('hu_app_refresh_request', hu_show_refresh);

  hu_nav_items.forEach(item => {
    const hu_link = document.createElement('a');
    hu_link.href = item.href;
    hu_link.className = 'hu_app_nav_item' + (item.key === hu_active ? ' hu_app_nav_item_active' : '');
    hu_link.dataset.key = item.key;
    if (item.key === hu_active) hu_link.setAttribute('aria-current', 'page');
    hu_link.innerHTML = '<span class="hu_app_nav_icon"><span class="hu_iconfont ' + item.icon + '"></span>' + (item.badge ? '<span class="hu_app_nav_badge">' + item.badge + '</span>' : '') + '</span><span class="hu_app_nav_label">' + item.label + '</span>';
    let hu_click_timer;
    hu_link.addEventListener('click', event => {
      event.preventDefault();
      const hu_embedded = window.parent !== window && hu_mobile_shell;
      if (hu_click_timer) {
        window.clearTimeout(hu_click_timer);
        hu_click_timer = undefined;
        document.body.classList.remove('hu_page_leaving');
        hu_show_refresh();
        return;
      }

      if (hu_embedded) {
        if (item.key !== hu_active) {
          window.parent.postMessage({ type: 'hu_app_navigate', key: item.key }, '*');
          return;
        }
        hu_click_timer = window.setTimeout(() => {
          hu_click_timer = undefined;
        }, hu_nav_click_delay);
        return;
      }

      document.body.classList.add('hu_page_leaving');
      hu_click_timer = window.setTimeout(() => {
        const hu_destination = new URL(hu_link.href);
        hu_destination.searchParams.set('hu_transition', '1');
        window.location.href = hu_destination.href;
      }, hu_nav_click_delay);
    });
    hu_nav.appendChild(hu_link);
  });

  hu_phone.classList.add('hu_phone_has_nav');
  hu_phone.appendChild(hu_nav);
})();
