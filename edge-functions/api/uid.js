// 腾讯云 EdgeOne Pages Edge Function: GET /api/uid?game=hsr|genshin|zzz&uid=...
import { fetchNormalizedUid } from '../../lib/upstream.mjs';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const game = url.searchParams.get('game') || 'hsr';
  const uid = url.searchParams.get('uid') || '';
  const lang = url.searchParams.get('lang') || 'cn';

  const result = await fetchNormalizedUid({ game, uid, lang });
  const payload =
    result.status === 200
      ? { ...result.body, _meta: { cached: false, fetchedAt: Date.now() } }
      : result.body;

  return new Response(JSON.stringify(payload), {
    status: result.status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': result.status === 200 ? 'public, max-age=300' : 'no-store'
    }
  });
}

export default onRequest;
