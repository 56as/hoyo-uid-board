import {
  getThemesForGame,
  applyTheme,
  initThemeForGame,
  getCurrentThemeState,
  buildShareUrl,
  proxyImg
} from './themes.js';
import { analyzeAccount, buildPlainTextSummary } from './analyzer.js';
import { renderReport, renderExtraBoxGrid } from './render.js';
import { renderUidArtwork, exportPosterPng } from './artgen.js';
import { generateInfographicBlob } from './infographic.js';

const GAME_META = {
  hsr: { badge: 'HSR', name: '崩坏：星穹铁道', placeholder: '星铁 9 位 UID（官服 1 / B 服 5 开头）', demoLabel: '星铁示例' },
  genshin: { badge: 'GI', name: '原神', placeholder: '原神 9 位 UID（官服 1/2 / B 服 5 开头）', demoLabel: '原神示例' },
  zzz: { badge: 'ZZZ', name: '绝区零', placeholder: '绝区零 UID（如 100xxxxxx / 130xxxxxxx）', demoLabel: '绝区零示例' }
};

const LAST_UID_PREFIX = 'hoyo_uid_board_last_uid_';

const els = {
  gameBadge: document.getElementById('gameBadge'),
  gameTabs: document.getElementById('gameTabs'),
  kbVersionBadge: document.getElementById('kbVersionBadge'),
  bannerPanelTitle: document.getElementById('bannerPanelTitle'),
  oshiSwitcher: document.getElementById('oshiSwitcher'),
  uidArtCanvas: document.getElementById('uidArtCanvas'),
  stageSeedTag: document.getElementById('stageSeedTag'),
  rerollArtBtn: document.getElementById('rerollArtBtn'),
  downloadPosterBtn: document.getElementById('downloadPosterBtn'),
  queryForm: document.getElementById('queryForm'),
  uidInput: document.getElementById('uidInput'),
  submitBtn: document.getElementById('submitBtn'),
  demoBtn: document.getElementById('demoBtn'),
  goalSelect: document.getElementById('goalSelect'),
  budgetSelect: document.getElementById('budgetSelect'),
  pullsInput: document.getElementById('pullsInput'),
  statusBanner: document.getElementById('statusBanner'),
  reportSection: document.getElementById('reportSection'),
  reportSourceText: document.getElementById('reportSourceText'),
  toggleBoxBtn: document.getElementById('toggleBoxBtn'),
  genInfographicBtn: document.getElementById('genInfographicBtn'),
  copyInfographicBtn: document.getElementById('copyInfographicBtn'),
  posterModal: document.getElementById('posterModal'),
  posterPreviewImg: document.getElementById('posterPreviewImg'),
  modalCopyImgBtn: document.getElementById('modalCopyImgBtn'),
  modalDownloadImgBtn: document.getElementById('modalDownloadImgBtn'),
  closePosterBtn: document.getElementById('closePosterBtn'),
  boxDrawer: document.getElementById('boxDrawer'),
  extraCharsGrid: document.getElementById('extraCharsGrid'),
  clearExtraBtn: document.getElementById('clearExtraBtn'),
  copySummaryBtn: document.getElementById('copySummaryBtn'),
  shareLinkBtn: document.getElementById('shareLinkBtn'),
  overviewCard: document.getElementById('overviewCard'),
  chartsGrid: document.getElementById('chartsGrid'),
  strategyGrid: document.getElementById('strategyGrid'),
  bannerBlock: document.getElementById('bannerBlock'),
  charsGrid: document.getElementById('charsGrid'),
  planGrid: document.getElementById('planGrid'),
  openThemeBtn: document.getElementById('openThemeBtn'),
  closeThemeBtn: document.getElementById('closeThemeBtn'),
  themeModal: document.getElementById('themeModal'),
  customBgInput: document.getElementById('customBgInput'),
  resetThemeBtn: document.getElementById('resetThemeBtn'),
  copyThemeUrlBtn: document.getElementById('copyThemeUrlBtn')
};

const state = {
  game: 'hsr',
  kbs: {},
  currentProfile: null,
  currentSourceLabel: '',
  currentReport: null,
  extraCharIds: new Set(),
  artVariant: 0
};

function showStatus(message, isError = false) {
  els.statusBanner.textContent = message;
  els.statusBanner.classList.toggle('error', isError);
  els.statusBanner.classList.remove('hidden');
}

function hideStatus() {
  els.statusBanner.classList.add('hidden');
}

function getPrefs() {
  return {
    goal: els.goalSelect.value,
    budget: els.budgetSelect.value,
    pulls: Number(els.pullsInput.value || 0)
  };
}

function getCurrentKb() {
  return state.kbs[state.game];
}

