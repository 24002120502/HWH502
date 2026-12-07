/*
 * 姓名：胡文豪 | 学号：24002120502
 * 时间：2026-12-07 | 大模型：GPT-6 Luna
 */
(function () {
  'use strict';

  const hu_rank_names = ['不屈白银', '英勇黄金', '坚韧铂金', '不朽星钻', '荣耀皇冠'];
  const hu_loot_catalog = [
    '挚爱八音盒', '微光守望烛', '蚀渊之心', '橘猫揽月',
    '星际旅者', '荒野猎手', '鎏金战盔', '冰原信标'
  ];

  function hu_hash(hu_value) {
    let hu_hash_value = 2166136261;
    for (let hu_index = 0; hu_index < hu_value.length; hu_index += 1) {
      hu_hash_value ^= hu_value.charCodeAt(hu_index);
      hu_hash_value = Math.imul(hu_hash_value, 16777619);
    }
    return hu_hash_value >>> 0;
  }

  function hu_format_money(hu_amount) {
    if (hu_amount >= 100000000) {
      return (hu_amount / 100000000).toFixed(2).replace(/\.?0+$/, '') + '亿';
    }
    return (hu_amount / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  }

  function hu_create_demo_data(hu_user) {
    const hu_account_key = String(
      hu_user.accountKey ||
      hu_user.username ||
      [hu_user.provider || 'demo', hu_user.displayName || 'user'].join(':')
    );
    const hu_seed = hu_hash(hu_account_key);
    const hu_games = 80 + (hu_seed % 241);
    const hu_kd = (1.05 + ((hu_seed >>> 8) % 190) / 100).toFixed(2);
    const hu_best_earnings = 420000 + ((hu_seed >>> 16) % 760) * 10000;
    const hu_season_earnings = 30000000 + ((hu_seed >>> 5) % 1000) * 100000;
    const hu_rank = hu_rank_names[hu_seed % hu_rank_names.length];
    const hu_loot_start = hu_seed % hu_loot_catalog.length;
    const hu_matches = [0, 1].map(hu_offset => {
      const hu_match_seed = (hu_seed >>> (hu_offset * 7)) + hu_offset * 193;
      const hu_delta = 10 + (hu_match_seed % 35);
      return {
        placement: '#' + (1 + (hu_match_seed % 16)),
        map: hu_offset === 0 ? '海岛' : '雨林',
        mode: '排位',
        kills: 1 + ((hu_match_seed >>> 4) % 10),
        damage: 450 + ((hu_match_seed >>> 9) % 1700),
        score: 4200 + ((hu_match_seed >>> 13) % 1000),
        delta: (hu_offset === 0 ? '+' : '-') + hu_delta,
        grade: hu_offset === 0 ? 'SS MVP' : 'S MVP',
        time: hu_offset === 0 ? '最近一场' : '上一场'
      };
    });

    return {
      displayName: hu_user.displayName || hu_user.username || '玩家',
      rank: hu_rank,
      points: (2200 + (hu_seed % 700)) + '/3000',
      profile: {
        level: 8 + (hu_seed % 53),
        likes: hu_seed % 300,
        following: hu_seed % 21,
        followers: (hu_seed >>> 4) % 2000,
        visitors: (hu_seed >>> 12) % 800
      },
      currentStats: [
        String(hu_games),
        hu_kd,
        hu_format_money(hu_best_earnings),
        hu_format_money(hu_season_earnings)
      ],
      cumulativeStats: [
        String(hu_games * 3),
        (Number(hu_kd) + 0.18).toFixed(2),
        hu_format_money(Math.round(hu_best_earnings * 1.35)),
        hu_format_money(hu_season_earnings * 3)
      ],
      loot: [0, 1, 2, 3].map(hu_offset => ({
        name: hu_loot_catalog[(hu_loot_start + hu_offset) % hu_loot_catalog.length],
        value: (120000 + (((hu_seed >>> 6) + hu_offset * 7) % 65) * 25000).toLocaleString('zh-CN')
      })),
      matches: hu_matches
    };
  }

  window.hu_demo_game_data = { hu_for_user: hu_create_demo_data };
})();
