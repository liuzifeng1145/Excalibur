/**
 * 2027-04-01 archive prank.
 *
 * Only during the UTC+8 window 2027-04-01T06:00:00+08:00 to
 * 2027-04-01T19:00:00+08:00, page requests receive the existing localized
 * 404 page with a 404 status. Static resources keep loading so the 404 page
 * itself is rendered normally. At 19:00 the gate disappears and the regular
 * static site resumes. There is no recurrence in later years.
 *
 * The Worker is an implementation detail of the Pages project; `_worker.js`
 * is not served as a static asset by Cloudflare Pages.
 */

const PRANK_START = Date.parse('2027-04-01T06:00:00+08:00');
const PRANK_END = Date.parse('2027-04-01T19:00:00+08:00');

const ASSET_EXT =
  /\.(?:css|js|mjs|cjs|map|json|txt|xml|lrc|webmanifest|wasm|woff2?|ttf|otf|eot|png|jpe?g|webp|avif|gif|svg|ico|mp3|m4a|wav|ogg|oga|mp4|webm|mov)$/i;

const PAGE_404 = {
  zh: '/404.html',
  en: '/en/404.html',
  ja: '/ja/404.html'
};

export function isPrankWindow(now = Date.now()) {
  return now >= PRANK_START && now < PRANK_END;
}

export function pick404Path(pathname) {
  const segments = String(pathname || '/').toLowerCase().split('/').filter(Boolean);
  if (segments.includes('en')) return PAGE_404.en;
  if (segments.includes('ja')) return PAGE_404.ja;
  return PAGE_404.zh;
}

export function isPageRequest(request, pathname) {
  const dest = (request.headers.get('sec-fetch-dest') || '').toLowerCase();
  if (dest === 'document' || dest === 'iframe' || dest === 'frame') return true;
  return !ASSET_EXT.test(pathname);
}

async function servePrank404(request, env, url) {
  const target = new URL(pick404Path(url.pathname), url);
  const assetRequest = new Request(target.toString(), {
    method: 'GET',
    headers: { accept: 'text/html' }
  });
  const asset = await env.ASSETS.fetch(assetRequest);
  const headers = new Headers(asset.headers);
  headers.set('Cache-Control', 'no-store, max-age=0');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.delete('Content-Encoding');
  headers.delete('Content-Length');
  headers.delete('ETag');
  headers.delete('Last-Modified');
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'text/html; charset=utf-8');
  return new Response(request.method === 'HEAD' ? null : asset.body, {
    status: 404,
    statusText: 'Not Found',
    headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (isPrankWindow() && isPageRequest(request, url.pathname)) {
      return servePrank404(request, env, url);
    }
    return env.ASSETS.fetch(request);
  }
};
