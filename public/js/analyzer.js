// 三游戏通用规则引擎（星铁 / 原神 / 绝区零）：计算五维雷达、练度分与我的 UID 待办结论

const HSR_ASSET_BASE = 'https://cdn.jsdelivr.net/gh/Mar-7th/StarRailRes@master/';

function normalizeIcon(iconPath) {
  if (!iconPath) return '';
  const full = iconPath.startsWith('http') ? iconPath : `${HSR_ASSET_BASE}${iconPath.replace(/^\/+/, '')}`;
  if (full.startsWith('https://cdn.jsdelivr.net/') || full.startsWith('https://enka.network/') || full.startsWith('https://raw.githubusercontent.com/')) {
    return `/api/img?u=${encodeURIComponent(full)}`;
  }
  return full;
}

function sumStats(char) {
  const totals = {};
  const list = [...(char.attributes || []), ...(char.additions || [])];
  for (const item of list) {
    if (!item || !item.field) continue;
    totals[item.field] = (totals[item.field] || 0) + Number(item.value || 0);
  }
  return totals;
}

function findKbChar(kbChars, char) {
  const byId = kbChars.find((c) => c.id && String(c.id) === String(char.id));
  if (byId) return byId;
  return kbChars.find((c) => c.name && c.name === char.name) || null;
}

function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function getGameTerms(game, versionMeta) {
  if (game === 'genshin') {
    return {
      maxCharLevel: versionMeta.maxCharLevel || 90,
      maxRelicLevel: versionMeta.maxRelicLevel || 20,
      relicCount: versionMeta.relicCount || 5,
      weaponWord: '武器',
      relicWord: '圣遗物',
      skillWord: '天赋',
      rankWord: '命'
    };
  }
  if (game === 'zzz') {
    return {
      maxCharLevel: versionMeta.maxCharLevel || 60,
      maxRelicLevel: versionMeta.maxRelicLevel || 15,
      relicCount: versionMeta.relicCount || 6,
      weaponWord: '音擎',
      relicWord: '驱动盘',
      skillWord: '技能',
      rankWord: '影画'
    };
  }
  return {
    maxCharLevel: versionMeta.maxCharLevel || 80,
    maxRelicLevel: versionMeta.maxRelicLevel || 15,
    relicCount: versionMeta.relicCount || 6,
    weaponWord: '光锥',
    relicWord: '遗器',
    skillWord: '行迹',
    rankWord: '魂'
  };
}

