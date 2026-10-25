// Minimal CDP driver: device-emulated screenshots + layout diagnostics.
// usage: node tools/cdp.mjs <url> <out.png> [width] [height] [scale]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PROFILE = 'G:\\Users\\liuzi\\Documents\\deepseek-harness\\default-workspace\\Excalibur\\.tools\\edge-cdp';
const PORT = 9333;

const url = process.argv[2] || 'http://127.0.0.1:8899/';
const out = process.argv[3] || 'artifacts/shot.png';
const width = Number(process.argv[4] || 414);
const height = Number(process.argv[5] || 896);
const scale = Number(process.argv[6] || 2);

const sleep = ms => new Promise(r => setTimeout(r, ms));

const proc = spawn(EDGE, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, `--window-size=${width},${height}`,
  '--disable-features=Translate,msEdgeIdentity', 'about:blank',
], { stdio: 'ignore', detached: false });

async function listTargets() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find(t => t.type === 'page');
      if (page) return page;
    } catch { }
    await sleep(200);
  }
  throw new Error('CDP not reachable');
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = () => resolve();
      this.ws.onerror = e => reject(new Error('ws error'));
    });
    this.ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

const target = await listTargets();
const cdp = new CDP(target.webSocketDebuggerUrl);
await cdp.ready;
await cdp.send('Page.enable');
await cdp.send('Runtime.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', {
  width, height, deviceScaleFactor: scale, mobile: width < 600,
});
await cdp.send('Page.navigate', { url });
await sleep(3500);

// optional view switch / pre-screenshot script: node tools/cdp.mjs url out w h scale "script"
const script = process.argv[7];
if (script) {
  await cdp.send('Runtime.evaluate', { expression: script });
  await sleep(1800);
}

const diag = await cdp.send('Runtime.evaluate', {
  returnByValue: true,
  expression: `(() => {
    const vw = document.documentElement.clientWidth;
    const wide = [];
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width > vw + 1) {
        wide.push({ sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : ''), w: Math.round(r.width), x: Math.round(r.left) });
      }
    }
    wide.sort((a, b) => b.w - a.w);
    return {
      vw, scrollW: document.documentElement.scrollWidth, bodyScrollW: document.body.scrollWidth,
      wide: wide.slice(0, 8),
      card: document.querySelector('.card')?.getBoundingClientRect().width,
      ring: document.querySelector('.ring-block')?.getBoundingClientRect(),
      tabs: document.querySelector('.tabbar')?.getBoundingClientRect().width,
    };
  })()`,
});
console.log(JSON.stringify(diag.result.value, null, 1));

const viewportOnly = process.argv[8] === 'viewport';
const shot = await cdp.send('Page.captureScreenshot', viewportOnly
  ? { format: 'png', clip: { x: 0, y: 0, width, height, scale: 1 }, captureBeyondViewport: false }
  : { format: 'png', captureBeyondViewport: true });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('saved', out);

await cdp.send('Browser.close').catch(() => { });
proc.kill();
process.exit(0);
