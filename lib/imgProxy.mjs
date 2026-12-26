// 白名单图片代理逻辑（解决国内直连访问海外角色图床超时/裂图问题）
const ALLOWED_HOSTS = new Set([
  'cdn.jsdelivr.net',
  'raw.githubusercontent.com',
  'enka.network'
]);

export async function fetchProxiedImage(rawUrl) {
  let target;
  try {
    target = new URL(String(rawUrl || '').trim());
  } catch {
    return { status: 400, contentType: 'text/plain', body: 'Invalid URL' };
  }

  if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) {
    return { status: 403, contentType: 'text/plain', body: 'Host not allowed' };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const resp = await fetch(target.toString(), {
      headers: { 'User-Agent': 'HoYo-UID-Board/1.0' },
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!resp.ok) {
      return { status: resp.status, contentType: 'text/plain', body: 'Upstream image error' };
    }

    const contentType = resp.headers.get('content-type') || 'image/png';
    const arrayBuffer = await resp.arrayBuffer();
    return { status: 200, contentType, body: new Uint8Array(arrayBuffer) };
  } catch {
    return { status: 502, contentType: 'text/plain', body: 'Image fetch failed' };
  }
}
