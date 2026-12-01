// Copy the GASW site (authoritative source lives in ../GASW/site) into the
// main Cloudflare Pages tree so it can be served at
// https://www.liuzifeng.top/Ga1ahad-and-Scientific-Witchery/
//
// Usage: node tools/sync-gasw-site.mjs
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const source = path.resolve(here, '..', '..', 'GASW', 'site');
const target = path.resolve(here, '..', 'docs', 'site', 'Ga1ahad-and-Scientific-Witchery');

if (!existsSync(path.join(source, 'index.html'))) {
  console.error('GASW site source not found:', source);
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

const skip = new Set(['downloads', 'tools', '.git', '.build']);
cpSync(source, target, {
  recursive: true,
  filter: (src) => {
    const rel = path.relative(source, src);
    if (!rel) return true;
    if (rel === 'README.md') return false;
    const first = rel.split(path.sep)[0];
    return !skip.has(first);
  },
});
console.log('synced', source, '->', target);
