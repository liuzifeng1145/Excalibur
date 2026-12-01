// Ensure every HTML page loads the site-wide language switch.
// usage: node tools/apply-site-lang.mjs <site-dir>
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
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
  const tags = `<link rel="stylesheet" href="/lang.css">\n<script src="/lang.js" defer></script>\n`;
  if (!html.includes('/lang.js')) {
    html = html.replace(/<\/head>/i, tags + '</head>');
  }
  if (html !== before) { writeFileSync(file, html, 'utf8'); n++; }
}
console.log(`lang switch: ${n} page(s) updated`);
