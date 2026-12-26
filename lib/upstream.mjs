// 米家三游戏（星铁 / 原神 / 绝区零）公开 UID 抓取与统一数据标准化模块
// 供本地 server.mjs 与 Vercel api/uid.js 共用，保证单点维护

const GENSHIN_AVATAR_MAP = {
  10000089: { name: '芙宁娜', icon: 'UI_AvatarIcon_Furina' },
  10000087: { name: '那维莱特', icon: 'UI_AvatarIcon_Neuvillette' },
  10000096: { name: '阿蕾奇诺', icon: 'UI_AvatarIcon_Arlecchino' },
  10000052: { name: '雷电将军', icon: 'UI_AvatarIcon_Shougun' },
  10000073: { name: '纳西妲', icon: 'UI_AvatarIcon_Nahida' },
  10000106: { name: '玛薇卡', icon: 'UI_AvatarIcon_Mavuika' },
  10000103: { name: '希诺宁', icon: 'UI_AvatarIcon_Xilonen' },
  10000107: { name: '茜特菈莉', icon: 'UI_AvatarIcon_Citlali' },
  10000047: { name: '枫原万叶', icon: 'UI_AvatarIcon_Kazuha' },
  10000030: { name: '钟离', icon: 'UI_AvatarIcon_Zhongli' },
  10000060: { name: '夜兰', icon: 'UI_AvatarIcon_Yelan' },
  10000046: { name: '胡桃', icon: 'UI_AvatarIcon_Hutao' },
  10000032: { name: '班尼特', icon: 'UI_AvatarIcon_Bennett' },
  10000025: { name: '行秋', icon: 'UI_AvatarIcon_Xingqiu' },
  10000023: { name: '香菱', icon: 'UI_AvatarIcon_Xiangling' }
};

const ZZZ_AVATAR_MAP = {
  1191: { name: '艾莲', icon: '/ui/zzz/IconRoleCircle21.png' },
  1311: { name: '耀嘉音', icon: '/ui/zzz/IconRoleCircle36.png' },
  1261: { name: '简', icon: '/ui/zzz/IconRoleCircle24.png' },
  1241: { name: '朱鸢', icon: '/ui/zzz/IconRoleCircle23.png' },
  1171: { name: '柏妮思', icon: '/ui/zzz/IconRoleCircle32.png' },
  1141: { name: '莱卡恩', icon: '/ui/zzz/IconRoleCircle18.png' },
  1011: { name: '安比', icon: '/ui/zzz/IconRoleCircle01.png' }
};

export function normalizeGenshin(uid, raw) {
  const p = raw.playerInfo || {};
  const list = Array.isArray(raw.avatarInfoList) ? raw.avatarInfoList : [];
  return {
    game: 'genshin',
    player: {
      uid: String(uid),
      nickname: p.nickname || '旅行者',
      level: p.level || '-',
      world_level: p.worldLevel ?? '-',
      signature: p.signature || '',
      space_info: {
        avatar_count: Array.isArray(p.showAvatarInfoList) ? p.showAvatarInfoList.length : list.length,
        achievement_count: p.finishAchievementNum ?? '-'
      }
    },
    characters: list.map((av) => {
      const id = String(av.avatarId || '');
      const meta = GENSHIN_AVATAR_MAP[av.avatarId] || { name: `角色 ${id}`, icon: '' };
      const fp = av.fightPropMap || {};
      const equips = Array.isArray(av.equipList) ? av.equipList : [];
      const weaponObj = equips.find((e) => e.weapon);
      const artifacts = equips.filter((e) => e.reliquary);
      return {
        id,
        name: meta.name,
        rarity: 5,
        level: Number(av.propMap?.['4001']?.val || 0),
        rank: Array.isArray(av.talentIdList) ? av.talentIdList.length : 0,
        icon: meta.icon ? `https://enka.network/ui/${meta.icon}.png` : '',
        light_cone: weaponObj
          ? {
              name: '已装备武器',
              level: Number(weaponObj.weapon?.level || 0),
              rank: Number(Object.values(weaponObj.weapon?.affixMap || {})[0] || 0) + 1
            }
          : null,
        skills: Object.entries(av.skillLevelMap || {}).map(([k, v]) => ({ type_text: k, level: Number(v || 0) })),
        relics: artifacts.map((a) => ({
          level: Math.max(0, Number(a.reliquary?.level || 1) - 1),
          rarity: Number(a.flat?.rankLevel || 5)
        })),
        attributes: [
          { field: 'hp', value: Number(fp['2000'] || 0) },
          { field: 'atk', value: Number(fp['2001'] || 0) },
          { field: 'def', value: Number(fp['2002'] || 0) },
          { field: 'crit_rate', value: Number(fp['20'] || 0) },
          { field: 'crit_dmg', value: Number(fp['22'] || 0) },
          { field: 'er', value: Number(fp['23'] || 0) },
          { field: 'em', value: Number(fp['28'] || 0) }
        ],
        additions: []
      };
    })
  };
}

