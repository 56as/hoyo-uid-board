// 高清「UID 专属一图流」长图生成引擎（1200px 宽，支持星铁/原神/绝区零三套视觉风格，零外部依赖）
import { proxyImg } from './themes.js';

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  const clean = String(hex || '#E04F7B').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [224, 79, 123];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

async function loadImageSafe(url) {
  if (!url) return null;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = proxyImg(url);
    });
    return img;
  } catch {
    return null;
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCardBox(ctx, game, x, y, w, h, palette) {
  ctx.save();
  if (game === 'zzz') {
    ctx.fillStyle = palette.accent;
    ctx.fillRect(x + 7, y + 7, w, h);
    ctx.fillStyle = palette.surface;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#050507';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(x, y, w, h);
  } else if (game === 'genshin') {
    roundRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = '#C8B48A';
    ctx.lineWidth = 2;
    ctx.stroke();
    roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 4);
    ctx.strokeStyle = 'rgba(200, 180, 138, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    // HSR 切角机甲卡片
    const cut = 18;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + cut);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + cut, y + h);
    ctx.lineTo(x, y + h - cut);
    ctx.closePath();
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeroBackdrop(ctx, game, x, y, w, h, rand, palette) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (game === 'genshin') {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#F7F1E3');
    g.addColorStop(1, '#E8DCC2');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 4; i++) {
      const cx = x + w * (0.25 + rand() * 0.65);
      const cy = y + h * (0.15 + rand() * 0.7);
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 240);
      rg.addColorStop(0, rgba(i % 2 === 0 ? palette.accent : palette.accent2, 0.18));
      rg.addColorStop(1, 'rgba(247,241,227,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 240, 0, Math.PI * 2);
      ctx.fill();
    }
    // 星象罗盘
    const rcx = x + w * 0.74;
    const rcy = y + h * 0.5;
    ctx.strokeStyle = 'rgba(159, 122, 52, 0.35)';
    ctx.lineWidth = 1.5;
    [155, 115].forEach((r) => {
      ctx.beginPath();
      ctx.arc(rcx, rcy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else if (game === 'zzz') {
    ctx.fillStyle = '#111216';
    ctx.fillRect(x, y, w, h);
    const sx = x + w * (0.5 + rand() * 0.14);
    ctx.fillStyle = rgba(palette.accent, 0.25);
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + 210, y);
    ctx.lineTo(sx + 90, y + h);
    ctx.lineTo(sx - 120, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba(palette.accent, 0.2);
    for (let gx = x + 16; gx < x + w; gx += 22) {
      for (let gy = y + 16; gy < y + h; gy += 22) {
        if (rand() > 0.55) {
          ctx.beginPath();
          ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, palette.bg1);
    g.addColorStop(0.6, palette.bg2);
    g.addColorStop(1, palette.bg1);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) {
      const cx = x + w * (0.15 + rand() * 0.75);
      const cy = y + h * (0.15 + rand() * 0.75);
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 240);
      rg.addColorStop(0, rgba(i % 2 === 0 ? palette.accent : palette.accent2, 0.3));
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 240, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // 星轨环
    const rcx = x + w * 0.72;
    const rcy = y + h * 0.52;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(rcx, rcy);
      ctx.rotate((rand() - 0.5) * 0.7);
      ctx.strokeStyle = rgba(i === 0 ? '#F3D68A' : palette.accent, 0.38);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 120 + i * 52, 48 + i * 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawRadarOnCanvas(ctx, cx, cy, maxR, radar, palette) {
  const count = radar.length;
  const pt = (idx, ratio) => {
    const a = (Math.PI * 2 * idx) / count - Math.PI / 2;
    return [cx + Math.cos(a) * maxR * ratio, cy + Math.sin(a) * maxR * ratio];
  };

  [0.25, 0.5, 0.75, 1].forEach((r) => {
    ctx.beginPath();
    radar.forEach((_, i) => {
      const [px, py] = pt(i, r);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = palette.gridLine;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  radar.forEach((_, i) => {
    const [px, py] = pt(i, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.strokeStyle = palette.gridLine;
    ctx.stroke();
  });

  ctx.beginPath();
  radar.forEach((item, i) => {
    const [px, py] = pt(i, item.value / 100);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = rgba(palette.accent, 0.25);
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  radar.forEach((item, i) => {
    const [dx, dy] = pt(i, item.value / 100);
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    const [lx, ly] = pt(i, 1.28);
    ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = palette.heading;
    ctx.textAlign = Math.abs(lx - cx) < 12 ? 'center' : lx > cx ? 'left' : 'right';
    ctx.fillText(`${item.label} ${item.value}`, lx, ly + 5);
  });
  ctx.textAlign = 'left';
}

function fitText(ctx, text, maxWidth) {
  let str = String(text || '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  while (str.length > 1 && ctx.measureText(str + '…').width > maxWidth) {
    str = str.slice(0, -1);
  }
  return str + '…';
}

export async function generateInfographicBlob({ game, report, oshiTheme, versionMeta, uid, variant = 0 }) {
  const isLight = Boolean(oshiTheme.lightMode);
  const palette = {
    bg1: oshiTheme.vars['--bg-1'] || '#0E0A16',
    bg2: oshiTheme.vars['--bg-2'] || '#1D1128',
    surface: oshiTheme.vars['--surface'] || '#171122',
    heading: oshiTheme.vars['--heading'] || '#FAF0F5',
    text: oshiTheme.vars['--text'] || '#E3D7E6',
    muted: oshiTheme.vars['--muted'] || '#A695B3',
    accent: oshiTheme.vars['--accent'] || '#E04F7B',
    accent2: oshiTheme.vars['--accent-2'] || '#F0CF85',
    border: oshiTheme.vars['--border'] || 'rgba(240,207,133,0.34)',
    gridLine: isLight ? 'rgba(159, 122, 52, 0.28)' : 'rgba(255, 255, 255, 0.14)',
    trackBg: isLight ? '#E3D6BC' : 'rgba(255, 255, 255, 0.10)',
    subBg: isLight ? '#F2EAD9' : 'rgba(0, 0, 0, 0.25)'
  };

  const chars = report.auditedChars || [];
  const charRows = Math.max(1, Math.ceil(chars.length / 2));
  const W = 1200;
  const pad = 40;
  const heroH = 400;
  const midH = 350;
  const charsH = 84 + charRows * 124;
  const todoH = 225;
  const footerH = 56;
  const H = pad + heroH + 24 + midH + 24 + charsH + 24 + todoH + footerH + pad;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 整张画布背景
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, palette.bg1);
  bgGrad.addColorStop(1, palette.bg2);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const seed = hashString(`${game}:${uid || 'demo'}:${oshiTheme.id}:${variant}`);
  const rand = mulberry32(seed);
  const seedHex = seed.toString(16).toUpperCase().slice(0, 6);

  // 并行加载主立绘 + 角色头像
  const [portraitImg, ...avatarImgs] = await Promise.all([
    loadImageSafe(oshiTheme.customBg || oshiTheme.portrait),
    ...chars.map((c) => loadImageSafe(c.icon))
  ]);

  const fontSans = isLight
    ? '"Noto Serif SC", "Songti SC", Georgia, serif'
    : '"PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';

  // ==================== 1. 顶部角色主视觉海报 ====================
  let curY = pad;
  const innerW = W - pad * 2;
  drawHeroBackdrop(ctx, game, pad, curY, innerW, heroH, rand, palette);
  drawCardBox(ctx, game, pad, curY, innerW, heroH, { ...palette, surface: 'rgba(0,0,0,0)' });

  // 巨幅英文水印
  ctx.save();
  ctx.font = `900 92px ${fontSans}`;
  ctx.fillStyle = rgba(palette.accent, isLight ? 0.14 : 0.18);
  ctx.textAlign = 'right';
  ctx.fillText(oshiTheme.displayEn || oshiTheme.name, pad + innerW - 26, curY + 106);
  ctx.restore();

  // 右侧角色高清立绘（无遮挡）
  if (portraitImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, curY, innerW, heroH);
    ctx.clip();
    const scale = (heroH * 1.18) / portraitImg.height;
    const dw = portraitImg.width * scale;
    const dh = portraitImg.height * scale;
    ctx.drawImage(portraitImg, pad + innerW - dw * 0.92, curY + heroH - dh * 0.92, dw, dh);
    ctx.restore();
  }

  // 左侧标题、UID 与 4 条短结论
  const gameName = game === 'genshin' ? '原神' : game === 'zzz' ? '绝区零' : '崩坏：星穹铁道';
  ctx.fillStyle = palette.accent;
  roundRect(ctx, pad + 32, curY + 28, 250, 32, 16);
  ctx.fill();
  ctx.fillStyle = isLight ? '#FFFDF7' : '#101018';
  ctx.font = `800 15px ${fontSans}`;
  ctx.fillText(`${gameName} · ${oshiTheme.name}厨一图流`, pad + 48, curY + 49);

  ctx.fillStyle = palette.muted;
  ctx.font = `600 14px ui-monospace, Consolas, monospace`;
  ctx.fillText(`VERSION ${versionMeta.currentVersion}  |  SEED #${seedHex}`, pad + 298, curY + 49);

  ctx.fillStyle = palette.heading;
  ctx.font = `900 38px ${fontSans}`;
  ctx.fillText(`${report.player.nickname}`, pad + 32, curY + 112);

  ctx.fillStyle = palette.muted;
  ctx.font = `600 17px ${fontSans}`;
  ctx.fillText(
    `UID ${report.player.uid}  ·  Lv.${report.player.level}  ·  ${report.era.gapLevel}（${report.era.label}）`,
    pad + 32,
    curY + 144
  );

  // 4 个核心结论格（2x2）
  const takeaways = (report.quickTakeaways || []).slice(0, 4);
  takeaways.forEach((t, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = pad + 32 + col * 316;
    const by = curY + 172 + row * 94;
    roundRect(ctx, bx, by, 300, 80, 10);
    ctx.fillStyle = isLight ? 'rgba(255,253,248,0.88)' : 'rgba(10, 8, 18, 0.62)';
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.font = `700 13px ${fontSans}`;
    ctx.fillText(t.label, bx + 14, by + 26);

    ctx.fillStyle = palette.heading;
    ctx.font = `700 16px ${fontSans}`;
    ctx.fillText(fitText(ctx, t.text, 272), bx + 14, by + 56);
  });

  // ==================== 2. 中部：五维雷达图 + 当期卡池优先级 ====================
  curY += heroH + 24;
  const leftW = 470;
  const rightW = innerW - leftW - 22;

  drawCardBox(ctx, game, pad, curY, leftW, midH, palette);
  ctx.fillStyle = palette.heading;
  ctx.font = `800 20px ${fontSans}`;
  ctx.fillText('五维战力雷达', pad + 24, curY + 38);
  drawRadarOnCanvas(ctx, pad + leftW / 2, curY + 195, 104, report.radar || [], palette);

  const rx = pad + leftW + 22;
  drawCardBox(ctx, game, rx, curY, rightW, midH, palette);
  ctx.fillStyle = palette.heading;
  ctx.font = `800 20px ${fontSans}`;
  ctx.fillText(`${versionMeta.currentVersion} 卡池优先级`, rx + 24, curY + 38);

  const banners = (report.strategy.currentBanners || []).slice(0, 4);
  banners.forEach((b, idx) => {
    const by = curY + 64 + idx * 68;
    ctx.fillStyle = palette.heading;
    ctx.font = `800 16px ${fontSans}`;
    ctx.fillText(`${b.name}`, rx + 24, by + 16);

    ctx.fillStyle = palette.accent;
    ctx.font = `700 14px ${fontSans}`;
    ctx.textAlign = 'right';
    ctx.fillText(b.priority, rx + rightW - 24, by + 16);
    ctx.textAlign = 'left';

    // 进度条
    const barW = rightW - 48;
    roundRect(ctx, rx + 24, by + 24, barW, 10, 5);
    ctx.fillStyle = palette.trackBg;
    ctx.fill();
    roundRect(ctx, rx + 24, by + 24, (barW * Math.min(100, Number(b.score || 70))) / 100, 10, 5);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.fillStyle = palette.muted;
    ctx.font = `500 13px ${fontSans}`;
    ctx.fillText(fitText(ctx, b.pullAdvice, barW), rx + 24, by + 53);
  });

  // ==================== 3. 展柜角色练度与推荐度卡片 ====================
  curY += midH + 24;
  drawCardBox(ctx, game, pad, curY, innerW, charsH, palette);
  ctx.fillStyle = palette.heading;
  ctx.font = `800 20px ${fontSans}`;
  ctx.fillText(`展柜角色体检（${chars.length} 位）`, pad + 24, curY + 40);

  const cardW = (innerW - 24 * 2 - 18) / 2;
  chars.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = pad + 24 + col * (cardW + 18);
    const cy = curY + 62 + row * 124;

    roundRect(ctx, cx, cy, cardW, 108, 10);
    ctx.fillStyle = palette.subBg;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    // 头像
    const av = avatarImgs[idx];
    if (av) {
      ctx.save();
      roundRect(ctx, cx + 14, cy + 16, 72, 72, 10);
      ctx.clip();
      ctx.drawImage(av, cx + 14, cy + 16, 72, 72);
      ctx.restore();
    }

    const tx = cx + 100;
    ctx.fillStyle = palette.heading;
    ctx.font = `800 18px ${fontSans}`;
    ctx.fillText(`${c.name} · ${c.eidolon}${c.rankWord || '魂'}  Lv.${c.level}`, tx, cy + 34);

    ctx.fillStyle = palette.accent;
    ctx.font = `700 14px ${fontSans}`;
    ctx.textAlign = 'right';
    ctx.fillText(`评级 ${c.tier}｜${c.statusTag}`, cx + cardW - 14, cy + 34);
    ctx.textAlign = 'left';

    // 练度进度条
    const bw = cardW - 116;
    roundRect(ctx, tx, cy + 46, bw, 8, 4);
    ctx.fillStyle = palette.trackBg;
    ctx.fill();
    roundRect(ctx, tx, cy + 46, (bw * c.buildScore) / 100, 8, 4);
    ctx.fillStyle = palette.accent2;
    ctx.fill();

    // 面板与短板
    const statLine = [...c.statBadges.slice(0, 3), c.issues[0] ? `! ${c.issues[0]}` : '✓ 练度达标'].join('  ·  ');
    ctx.fillStyle = c.issues[0] ? palette.text : palette.accent;
    ctx.font = `600 13.5px ${fontSans}`;
    ctx.fillText(fitText(ctx, statLine, bw), tx, cy + 84);
  });

  // ==================== 4. 我的 UID 三步待办 ====================
  curY += charsH + 24;
  drawCardBox(ctx, game, pad, curY, innerW, todoH, palette);
  ctx.fillStyle = palette.heading;
  ctx.font = `800 20px ${fontSans}`;
  ctx.fillText('我的 UID 待办清单', pad + 24, curY + 38);

  const plans = (report.thirtyDayPlan || []).slice(0, 3);
  const colW = (innerW - 48 - 32) / 3;
  plans.forEach((p, idx) => {
    const px = pad + 24 + idx * (colW + 16);
    const py = curY + 56;
    roundRect(ctx, px, py, colW, 148, 10);
    ctx.fillStyle = palette.subBg;
    ctx.fill();

    ctx.fillStyle = palette.accent;
    ctx.font = `800 16px ${fontSans}`;
    ctx.fillText(`${idx + 1}. ${p.phase} · ${p.subtitle || ''}`, px + 14, py + 28);

    ctx.fillStyle = palette.text;
    ctx.font = `500 14px ${fontSans}`;
    (p.tasks || []).slice(0, 3).forEach((t, ti) => {
      ctx.fillText(fitText(ctx, `• ${t}`, colW - 28), px + 14, py + 62 + ti * 30);
    });
  });

  // 底部署名
  ctx.fillStyle = palette.muted;
  ctx.font = `600 14px ui-monospace, Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(
    `HoYo UID Board  ·  UID ${report.player.uid}  ·  ${gameName} ${versionMeta.currentVersion}  ·  一图流直出`,
    W / 2,
    H - 22
  );
  ctx.textAlign = 'left';

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve({ blob, dataUrl: canvas.toDataURL('image/png') }), 'image/png');
  });
}
