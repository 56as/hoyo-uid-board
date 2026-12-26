// 三世界角色厨主题（星铁银河车票 / 原神羊皮手账 / 绝区零街头杂志）
const STORAGE_PREFIX = 'hoyo_uid_board_oshi_v4_';
const HSR_CDN = 'https://cdn.jsdelivr.net/gh/Mar-7th/StarRailRes@master';
const ENKA_UI = 'https://enka.network/ui';

export function proxyImg(url) {
  if (!url) return '';
  if (url.startsWith('/api/img')) return url;
  if (url.startsWith('https://cdn.jsdelivr.net/') || url.startsWith('https://enka.network/') || url.startsWith('https://raw.githubusercontent.com/')) {
    return `/api/img?u=${encodeURIComponent(url)}`;
  }
  return url;
}

export const GAME_OSHI_THEMES = {
  hsr: {
    acheron: {
      id: 'acheron', name: '黄泉', displayEn: 'ACHERON', tag: '银河车票 · 雷渊', quote: '「为逝者哀哭。」',
      portrait: `${HSR_CDN}/image/character_portrait/1308.png`, avatar: `${HSR_CDN}/icon/character/1308.png`,
      vars: { '--bg-1': '#0E0A16', '--bg-2': '#1D1128', '--surface': '#171122', '--surface-alt': 'rgba(224, 79, 123, 0.14)', '--heading': '#FAF0F5', '--text': '#E3D7E6', '--muted': '#A695B3', '--accent': '#E04F7B', '--accent-2': '#F0CF85', '--border': 'rgba(240, 207, 133, 0.34)', '--hero-bg': '#1B1126', '--hero-text': '#FDF5F8', '--hero-muted': '#D7C0D6' }
    },
    robin: {
      id: 'robin', name: '知更鸟', displayEn: 'ROBIN', tag: '银河车票 · 谐乐', quote: '「希望有羽毛和翅膀。」',
      portrait: `${HSR_CDN}/image/character_portrait/1309.png`, avatar: `${HSR_CDN}/icon/character/1309.png`,
      vars: { '--bg-1': '#0F1326', '--bg-2': '#1D1E40', '--surface': '#171A34', '--surface-alt': 'rgba(234, 196, 118, 0.15)', '--heading': '#FCF7EB', '--text': '#E4E6F5', '--muted': '#A6ACC9', '--accent': '#EAC476', '--accent-2': '#8FA4FF', '--border': 'rgba(234, 196, 118, 0.38)', '--hero-bg': '#1E2042', '--hero-text': '#FFFBF0', '--hero-muted': '#CFD4EE' }
    },
    aventurine: {
      id: 'aventurine', name: '砂金', displayEn: 'AVENTURINE', tag: '银河车票 · 翡翠', quote: '「所有，或一无所有。」',
      portrait: `${HSR_CDN}/image/character_portrait/1304.png`, avatar: `${HSR_CDN}/icon/character/1304.png`,
      vars: { '--bg-1': '#09141C', '--bg-2': '#10272E', '--surface': '#0F2129', '--surface-alt': 'rgba(60, 208, 160, 0.14)', '--heading': '#F6F1DF', '--text': '#D8ECEA', '--muted': '#92B8B5', '--accent': '#3CD0A0', '--accent-2': '#EBC66C', '--border': 'rgba(235, 198, 108, 0.34)', '--hero-bg': '#122A31', '--hero-text': '#FAF6EA', '--hero-muted': '#BBDAD6' }
    },
    firefly: {
      id: 'firefly', name: '流萤', displayEn: 'FIREFLY', tag: '银河车票 · 萤火', quote: '「直到将一切燃烧殆尽。」',
      portrait: `${HSR_CDN}/image/character_portrait/1310.png`, avatar: `${HSR_CDN}/icon/character/1310.png`,
      vars: { '--bg-1': '#0B161A', '--bg-2': '#152B2B', '--surface': '#122426', '--surface-alt': 'rgba(104, 225, 178, 0.14)', '--heading': '#EFFCF7', '--text': '#D8EDE7', '--muted': '#94B8AE', '--accent': '#68E1B2', '--accent-2': '#F2A96B', '--border': 'rgba(104, 225, 178, 0.34)', '--hero-bg': '#173030', '--hero-text': '#F4FFFA', '--hero-muted': '#BFE2D7' }
    },
    ruanmei: {
      id: 'ruanmei', name: '阮·梅', displayEn: 'RUAN MEI', tag: '银河车票 · 青瓷', quote: '「生命是一场精致的实验。」',
      portrait: `${HSR_CDN}/image/character_portrait/1303.png`, avatar: `${HSR_CDN}/icon/character/1303.png`,
      vars: { '--bg-1': '#0A151C', '--bg-2': '#122B33', '--surface': '#11242D', '--surface-alt': 'rgba(84, 203, 198, 0.14)', '--heading': '#EEF9F8', '--text': '#D5E9E9', '--muted': '#92B3B7', '--accent': '#54CBC6', '--accent-2': '#E3B878', '--border': 'rgba(227, 184, 120, 0.34)', '--hero-bg': '#142E36', '--hero-text': '#F2FCFB', '--hero-muted': '#BADDDD' }
    },
    theherta: {
      id: 'theherta', name: '大黑塔', displayEn: 'THE HERTA', tag: '银河车票 · 魔导', quote: '「天才的凝视。」',
      portrait: `${HSR_CDN}/image/character_portrait/1401.png`, avatar: `${HSR_CDN}/icon/character/1401.png`,
      vars: { '--bg-1': '#120C21', '--bg-2': '#241745', '--surface': '#1C1335', '--surface-alt': 'rgba(166, 124, 255, 0.16)', '--heading': '#F6F0FF', '--text': '#E3DAF5', '--muted': '#AE9FD1', '--accent': '#A67CFF', '--accent-2': '#F0C975', '--border': 'rgba(240, 201, 117, 0.36)', '--hero-bg': '#251847', '--hero-text': '#FAF7FF', '--hero-muted': '#D2C6EE' }
    },
    sunday: {
      id: 'sunday', name: '星期日', displayEn: 'SUNDAY', tag: '银河车票 · 圣堂', quote: '「愿明日依然安宁。」',
      portrait: `${HSR_CDN}/image/character_portrait/1313.png`, avatar: `${HSR_CDN}/icon/character/1313.png`,
      vars: { '--bg-1': '#0D1324', '--bg-2': '#1B2542', '--surface': '#151E38', '--surface-alt': 'rgba(232, 198, 126, 0.14)', '--heading': '#FCF7EB', '--text': '#E0E6F5', '--muted': '#A0ACC9', '--accent': '#E8C67E', '--accent-2': '#79A7FF', '--border': 'rgba(232, 198, 126, 0.36)', '--hero-bg': '#1E2A4A', '--hero-text': '#FFFBF2', '--hero-muted': '#CDD7EE' }
    }
  },
  // 原神：暖象牙羊皮卷 + 复古烫金手账风（彻底跳出暗黑 AI 模板）
  genshin: {
    furina: {
      id: 'furina', name: '芙宁娜', displayEn: 'FURINA', tag: '冒险手账 · 水幕', quote: '「世界不过是一座盛大的舞台。」', lightMode: true,
      portrait: `${ENKA_UI}/UI_Gacha_AvatarImg_Furina.png`, avatar: `${ENKA_UI}/UI_AvatarIcon_Furina.png`,
      vars: { '--bg-1': '#F3ECE0', '--bg-2': '#E9DFC9', '--surface': '#FBF7EE', '--surface-alt': '#E6EEF7', '--heading': '#1E355E', '--text': '#2A3342', '--muted': '#6A655A', '--accent': '#2B6CB0', '--accent-2': '#B88930', '--border': '#C8B48A', '--hero-bg': '#1E355E', '--hero-text': '#FAF5E8', '--hero-muted': '#D6E2F0' }
    },
    neuvillette: {
      id: 'neuvillette', name: '那维莱特', displayEn: 'NEUVILLETTE', tag: '冒险手账 · 律法', quote: '「潮水啊，我已归来。」', lightMode: true,
      portrait: `${ENKA_UI}/UI_Gacha_AvatarImg_Neuvillette.png`, avatar: `${ENKA_UI}/UI_AvatarIcon_Neuvillette.png`,
      vars: { '--bg-1': '#F2ECE1', '--bg-2': '#E6DEC9', '--surface': '#FAF7EF', '--surface-alt': '#E3ECF5', '--heading': '#1B3654', '--text': '#273240', '--muted': '#66635A', '--accent': '#26619C', '--accent-2': '#9E7B34', '--border': '#C2AF88', '--hero-bg': '#1B3654', '--hero-text': '#F8F4EA', '--hero-muted': '#CFDCEB' }
    },
    arlecchino: {
      id: 'arlecchino', name: '阿蕾奇诺', displayEn: 'ARLECCHINO', tag: '冒险手账 · 赤月', quote: '「命运的账簿从不出错。」', lightMode: true,
      portrait: `${ENKA_UI}/UI_Gacha_AvatarImg_Arlecchino.png`, avatar: `${ENKA_UI}/UI_AvatarIcon_Arlecchino.png`,
      vars: { '--bg-1': '#F4ECE6', '--bg-2': '#E8DBD2', '--surface': '#FCF8F4', '--surface-alt': '#F5E4E4', '--heading': '#5C1B24', '--text': '#332426', '--muted': '#766162', '--accent': '#A82638', '--accent-2': '#B8873D', '--border': '#CAA999', '--hero-bg': '#4A1820', '--hero-text': '#FDF6F0', '--hero-muted': '#E8CFD0' }
    },
    shougun: {
      id: 'shougun', name: '雷电将军', displayEn: 'RAIDEN SHOGUN', tag: '冒险手账 · 稻妻', quote: '「此刻，寂灭之时。」', lightMode: true,
      portrait: `${ENKA_UI}/UI_Gacha_AvatarImg_Shougun.png`, avatar: `${ENKA_UI}/UI_AvatarIcon_Shougun.png`,
      vars: { '--bg-1': '#F3EEF6', '--bg-2': '#E7DFEE', '--surface': '#FBF8FD', '--surface-alt': '#EDE4F5', '--heading': '#3F2366', '--text': '#2D243A', '--muted': '#6D627C', '--accent': '#6B3FA0', '--accent-2': '#B68A38', '--border': '#C5B4D4', '--hero-bg': '#3A215C', '--hero-text': '#FAF6FF', '--hero-muted': '#DCD0EC' }
    },
    mavuika: {
      id: 'mavuika', name: '玛薇卡', displayEn: 'MAVUIKA', tag: '冒险手账 · 烈阳', quote: '「为纳塔燃起不灭之火。」', lightMode: true,
      portrait: `${ENKA_UI}/UI_Gacha_AvatarImg_Mavuika.png`, avatar: `${ENKA_UI}/UI_AvatarIcon_Mavuika.png`,
      vars: { '--bg-1': '#F6EFE4', '--bg-2': '#ECE0CE', '--surface': '#FDF9F2', '--surface-alt': '#F8E8DA', '--heading': '#6E2B14', '--text': '#36271F', '--muted': '#786254', '--accent': '#C4491E', '--accent-2': '#C48A28', '--border': '#D0B090', '--hero-bg': '#5E2411', '--hero-text': '#FFF8F0', '--hero-muted': '#EDD4C2' }
    },
    nahida: {
      id: 'nahida', name: '纳西妲', displayEn: 'NAHIDA', tag: '冒险手账 · 净草', quote: '「知识与你分享。」', lightMode: true,
      portrait: `${ENKA_UI}/UI_Gacha_AvatarImg_Nahida.png`, avatar: `${ENKA_UI}/UI_AvatarIcon_Nahida.png`,
      vars: { '--bg-1': '#F2F4EA', '--bg-2': '#E4EAD9', '--surface': '#FAFBF5', '--surface-alt': '#E4EFE0', '--heading': '#225236', '--text': '#25362B', '--muted': '#607063', '--accent': '#2E7D4F', '--accent-2': '#B39334', '--border': '#B5C7A8', '--hero-bg': '#224E35', '--hero-text': '#F6FBF5', '--hero-muted': '#CBE3D0' }
    }
  },
  // 绝区零：新艾利都街头潮流杂志风（酸橙/霓虹 + 粗黑描边 + 硬核位移阴影）
  zzz: {
    ellen: {
      id: 'ellen', name: '艾莲', displayEn: 'ELLEN JOE', tag: 'INTER-KNOT // 冰鲨', quote: '「麻烦事快点解决，我想睡觉。」',
      portrait: `${ENKA_UI}/zzz/IconRole21.png`, avatar: `${ENKA_UI}/zzz/IconRoleCircle21.png`,
      vars: { '--bg-1': '#101114', '--bg-2': '#181A20', '--surface': '#1B1D24', '--surface-alt': '#252832', '--heading': '#FFFFFF', '--text': '#E8EBF0', '--muted': '#9CA3B2', '--accent': '#FF2E63', '--accent-2': '#D6FF3D', '--border': '#050507', '--hero-bg': '#191B22', '--hero-text': '#FFFFFF', '--hero-muted': '#C0C6D4' }
    },
    astra: {
      id: 'astra', name: '耀嘉音', displayEn: 'ASTRA YAO', tag: 'INTER-KNOT // 星光', quote: '「把这首歌送给新艾利都！」',
      portrait: `${ENKA_UI}/zzz/IconRole36.png`, avatar: `${ENKA_UI}/zzz/IconRoleCircle36.png`,
      vars: { '--bg-1': '#121016', '--bg-2': '#1B1722', '--surface': '#201B29', '--surface-alt': '#2C2538', '--heading': '#FFFFFF', '--text': '#F0EBF5', '--muted': '#B2A8C2', '--accent': '#FFD84D', '--accent-2': '#FF4DB8', '--border': '#050507', '--hero-bg': '#1F1A28', '--hero-text': '#FFFFFF', '--hero-muted': '#D6CCE4' }
    },
    jane: {
      id: 'jane', name: '简', displayEn: 'JANE DOE', tag: 'INTER-KNOT // 霓虹', quote: '「别眨眼，抓不住我的。」',
      portrait: `${ENKA_UI}/zzz/IconRole24.png`, avatar: `${ENKA_UI}/zzz/IconRoleCircle24.png`,
      vars: { '--bg-1': '#120F12', '--bg-2': '#1C161C', '--surface': '#221A22', '--surface-alt': '#30232F', '--heading': '#FFFFFF', '--text': '#F2E8EE', '--muted': '#B8A2B0', '--accent': '#FF3878', '--accent-2': '#FFAA33', '--border': '#050507', '--hero-bg': '#211821', '--hero-text': '#FFFFFF', '--hero-muted': '#DCC4D2' }
    },
    zhuyuan: {
      id: 'zhuyuan', name: '朱鸢', displayEn: 'ZHU YUAN', tag: 'INTER-KNOT // 治安', quote: '「刑侦特勤组，全员就位。」',
      portrait: `${ENKA_UI}/zzz/IconRole23.png`, avatar: `${ENKA_UI}/zzz/IconRoleCircle23.png`,
      vars: { '--bg-1': '#0E1218', '--bg-2': '#161D26', '--surface': '#1B222E', '--surface-alt': '#242E3D', '--heading': '#FFFFFF', '--text': '#E5EEF8', '--muted': '#9BB0C7', '--accent': '#38C8FF', '--accent-2': '#FF6B3D', '--border': '#050507', '--hero-bg': '#18202B', '--hero-text': '#FFFFFF', '--hero-muted': '#C2D4E8' }
    },
    burnice: {
      id: 'burnice', name: '柏妮思', displayEn: 'BURNICE', tag: 'INTER-KNOT // 焰火', quote: '「再来一杯特调燃油！」',
      portrait: `${ENKA_UI}/zzz/IconRole32.png`, avatar: `${ENKA_UI}/zzz/IconRoleCircle32.png`,
      vars: { '--bg-1': '#14100D', '--bg-2': '#1E1712', '--surface': '#241C16', '--surface-alt': '#33261D', '--heading': '#FFFFFF', '--text': '#F5EBE2', '--muted': '#BFA997', '--accent': '#FF7B29', '--accent-2': '#D6FF3D', '--border': '#050507', '--hero-bg': '#221A14', '--hero-text': '#FFFFFF', '--hero-muted': '#E2CFC0' }
    }
  }
};

