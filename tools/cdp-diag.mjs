// Diagnose the embedded console: reload, capture exceptions/console, test fetch + WebSocket.
// usage: node tools/cdp-diag.mjs <port> [url]
const port = Number(process.argv[2] || 9451);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function findPage() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find(t => t.type === 'page');
      if (page) return page;
    } catch { }
    await sleep(250);
  }
  throw new Error('no page');
}

const page = await findPage();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let id = 0;
const pending = new Map();
const events = [];
ws.onmessage = ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  } else if (msg.method) {
    events.push(msg);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id;
  pending.set(n, { resolve, reject });
  ws.send(JSON.stringify({ id: n, method, params }));
});

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
await send('Page.reload', { ignoreCache: true });
await sleep(6000);

const report = await send('Runtime.evaluate', {
  awaitPromise: true,
  returnByValue: true,
  expression: `(async () => {
    const out = { title: document.title, state: 'unknown', wsState: 'unknown' };
    try {
      const res = await fetch('/api/state');
      out.state = res.status;
      const data = await res.json();
      out.device = data && data.snapshot && data.snapshot.device && data.snapshot.device.name;
    } catch (e) { out.state = 'ERR ' + e.message; }
    try {
      const sock = new WebSocket('ws://' + location.host + '/ws');
      out.wsState = await new Promise(r => {
        sock.onopen = () => { r('open'); sock.close(); };
        sock.onerror = () => r('error');
        setTimeout(() => r('timeout'), 3000);
      });
    } catch (e) { out.wsState = 'ERR ' + e.message; }
    out.scripts = Array.from(document.scripts).map(s => s.src);
    out.rail = (document.querySelector('#railStatus span:last-child') || {}).textContent;
    return out;
  })()`,
});

console.log('report:', JSON.stringify(report.result.value, null, 1));
const problems = events.filter(e =>
  e.method === 'Runtime.exceptionThrown' ||
  (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)));
for (const p of problems.slice(0, 12)) console.log('event:', JSON.stringify(p.params).slice(0, 400));
process.exit(0);
