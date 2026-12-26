// 三世界差异化 UID 生成式画布引擎：
// - hsr: 宇宙星云 + 黄金星轨仪 + UID 星座连线
// - genshin: 提瓦特羊皮卷星象罗盘 + 水彩晕染 + 圣遗物几何纹
// - zzz: 新艾利都街头网点半色调 + 动能斜线 + VHS 故障色带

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

function drawHsrArt(ctx, w, h, rand, oshiTheme) {
  const bg1 = oshiTheme.vars['--bg-1'] || '#120B1C';
  const bg2 = oshiTheme.vars['--bg-2'] || '#24112E';
  const accent = oshiTheme.vars['--accent'] || '#E04F7B';
  const accent2 = oshiTheme.vars['--accent-2'] || '#E8C67E';

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, bg1);
  g.addColorStop(0.6, bg2);
  g.addColorStop(1, bg1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // 星云光雾
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 6; i++) {
    const cx = w * (0.15 + rand() * 0.8);
    const cy = h * (0.1 + rand() * 0.8);
    const r = Math.min(w, h) * (0.35 + rand() * 0.45);
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, rgba(i % 2 === 0 ? accent : accent2, 0.28));
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 星穹列车星轨仪（金色细线轨道 + 刻度点）
  const rcx = w * (0.68 + (rand() - 0.5) * 0.08);
  const rcy = h * (0.5 + (rand() - 0.5) * 0.12);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(rcx, rcy);
    ctx.rotate((rand() - 0.5) * 0.8);
    const rx = 105 + i * 48 + rand() * 25;
    const ry = rx * (0.28 + rand() * 0.25);
    ctx.strokeStyle = rgba(i === 0 ? '#F3D68A' : accent, 0.36 - i * 0.05);
    ctx.lineWidth = i === 0 ? 1.8 : 1;
    if (i % 2 === 1) ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // UID 专属星座折线
  const pts = Array.from({ length: 8 }, () => ({
    x: w * (0.06 + rand() * 0.48),
    y: h * (0.15 + rand() * 0.7)
  })).sort((a, b) => a.x - b.x);

  ctx.strokeStyle = rgba('#F3D68A', 0.42);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  for (const p of pts) {
    ctx.fillStyle = '#FFF7DE';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGenshinArt(ctx, w, h, rand, oshiTheme) {
  const accent = oshiTheme.vars['--accent'] || '#2E7CC8';
  const accent2 = oshiTheme.vars['--accent-2'] || '#C79A3B';

  // 提瓦特羊皮卷纸底
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#F7F1E3');
  g.addColorStop(0.55, '#EFE6D1');
  g.addColorStop(1, '#E7DBC0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // 淡彩水墨元素晕染
  for (let i = 0; i < 5; i++) {
    const cx = w * (0.2 + rand() * 0.75);
    const cy = h * (0.1 + rand() * 0.8);
    const r = Math.min(w, h) * (0.38 + rand() * 0.4);
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, rgba(i % 2 === 0 ? accent : accent2, 0.16));
    rg.addColorStop(1, 'rgba(247,241,227,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 提瓦特古籍星象罗盘（细金线同心圆 + 八芒罗盘指针）
  const cx = w * (0.68 + (rand() - 0.5) * 0.08);
  const cy = h * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rand() * Math.PI);

  [140, 112, 72].forEach((r, idx) => {
    ctx.strokeStyle = rgba('#9F7A34', idx === 0 ? 0.42 : 0.25);
    ctx.lineWidth = idx === 0 ? 1.5 : 1;
    if (idx === 1) ctx.setLineDash([3, 6]);
    else ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 八芒星刻度线
  ctx.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    const len = i % 2 === 0 ? 165 : 120;
    ctx.strokeStyle = rgba(i % 2 === 0 ? accent : '#9F7A34', 0.34);
    ctx.lineWidth = i % 2 === 0 ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();

  // 手账地图经纬线
  ctx.strokeStyle = 'rgba(159, 122, 52, 0.14)';
  ctx.lineWidth = 1;
  for (let y = 40; y < h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function drawZzzArt(ctx, w, h, rand, oshiTheme) {
  const accent = oshiTheme.vars['--accent'] || '#D6FF3D';
  const accent2 = oshiTheme.vars['--accent-2'] || '#FF3D77';

  // 新艾利都潮流深炭底
  ctx.fillStyle = '#111216';
  ctx.fillRect(0, 0, w, h);

  // 大胆斜切色块（随 UID 改变倾斜位置与宽窄）
  ctx.save();
  const slashX = w * (0.48 + rand() * 0.18);
  ctx.fillStyle = rgba(accent, 0.22);
  ctx.beginPath();
  ctx.moveTo(slashX, 0);
  ctx.lineTo(slashX + 180 + rand() * 80, 0);
  ctx.lineTo(slashX + 60 + rand() * 60, h);
  ctx.lineTo(slashX - 110, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = rgba(accent2, 0.18);
  ctx.beginPath();
  ctx.moveTo(slashX + 130, 0);
  ctx.lineTo(slashX + 210, 0);
  ctx.lineTo(slashX + 95, h);
  ctx.lineTo(slashX + 15, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 漫画半色调网点（Halftone Dots）
  ctx.fillStyle = rgba(accent, 0.16);
  const step = 16;
  for (let x = 12; x < w; x += step) {
    for (let y = 12; y < h; y += step) {
      if (rand() > 0.55) {
        const dotR = 1 + rand() * 2.1;
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // VHS 故障扫描色带
  const barCount = 5 + Math.floor(rand() * 4);
  for (let i = 0; i < barCount; i++) {
    const y = rand() * h;
    const bh = 2 + rand() * 5;
    const bx = rand() * w * 0.5;
    const bw = 90 + rand() * 260;
    ctx.fillStyle = rgba(i % 2 === 0 ? accent : accent2, 0.55);
    ctx.fillRect(bx, y, bw, bh);
  }

  // 街头动能斜线
  ctx.strokeStyle = rgba('#FFFFFF', 0.18);
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const x1 = w * (0.45 + rand() * 0.5);
    const y1 = rand() * h;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + 90 + rand() * 90, y1 - 40 - rand() * 40);
    ctx.stroke();
  }
}

export function renderUidArtwork(canvas, { game = 'hsr', uid, oshiTheme, variant = 0 }) {
  if (!canvas || !oshiTheme) return '';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth || 1040;
  const height = canvas.clientHeight || 360;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const seedKey = `${game}:${uid || 'guest'}:${oshiTheme.id}:${variant}`;
  const seed = hashString(seedKey);
  const rand = mulberry32(seed);

  if (game === 'genshin') drawGenshinArt(ctx, width, height, rand, oshiTheme);
  else if (game === 'zzz') drawZzzArt(ctx, width, height, rand, oshiTheme);
  else drawHsrArt(ctx, width, height, rand, oshiTheme);

  return seed.toString(16).toUpperCase().slice(0, 6);
}

export async function exportPosterPng({ canvas, oshiTheme, uid, nickname }) {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext('2d');
  ctx.drawImage(canvas, 0, 0);

  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = oshiTheme.customBg || oshiTheme.portrait;
    });
    const scale = (out.height * 1.15) / img.height;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    ctx.drawImage(img, out.width - drawW * 0.88, out.height - drawH * 0.92, drawW, drawH);
  } catch {
    // fallback without portrait
  }

  ctx.fillStyle = oshiTheme.lightMode ? '#232838' : '#FFFFFF';
  ctx.font = `800 ${Math.round(out.height * 0.055)}px "PingFang SC", "Microsoft YaHei", sans-serif`;
  ctx.fillText(`${oshiTheme.name}厨 · ${nickname || 'UID'}`, 36, out.height - 54);
  ctx.font = `600 ${Math.round(out.height * 0.036)}px ui-monospace, monospace`;
  ctx.fillText(`UID ${uid || 'DEMO'}  //  ${oshiTheme.displayEn || ''}`, 36, out.height - 24);

  const link = document.createElement('a');
  link.download = `hoyo-${oshiTheme.id}-${uid || 'demo'}.png`;
  link.href = out.toDataURL('image/png');
  link.click();
}
