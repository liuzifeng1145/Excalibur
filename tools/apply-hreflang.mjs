// Add reciprocal canonical + hreflang to Chinese pages and their /en/ mirrors.
// usage: node tools/apply-hreflang.mjs <site-dir>
import { existsSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2];
const BASE = 'https://www.liuzifeng.top';
const tagsRe = /<link[^>]+rel=["'](?:canonical|alternate)["'][^>]*>\s*/gi;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'en') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}
const urlOf = (rel) => (rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, ''));

function tagsFor(zhUrl, enUrl) {
  return `<link rel="canonical" href="${BASE}${zhUrl}">\n` +
    `<link rel="alternate" hreflang="zh-CN" href="${BASE}${zhUrl}">\n` +
    `<link rel="alternate" hreflang="en" href="${BASE}${enUrl}">\n` +
    `<link rel="alternate" hreflang="x-default" href="${BASE}${zhUrl}">\n`;
}
function tagsForEn(zhUrl, enUrl) {
  return `<link rel="canonical" href="${BASE}${enUrl}">\n` +
    `<link rel="alternate" hreflang="zh-CN" href="${BASE}${zhUrl}">\n` +
    `<link rel="alternate" hreflang="en" href="${BASE}${enUrl}">\n` +
    `<link rel="alternate" hreflang="x-default" href="${BASE}${zhUrl}">\n`;
}

function apply(file, block) {
  let html = readFileSync(file, 'utf8');
  const before = html;
  html = html.replace(tagsRe, '');
  html = html.replace(/<\/head>/i, block + '</head>');
  if (html !== before) writeFileSync(file, html, 'utf8');
}

let n = 0;
for (const zh of walk(root)) {
  const rel = relative(root, zh).replaceAll('\\', '/');
  const zhUrl = urlOf(rel);
  const enUrl = '/en' + (zhUrl === '/' ? '/' : zhUrl);
  const is404 = rel.endsWith('404.html');
  if (!is404) { apply(zh, tagsFor(zhUrl, enUrl)); n++; }
  const enFile = join(root, 'en', rel);
  if (existsSync(enFile)) {
    if (!is404) { apply(enFile, tagsForEn(zhUrl, enUrl)); n++; }
  }
}
console.log(`hreflang/canonical: ${n} page(s) updated`);
