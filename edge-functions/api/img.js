// 腾讯云 EdgeOne Pages 边缘图片代理: GET /api/img?u=...
import { fetchProxiedImage } from '../../lib/imgProxy.mjs';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const rawUrl = url.searchParams.get('u') || '';
  const result = await fetchProxiedImage(rawUrl);

  return new Response(result.body, {
    status: result.status,
    headers: {
      'Content-Type': result.contentType,
      'Cache-Control': result.status === 200 ? 'public, max-age=86400' : 'no-store'
    }
  });
}

export default onRequest;
