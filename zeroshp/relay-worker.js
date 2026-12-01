// ZeroShp relay: fetches ONLY public product-list endpoints and returns them to the ZeroShp app.
// No logs, no storage, no cookies. Change ALLOW if you host the app on another address.
const ALLOW = ['https://apps.khidry.com'];
const PATHS = [
  /^\/products\.json$/,                       // Shopify
  /^\/wp-json\/wc\/store\/v1\/products\/?$/,  // WooCommerce
  /^\/api\/v1\/products\/?$/                  // Zid
];
export default {
  async fetch(req) {
    const o = req.headers.get('Origin') || '';
    const ok = ALLOW.includes(o);
    const cors = { 'Access-Control-Allow-Origin': ok ? o : ALLOW[0], 'Vary': 'Origin' };
    const fail = (m, s) => new Response(m, { status: s, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Max-Age': '86400' } });
    if (req.method !== 'GET') return fail('method not allowed', 405);
    if (!ok) return fail('origin not allowed', 403);
    const q = new URL(req.url).searchParams.get('url');
    if (!q) return fail('ZeroShp relay OK', 200);
    let t;
    try { t = new URL(q); } catch (e) { return fail('bad url', 400); }
    const h = t.hostname;
    if (t.protocol !== 'https:' || t.port || !h.includes('.') || /^[\d.]+$/.test(h) || h.startsWith('[') || /(^|\.)(localhost|local|internal)$/i.test(h)) return fail('target not allowed', 403);
    if (!PATHS.some(r => r.test(t.pathname))) return fail('path not allowed', 403);
    let r;
    try {
      r = await fetch(t.href, { headers: { 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; ZeroShp)' }, redirect: 'follow' });
    } catch (e) { return fail('fetch failed', 502); }
    const buf = await r.arrayBuffer();
    if (buf.byteLength > 15000000) return fail('too large', 413);
    return new Response(buf, { status: r.status, headers: { ...cors, 'Content-Type': r.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' } });
  }
};
