import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchNormalizedUid } from './lib/upstream.mjs';
import { fetchProxiedImage } from './lib/imgProxy.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3847);
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(PUBLIC_DIR, 'data');

const uidCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

async function handleApiUid(res, game, uid, lang) {
  const key = `${game}:${uid}:${lang}`;
  const cached = uidCache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return sendJson(res, 200, { ...cached.data, _meta: { cached: true, fetchedAt: cached.ts } });
  }

  const result = await fetchNormalizedUid({ game, uid, lang });
  if (result.status === 200) {
    const now = Date.now();
    uidCache.set(key, { ts: now, data: result.body });
    return sendJson(res, 200, { ...result.body, _meta: { cached: false, fetchedAt: now } });
  }
  return sendJson(res, result.status, result.body);
}

async function serveStaticFile(res, baseDir, relativePath) {
  const safePath = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(baseDir, safePath);
  if (!fullPath.startsWith(baseDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(fullPath);
    if (stat.isDirectory()) {
      return serveStaticFile(res, baseDir, path.join(safePath, 'index.html'));
    }
    const ext = path.extname(fullPath).toLowerCase();
    const content = await fs.readFile(fullPath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.json' ? 'no-cache' : 'public, max-age=60'
    });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  if (pathname === '/api/uid') {
    return handleApiUid(
      res,
      urlObj.searchParams.get('game') || 'hsr',
      urlObj.searchParams.get('uid'),
      urlObj.searchParams.get('lang') || 'cn'
    );
  }

  if (pathname === '/api/img') {
    const result = await fetchProxiedImage(urlObj.searchParams.get('u') || '');
    res.writeHead(result.status, {
      'Content-Type': result.contentType,
      'Cache-Control': result.status === 200 ? 'public, max-age=86400' : 'no-store'
    });
    res.end(result.body);
    return;
  }

  if (pathname.startsWith('/data/')) {
    return serveStaticFile(res, DATA_DIR, pathname.slice('/data/'.length));
  }

  const relPublic = pathname === '/' ? 'index.html' : pathname.slice(1);
  return serveStaticFile(res, PUBLIC_DIR, relPublic);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n  米家三坑 UID 看板已启动：http://127.0.0.1:${PORT}\n  知识库目录：${DATA_DIR}\n`);
});
