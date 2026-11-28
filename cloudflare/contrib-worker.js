/**
 * Excαlibur Wiki · 贡献提案 Worker（Cloudflare Workers + KV）
 *
 * 部署（在 Cloudflare Dashboard 或 wrangler 里各做一次）：
 *   1) 建 KV 命名空间：  wrangler kv namespace create CONTRIB
 *   2) 建 Worker：       wrangler deploy cloudflare/contrib-worker.js --name excalibur-contrib
 *   3) 绑定 KV：         CONTRIB = <上一步的 namespace id>
 *   4) 绑定自定义域名：  edit-api.liuzifeng.top（或加到现有 tunnel/Pages Functions）
 *   5) 在 /edit/ 页面把 CONTRIB_API 指向 https://edit-api.liuzifeng.top
 *
 * 接口：
 *   POST /           提交提案（JSON）
 *   GET  /?page=     列出某条目的待审提案
 *   POST /approve    审核通过（需要 ADMIN_TOKEN 头）
 */

const CORS = {
  'Access-Control-Allow-Origin': 'https://www.liuzifeng.top',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS },
  });
}

function bad(msg, code = 400) {
  return json({ ok: false, error: msg }, code);
}

/** 校验：署名 / 联系方式 / 来源 / 授权 缺一不可 */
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

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const url = new URL(request.url);

    // 通过审核（维护者）
    if (url.pathname === '/approve' && request.method === 'POST') {
      const token = request.headers.get('Authorization') || '';
      if (!env.ADMIN_TOKEN || token !== 'Bearer ' + env.ADMIN_TOKEN) return bad('unauthorized', 401);
      const id = url.searchParams.get('id');
      if (!id) return bad('missing id');
      const raw = await env.CONTRIB.get('proposal:' + id);
      if (!raw) return bad('not found', 404);
      const p = JSON.parse(raw);
      p.status = 'approved';
      p.approvedAt = new Date().toISOString();
      await env.CONTRIB.put('proposal:' + id, JSON.stringify(p));
      await env.CONTRIB.put('revision:' + p.page + ':' + id, JSON.stringify(p));
      return json({ ok: true, id });
    }

    if (request.method === 'GET') {
      const page = url.searchParams.get('page');
      const list = await env.CONTRIB.list({ prefix: 'proposal:' });
      const items = [];
      for (const k of list.keys) {
        const v = await env.CONTRIB.get(k.name);
        if (!v) continue;
        const p = JSON.parse(v);
        if (!page || p.page === page) items.push({ id: k.name.replace('proposal:', ''), ...p });
      }
      items.sort((a, b) => (b.at || '').localeCompare(a.at || ''));
      return json({ ok: true, items: items.slice(0, 100) });
    }

    if (request.method === 'POST') {
      let p;
      try { p = await request.json(); } catch { return bad('invalid json'); }
      const err = validate(p);
      if (err) return bad(err, 422);

      // 简易限流：同 IP 每小时 10 条
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const rlKey = 'rl:' + ip + ':' + new Date().toISOString().slice(0, 13);
      const hits = Number(await env.CONTRIB.get(rlKey) || 0);
      if (hits >= 10) return bad('提交过于频繁，请稍后再试', 429);
      await env.CONTRIB.put(rlKey, String(hits + 1), { expirationTtl: 3700 });

      const id = crypto.randomUUID().slice(0, 8);
      const record = {
        id,
        page: p.page,
        author: String(p.author).trim().slice(0, 60),
        contact: String(p.contact).trim().slice(0, 120),
        source: String(p.source).trim().slice(0, 300),
        note: String(p.note || '').slice(0, 500),
        blocks: p.blocks.slice(0, 400).map(b => ({
          type: String(b.type || 'p').slice(0, 12),
          html: String(b.html || '').slice(0, 8000),
          src: String(b.src || '').slice(0, 300),
        })),
        agree: true,
        status: 'pending',
        at: new Date().toISOString(),
        ip,
      };
      await env.CONTRIB.put('proposal:' + id, JSON.stringify(record));
      return json({ ok: true, id, status: 'pending' }, 201);
    }

    return bad('method not allowed', 405);
  },
};
