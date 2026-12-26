// Vercel Serverless 图片代理: GET /api/img?u=...
import { fetchProxiedImage } from '../lib/imgProxy.mjs';

export default async function handler(req, res) {
  const rawUrl = req.query?.u || '';
  const result = await fetchProxiedImage(rawUrl);

  res.setHeader('Content-Type', result.contentType);
  res.setHeader('Cache-Control', result.status === 200 ? 'public, s-maxage=86400, max-age=86400' : 'no-store');
  if (result.status !== 200) {
    return res.status(result.status).send(result.body);
  }
  return res.status(200).send(Buffer.from(result.body));
}