export function normalizeZzz(uid, raw) {
  const social = raw.PlayerInfo?.SocialDetail?.ProfileDetail || {};
  const list = raw.PlayerInfo?.ShowcaseDetail?.AvatarList || [];
  return {
    game: 'zzz',
    player: {
      uid: String(uid),
      nickname: social.Nickname || '绳匠',
      level: social.Level || '-',
      world_level: '-',
      signature: raw.PlayerInfo?.SocialDetail?.Desc || '',
      space_info: { avatar_count: list.length, achievement_count: '-' }
    },
    characters: list.map((av) => {
      const id = String(av.Id || '');
      const meta = ZZZ_AVATAR_MAP[av.Id] || { name: `代理人 ${id}`, icon: '' };
      return {
        id,
        name: meta.name,
        rarity: 5,
        level: Number(av.Level || 0),
        rank: Number(av.Rank || 0),
        icon: meta.icon ? `https://enka.network${meta.icon}` : '',
        light_cone: av.Weapon
          ? { name: '已装备音擎', level: Number(av.Weapon.Level || 0), rank: Number(av.Weapon.UpgradeLevel || 1) }
          : null,
        skills: (av.SkillLevelList || []).map((s) => ({ type_text: String(s.Index), level: Number(s.Level || 0) })),
        relics: (av.EquippedList || []).map((d) => ({ level: Number(d.Equipment?.Level || 0), rarity: 5 })),
        attributes: [],
        additions: []
      };
    })
  };
}

export async function fetchNormalizedUid({ game = 'hsr', uid, lang = 'cn' }) {
  const cleanGame = ['hsr', 'genshin', 'zzz'].includes(game) ? game : 'hsr';
  const cleanUid = String(uid || '').trim();
  if (!/^\d{8,10}$/.test(cleanUid)) {
    return { status: 400, body: { error: 'UID 格式不对，请输入纯数字游戏内 UID。' } };
  }

  const urls =
    cleanGame === 'genshin'
      ? [`https://enka.network/api/uid/${cleanUid}/`]
      : cleanGame === 'zzz'
      ? [`https://enka.network/api/zzz/uid/${cleanUid}/`]
      : [
          `https://api.mihomo.me/sr_info_parsed/${cleanUid}?lang=${encodeURIComponent(lang)}`,
          `https://api.mihomo.me/sr_info_parsed/${cleanUid}?lang=chs`
        ];

  let lastError = '上游接口暂不可用，请稍后再试。';
  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const upstream = await fetch(url, {
        headers: { 'User-Agent': 'HoYo-UID-Board/1.0', Accept: 'application/json' },
        signal: controller.signal
      });
      clearTimeout(timer);

      if (upstream.status === 400) {
        return { status: 400, body: { error: 'UID 无效：请核对对应游戏内的 UID（不要填成米游社通行证 ID）。' } };
      }
      if (upstream.status === 404) {
        return { status: 404, body: { error: '未查到该 UID 的公开展柜，请确认 UID 无误且游戏内已开启展示。' } };
      }
      if (upstream.status === 424 || upstream.status === 429) {
        return { status: upstream.status, body: { error: '上游接口暂时限流或维护中，请 1–2 分钟后重试。' } };
      }
      if (!upstream.ok) {
        lastError = `上游状态码 ${upstream.status}`;
        continue;
      }

      const raw = await upstream.json();
      const normalized =
        cleanGame === 'genshin'
          ? normalizeGenshin(cleanUid, raw)
          : cleanGame === 'zzz'
          ? normalizeZzz(cleanUid, raw)
          : { game: 'hsr', ...raw };

      return { status: 200, body: normalized };
    } catch (err) {
      lastError = err?.name === 'AbortError' ? '上游请求超时，请稍后再试。' : `请求上游失败：${err?.message || '未知错误'}`;
    }
  }

  return { status: 502, body: { error: lastError } };
}
