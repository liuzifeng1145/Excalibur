// Rebuild sitemap.xml with zh/en alternates. Excludes noindex edit pages and 404.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const site = process.argv[2];
const BASE = 'https://www.liuzifeng.top';
const lastmod = new Date().toISOString().slice(0, 10);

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
const skip = (u) => u === '/404.html' || u.startsWith('/edit/') || u.startsWith('/alice/edit/');
const priority = (u) => {
  if (u === '/') return '1.0';
  if (['/excalibur/', '/WIKI/', '/alice/'].includes(u)) return '0.9';
  if (['/manosaba/', '/bili/'].includes(u)) return '0.8';
  if (u.startsWith('/alice/')) return '0.7';
  if (u === '/stats/') return '0.6';
  return '0.5';
};

const urls = walk(site).map(p => urlOf(relative(site, p).replaceAll('\\', '/'))).filter(u => !skip(u)).sort();
const entries = [];
for (const zh of urls) {
  const en = '/en' + (zh === '/' ? '/' : zh);
  entries.push(`  <url>
    <loc>${BASE}${zh}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${zh === '/' || zh === '/WIKI/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${priority(zh)}</priority>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${BASE}${zh}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${BASE}${en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE}${zh}"/>
  </url>`);
  entries.push(`  <url>
    <loc>${BASE}${en}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${(Number(priority(zh)) - 0.1).toFixed(1)}</priority>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${BASE}${zh}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${BASE}${en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE}${zh}"/>
  </url>`);
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
writeFileSync(join(site, 'sitemap.xml'), xml, 'utf8');
console.log(`sitemap: ${entries.length} URLs (${urls.length} zh + ${urls.length} en)`);