function auditSingleCharacter(char, kbEntry, terms) {
  const stats = sumStats(char);
  const issues = [];
  let buildScore = 100;

  const level = Number(char.level || 0);
  const lc = char.light_cone || null;
  const relics = Array.isArray(char.relics) ? char.relics : [];
  const skills = Array.isArray(char.skills) ? char.skills : [];

  if (level < terms.maxCharLevel) {
    issues.push(`角色 Lv.${level}（满 ${terms.maxCharLevel}）`);
    buildScore -= level < terms.maxCharLevel - 10 ? 20 : 10;
  }
  if (!lc) {
    issues.push(`未装${terms.weaponWord}`);
    buildScore -= 25;
  } else if (Number(lc.level || 0) < terms.maxCharLevel) {
    issues.push(`${terms.weaponWord} Lv.${lc.level}`);
    buildScore -= 10;
  }

  if (relics.length < terms.relicCount) {
    issues.push(`${terms.relicWord} ${relics.length}/${terms.relicCount}`);
    buildScore -= (terms.relicCount - relics.length) * 6;
  } else {
    const lowRelics = relics.filter((r) => Number(r.level || 0) < terms.maxRelicLevel).length;
    if (lowRelics > 0) {
      issues.push(`${lowRelics} 件${terms.relicWord}未满 +${terms.maxRelicLevel}`);
      buildScore -= Math.min(18, lowRelics * 4);
    }
  }

  const keySkills = skills.filter((s) => s.type !== 'Basic' && s.type_text !== '普攻' && s.type !== 'Maze');
  const minTargetSkill = kbEntry?.buildTargets?.minSkillLevel || 8;
  const lowSkills = keySkills.filter((s) => Number(s.level || 0) > 0 && Number(s.level || 0) < minTargetSkill);
  if (lowSkills.length > 0 && keySkills.length > 0) {
    issues.push(`${lowSkills.length} 项${terms.skillWord} < ${minTargetSkill} 级`);
    buildScore -= lowSkills.length * 6;
  }

  const targets = kbEntry?.buildTargets || {};
  if (targets.critRate && stats.crit_rate && stats.crit_rate < targets.critRate) {
    issues.push(`暴击 ${(stats.crit_rate * 100).toFixed(0)}% < ${(targets.critRate * 100).toFixed(0)}%`);
    buildScore -= 10;
  }
  if (targets.critDmg && stats.crit_dmg && stats.crit_dmg < targets.critDmg) {
    issues.push(`爆伤 ${(stats.crit_dmg * 100).toFixed(0)}% < ${(targets.critDmg * 100).toFixed(0)}%`);
    buildScore -= 8;
  }
  if (targets.speed && stats.spd && stats.spd < targets.speed) {
    issues.push(`速度 ${Math.round(stats.spd)} < ${targets.speed}`);
    buildScore -= 8;
  }
  if (targets.er && stats.er && stats.er < targets.er) {
    issues.push(`充能 ${(stats.er * 100).toFixed(0)}% < ${(targets.er * 100).toFixed(0)}%`);
    buildScore -= 8;
  }
  if (targets.def && stats.def && stats.def < targets.def) {
    issues.push(`防御 ${Math.round(stats.def)} < ${targets.def}`);
    buildScore -= 10;
  }

  const statBadges = [];
  if (stats.atk) statBadges.push(`攻 ${Math.round(stats.atk)}`);
  if (stats.hp) statBadges.push(`血 ${Math.round(stats.hp)}`);
  if (stats.def && (kbEntry?.buildTargets?.def || stats.def > 2200)) statBadges.push(`防 ${Math.round(stats.def)}`);
  if (stats.spd) statBadges.push(`速 ${Math.round(stats.spd)}`);
  if (stats.crit_rate) statBadges.push(`双暴 ${(stats.crit_rate * 100).toFixed(0)}/${((stats.crit_dmg || 0) * 100).toFixed(0)}`);
  if (stats.er && stats.er > 1.15) statBadges.push(`充能 ${(stats.er * 100).toFixed(0)}%`);
  if (stats.em && stats.em > 100) statBadges.push(`精通 ${Math.round(stats.em)}`);
  if (stats.break_dmg && stats.break_dmg >= 0.4) statBadges.push(`击破 ${(stats.break_dmg * 100).toFixed(0)}%`);

  const eidolon = Number(char.rank || 0);
  const lcTag = lc ? `${lc.name} Lv.${lc.level}` : `未装${terms.weaponWord}`;
  const tier = kbEntry?.retentionTier || 'U';
  const tierScoreMap = { S: 96, A: 82, B: 60, C: 34, U: 55 };

  return {
    id: String(char.id || ''),
    name: char.name || '未知角色',
    rarity: Number(char.rarity || 5),
    level,
    eidolon,
    rankWord: terms.rankWord,
    icon: normalizeIcon(char.icon),
    lcTag,
    tier,
    tierScore: tierScoreMap[tier] ?? 55,
    buildScore: clamp(buildScore, 15, 100),
    statusTag: kbEntry?.statusTag || '未收录',
    role: kbEntry?.role || char.path?.name || '角色',
    archetype: kbEntry?.archetype || '通用',
    releaseVersion: kbEntry?.releaseVersion || null,
    statBadges: statBadges.slice(0, 4),
    issues
  };
}