let currentState = {
  game: 'hsr',
  oshiId: 'acheron',
  customBg: '',
  vars: { ...GAME_OSHI_THEMES.hsr.acheron.vars }
};

export function getThemesForGame(game) {
  return GAME_OSHI_THEMES[game] || GAME_OSHI_THEMES.hsr;
}

export function applyTheme(state) {
  const game = GAME_OSHI_THEMES[state.game] ? state.game : currentState.game;
  const map = getThemesForGame(game);
  const firstKey = Object.keys(map)[0];
  const base = map[state.oshiId] || map[firstKey];

  currentState = {
    game,
    oshiId: base.id,
    customBg: state.customBg ?? '',
    vars: { ...base.vars, ...(state.vars || {}) }
  };

  document.body.dataset.game = game;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(currentState.vars)) {
    root.style.setProperty(k, v);
  }

  const bgImg = document.getElementById('oshiPortraitImg');
  const quoteEl = document.getElementById('oshiQuoteText');
  const tagEl = document.getElementById('stageOshiTag');
  const wmEl = document.getElementById('stageWatermark');
  if (bgImg) {
    bgImg.src = currentState.customBg || proxyImg(base.portrait);
    bgImg.alt = `${base.name} 立绘`;
  }
  if (quoteEl) quoteEl.textContent = base.quote;
  if (tagEl) tagEl.textContent = `${base.name}厨 · ${base.tag}`;
  if (wmEl) wmEl.textContent = base.displayEn || base.name;

  try {
    localStorage.setItem(STORAGE_PREFIX + game, JSON.stringify(currentState));
  } catch {
    // ignore
  }
  return currentState;
}

export function initThemeForGame(game, urlOshi = '', urlBg = '') {
  const map = getThemesForGame(game);
  if (urlOshi && map[urlOshi]) {
    return applyTheme({ game, oshiId: urlOshi, customBg: urlBg, vars: map[urlOshi].vars });
  }
  try {
    const saved = localStorage.getItem(STORAGE_PREFIX + game);
    if (saved) return applyTheme({ ...JSON.parse(saved), game });
  } catch {
    // ignore
  }
  const firstKey = Object.keys(map)[0];
  return applyTheme({ game, oshiId: firstKey, vars: map[firstKey].vars });
}

export function getCurrentThemeState() {
  return currentState;
}

export function buildShareUrl(uid = '') {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('game', currentState.game);
  if (uid) url.searchParams.set('uid', uid);
  url.searchParams.set('oshi', currentState.oshiId);
  if (currentState.customBg) url.searchParams.set('bg', currentState.customBg);
  return url.toString();
}