function refreshUidArt() {
  const current = getCurrentThemeState();
  const map = getThemesForGame(state.game);
  const base = map[current.oshiId] || Object.values(map)[0];
  const uid = state.currentProfile?.player?.uid || els.uidInput.value.trim() || state.game;
  const seedHex = renderUidArtwork(els.uidArtCanvas, {
    game: state.game,
    uid,
    oshiTheme: { ...base, vars: current.vars, customBg: current.customBg },
    variant: state.artVariant
  });
  if (els.stageSeedTag) {
    els.stageSeedTag.textContent = `UID 专属图 #${seedHex}`;
  }
}

function recomputeAndRender() {
  const kb = getCurrentKb();
  if (!state.currentProfile || !kb) return;
  const report = analyzeAccount({
    game: state.game,
    profile: state.currentProfile,
    kb,
    prefs: getPrefs(),
    extraCharIds: [...state.extraCharIds]
  });
  state.currentReport = report;
  els.reportSourceText.textContent = state.currentSourceLabel;
  renderReport(report, els);

  const showcaseIds = new Set();
  for (const c of state.currentProfile.characters || []) {
    if (c.id) showcaseIds.add(String(c.id));
    if (c.name) showcaseIds.add(c.name);
  }
  renderExtraBoxGrid(
    kb.characters.characters || [],
    showcaseIds,
    state.extraCharIds,
    els.extraCharsGrid,
    (idKey) => {
      if (state.extraCharIds.has(idKey)) state.extraCharIds.delete(idKey);
      else state.extraCharIds.add(idKey);
      recomputeAndRender();
    }
  );

  els.reportSection.classList.remove('hidden');
  refreshUidArt();
}

async function loadAllKnowledgeBases() {
  const [hsrMeta, hsrChars, hsrRules, hsrDemos, genshinKb, zzzKb] = await Promise.all([
    fetch('/data/hsr/version_meta.json', { cache: 'no-cache' }).then((r) => r.json()),
    fetch('/data/hsr/characters.json', { cache: 'no-cache' }).then((r) => r.json()),
    fetch('/data/hsr/advice_rules.json', { cache: 'no-cache' }).then((r) => r.json()),
    fetch('/data/hsr/demo_profile.json', { cache: 'no-cache' }).then((r) => r.json()),
    fetch('/data/genshin/kb.json', { cache: 'no-cache' }).then((r) => r.json()),
    fetch('/data/zzz/kb.json', { cache: 'no-cache' }).then((r) => r.json())
  ]);

  state.kbs.hsr = {
    versionMeta: hsrMeta,
    characters: hsrChars,
    adviceRules: hsrRules,
    demoProfile: hsrDemos.demos?.acheron_21
  };
  state.kbs.genshin = genshinKb;
  state.kbs.zzz = zzzKb;
}

async function queryRealUid(uid) {
  const cleanUid = String(uid || '').trim();
  if (!/^\d{8,10}$/.test(cleanUid)) {
    showStatus('请输入正确的纯数字游戏内 UID。', true);
    return;
  }

  try {
    localStorage.setItem(LAST_UID_PREFIX + state.game, cleanUid);
  } catch {
    // ignore
  }

  els.submitBtn.disabled = true;
  showStatus(`正在查询 ${GAME_META[state.game].name} UID ${cleanUid}…`);

  try {
    const resp = await fetch(`/api/uid?game=${encodeURIComponent(state.game)}&uid=${encodeURIComponent(cleanUid)}&lang=cn`);
    const data = await resp.json();
    if (!resp.ok) {
      showStatus(data.error || `查询失败（状态码 ${resp.status}）`, true);
      return;
    }

    hideStatus();
    state.currentProfile = data;
    state.extraCharIds.clear();
    const cacheHint = data._meta?.cached ? '（5 分钟缓存）' : '（实时拉取）';
    state.currentSourceLabel = `${GAME_META[state.game].name} · UID ${cleanUid} ${cacheHint}`;
    recomputeAndRender();
  } catch (err) {
    showStatus(`网络异常：${err.message}`, true);
  } finally {
    els.submitBtn.disabled = false;
  }
}

function loadDemoProfile() {
  const demo = getCurrentKb()?.demoProfile;
  if (!demo) return;
  hideStatus();
  els.uidInput.value = demo.player.uid;
  state.currentProfile = demo;
  state.extraCharIds.clear();
  state.currentSourceLabel = `示例账号：${demo.label}`;
  recomputeAndRender();
}

function syncOshiUI() {
  const current = getCurrentThemeState();
  document.querySelectorAll('.oshi-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.oshi === current.oshiId);
  });
  document.querySelectorAll('.color-grid input[type="color"]').forEach((input) => {
    const varName = input.dataset.var;
    if (current.vars[varName]) input.value = current.vars[varName];
  });
  if (els.customBgInput) els.customBgInput.value = current.customBg || '';
}

