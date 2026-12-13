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
  const hu_banner = hu_page.querySelector('.hu_news_banner');
  let hu_banner_slides = Array.from(hu_banner.querySelectorAll('[data-banner-slide]'));
  let hu_banner_pips = Array.from(hu_banner.querySelectorAll('[data-banner-index]'));
  const hu_banner_toggle = hu_banner.querySelector('.hu_news_banner_toggle');
  const hu_motion_query = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hu_active_banner_index = 0;
  let hu_banner_timer = 0;
  let hu_banner_pointer_x = null;
  let hu_banner_focus_paused = false;
  let hu_banner_paused = false;
  let hu_cards = [];
  let hu_visible_cards = [];
  let hu_active_feed = 'recommend';
  let hu_active_topic = 'all';
  let hu_rendered_count = 0;
  const hu_page_size = 6;
  let hu_loading = false;
  let hu_observer;

  function hu_show_banner_slide(index) {
    hu_active_banner_index = (index + hu_banner_slides.length) % hu_banner_slides.length;
    hu_banner_slides.forEach((slide, slide_index) => {
      const hu_is_active = slide_index === hu_active_banner_index;
      slide.classList.toggle('hu_news_banner_slide_active', hu_is_active);
      slide.setAttribute('aria-hidden', String(!hu_is_active));
      const hu_title = slide.querySelector('strong');
      slide.setAttribute(
        'aria-label',
        '活动 ' + (slide_index + 1) + ' / ' + hu_banner_slides.length + '：' + (hu_title ? hu_title.textContent : '')
      );
      slide.toggleAttribute('inert', !hu_is_active);
      const hu_action = slide.querySelector('[data-banner-action]');
      if (hu_action) hu_action.tabIndex = hu_is_active ? 0 : -1;
      const hu_video = slide.querySelector('video');
      if (hu_video) {
        if (hu_is_active && !hu_motion_query.matches && !document.hidden) {
          const hu_play = hu_video.play();
          if (hu_play && typeof hu_play.catch === 'function') hu_play.catch(() => {});
        } else {
          hu_video.pause();
        }
      }
    });
    hu_banner_pips.forEach((pip, pip_index) => {
      pip.setAttribute('aria-current', String(pip_index === hu_active_banner_index));
    });
  }

  function hu_stop_banner_autoplay() {
    window.clearInterval(hu_banner_timer);
    hu_banner_timer = 0;
  }

  function hu_start_banner_autoplay() {
    if (
      hu_banner_timer ||
      hu_banner_paused ||
      hu_motion_query.matches ||
      document.hidden ||
      hu_banner.matches(':hover') ||
      hu_banner_focus_paused ||
      hu_banner_pointer_x !== null
    ) return;
    hu_banner_timer = window.setInterval(() => {
      hu_show_banner_slide(hu_active_banner_index + 1);
    }, 5000);
  }

  function hu_update_banner_toggle() {
    const hu_motion_disabled = hu_motion_query.matches;
    const hu_is_paused = hu_banner_paused || hu_banner_focus_paused || hu_motion_disabled;
    hu_banner_toggle.disabled = hu_motion_disabled;
    hu_banner_toggle.textContent = hu_is_paused ? '▶' : 'Ⅱ';
    hu_banner_toggle.setAttribute('aria-pressed', String(hu_is_paused));
    hu_banner_toggle.setAttribute(
      'aria-label',
      hu_motion_disabled && !hu_banner_paused
        ? '自动轮播已因减少动态效果关闭'
        : hu_is_paused ? '启动自动轮播' : '暂停自动轮播'
    );
    hu_banner_toggle.title = hu_banner_toggle.getAttribute('aria-label');
  }

  // 用接口返回的轮播数据重建幻灯片与小圆点；失败时保留 HTML 中的本地演示轮播
  function hu_render_banner(hu_items) {
    if (!Array.isArray(hu_items) || !hu_items.length) return false;

    hu_stop_banner_autoplay();
    const hu_slide_fragment = document.createDocumentFragment();

    hu_items.forEach((hu_item, hu_index) => {
      const hu_slide = document.createElement('article');
      hu_slide.className = 'hu_news_banner_slide' + (hu_index === 0 ? ' hu_news_banner_slide_active' : '');
      hu_slide.dataset.bannerSlide = String(hu_index);
      hu_slide.setAttribute('role', 'group');
      hu_slide.setAttribute('aria-roledescription', '幻灯片');
      hu_slide.setAttribute('aria-hidden', String(hu_index !== 0));
      if (hu_index !== 0) hu_slide.setAttribute('inert', '');

      if (hu_item.media_type === 'video' && hu_item.videoUrl) {
        hu_slide.classList.add('hu_news_banner_slide_media');
        const hu_video = document.createElement('video');
        hu_video.className = 'hu_news_banner_media';
        hu_video.src = hu_item.videoUrl;
        hu_video.muted = true;
        hu_video.loop = true;
        hu_video.playsInline = true;
        hu_video.setAttribute('playsinline', '');
        hu_video.setAttribute('aria-hidden', 'true');
        hu_video.preload = 'metadata';
        hu_video.addEventListener('loadedmetadata', () => {
          if (hu_video.videoHeight > hu_video.videoWidth) {
            hu_slide.classList.add('hu_news_banner_slide_portrait');
          }
        }, { once: true });
        hu_slide.appendChild(hu_video);
      } else if (hu_item.imageUrl) {
        hu_slide.classList.add('hu_news_banner_slide_media');
        const hu_image = document.createElement('img');
        hu_image.className = 'hu_news_banner_media';
        hu_image.src = hu_item.imageUrl;
        hu_image.alt = '';
        hu_image.loading = hu_index === 0 ? 'eager' : 'lazy';
        hu_slide.appendChild(hu_image);
      } else {
        const hu_figures = document.createElement('div');
        hu_figures.className = 'hu_news_banner_figures';
        hu_figures.setAttribute('aria-hidden', 'true');
        hu_figures.innerHTML = '<i></i><i></i><i></i><i></i>';
        hu_slide.appendChild(hu_figures);
      }

      const hu_copy = document.createElement('div');
      hu_copy.className = 'hu_news_banner_copy';
      const hu_strong = document.createElement('strong');
      hu_strong.textContent = hu_item.title || '';
      hu_copy.appendChild(hu_strong);
      if (hu_item.subtitle) {
        const hu_bold = document.createElement('b');
        hu_bold.textContent = hu_item.subtitle;
        hu_copy.appendChild(hu_bold);
      }
      if (hu_item.time_text) {
        const hu_small = document.createElement('small');
        hu_small.textContent = hu_item.time_text;
        hu_copy.appendChild(hu_small);
      }
      const hu_button = document.createElement('button');
      hu_button.className = 'hu_news_banner_button';
      hu_button.type = 'button';
      hu_button.dataset.bannerAction = '';
      hu_button.textContent = hu_item.action_text || '了解详情';
      if (hu_index !== 0) hu_button.tabIndex = -1;
      hu_copy.appendChild(hu_button);
      hu_slide.appendChild(hu_copy);
      hu_slide_fragment.appendChild(hu_slide);
    });

    hu_banner.querySelectorAll('[data-banner-slide]').forEach(slide => slide.remove());
    const hu_pips = hu_banner.querySelector('.hu_news_banner_pips');
    hu_pips.querySelectorAll('[data-banner-index]').forEach(pip => pip.remove());
    hu_banner.insertBefore(hu_slide_fragment, hu_pips);

    hu_banner_slides = Array.from(hu_banner.querySelectorAll('[data-banner-slide]'));
    hu_banner_pips = [];

    const hu_pip_fragment = document.createDocumentFragment();
    hu_banner_slides.forEach((slide, hu_index) => {
      const hu_pip = document.createElement('button');
      hu_pip.type = 'button';
      hu_pip.dataset.bannerIndex = String(hu_index);
      hu_pip.setAttribute('aria-label', '显示活动 ' + (hu_index + 1));
      hu_pip.setAttribute('aria-current', String(hu_index === 0));
      hu_pip.addEventListener('click', () => {
        hu_show_banner_slide(hu_index);
        hu_stop_banner_autoplay();
        hu_start_banner_autoplay();
      });
      hu_banner_pips.push(hu_pip);
      hu_pip_fragment.appendChild(hu_pip);
    });
    hu_pips.insertBefore(hu_pip_fragment, hu_banner_toggle);

    hu_active_banner_index = 0;
    hu_show_banner_slide(0);
    hu_update_banner_toggle();
    if (!hu_banner_paused && !hu_banner_focus_paused) hu_start_banner_autoplay();
    return true;
  }

  function hu_load_banner() {
    if (!window.hu_api_config || !window.hu_api_config.base_url) return;
    window.fetch(window.hu_api_config.base_url + '/api/carousel?position=news_home&limit=5')
      .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(payload => {
        if (!payload || payload.code !== 0 || !Array.isArray(payload.data)) throw new Error('轮播数据格式不正确');
        if (!hu_render_banner(payload.data)) throw new Error('轮播数据为空');
      })
      .catch(error => {
        console.warn('轮播接口加载失败，继续使用本地演示轮播。', error);
      });
  }

  hu_show_banner_slide(0);
  hu_update_banner_toggle();
  hu_banner_pips.forEach((pip, index) => {
    pip.addEventListener('click', () => {
      hu_show_banner_slide(index);
      hu_stop_banner_autoplay();
      hu_start_banner_autoplay();
    });
  });
  hu_banner_toggle.addEventListener('click', () => {
    const hu_is_paused = hu_banner_paused || hu_banner_focus_paused || hu_motion_query.matches;
    if (hu_motion_query.matches) return;
    hu_banner_paused = !hu_is_paused;
    if (!hu_banner_paused) hu_banner_focus_paused = false;
    hu_update_banner_toggle();
    if (hu_banner_paused) hu_stop_banner_autoplay();
    else hu_start_banner_autoplay();
  });
  hu_banner.addEventListener('click', event => {
    const hu_action = event.target.closest('[data-banner-action]');
    if (!hu_action) return;
    const hu_active_slide = hu_banner_slides[hu_active_banner_index];
    const hu_title = hu_active_slide ? hu_active_slide.querySelector('strong') : null;
    window.hu_app_notify((hu_title ? hu_title.textContent : '活动') + '：活动详情为本地页面演示，尚未接入活动服务');
  });
  hu_banner.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      hu_show_banner_slide(hu_active_banner_index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  hu_banner.addEventListener('pointerenter', hu_stop_banner_autoplay);
  hu_banner.addEventListener('pointerleave', () => {
    if (hu_banner_pointer_x === null) hu_start_banner_autoplay();
  });
  hu_banner.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.target.closest('.hu_news_banner_pips, [data-banner-action]')) return;
    hu_banner_pointer_x = event.clientX;
    hu_stop_banner_autoplay();
  });
  hu_banner.addEventListener('pointerup', event => {
    if (hu_banner_pointer_x === null) return;
    const hu_distance = event.clientX - hu_banner_pointer_x;
    hu_banner_pointer_x = null;
    if (Math.abs(hu_distance) > 36) {
      hu_show_banner_slide(hu_active_banner_index + (hu_distance < 0 ? 1 : -1));
    }
    hu_start_banner_autoplay();
  });
  hu_banner.addEventListener('pointercancel', () => {
    hu_banner_pointer_x = null;
    hu_start_banner_autoplay();
  });
  hu_banner.addEventListener('focusin', () => {
    hu_banner_focus_paused = true;
    hu_stop_banner_autoplay();
    hu_update_banner_toggle();
  });
  hu_banner.addEventListener('focusout', event => {
    if (!hu_banner.contains(event.relatedTarget)) {
      hu_banner_focus_paused = false;
      hu_update_banner_toggle();
      hu_start_banner_autoplay();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hu_stop_banner_autoplay();
      const hu_video = hu_banner_slides[hu_active_banner_index]
        ? hu_banner_slides[hu_active_banner_index].querySelector('video')
        : null;
      if (hu_video) hu_video.pause();
    } else {
      hu_start_banner_autoplay();
      hu_show_banner_slide(hu_active_banner_index);
    }
  });
  const hu_handle_motion_change = () => {
    hu_update_banner_toggle();
    if (hu_motion_query.matches) hu_stop_banner_autoplay();
    else hu_start_banner_autoplay();
  };
  if (typeof hu_motion_query.addEventListener === 'function') {
    hu_motion_query.addEventListener('change', hu_handle_motion_change);
  } else {
    hu_motion_query.addListener(hu_handle_motion_change);
  }
  hu_start_banner_autoplay();
  hu_load_banner();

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
    if (hu_item.cover) {
      const hu_base = (window.hu_api_config && window.hu_api_config.base_url)
        ? window.hu_api_config.base_url
        : ('http://' + (window.location.hostname || 'localhost') + ':8502');
      hu_thumb.classList.add('has-cover');
      hu_thumb.style.backgroundImage = 'url("' + hu_base + '/' + hu_item.cover + '")';
    } else {
      String(hu_item.thumbnailText || hu_item.title).split('\n').forEach((hu_line, hu_index) => {
        if (hu_index) hu_thumb_text.appendChild(document.createElement('br'));
        hu_thumb_text.appendChild(document.createTextNode(hu_line));
      });
      hu_thumb.appendChild(hu_thumb_text);
    }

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
