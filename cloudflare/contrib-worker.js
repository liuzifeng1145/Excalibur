/**
 * Excαlibur 站点服务 · Worker v3
 *  ── 提案（原有功能，KV 优化版）
 *  ── 实时访客统计（自建，不依赖第三方）
 *
 * 路由：
 *   POST /           提交提案（署名强制）
 *   POST /approve    审核通过（ADMIN_TOKEN）
 *   GET  /list       审核列表（ADMIN_TOKEN）
 *   POST /pv         页面浏览打点 {p:"/path"}
 *   GET  /stats      实时统计（60 秒 Cache）
 *
 * 计数策略（控 KV 成本）：
 *   每个 (日期, 路径) 存一个键 PV:<date>:<path>，读-改-写 = 1 读 + 1 写
 *   客户端每页每小时最多打一次点（localStorage 去重）
 */

const CORS = {
  'Access-Control-Allow-Origin': 'https://www.liuzifeng.top',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
};
const INDEX_KEY = 'index';
const MAX_ITEMS = 300;

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS, ...extra } });
const bad = (msg, code = 400) => json({ ok: false, error: msg }, code);
const authed = (req, env) => Boolean(env.ADMIN_TOKEN) && (req.headers.get('Authorization') || '') === 'Bearer ' + env.ADMIN_TOKEN;

function validateProposal(p) {
  if (!p || typeof p !== 'object') return 'invalid payload';
  if (!p.author || String(p.author).trim().length < 1) return '缺少署名：未署名提案不予受理';
  if (!p.contact || String(p.contact).trim().length < 2) return '缺少联系方式';
  if (!p.source || !/^https?:\/\//.test(String(p.source))) return '缺少可核验来源链接';
  if (p.agree !== true) return '未勾选授权（CC BY-NC-SA 4.0）';
  if (!p.page || !/^\//.test(String(p.page))) return '目标条目非法';
  if (!Array.isArray(p.blocks) || !p.blocks.length) return '没有内容变更';
  return null;
}

const dstr = (d = new Date()) => d.toISOString().slice(0, 10);

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(request.url);

    /* ── 提案：审核通过 ── */
    if (url.pathname === '/approve' && request.method === 'POST') {
      if (!authed(request, env)) return bad('unauthorized', 401);
      const id = url.searchParams.get('id');
      if (!id) return bad('missing id');
      const raw = await env.CONTRIB.get('proposal:' + id);
      if (!raw) return bad('not found', 404);
      const p = JSON.parse(raw);
      p.status = 'approved'; p.approvedAt = new Date().toISOString();
      await env.CONTRIB.put('revision:' + id, JSON.stringify(p));
      const idxRaw = await env.CONTRIB.get(INDEX_KEY);
      let idx = []; try { idx = idxRaw ? JSON.parse(idxRaw) : []; } catch {}
      const i = idx.findIndex(x => x.id === id);
      if (i >= 0) { idx[i].status = 'approved'; await env.CONTRIB.put(INDEX_KEY, JSON.stringify(idx)); }
      return json({ ok: true, id, status: 'approved' });
    }

    /* ── 提案：列表（仅审核者） ── */
    if (url.pathname === '/list' && request.method === 'GET') {
      if (!authed(request, env)) return bad('listing requires admin token', 401);
      const raw = await env.CONTRIB.get(INDEX_KEY);
      let idx = []; try { idx = raw ? JSON.parse(raw) : []; } catch {}
      const page = url.searchParams.get('page');
      return json({ ok: true, items: (page ? idx.filter(x => x.page === page) : idx).slice(0, 100) });
    }

    /* ── 打点：页面浏览 ── */
    if (url.pathname === '/pv' && request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch { return bad('invalid json'); }
      let p = String(body.p || '/').split('?')[0].slice(0, 120);
      if (p.charAt(0) !== '/') p = '/' + p;
      const country = request.headers.get('CF-IPCountry') || 'XX';
      const day = dstr();

      const key = 'PV:' + day + ':' + p;
      const n = Number(await env.CONTRIB.get(key) || 0);       // 1 读
      await env.CONTRIB.put(key, String(n + 1), { expirationTtl: 60 * 60 * 24 * 120 });  // 1 写

      const ckey = 'CT:' + day + ':' + country;
      const c = Number(await env.CONTRIB.get(ckey) || 0);
      await env.CONTRIB.put(ckey, String(c + 1), { expirationTtl: 60 * 60 * 24 * 120 });

      return json({ ok: true });
    }

    /* ── 实时统计 ── */
    if (url.pathname === '/stats' && request.method === 'GET') {
      const cache = caches.default;
      const ck = new Request(url.origin + '/__stats', { method: 'GET' });
      let hit = await cache.match(ck);
      if (hit) return hit;

      // 最近 14 天的键
      const days = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(); d.setUTCDate(d.getUTCDate() - i); days.push(dstr(d));
      }
      const daily = {};
      const pages = {};
      for (const day of days) {
        const list = await env.CONTRIB.list({ prefix: 'PV:' + day + ':' });   // 1 读/天
        let sum = 0;
        for (const k of list.keys) {
          const v = Number(await env.CONTRIB.get(k.name) || 0);
          sum += v;
          const path = k.name.slice(('PV:' + day + ':').length);
          pages[path] = (pages[path] || 0) + v;
        }
        daily[day] = sum;
      }
      // 国家（累加最近 7 天）
      const countries = {};
      const cdays = days.slice(-7);
      for (const day of cdays) {
        const list = await env.CONTRIB.list({ prefix: 'CT:' + day + ':' });
        for (const k of list.keys) {
          const v = Number(await env.CONTRIB.get(k.name) || 0);
          const cc = k.name.slice(('CT:' + day + ':').length);
          countries[cc] = (countries[cc] || 0) + v;
        }
      }
      const body = {
        ok: true,
        generatedAt: new Date().toISOString(),
        days,
        daily,
        pages,
        countries,
        total14d: Object.values(daily).reduce((a, b) => a + b, 0),
      };
      const resp = json(body, 200, { 'Cache-Control': 'public, max-age=60' });
      await cache.put(ck, resp.clone());
      return resp;
    }

    /* ── 提案：提交 ── */
    if (request.method === 'POST' && (url.pathname === '/' || url.pathname === '')) {
      let p;
      try { p = await request.json(); } catch { return bad('invalid json'); }
      const err = validateProposal(p);
      if (err) return bad(err, 422);

      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const rlKey = 'rl:' + ip + ':' + new Date().toISOString().slice(0, 13);
      const hits = Number(await env.CONTRIB.get(rlKey) || 0);
      if (hits >= 5) return bad('提交过于频繁，请稍后再试', 429);
      await env.CONTRIB.put(rlKey, String(hits + 1), { expirationTtl: 3700 });

      const id = crypto.randomUUID().slice(0, 8);
      const record = {
        id, page: p.page,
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
        agree: true, status: 'pending', at: new Date().toISOString(),
      };
      await env.CONTRIB.put('proposal:' + id, JSON.stringify(record));
      const idxRaw = await env.CONTRIB.get(INDEX_KEY);
      let idx = []; try { idx = idxRaw ? JSON.parse(idxRaw) : []; } catch {}
      idx.unshift({ id, page: record.page, author: record.author, contact: record.contact,
                    source: record.source, note: record.note, at: record.at, status: 'pending' });
      await env.CONTRIB.put(INDEX_KEY, JSON.stringify(idx.slice(0, MAX_ITEMS)));
      return json({ ok: true, id, status: 'pending' }, 201);
    }

    return bad('method not allowed', 405);
  },
};
