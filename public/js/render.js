// 极简游戏玩家看板渲染（图表 + 短标签，零废话）

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRadarSvg(radar) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const maxR = 92;
  const count = radar.length;

  const pointAt = (index, ratio) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const rings = [0.25, 0.5, 0.75, 1]
    .map((r) => {
      const pts = radar.map((_, i) => pointAt(i, r).map((n) => n.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border)" stroke-width="1" />`;
    })
    .join('');

  const axes = radar
    .map((_, i) => {
      const [x, y] = pointAt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1" />`;
    })
    .join('');

  const dataPoints = radar.map((item, i) => pointAt(i, item.value / 100));
  const polygonPts = dataPoints.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

  const dots = dataPoints
    .map(
      ([x, y]) =>
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="var(--accent)" stroke="var(--bg-1)" stroke-width="2" />`
    )
    .join('');

  const labels = radar
    .map((item, i) => {
      const [x, y] = pointAt(i, 1.24);
      const anchor = Math.abs(x - cx) < 10 ? 'middle' : x > cx ? 'start' : 'end';
      return `
        <text x="${x.toFixed(1)}" y="${(y - 3).toFixed(1)}" text-anchor="${anchor}" fill="var(--heading)" font-size="12" font-weight="700">${esc(item.label)}</text>
        <text x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="${anchor}" fill="var(--accent)" font-size="11.5" font-weight="700">${item.value}</text>
      `;
    })
    .join('');

  return `
    <svg class="radar-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="账号五维雷达图">
      ${rings}
      ${axes}
      <polygon points="${polygonPts}" fill="var(--accent)" fill-opacity="0.24" stroke="var(--accent)" stroke-width="2.2" />
      ${dots}
      ${labels}
    </svg>
  `;
}

function buildCharComparisonChart(auditedChars, composition) {
  const total = Math.max(1, auditedChars.length);
  const segs = [
    { label: '继续用', count: composition.main, cls: 'seg-main' },
    { label: '过渡', count: composition.transition, cls: 'seg-mid' },
    { label: '仓管', count: composition.bench, cls: 'seg-low' },
    { label: '其他', count: composition.unknown, cls: 'seg-unk' }
  ].filter((s) => s.count > 0);

  const stackedBar = `
    <div class="stacked-wrap">
      <div class="stacked-bar">
        ${segs
          .map(
            (s) =>
              `<div class="stacked-seg ${s.cls}" style="width:${(s.count / total) * 100}%" title="${s.label} ${s.count}"></div>`
          )
          .join('')}
      </div>
      <div class="stacked-legend">
        ${segs.map((s) => `<span><i class="legend-dot ${s.cls}"></i>${s.label} ${s.count}</span>`).join('')}
      </div>
    </div>
  `;

  const rows = auditedChars
    .map(
      (c) => `
      <div class="bar-row">
        <div class="bar-name">
          <strong>${esc(c.name)}</strong>
          <span class="tier-mini tier-${esc(c.tier)}">${esc(c.tier)}</span>
        </div>
        <div class="bar-tracks">
          <div class="bar-track"><div class="bar-fill fill-build" style="width:${c.buildScore}%"></div></div>
          <div class="bar-track"><div class="bar-fill fill-tier-${esc(c.tier)}" style="width:${c.tierScore}%"></div></div>
        </div>
        <div class="bar-nums">
          <span>练${c.buildScore}</span>
          <span>用${c.tierScore}</span>
        </div>
      </div>
    `
    )
    .join('');

  return `
    ${stackedBar}
      <div class="bar-legend-top">
      <span><i class="legend-dot fill-build"></i>上条：练度</span>
      <span><i class="legend-dot seg-main"></i>下条：现版本推荐度</span>
    </div>
    <div class="bars-list">${rows || '<p class="muted">展柜为空</p>'}</div>
  `;
}

function buildGuideLinks(game, charName) {
  const q = encodeURIComponent(charName);
  const gameWord = game === 'genshin' ? '原神' : game === 'zzz' ? '绝区零' : '星穹铁道';
  const wikiUrl =
    game === 'genshin'
      ? `https://bbs.mihoyo.com/ys/obc/channel/map/189/25?bbs_presentation_style=no_header`
      : game === 'zzz'
      ? `https://baike.mihoyo.com/zzz/wiki/channel/map/2/3`
      : `https://bbs.mihoyo.com/sr/wiki/channel/map/17/18?bbs_presentation_style=no_header`;
  const biliUrl = `https://search.bilibili.com/all?keyword=${encodeURIComponent(`${gameWord} ${charName} 攻略`)}`;
  const prydwenUrl =
    game === 'zzz'
      ? 'https://www.prydwen.gg/zenless/characters'
      : game === 'hsr'
      ? 'https://www.prydwen.gg/star-rail/characters'
      : 'https://akasha.cv/';

  const thirdLabel = game === 'genshin' ? 'Akasha' : 'Prydwen';
  return `
    <div class="char-links">
      <a href="${wikiUrl}" target="_blank" rel="noopener noreferrer">观测枢</a>
      <a href="${biliUrl}" target="_blank" rel="noopener noreferrer">B站攻略</a>
      <a href="${prydwenUrl}" target="_blank" rel="noopener noreferrer">${thirdLabel}</a>
    </div>
  `;
}

export function renderReport(report, els) {
  // 1. 顶部 4 格短词结论卡
  els.overviewCard.innerHTML = `
    <div class="overview-top">
      <div>
        <h2 class="overview-name">${esc(report.player.nickname)}</h2>
        <p class="overview-sub">UID ${esc(report.player.uid)} · Lv.${esc(report.player.level)} · 共 ${esc(report.player.avatarCount)} 角色</p>
      </div>
      <span class="gap-pill">${esc(report.era.gapLevel)} · ${esc(report.era.label)}</span>
    </div>
    <div class="takeaways-grid">
      ${report.quickTakeaways
        .map(
          (t) => `
        <div class="takeaway-box">
          <div class="takeaway-label">${esc(t.label)}</div>
          <div class="takeaway-text">${esc(t.text)}</div>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  // 2. 图表看板（无长文）
  els.chartsGrid.innerHTML = `
    <article class="chart-card">
      <div class="chart-head">
        <h4>五维战力雷达</h4>
        <span class="panel-tag">满分 100</span>
      </div>
      <div class="radar-wrap">${buildRadarSvg(report.radar)}</div>
    </article>

    <article class="chart-card">
      <div class="chart-head">
        <h4>角色练度 vs 现版本推荐度</h4>
        <span class="panel-tag">${report.auditedChars.length} 位</span>
      </div>
      ${buildCharComparisonChart(report.auditedChars, report.composition)}
    </article>
  `;

  // 3. 4.8 卡池优先级进度条（极短一句话）
  const banners = report.strategy.currentBanners || [];
  els.bannerBlock.innerHTML = `
    <div class="banner-bars">
      ${banners
        .map(
          (b) => `
        <div class="banner-bar-card">
          <div class="banner-bar-top">
            <div>
              <strong>${esc(b.name)}</strong>
              <span class="muted" style="font-size:12px;margin-left:6px;">${esc(b.meta || b.role)}</span>
            </div>
            <span class="tier-pill ${b.score >= 90 ? 'tier-S' : b.score >= 80 ? 'tier-A' : 'tier-B'}">${esc(b.priority)}</span>
          </div>
          <div class="priority-track">
            <div class="priority-fill" style="width:${Number(b.score || 70)}%"></div>
          </div>
          <div class="banner-tip">${esc(b.pullAdvice)}</div>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  // 只在有命中老体系时显示 1 张极简提示卡，不堆文字
  els.strategyGrid.innerHTML = (report.strategy.transitions || [])
    .map(
      (t) => `
      <div class="mini-rule-card">
        <strong>${esc(t.title)}（${t.matchedNames.join('、')}）</strong>
        <p>${esc(t.text)}</p>
      </div>
    `
    )
    .join('');

  // 4. 展柜角色速查（纯数值 + 状态标签，去掉长段评语）
  if (report.auditedChars.length === 0) {
    els.charsGrid.innerHTML = '<p class="muted">展柜为空</p>';
  } else {
    els.charsGrid.innerHTML = report.auditedChars
      .map(
        (c) => `
        <article class="char-card">
          <div class="char-head">
            <div class="char-id-wrap">
              ${
                c.icon
                  ? `<img class="char-avatar" src="${esc(c.icon)}" alt="${esc(c.name)}" loading="lazy" onerror="this.style.display='none'" />`
                  : ''
              }
              <div>
                <h4 class="char-name">${esc(c.name)} · ${c.eidolon}${esc(c.rankWord || '魂')}</h4>
                <div class="char-meta">Lv.${c.level} · ${esc(c.lcTag)}</div>
              </div>
            </div>
            <span class="tier-pill tier-${esc(c.tier)}">${esc(c.statusTag)}</span>
          </div>

          <div class="char-stats-row">
            ${c.statBadges.map((s) => `<span class="stat-chip">${esc(s)}</span>`).join('')}
            ${
              c.issues.length > 0
                ? c.issues.slice(0, 2).map((i) => `<span class="issue-chip">! ${esc(i)}</span>`).join('')
                : '<span class="ok-chip">✓ 练度达标</span>'
            }
          </div>
          ${buildGuideLinks(report.game, c.name)}
        </article>
      `
      )
      .join('');
  }

  // 5. 30 天待办（极短任务标签）
  els.planGrid.innerHTML = (report.thirtyDayPlan || [])
    .map(
      (phase, idx) => `
      <article class="timeline-step">
        <div class="timeline-head">
          <span class="step-num">${idx + 1}</span>
          <div>
            <h4>${esc(phase.phase)} · ${esc(phase.subtitle || '')}</h4>
          </div>
        </div>
        <ul>
          ${(phase.tasks || []).map((t) => `<li>${esc(t)}</li>`).join('')}
        </ul>
      </article>
    `
    )
    .join('');
}

export function renderExtraBoxGrid(kbChars, showcaseIds, selectedSet, container, onToggle) {
  container.innerHTML = '';
  for (const c of kbChars) {
    const idKey = String(c.id || c.name);
    const inShowcase = showcaseIds.has(idKey) || showcaseIds.has(c.name);
    const isChecked = selectedSet.has(idKey);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `extra-chip${inShowcase ? ' in-showcase' : ''}${isChecked ? ' checked' : ''}`;
    btn.disabled = inShowcase;
    btn.textContent = inShowcase ? `${c.name}（展柜）` : `${isChecked ? '✓ ' : ''}${c.name}`;
    if (!inShowcase) {
      btn.addEventListener('click', () => onToggle(idKey));
    }
    container.appendChild(btn);
  }
}