function renderOshiSwitcher() {
  const map = getThemesForGame(state.game);
  els.oshiSwitcher.innerHTML = '';
  for (const theme of Object.values(map)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'oshi-pill';
    btn.dataset.oshi = theme.id;
    btn.innerHTML = `<img src="${proxyImg(theme.avatar)}" alt="${theme.name}" loading="lazy" /><span>${theme.name}厨</span>`;
    btn.addEventListener('click', () => {
      applyTheme({ game: state.game, oshiId: theme.id, customBg: '', vars: theme.vars });
      syncOshiUI();
      refreshUidArt();
    });
    els.oshiSwitcher.appendChild(btn);
  }
  syncOshiUI();
}

function switchGame(game, { urlOshi = '', urlBg = '', urlUid = '' } = {}) {
  state.game = GAME_META[game] ? game : 'hsr';
  state.currentProfile = null;
  state.extraCharIds.clear();
  hideStatus();
  els.reportSection.classList.add('hidden');

  const meta = GAME_META[state.game];
  const kb = getCurrentKb();
  els.gameBadge.textContent = meta.badge;
  els.uidInput.placeholder = meta.placeholder;
  els.demoBtn.textContent = meta.demoLabel;
  if (kb?.versionMeta) {
    els.kbVersionBadge.textContent = kb.versionMeta.currentVersion;
    els.bannerPanelTitle.textContent = `${kb.versionMeta.currentVersion} 卡池优先级`;
  }

  document.querySelectorAll('.game-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.game === state.game);
  });

  initThemeForGame(state.game, urlOshi, urlBg);
  renderOshiSwitcher();

  let savedUid = '';
  try {
    savedUid = localStorage.getItem(LAST_UID_PREFIX + state.game) || '';
  } catch {
    // ignore
  }
  const nextUid = urlUid || savedUid;
  els.uidInput.value = nextUid;
  refreshUidArt();

  if (nextUid) {
    queryRealUid(nextUid);
  }
}