export function analyzeAccount({ game = 'hsr', profile, kb, prefs, extraCharIds = [] }) {
  const player = profile.player || {};
  const rawChars = Array.isArray(profile.characters) ? profile.characters : [];
  const kbChars = kb.characters.characters || [];
  const versionMeta = kb.versionMeta;
  const rules = kb.adviceRules;
  const terms = getGameTerms(game, versionMeta);

  const auditedChars = rawChars.map((c) => auditSingleCharacter(c, findKbChar(kbChars, c), terms));

  const extraEntries = extraCharIds
    .map((id) => kbChars.find((c) => String(c.id) === String(id) || c.name === id))
    .filter(Boolean);

  const allKnownEntries = [
    ...auditedChars.map((c) => ({
      name: c.name, role: c.role, archetype: c.archetype, tier: c.tier,
      releaseVersion: c.releaseVersion, eidolon: c.eidolon, rarity: c.rarity
    })),
    ...extraEntries.map((e) => ({
      name: e.name, role: e.role, archetype: e.archetype, tier: e.retentionTier,
      releaseVersion: e.releaseVersion, eidolon: 0, rarity: e.rarity
    }))
  ];

  const knownFiveStarVersions = allKnownEntries
    .filter((c) => c.rarity === 5 && typeof c.releaseVersion === 'number')
    .map((c) => c.releaseVersion);
  const maxVersion = knownFiveStarVersions.length > 0 ? Math.max(...knownFiveStarVersions) : 2.1;

  const benchmarks = versionMeta.eraBenchmarks || [];
  const eraMatch =
    benchmarks.find((b) => maxVersion <= b.maxVersion) ||
    benchmarks[benchmarks.length - 1] || { label: '当前版本', gapLevel: '同步', summary: '' };

  const goodSupports = [...new Set(allKnownEntries.filter((c) => c.role === '辅助' && (c.tier === 'S' || c.tier === 'A')).map((c) => c.name))];
  const goodSustains = [...new Set(allKnownEntries.filter((c) => c.role === '生存' && (c.tier === 'S' || c.tier === 'A')).map((c) => c.name))];
  const modernDps = [...new Set(allKnownEntries.filter((c) => c.role === '主C' && (c.tier === 'S' || c.tier === 'A')).map((c) => c.name))];
  const legacyDps = [...new Set(allKnownEntries.filter((c) => c.role === '主C' && (c.tier === 'B' || c.tier === 'C')).map((c) => c.name))];

  const topVer = game === 'genshin' ? 7.3 : game === 'zzz' ? 3.4 : 4.8;
  const versionScore = clamp(((maxVersion - 1.0) / Math.max(1, topVer - 1.0)) * 85 + 15);
  const supportScore = clamp(goodSupports.length * 32 + 18);
  const sustainScore = clamp(goodSustains.length * 42 + 20);
  const avgBuildScore =
    auditedChars.length > 0
      ? clamp(auditedChars.reduce((acc, c) => acc + c.buildScore, 0) / auditedChars.length)
      : 55;
  const pulls = Number(prefs.pulls || 0);
  const pullScore = pulls > 0 ? clamp((pulls / 160) * 100, 15, 100) : 45;

  const radar = [
    { label: '版本新度', value: versionScore },
    { label: '辅助厚度', value: supportScore },
    { label: '生存保障', value: sustainScore },
    { label: '练度达标', value: avgBuildScore },
    { label: '抽数准备', value: pullScore }
  ];

  const composition = {
    main: auditedChars.filter((c) => c.tier === 'S' || c.tier === 'A').length,
    transition: auditedChars.filter((c) => c.tier === 'B').length,
    bench: auditedChars.filter((c) => c.tier === 'C').length,
    unknown: auditedChars.filter((c) => c.tier === 'U').length
  };

  const transitions = [];
  for (const rule of rules.archetypeTransitions || []) {
    const matched = allKnownEntries.filter((c) => c.archetype === rule.triggerArchetype);
    if (matched.length > 0) {
      const hasHighEidolon = matched.some((m) => m.role === '主C' && Number(m.eidolon || 0) >= 2);
      transitions.push({
        title: rule.title,
        text: hasHighEidolon ? rule.highInvest : rule.lowInvest,
        matchedNames: [...new Set(matched.map((m) => m.name))]
      });
    }
  }

  const goalRule = rules.goalStrategies?.[prefs.goal] || rules.goalStrategies.rewards;
  const budgetRule = rules.budgetStrategies?.[prefs.budget] || rules.budgetStrategies.monthly;

  // 找出练度最需要补的角色（直接告诉玩家“我的 UID 现在该做什么”）
  const needWork = auditedChars
    .filter((c) => c.issues.length > 0)
    .sort((a, b) => a.buildScore - b.buildScore)[0];

  const topBanner = (versionMeta.currentBanners || [])[0];
  const pullTag =
    pulls >= 160 ? `已有 ${pulls} 抽，够 1 大保底` : pulls > 0 ? `现 ${pulls} 抽，差 ${160 - pulls} 抽大保底` : '先清活动与周期本攒抽';

  const quickTakeaways = [
    {
      label: '当期必看',
      text: topBanner ? `${topBanner.name}：${topBanner.priority}` : versionMeta.currentVersion
    },
    {
      label: '优先补练度',
      text: needWork ? `${needWork.name}：${needWork.issues[0]}` : '展柜角色练度基本达标'
    },
    {
      label: '主力 / 辅助',
      text:
        modernDps.length > 0
          ? `主力 ${modernDps.slice(0, 2).join('、')} · 辅 ${goodSupports.slice(0, 2).join('、') || '待补'}`
          : legacyDps.length > 0
          ? `${legacyDps[0]} 过渡，抽数留新核心`
          : `可用辅/盾：${[...goodSupports, ...goodSustains].slice(0, 3).join('、') || '待补'}`
    },
    {
      label: '抽卡节奏',
      text: `${goalRule.label} · ${pullTag}`
    }
  ];

  return {
    game,
    player: {
      uid: String(player.uid || ''),
      nickname: player.nickname || player.name || '玩家',
      level: player.level || '-',
      worldLevel: player.world_level ?? '-',
      avatarCount: player.space_info?.avatar_count ?? player.avatar_count ?? '-'
    },
    era: {
      maxVersion,
      label: eraMatch.label,
      gapLevel: eraMatch.gapLevel,
      summary: eraMatch.summary
    },
    radar,
    composition,
    quickTakeaways,
    strategy: {
      goalRule,
      budgetRule,
      transitions,
      currentBanners: versionMeta.currentBanners || []
    },
    auditedChars,
    thirtyDayPlan: rules.thirtyDayPlan || []
  };
}

export function buildPlainTextSummary(report, versionMeta) {
  const radarLine = report.radar.map((r) => `${r.label}${r.value}`).join(' / ');
  return [
    `【米家 UID 待办】${report.player.nickname}（UID ${report.player.uid}｜${versionMeta.currentVersion}）`,
    `五维评分：${radarLine}`,
    ...report.quickTakeaways.map((t) => `- ${t.label}：${t.text}`),
    ...report.auditedChars.map((c) => `- ${c.name} ${c.eidolon}${c.rankWord}｜练度${c.buildScore}｜${c.issues[0] || '达标'}`)
  ].join('\n');
}
