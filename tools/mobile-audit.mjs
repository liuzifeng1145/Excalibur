// Mobile layout audit: open every site page at 390px and report horizontal overflow.
// usage: node tools/mobile-audit.mjs [baseUrl]
import { spawn } from 'node:child_process';
import { readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const BASE = (process.argv[2] || 'http://127.0.0.1:8903').replace(/\/$/, '');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PROFILE = join(process.cwd(), '.tools', 'edge-audit');
const PORT = 9335;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const site = join(process.cwd(), 'docs/site');
const pages = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!name.endsWith('.html')) continue;
    let rel = relative(site, p).replaceAll('\\', '/');
    if (rel === '404.html' || rel.endsWith('/404.html')) continue;
    rel = rel.replace(/index\.html$/, '');
    pages.push('/' + rel);
  }
}
walk(site);
pages.sort();

const proc = spawn(EDGE, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  '--disable-features=Translate,msEdgeIdentity', 'about:blank',
], { stdio: 'ignore' });
async function target() {
  for (let i = 0; i < 80; i++) {
    try {
      const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const p = l.find((t) => t.type === 'page');
      if (p) return p;
    } catch {}
    await sleep(200);
  }
  throw new Error('CDP unreachable');
}
class C {
  constructor(u) {
    this.ws = new WebSocket(u); this.id = 0; this.p = new Map();
    this.ready = new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.p.has(m.id)) { const { res, rej } = this.p.get(m.id); this.p.delete(m.id); m.error ? rej(Error(JSON.stringify(m.error))) : res(m.result); }
    };
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.p.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
}
const t = await target();
const c = new C(t.webSocketDebuggerUrl);
await c.ready;
await c.send('Page.enable');
await c.send('Runtime.enable');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

const results = [];
for (const path of pages) {
  await c.send('Page.navigate', { url: BASE + path });
  await sleep(1200);
  const r = await c.send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const vw = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll('body *')].map(el => {
        const b = el.getBoundingClientRect();
        return { tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0,55), id: el.id,
          w: Math.round(b.width), x: Math.round(b.left), text: (el.textContent||'').trim().slice(0,45) };
      }).filter(o => o.w > vw + 2 || o.x < -2).slice(0, 8);
      return { vw, scrollW: document.documentElement.scrollWidth, bodyW: document.body.scrollWidth, wide };
    })()`
  });
  const v = r.result.value;
  results.push({ path, ...v });
  const bad = v.scrollW > v.vw + 2 || v.bodyW > v.vw + 2 || v.wide.length;
  console.log(`${bad ? 'BAD ' : 'ok  '} ${String(v.scrollW).padStart(4)} ${path}${v.wide.length ? '  ' + v.wide.map((w) => (w.tag + (w.cls ? '.' + w.cls.split(' ')[0] : '') + '#' + w.id + ' ' + w.w + 'px')).join(' | ') : ''}`);
}
mkdirSync(join(process.cwd(), '.build'), { recursive: true });
writeFileSync(join(process.cwd(), '.build', 'mobile-audit.json'), JSON.stringify(results, null, 2), 'utf8');
const bad = results.filter((r) => r.scrollW > r.vw + 2 || r.bodyW > r.vw + 2 || r.wide.length);
console.log(`\n${results.length} pages, ${bad.length} with overflow`);
await c.send('Browser.close').catch(() => {});
proc.kill();
process.exit(bad.length ? 1 : 0);