function initModalAndEvents() {
  els.gameTabs.querySelectorAll('.game-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchGame(tab.dataset.game));
  });

  document.querySelectorAll('.color-grid input[type="color"]').forEach((input) => {
    input.addEventListener('input', () => {
      const current = getCurrentThemeState();
      applyTheme({
        game: state.game,
        oshiId: current.oshiId,
        customBg: current.customBg,
        vars: { ...current.vars, [input.dataset.var]: input.value }
      });
      refreshUidArt();
    });
  });

  els.customBgInput.addEventListener('change', () => {
    const current = getCurrentThemeState();
    applyTheme({ game: state.game, oshiId: current.oshiId, customBg: els.customBgInput.value.trim(), vars: current.vars });
    refreshUidArt();
  });

  els.openThemeBtn.addEventListener('click', () => {
    syncOshiUI();
    els.themeModal.classList.remove('hidden');
  });
  els.closeThemeBtn.addEventListener('click', () => els.themeModal.classList.add('hidden'));
  els.themeModal.addEventListener('click', (e) => {
    if (e.target === els.themeModal) els.themeModal.classList.add('hidden');
  });

  els.resetThemeBtn.addEventListener('click', () => {
    const current = getCurrentThemeState();
    const map = getThemesForGame(state.game);
    const base = map[current.oshiId] || Object.values(map)[0];
    applyTheme({ game: state.game, oshiId: base.id, customBg: '', vars: base.vars });
    syncOshiUI();
    refreshUidArt();
  });

  els.copyThemeUrlBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(buildShareUrl(els.uidInput.value.trim()));
    els.copyThemeUrlBtn.textContent = '已复制 ✓';
    setTimeout(() => (els.copyThemeUrlBtn.textContent = '复制分享链接'), 2000);
  });

  els.queryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    queryRealUid(els.uidInput.value);
  });
  els.demoBtn.addEventListener('click', () => loadDemoProfile());

  [els.goalSelect, els.budgetSelect, els.pullsInput].forEach((el) => {
    el.addEventListener('change', () => recomputeAndRender());
    el.addEventListener('input', () => recomputeAndRender());
  });

  els.toggleBoxBtn.addEventListener('click', () => els.boxDrawer.classList.toggle('hidden'));
  els.clearExtraBtn.addEventListener('click', () => {
    state.extraCharIds.clear();
    recomputeAndRender();
  });

  els.copySummaryBtn.addEventListener('click', async () => {
    if (!state.currentReport) return;
    await navigator.clipboard.writeText(buildPlainTextSummary(state.currentReport, getCurrentKb().versionMeta));
    els.copySummaryBtn.textContent = '已复制 ✓';
    setTimeout(() => (els.copySummaryBtn.textContent = '复制文字'), 2000);
  });

  let lastInfographic = null;

  async function buildCurrentInfographic() {
    if (!state.currentReport) return null;
    const current = getCurrentThemeState();
    const map = getThemesForGame(state.game);
    const base = map[current.oshiId] || Object.values(map)[0];
    lastInfographic = await generateInfographicBlob({
      game: state.game,
      report: state.currentReport,
      oshiTheme: { ...base, vars: current.vars, customBg: current.customBg },
      versionMeta: getCurrentKb().versionMeta,
      uid: state.currentProfile?.player?.uid || els.uidInput.value.trim(),
      variant: state.artVariant
    });
    return lastInfographic;
  }

  async function copyBlobToClipboard(blob, btnEl, defaultText) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      btnEl.textContent = '已复制图片，去微信/QQ粘贴 ✓';
    } catch {
      btnEl.textContent = '浏览器限制剪贴板，请点保存 PNG';
    }
    setTimeout(() => (btnEl.textContent = defaultText), 2600);
  }

  els.genInfographicBtn.addEventListener('click', async () => {
    els.genInfographicBtn.disabled = true;
    els.genInfographicBtn.textContent = '生成中…';
    try {
      const res = await buildCurrentInfographic();
      if (res) {
        els.posterPreviewImg.src = res.dataUrl;
        els.posterModal.classList.remove('hidden');
      }
    } finally {
      els.genInfographicBtn.disabled = false;
      els.genInfographicBtn.textContent = '🖼️ 生成一图流（发微信/QQ）';
    }
  });

  els.copyInfographicBtn.addEventListener('click', async () => {
    els.copyInfographicBtn.disabled = true;
    els.copyInfographicBtn.textContent = '生成中…';
    try {
      const res = await buildCurrentInfographic();
      if (res?.blob) {
        await copyBlobToClipboard(res.blob, els.copyInfographicBtn, '📋 一键复制长图');
      }
    } finally {
      els.copyInfographicBtn.disabled = false;
    }
  });

  els.modalCopyImgBtn.addEventListener('click', async () => {
    if (lastInfographic?.blob) {
      await copyBlobToClipboard(lastInfographic.blob, els.modalCopyImgBtn, '📋 复制图片发微信/QQ');
    }
  });

  els.modalDownloadImgBtn.addEventListener('click', () => {
    if (!lastInfographic?.dataUrl) return;
    const uid = state.currentProfile?.player?.uid || 'demo';
    const link = document.createElement('a');
    link.download = `hoyo-${state.game}-${uid}-infographic.png`;
    link.href = lastInfographic.dataUrl;
    link.click();
  });

  els.closePosterBtn.addEventListener('click', () => els.posterModal.classList.add('hidden'));
  els.posterModal.addEventListener('click', (e) => {
    if (e.target === els.posterModal) els.posterModal.classList.add('hidden');
  });

  if (els.shareLinkBtn) {
    els.shareLinkBtn.addEventListener('click', async () => {
      const uid = state.currentProfile?.player?.uid || els.uidInput.value.trim();
      await navigator.clipboard.writeText(buildShareUrl(uid));
      els.shareLinkBtn.textContent = '已复制 ✓';
      setTimeout(() => (els.shareLinkBtn.textContent = '分享给朋友'), 2000);
    });
  }

  window.addEventListener('resize', () => refreshUidArt());
  els.uidInput.addEventListener('input', () => refreshUidArt());
  els.rerollArtBtn.addEventListener('click', () => {
    state.artVariant += 1;
    refreshUidArt();
  });
  els.downloadPosterBtn.addEventListener('click', () => {
    const current = getCurrentThemeState();
    const map = getThemesForGame(state.game);
    const base = map[current.oshiId] || Object.values(map)[0];
    exportPosterPng({
      canvas: els.uidArtCanvas,
      oshiTheme: { ...base, vars: current.vars, customBg: current.customBg },
      uid: state.currentProfile?.player?.uid || els.uidInput.value.trim(),
      nickname: state.currentProfile?.player?.nickname
    });
  });
}

async function bootstrap() {
  try {
    await loadAllKnowledgeBases();
  } catch (err) {
    showStatus(`加载知识库失败：${err.message}`, true);
    return;
  }

  initModalAndEvents();

  const params = new URLSearchParams(window.location.search);
  const initialGame = params.get('game') || 'hsr';
  switchGame(initialGame, {
    urlOshi: params.get('oshi') || '',
    urlBg: params.get('bg') || '',
    urlUid: params.get('uid') || ''
  });
}

bootstrap();
