/**
 * Excαlibur Wiki · 贡献提案 Worker v2（KV 用量优化版）
 *
 * v1 的问题：
 *   GET / 每次都会 list 全部 key 再逐个 get —— 一次请求 = N+1 次 KV 读
 *   公开可读 → 被爬虫/扫描器反复请求 → 撞免费额度每日上限
 *
 * v2 的改法：
 *   1) 提案索引收敛到单个 key（"index"），POST 时 1 读 + 1 写，不再 list
 *   2) GET 列表改为「必须带 ADMIN_TOKEN」，公开访问直接 401，不产生 KV 读
 *   3) 响应加 Cache-Control，Worker 侧对审核列表做 30 秒 Cache API 缓存
 *   4) 只允许 POST 提交与 POST 审核两条写路径
 */

const CORS = {
  'Access-Control-Allow-Origin': 'https://www.liuzifeng.top',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
};

const INDEX_KEY = 'index';      // 单键索引：[{id,page,author,contact,source,note,at,status}]
const MAX_ITEMS = 300;          // 索引上限，超出的旧提案只保留归档键

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS, ...extra },
  });
}
const bad = (msg, code = 400) => json({ ok: false, error: msg }, code);

function checkAuth(request, env) {
  const token = request.headers.get('Authorization') || '';
  return Boolean(env.ADMIN_TOKEN) && token === 'Bearer ' + env.ADMIN_TOKEN;
}

function validate(p) {
  if (!p || typeof p !== 'object') return 'invalid payload';
  if (!p.author || String(p.author).trim().length < 1) return '缺少署名：未署名提案不予受理';
  if (!p.contact || String(p.contact).trim().length < 2) return '缺少联系方式';
  if (!p.source || !/^https?:\/\//.test(String(p.source))) return '缺少可核验来源链接';
  if (p.agree !== true) return '未勾选授权（CC BY-NC-SA 4.0）';
  if (!p.page || !/^\//.test(String(p.page))) return '目标条目非法';
  if (!Array.isArray(p.blocks) || !p.blocks.length) return '没有内容变更';
  if (p.blocks.length > 400) return '内容块过多';
  return null;
}

async function readIndex(env) {
  const raw = await env.CONTRIB.get(INDEX_KEY);           // 1 次读
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const url = new URL(request.url);
    const authed = checkAuth(request, env);

    /* ── 审核通过 ── */
    if (url.pathname === '/approve' && request.method === 'POST') {
      if (!authed) return bad('unauthorized', 401);
      const id = url.searchParams.get('id');
      if (!id) return bad('missing id');

      const detailRaw = await env.CONTRIB.get('proposal:' + id);   // 1 读
      if (!detailRaw) return bad('not found', 404);
      const detail = JSON.parse(detailRaw);
      detail.status = 'approved';
      detail.approvedAt = new Date().toISOString();

      await env.CONTRIB.put('revision:' + id, JSON.stringify(detail));  // 1 写
      const idx = await readIndex(env);                                  // 1 读
      const i = idx.findIndex(x => x.id === id);
      if (i >= 0) { idx[i].status = 'approved'; }
      await env.CONTRIB.put(INDEX_KEY, JSON.stringify(idx));             // 1 写
      return json({ ok: true, id, status: 'approved' });
    }

    /* ── 列表：仅审核者可见（公开访问不触发 KV 读） ── */
    if (request.method === 'GET') {
      if (!authed) return bad('listing requires admin token', 401);
      const page = url.searchParams.get('page');
      const cache = caches.default;
      const cacheKey = new Request(url.origin + '/__list?page=' + (page || ''), { method: 'GET' });
      let resp = await cache.match(cacheKey);
      if (!resp) {
        const idx = await readIndex(env);                                 // 1 读
        const items = (page ? idx.filter(x => x.page === page) : idx).slice(0, 100);
        resp = json({ ok: true, items }, 200, { 'Cache-Control': 'public, max-age=30' });
        await cache.put(cacheKey, resp.clone());
      }
      return resp;
    }

    /* ── 提交提案 ── */
    if (request.method === 'POST' && (url.pathname === '/' || url.pathname === '')) {
      let p;
      try { p = await request.json(); } catch { return bad('invalid json'); }
      const err = validate(p);
      if (err) return bad(err, 422);

      // 限流：同 IP 每小时 5 条（1 读 + 1 写）
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const rlKey = 'rl:' + ip + ':' + new Date().toISOString().slice(0, 13);
      const hits = Number((await env.CONTRIB.get(rlKey)) || 0);
      if (hits >= 5) return bad('提交过于频繁，请稍后再试', 429);
      await env.CONTRIB.put(rlKey, String(hits + 1), { expirationTtl: 3700 });

      const id = crypto.randomUUID().slice(0, 8);
      const record = {
        id,
        page: p.page,
        author: String(p.author).trim().slice(0, 60),
        contact: String(p.contact).trim().slice(0, 120),
        source: String(p.source).trim().slice(0, 300),
        image: String(p.image || '').slice(0, 400),
        note: String(p.note || '').slice(0, 500),
        blocks: p.blocks.slice(0, 400).map(b => ({
          type: String(b.type || 'p').slice(0, 12),
          html: String(b.html || '').slice(0, 8000),
          src: String(b.src || '').slice(0, 300),
        })),
        agree: true,
        status: 'pending',
        at: new Date().toISOString(),
      };

      await env.CONTRIB.put('proposal:' + id, JSON.stringify(record));   // 1 写（详情）
      const idx = await readIndex(env);                                  // 1 读
      idx.unshift({
        id, page: record.page, author: record.author, contact: record.contact,
        source: record.source, note: record.note, at: record.at, status: 'pending',
      });
      await env.CONTRIB.put(INDEX_KEY, JSON.stringify(idx.slice(0, MAX_ITEMS)));  // 1 写
      return json({ ok: true, id, status: 'pending' }, 201);
    }

    return bad('method not allowed', 405);
  },
};
