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
const STATS_KEY = 'STATS';   // 单键聚合：{days:{date:{total,pages,countries}}}
const KEEP_DAYS = 14;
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

/* ── Cloudflare 官方数据分析通道（优先级高于自建打点） ──
 * 需要 secret：CF_ANALYTICS_TOKEN（Zone → Analytics → Read）
 * 以及 var：CF_ZONE_ID
 */
const ZONE_ID = '0c2ab06c894d44e2d8decb8fd9996d08';

async function cfGraphQL(token, query, variables) {
  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error('graphql http ' + res.status);
  const j = await res.json();
  if (j.errors && j.errors.length) throw new Error('graphql: ' + JSON.stringify(j.errors).slice(0, 160));
  return j.data.viewer.zones[0];
}

/* 累计统计：从站点评测起始日到今天，含当天 */
async function zoneCumulative(token, since) {
  const to = new Date().toISOString().slice(0, 10);
  const q = `query($z:String!,$f:Date,$t:Date){viewer{zones(filter:{zoneTag:$z}){
    httpRequests1dGroups(limit:120,filter:{date_geq:$f,date_leq:$t}){
      dimensions{date} sum{requests pageViews} uniq{uniques} }}}}`;
  const z = await cfGraphQL(token, q, { z: ZONE_ID, f: since, t: to });
  const rows = z.httpRequests1dGroups || [];
  const days = [], dailyReq = {}, dailyPV = {}, dailyUV = {};
  let totalReq = 0, totalPV = 0, totalUV = 0;
  rows.forEach(function (x) {
    const d = x.dimensions.date;
    days.push(d);
    dailyReq[d] = x.sum.requests || 0;
    dailyPV[d] = x.sum.pageViews || 0;
    dailyUV[d] = (x.uniq && x.uniq.uniques) || 0;
    totalReq += dailyReq[d]; totalPV += dailyPV[d]; totalUV += dailyUV[d];
  });
  days.sort();
  return { from: since, to: to, days: days, dailyReq: dailyReq,
           dailyPV: dailyPV, dailyUV: dailyUV,
           totalReq: totalReq, totalPV: totalPV, totalUV: totalUV };
}

