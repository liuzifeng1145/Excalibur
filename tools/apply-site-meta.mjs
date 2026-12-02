// Inject the personal-site icon/OG/manifest metadata into every page once.
// Idempotent: existing icon/og:image tags are left untouched.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2];
const SITE = 'https://www.liuzifeng.top';
const DEFAULT_DESC = '独立开发者 / 数码爱好者 / B 站 UP 主 · Excαlibur 与资料存档。';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

let n = 0;
for (const file of walk(root)) {
  let html = readFileSync(file, 'utf8');
  const before = html;
  const rel = relative(root, file).replaceAll('\\', '/');
  const urlPath = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [, '我宣布个事叫我mc玩家'])[1].trim();
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i);
  const desc = descMatch ? descMatch[1].trim() : DEFAULT_DESC;

  if (!/rel=["']icon["']/i.test(html)) {
    const block = `\n<link rel="icon" href="/favicon.ico?v=2" sizes="any">\n` +
      `<link rel="icon" type="image/png" sizes="192x192" href="/images/site-icon-192.png?v=2">\n` +
      `<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">\n` +
      `<link rel="manifest" href="/site.webmanifest?v=2">\n` +
      `<meta name="theme-color" content="#0b0d12">\n` +
      `<meta property="og:type" content="website">\n` +
      `<meta property="og:site_name" content="我宣布个事叫我mc玩家">\n` +
      `<meta property="og:title" content="${title.replaceAll('"', '&quot;')}">\n` +
      `<meta property="og:description" content="${desc.replaceAll('"', '&quot;')}">\n` +
      `<meta property="og:image" content="${SITE}/images/site-og.jpg?v=2">\n` +
      `<meta property="og:url" content="${SITE}${urlPath}">\n` +
      `<meta name="twitter:card" content="summary_large_image">\n` +
      `<meta name="twitter:image" content="${SITE}/images/site-og.jpg?v=2">\n`;
    html = html.replace(/<\/head>/i, block + '</head>');
  }

  // The personal-site avatar should use the site mark, not the Excαlibur app icon.
  html = html.replaceAll('src="/images/app-icon.png" alt="icon"', 'src="/images/site-icon.png?v=2" alt="mc"');

  if (html !== before) { writeFileSync(file, html, 'utf8'); n++; }
}
console.log(`site meta: ${n} page(s) updated`);
