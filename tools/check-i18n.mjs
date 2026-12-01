// Validate the /en/ mirror: every zh page has an EN page with lang/canonical/hreflang.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = process.cwd();
const site = join(root, 'docs/site');
const EN = join(site, 'en');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'en') continue;
    if (name === 'Ga1ahad-and-Scientific-Witchery') continue; // separate GASW product site, own zh/en pair
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

let fail = 0;
const check = (ok, label) => { console.log(`${ok ? '[ok]' : '[x] '} ${label}`); if (!ok) fail++; };
const zhPages = walk(site);

for (const zh of zhPages) {
  const rel = relative(site, zh).replaceAll('\\', '/');
  const en = join(EN, rel);
  check(existsSync(en), `EN exists: /en/${rel}`);
  if (!existsSync(en)) continue;
  const html = readFileSync(en, 'utf8');
  check(/<html[^>]+lang=["']en["']/i.test(html), `lang=en: /en/${rel}`);
  check(html.includes('/lang.js'), `language switch: /en/${rel}`);
  check(/rel=["']canonical["'][^>]+href=["']https:\/\/www\.liuzifeng\.top\/en\//i.test(html) ||
        /rel=["']canonical["'][^>]+href=["']https:\/\/www\.liuzifeng\.top\/en\/["']/i.test(html),
        `canonical: /en/${rel}`);
  check(/hreflang=["']zh-CN["']/i.test(html) && /hreflang=["']en["']/i.test(html), `hreflang: /en/${rel}`);

  // local refs (root-absolute or relative) must resolve
  const base = dirname(en);
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1])
    .filter(r => !/^(#|https?:|mailto:|data:|javascript:)/.test(r))
    .filter(r => !/['"`+{}]/.test(r));
  const missing = refs.filter((r) => {
    const clean = r.split('#')[0].split('?')[0];
    if (!clean) return false;
    const target = clean.startsWith('/') ? resolve(site, clean.slice(1)) : resolve(base, clean);
    return !existsSync(target);
  });
  if (missing.length) check(false, `assets: /en/${rel} missing ${[...new Set(missing)].slice(0, 4).join(', ')}`);
}

// Chinese pages must load the switch too
for (const zh of zhPages) {
  const html = readFileSync(zh, 'utf8');
  if (!html.includes('/lang.js')) check(false, `zh switch: ${relative(site, zh)}`);
}

if (fail) { console.log(`I18N CHECK FAILED (${fail})`); process.exit(1); }
console.log(`I18N CHECK OK (${zhPages.length} zh pages, ${zhPages.filter(p => existsSync(join(EN, relative(site, p)))).length} EN pages)`);
