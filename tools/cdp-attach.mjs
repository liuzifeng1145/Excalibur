// Attach to an already-running CDP endpoint (WebView2 / Edge) and screenshot it.
// usage: node tools/cdp-attach.mjs <port> <out.png> [width] [height] [script]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const port = Number(process.argv[2] || 9444);
const out = process.argv[3] || 'artifacts/webview.png';
const width = Number(process.argv[4] || 1280);
const height = Number(process.argv[5] || 800);
const script = process.argv[6];

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find(t => t.type === 'page' && /127\.0\.0\.1|excalibur/i.test(t.url || '')) || list.find(t => t.type === 'page');
      if (page) return page;
    } catch { }
    await sleep(250);
  }
  throw new Error('no CDP page target on port ' + port);
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error('ws error'));
    });
    this.ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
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

const t = await target();
const cdp = new CDP(t.webSocketDebuggerUrl);
await cdp.ready;
await cdp.send('Page.enable');
await cdp.send('Runtime.enable');

const info = await cdp.send('Runtime.evaluate', {
  returnByValue: true,
  expression: `({title: document.title, url: location.href, w: innerWidth, h: innerHeight,
    cards: document.querySelectorAll('.card').length, device: (document.getElementById('deviceName')||{}).textContent})`,
});
console.log(JSON.stringify(info.result.value));

if (script) {
  await cdp.send('Runtime.evaluate', { expression: script });
  await sleep(1500);
}

const shot = await cdp.send('Page.captureScreenshot', {
  format: 'png',
  clip: { x: 0, y: 0, width, height, scale: 1 },
  captureBeyondViewport: false,
});
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('saved', out);
process.exit(0);
