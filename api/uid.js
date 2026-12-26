// Vercel Serverless Function: GET /api/uid?game=hsr|genshin|zzz&uid=...
import { fetchNormalizedUid } from '../lib/upstream.mjs';

export default async function handler(req, res) {
  const game = req.query?.game || 'hsr';
  const uid = req.query?.uid || '';
  const lang = req.query?.lang || 'cn';

  const result = await fetchNormalizedUid({ game, uid, lang });
  if (result.status === 200) {
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60');
    return res.status(200).json({ ...result.body, _meta: { cached: false, fetchedAt: Date.now() } });
  }
  return res.status(result.status).json(result.body);
}
