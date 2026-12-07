(function () {
  'use strict';

  const hu_page = document.querySelector('.hu_news_page');
  if (!hu_page) return;

  const hu_tabs = document.querySelector('.hu_news_top_tabs');
  const hu_ai_entry = hu_page.querySelector('.hu_ai_entry');
  const hu_topics = hu_page.querySelector('.hu_news_topics');
  const hu_grid = hu_page.querySelector('.hu_news_grid');
  const hu_load_more = hu_page.querySelector('.hu_news_load_more');
  const hu_empty = document.createElement('p');
  hu_empty.className = 'hu_news_empty';
  hu_empty.textContent = '暂无相关资讯';
  hu_empty.hidden = true;
  hu_grid.after(hu_empty);
  let hu_cards = [];
  let hu_visible_cards = [];
  const hu_banner_copy = hu_page.querySelector('.hu_news_banner_copy');
  const hu_banner_slides = [
    ['秀创意穿搭', '萌趣套装免费赢！', '活动时间：11月17日-12月31日'],
    ['赛季福利上线', '登录领取专属奖励', '营地活动 · 本地演示'],
    ['战术课堂开课', '和队友一起提升实力', '攻略专区 · 本地演示'],
    ['赛事精彩回顾', '关注最新赛事资讯', '赛事中心 · 本地演示']
  ];
  let hu_active_feed = 'recommend';
  let hu_active_topic = 'all';
  let hu_rendered_count = 0;
  const hu_page_size = 6;
  let hu_loading = false;
  let hu_observer;

  hu_ai_entry.addEventListener('click', event => {
    if (window.parent === window) return;
    event.preventDefault();
    window.parent.postMessage({ type: 'hu_app_navigate', key: 'ai' }, '*');
  });

  function hu_create_card(hu_item) {
    const hu_card = document.createElement('a');
    hu_card.className = 'hu_news_card';
    hu_card.href = 'hu_detail_page.html?id=' + encodeURIComponent(hu_item.id);
    hu_card.dataset.category = hu_item.category;
    hu_card.dataset.author = hu_item.author;
    hu_card.dataset.topics = (hu_item.topics || []).join(' ');
    hu_card.dataset.feeds = (hu_item.feeds || []).join(' ');
    hu_card.dataset.oasis = String(Boolean(hu_item.isOasis || (hu_item.feeds || []).includes('oasis')));
    hu_card.dataset.video = String(Boolean(hu_item.isVideo || (hu_item.feeds || []).includes('video')));
    hu_card.dataset.followed = String((hu_item.feeds || []).includes('follow'));
    hu_card.setAttribute('aria-label', '打开资讯：' + hu_item.title);

    const hu_thumb = document.createElement('div');
    hu_thumb.className = 'hu_news_thumb';
    const hu_read = document.createElement('span');
    hu_read.className = 'hu_news_read';
    hu_read.textContent = hu_item.readCount || '资讯';
    hu_thumb.appendChild(hu_read);
    if (hu_card.dataset.video === 'true') {
      const hu_play = document.createElement('span');
      hu_play.className = 'hu_news_play';
      hu_play.setAttribute('aria-hidden', 'true');
      hu_play.textContent = '▶';
      hu_thumb.appendChild(hu_play);
    }

    const hu_thumb_text = document.createElement('span');
    hu_thumb_text.className = 'hu_news_thumb_text';
    String(hu_item.thumbnailText || hu_item.title).split('\n').forEach((hu_line, hu_index) => {
      if (hu_index) hu_thumb_text.appendChild(document.createElement('br'));
      hu_thumb_text.appendChild(document.createTextNode(hu_line));
    });
    hu_thumb.appendChild(hu_thumb_text);

    const hu_body = document.createElement('div');
    hu_body.className = 'hu_news_card_body';
    const hu_title = document.createElement('div');
    hu_title.className = 'hu_news_title';
    hu_title.textContent = hu_item.title;
    const hu_meta = document.createElement('div');
    hu_meta.className = 'hu_news_meta';
    const hu_tag = document.createElement('span');
    hu_tag.className = 'hu_news_tag';
    hu_tag.textContent = hu_item.category;
    const hu_author = document.createElement('span');
    hu_author.textContent = hu_item.author;
    hu_meta.append(hu_tag, hu_author);
    hu_body.append(hu_title, hu_meta);
    hu_card.append(hu_thumb, hu_body);
    return hu_card;
  }

  function hu_matches_feed(card, feed) {
    const hu_feeds = card.dataset.feeds.split(' ');
    if (feed === 'events') return card.dataset.category === '赛事';
    if (feed === 'official') return card.dataset.author === '和平营地';
    return feed === 'recommend' || hu_feeds.includes(feed);
  }

  function hu_matches_topic(card, topic) {
    return topic === 'all' || card.dataset.topics.split(' ').includes(topic);
  }

  function hu_get_visible_cards() {
    return hu_cards.filter(card => hu_matches_feed(card, hu_active_feed) && hu_matches_topic(card, hu_active_topic));
  }

  function hu_render_feed() {
    hu_visible_cards = hu_get_visible_cards();
    hu_rendered_count = 0;
    hu_loading = false;
    const hu_first_batch_size = hu_observer ? hu_page_size : hu_visible_cards.length;
    const hu_first_batch = hu_visible_cards.slice(0, hu_first_batch_size);
    hu_grid.replaceChildren(...hu_first_batch);
    hu_rendered_count = hu_first_batch.length;
    hu_empty.hidden = hu_visible_cards.length > 0;
    hu_load_more.textContent = hu_rendered_count < hu_visible_cards.length ? '上滑加载更多' : '没有更多内容';
    if (hu_observer) {
      if (hu_rendered_count < hu_visible_cards.length) hu_observer.observe(hu_load_more);
      else hu_observer.unobserve(hu_load_more);
    }
  }

  hu_tabs.addEventListener('click', event => {
    const hu_tab = event.target.closest('[data-feed]');
    if (!hu_tab) return;
    hu_active_feed = hu_tab.dataset.feed;
    hu_tabs.querySelectorAll('[data-feed]').forEach(tab => tab.classList.toggle('active', tab === hu_tab));
    hu_render_feed();
    const hu_tab_bounds = hu_tab.getBoundingClientRect();
    const hu_tabs_bounds = hu_tabs.getBoundingClientRect();
    hu_tabs.scrollBy({ left: hu_tab_bounds.left - hu_tabs_bounds.left - (hu_tabs_bounds.width - hu_tab_bounds.width) / 2, behavior: 'smooth' });
  });

  hu_topics.addEventListener('click', event => {
    const hu_topic = event.target.closest('[data-topic]');
    if (!hu_topic) return;
    hu_active_topic = hu_topic.dataset.topic;
    hu_topics.querySelectorAll('[data-topic]').forEach(topic => topic.classList.toggle('active', topic === hu_topic));
    hu_render_feed();
  });

  hu_page.querySelectorAll('.hu_news_tool').forEach(tool => {
    const hu_feedback = () => {
      tool.classList.add('hu_news_tool_tapped');
      window.setTimeout(() => tool.classList.remove('hu_news_tool_tapped'), 180);
      const hu_tool_name = tool.dataset.tool;
      if (hu_tool_name === '攻略专区') {
        const hu_metro_topic = hu_topics.querySelector('[data-topic="metro"]');
        if (hu_metro_topic) hu_metro_topic.click();
        return;
      }
      if (hu_tool_name === '福利中心') {
        hu_page.querySelector('.hu_news_banner').scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.hu_app_notify('福利中心活动为页面演示内容');
        return;
      }
      window.hu_app_notify(hu_tool_name + '暂未接入服务，当前为界面演示');
    };
    tool.addEventListener('click', hu_feedback);
  });

  hu_page.querySelectorAll('.hu_news_banner_pips button').forEach((hu_pip, hu_index) => {
    hu_pip.addEventListener('click', () => {
      const hu_slide = hu_banner_slides[hu_index];
      hu_banner_copy.querySelector('strong').textContent = hu_slide[0];
      hu_banner_copy.querySelector('b').textContent = hu_slide[1];
      hu_banner_copy.querySelector('small').textContent = hu_slide[2];
      hu_page.querySelectorAll('.hu_news_banner_pips button').forEach(button => button.classList.toggle('active', button === hu_pip));
    });
  });
  hu_page.querySelector('.hu_news_banner_button').addEventListener('click', () => {
    window.hu_app_notify('活动详情为本地页面演示，尚未接入活动服务');
  });

  function hu_load_next_page() {
    if (hu_loading || hu_rendered_count >= hu_visible_cards.length) {
      hu_load_more.textContent = '没有更多内容';
      if (hu_observer) hu_observer.unobserve(hu_load_more);
      return;
    }
    hu_loading = true;
    hu_load_more.textContent = '正在加载…';
    window.setTimeout(() => {
      const hu_next_batch = hu_visible_cards.slice(hu_rendered_count, hu_rendered_count + hu_page_size);
      hu_grid.append(...hu_next_batch);
      hu_rendered_count += hu_next_batch.length;
      hu_loading = false;
      const hu_has_more = hu_rendered_count < hu_visible_cards.length;
      hu_load_more.textContent = hu_has_more ? '继续上滑加载更多' : '没有更多内容';
      if (!hu_has_more && hu_observer) hu_observer.unobserve(hu_load_more);
    }, 250);
  }

  if ('IntersectionObserver' in window) {
    hu_observer = new IntersectionObserver(entries => {
      if (!hu_empty.hidden && !hu_grid.children.length) return;
      if (entries.some(entry => entry.isIntersecting)) hu_load_next_page();
    }, { rootMargin: '240px 0px' });
    hu_observer.observe(hu_load_more);
  }

  hu_load_more.textContent = '正在加载资讯…';
  window.hu_news_data.load()
    .then(hu_items => {
      hu_cards = hu_items.map(hu_create_card);
      hu_grid.setAttribute('aria-busy', 'false');
      hu_render_feed();
    })
    .catch(hu_error => {
      console.error('资讯列表加载失败。', hu_error);
      hu_grid.setAttribute('aria-busy', 'false');
      hu_empty.textContent = '资讯加载失败，请检查本地数据服务后重试';
      hu_empty.hidden = false;
      hu_load_more.textContent = '';
    });

  let hu_touch_start_y = 0;
  let hu_touching_at_top = false;
  hu_page.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return;
    hu_touch_start_y = event.touches[0].clientY;
    hu_touching_at_top = window.scrollY <= 0;
  }, { passive: true });

  hu_page.addEventListener('touchend', event => {
    if (!hu_touching_at_top || !event.changedTouches.length) return;
    const hu_pull_distance = event.changedTouches[0].clientY - hu_touch_start_y;
    hu_touching_at_top = false;
    if (hu_pull_distance >= 64) {
      document.dispatchEvent(new Event('hu_app_refresh_request'));
    }
  }, { passive: true });

  document.addEventListener('hu_app_refresh', () => {
    window.setTimeout(hu_render_feed, 450);
  });

  window.addEventListener('scroll', () => {
    hu_tabs.classList.toggle('hu_news_scrolled', window.scrollY > 8);
  }, { passive: true });
})();