async function zoneStats(token, days) {
  const D = new Date();
  const to = D.toISOString().slice(0, 10);
  const F = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);

  const qDaily = `query($z:String!,$f:Date,$t:Date){viewer{zones(filter:{zoneTag:$z}){
    httpRequests1dGroups(limit:${days},filter:{date_geq:$f,date_leq:$t}){
      dimensions{date} sum{pageViews requests} }}}}`;
  // Page-level breakdowns must use the same unit as PV: HTML document responses
  // with status 200 (verified: HTML-200 sum vs pageViews differs by <1%; 301/404
  // HTML and asset/API requests are excluded). Without these filters the counts
  // are *all* requests and popular pages looked like total-request counts.
  const qPath = `query($z:String!,$f:Date,$t:Date){viewer{zones(filter:{zoneTag:$z}){
    httpRequestsAdaptiveGroups(limit:60,filter:{date_geq:$f,date_leq:$t,edgeResponseContentTypeName:"html",edgeResponseStatus:200},orderBy:[count_DESC]){
      count dimensions{clientRequestPath} }}}}`;
  const qCountry = `query($z:String!,$f:Date,$t:Date){viewer{zones(filter:{zoneTag:$z}){
    httpRequestsAdaptiveGroups(limit:60,filter:{date_geq:$f,date_leq:$t,edgeResponseContentTypeName:"html",edgeResponseStatus:200},orderBy:[count_DESC]){
      count dimensions{clientCountryName} }}}}`;

  const v = { z: ZONE_ID, f: F, t: to };
  const [d1, d2, d3] = await Promise.all([
    cfGraphQL(token, qDaily, v), cfGraphQL(token, qPath, v), cfGraphQL(token, qCountry, v),
  ]);

  const NOISE = /^\/(favicon\.ico|cdn-cgi\/|images\/|fonts\/|audio\/|pv\.js|bgm\.js|robots\.txt|sitemap\.xml|_headers|wp-|\.well-known|stats\/(map|history|land)|\.git)/;
  const daysArr = d1.httpRequests1dGroups.map(x => x.dimensions.date).sort();
  const daily = {}, dailyReq = {};
  d1.httpRequests1dGroups.forEach(x => {
    daily[x.dimensions.date] = x.sum.pageViews || 0;
    dailyReq[x.dimensions.date] = x.sum.requests || 0;
  });

  const pages = {};
  d2.httpRequestsAdaptiveGroups.forEach(x => {
    const p = x.dimensions.clientRequestPath || '/';
    if (NOISE.test(p)) return;
    if (!(p === '/' || p.endsWith('/'))) return;
    pages[p] = (pages[p] || 0) + x.count;
  });

  const countries = {};
  d3.httpRequestsAdaptiveGroups.forEach(x => {
    const c = x.dimensions.clientCountryName || 'XX';
    countries[c] = (countries[c] || 0) + x.count;
  });

  return { days: daysArr, daily, dailyReq, pages, countries,
           total14d: Object.values(daily).reduce((a, b) => a + b, 0),
           totalReq14d: Object.values(dailyReq).reduce((a, b) => a + b, 0) };
}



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

    /* ── 打点：页面浏览（单键聚合，1 读 + 1 写） ── */
    if (url.pathname === '/pv' && request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch { return bad('invalid json'); }
      let page = String(body.p || '/').split('?')[0].slice(0, 120);
      if (page.charAt(0) !== '/') page = '/' + page;
      const country = request.headers.get('CF-IPCountry') || 'XX';
      const day = dstr();

      let stats = { days: {} };
      try {
        const raw = await env.CONTRIB.get(STATS_KEY);
        if (raw) stats = JSON.parse(raw);
      } catch { stats = { days: {} }; }
      if (!stats.days) stats.days = {};

      const d = stats.days[day] || { total: 0, pages: {}, countries: {} };
      d.total += 1;
      d.pages[page] = (d.pages[page] || 0) + 1;
      d.countries[country] = (d.countries[country] || 0) + 1;
      stats.days[day] = d;

      const keys = Object.keys(stats.days).sort();
      while (keys.length > KEEP_DAYS) { delete stats.days[keys.shift()]; }

      await env.CONTRIB.put(STATS_KEY, JSON.stringify(stats));
      return json({ ok: true });
    }

    /* ── 实时统计（单键读取 + 10 分钟缓存） ── */
    if (url.pathname === '/stats' && request.method === 'GET') {
      const cache = caches.default;
      /* 5 分钟一个缓存桶：到点自然刷新，而不是永远命中第一次的结果 */
      const bucket = Math.floor(Date.now() / 300000);
      const fresh = url.searchParams.get('fresh') === '1';
      const ck = new Request(url.origin + '/__stats?b=' + bucket, { method: 'GET' });
      if (!fresh) {
        const hit = await cache.match(ck);
        if (hit) return hit;
      }

      /* 首选：Cloudflare 官方数据分析（无需自建打点、不受 KV 额度影响） */
      /* 双 token：主 → 备，任一可用即成功 */
      let official = null, usedKey = null;
      const tokens = [
        ['CF_ANALYTICS_TOKEN', env.CF_ANALYTICS_TOKEN],
        ['CF_ANALYTICS_TOKEN_2', env.CF_ANALYTICS_TOKEN_2],
      ].filter(function (t) { return !!t[1]; });
      for (let i = 0; i < tokens.length && !official; i++) {
        try {
          official = await zoneStats(tokens[i][1], KEEP_DAYS);
          try { official.cumulative = await zoneCumulative(tokens[i][1], '2026-11-01'); } catch (e2) {}
          usedKey = tokens[i][0];
        } catch (e) { official = null; }
      }

      let stats = { days: {} };
      try {
        const raw = await env.CONTRIB.get(STATS_KEY);
        if (raw) stats = JSON.parse(raw);
      } catch { stats = { days: {} }; }

      const days = Object.keys(stats.days || {}).sort().slice(-KEEP_DAYS);
      const daily = {}, pages = {}, countries = {};
      let total = 0;
      days.forEach(function (day) {
        const d = stats.days[day] || {};
        daily[day] = d.total || 0;
        total += d.total || 0;
        Object.keys(d.pages || {}).forEach(function (k) { pages[k] = (pages[k] || 0) + d.pages[k]; });
        Object.keys(d.countries || {}).forEach(function (k) { countries[k] = (countries[k] || 0) + d.countries[k]; });
      });

      let body;
      if (official && official.days && official.days.length) {
        body = { ok: true, generatedAt: new Date().toISOString(), source: 'cloudflare',
                 token: usedKey,
                 days: official.days, daily: official.daily, dailyReq: official.dailyReq,
                 pages: official.pages, countries: official.countries,
                 total14d: official.total14d, totalReq14d: official.totalReq14d,
                 cumulative: official.cumulative || null };
      } else {
        body = { ok: true, generatedAt: new Date().toISOString(), source: 'beacon',
                 days: days, daily: daily, pages: pages, countries: countries, total14d: total };
      }
      const resp = json(body, 200, { 'Cache-Control': 'public, max-age=300' });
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
