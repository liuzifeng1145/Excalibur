import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const files = {
  zh: 'docs/site/changelog/index.html',
  en: 'docs/site/en/changelog/index.html',
};

function parseEntries(html) {
  const entries = [];
  const re = /<div class="ev[^"]*">\s*<h3 class="ev-h">([\s\S]*?)<\/h3>\s*(<ul>[\s\S]*?<\/ul>)?\s*<\/div>/g;
  let m;
  while ((m = re.exec(html))) {
    const head = m[1];
    const platform = (head.match(/class="plat ([^"]+)"/) || [])[1] || 'p-web';
    const platformLabel = (head.match(new RegExp(`class="plat ${platform}">([^<]+)<`)) || [])[1] || '';
    const title = (head.match(/class="ev-t">([\s\S]*?)<\/span>/) || [])[1] || '';
    const date = (head.match(/class="ev-d">([\s\S]*?)<\/span>/) || [])[1] || '';
    const dateKey = (date.match(/\d{4}-\d{2}-\d{2}/) || [])[0] || date;
    entries.push({
      platform,
      platformLabel,
      title: title.trim(),
      date: date.trim(),
      dateKey,
      list: (m[2] || '<ul></ul>').trim(),
    });
  }
  return entries;
}

const platformClass = {
  'p-web': 'web', 'p-win': 'win', 'p-and': 'and',
  'p-exc': 'exc', 'p-gasw': 'gasw',
};

function group(entries) {
  const out = [];
  const byDate = new Map();
  for (const e of entries) {
    let g = byDate.get(e.dateKey);
    if (!g) {
      g = { dateKey: e.dateKey, date: e.date, items: [] };
      byDate.set(e.dateKey, g);
      out.push(g);
    }
    g.items.push(e);
  }
  return out;
}

function dateParts(key, locale) {
  const m = key.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return { short: key, long: key, year: '' };
  const [, y, mo, d] = m;
  if (locale === 'en') {
    const month = new Date(Number(y), Number(mo) - 1, Number(d)).toLocaleString('en-US', { month: 'long' });
    return { short: `${mo}.${d}`, long: `${month} ${Number(d)}`, year: y };
  }
  return { short: `${mo}.${d}`, long: `${Number(mo)} 月 ${Number(d)} 日`, year: y };
}

const LOCALE = {
  zh: {
    lang: 'zh-CN', title: '更新日志', kicker: 'CHANGELOG',
    subtitle: 'Excαlibur 与 GASW 的 Windows / Android / 网页版合并为一条时间线，最新在上。',
    latest: '最新', updates: '条更新', all: '全部', filters: '筛选',
    known: '已知问题', back: '回主官网', contact: '问题反馈',
    nav: [['/', '主官网'], ['/excalibur/', 'Excαlibur'], ['/Ga1ahad-and-Scientific-Witchery/', 'GASW'], ['/WIKI/', '泛 WIKI'], ['/stats/', '实时统计']],
    footer: 'Excαlibur · 更新日志 · 所有作品均由本人独立完成',
  },
  en: {
    lang: 'en', title: 'Changelog', kicker: 'CHANGELOG',
    subtitle: 'Excαlibur and GASW — Windows, Android and web — in one timeline, newest first.',
    latest: 'Latest', updates: 'updates', all: 'All', filters: 'Filter',
    known: 'Known issues', back: 'Main site', contact: 'Issues',
    nav: [['/en/', 'Main site'], ['/en/excalibur/', 'Excαlibur'], ['/Ga1ahad-and-Scientific-Witchery/', 'GASW'], ['/en/WIKI/', 'WIKI'], ['/en/stats/', 'Live stats']],
    footer: 'Excαlibur · Changelog · All work by the author',
  },
};

const CSS = String.raw`
:root{
  --bg:#070b12; --panel:rgba(15,23,36,.78); --panel-2:rgba(18,28,43,.92);
  --line:rgba(148,163,184,.16); --line-2:rgba(148,163,184,.28);
  --text:#e9eef7; --dim:#93a2b8; --faint:#6d7d93;
  --gold:#e7c27a; --gold-2:#f5dfad; --emerald:#5eead4;
  --win:#67e8f9; --and:#6ee7b7; --web:#c4b5fd; --exc:#f0abfc; --gasw:#e7c27a;
  --radius:18px;
}
*{box-sizing:border-box}
html{background:var(--bg)}
body{
  margin:0; color:var(--text); background:
    radial-gradient(900px 500px at 85% -10%, rgba(94,234,212,.10), transparent 60%),
    radial-gradient(760px 460px at 4% 8%, rgba(167,139,250,.12), transparent 62%),
    linear-gradient(180deg,#080d15 0%,#070b12 45%,#05080d 100%);
  font-family:"HarmonyOS Sans SC","Microsoft YaHei UI","Segoe UI",system-ui,sans-serif;
  line-height:1.65; -webkit-font-smoothing:antialiased;
}
a{color:inherit}
.wrap{width:min(1160px,calc(100% - 40px));margin:0 auto}
header.site-head{
  display:flex;align-items:center;gap:14px;flex-wrap:wrap;
  padding:22px 0 18px;border-bottom:1px solid var(--line);position:relative;z-index:2;
}
header.site-head .logo{width:40px;height:40px;border-radius:12px;display:block}
header.site-head .brand b{display:block;font-size:15px;letter-spacing:.6px}
header.site-head .brand span{display:block;font-size:10px;color:var(--faint);letter-spacing:.24em}
header.site-head nav{margin-left:auto;display:flex;gap:16px;flex-wrap:wrap;align-items:center}
header.site-head nav a{font-size:12.5px;color:var(--dim);text-decoration:none;padding:4px 0;border-bottom:1px solid transparent}
header.site-head nav a:hover{color:var(--gold);border-color:var(--gold)}
.hero{padding:58px 0 34px;max-width:850px}
.kicker{font-size:11px;letter-spacing:.32em;color:var(--gold);margin:0 0 12px}
h1{font-family:Georgia,"Times New Roman","Songti SC",serif;font-size:clamp(42px,7vw,78px);line-height:.98;margin:0 0 18px;font-weight:400;letter-spacing:-.02em}
.hero p{color:var(--dim);font-size:15px;max-width:720px;margin:0}
.hero-meta{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.chip{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line-2);border-radius:999px;padding:6px 12px;font-size:11.5px;color:var(--dim);background:rgba(15,23,36,.55)}
.chip b{color:var(--text);font-variant-numeric:tabular-nums}
.chip .dot{width:6px;height:6px;border-radius:50%;background:var(--emerald);box-shadow:0 0 12px var(--emerald)}
.toolbar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 0;margin:8px 0 6px;background:rgba(7,11,18,.88);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.toolbar-label{font-size:11px;letter-spacing:.16em;color:var(--faint);margin-right:3px}
.filters{display:flex;gap:7px;flex-wrap:wrap}
.filters button{border:1px solid var(--line);background:transparent;color:var(--dim);border-radius:999px;padding:6px 11px;font:inherit;font-size:11.5px;cursor:pointer}
.filters button:hover{color:var(--text);border-color:var(--line-2)}
.filters button.on{background:var(--gold);color:#101410;border-color:var(--gold);font-weight:700}
.layout{display:grid;grid-template-columns:82px minmax(0,1fr);gap:26px;align-items:start;padding:26px 0 10px}
.rail{position:relative;align-self:stretch}
.rail:before{content:"";position:absolute;left:25px;top:4px;bottom:16px;width:1px;background:linear-gradient(180deg,var(--gold),rgba(148,163,184,.10) 18%,rgba(148,163,184,.10))}
.rail .stop{position:relative;display:flex;flex-direction:column;align-items:flex-start;padding:0 0 18px 0;min-height:44px}
.rail .stop .dot{position:absolute;left:18px;top:8px;width:15px;height:15px;border-radius:50%;background:var(--bg);border:2px solid var(--line-2);box-shadow:0 0 0 5px var(--bg)}
.rail .stop.first .dot{border-color:var(--gold);background:var(--gold);box-shadow:0 0 0 5px var(--bg),0 0 18px rgba(231,194,122,.55)}
.rail .stop b{margin-left:42px;font-size:12px;letter-spacing:.04em;color:var(--dim);font-variant-numeric:tabular-nums;white-space:nowrap}
.rail .stop span{margin-left:42px;font-size:9.5px;color:var(--faint);letter-spacing:.1em}
.stream{min-width:0}
.day{margin:0 0 30px}
.day-head{display:flex;align-items:baseline;gap:12px;margin:0 0 12px;min-height:30px}
.day-head h2{margin:0;font-size:20px;font-weight:650;letter-spacing:.01em}
.day-head .year{font-size:11px;color:var(--faint);letter-spacing:.12em}
.day-head .count{margin-left:auto;font-size:10.5px;color:var(--faint);font-variant-numeric:tabular-nums}
.day-head .dot{display:none;width:9px;height:9px;border-radius:50%;background:var(--gold);box-shadow:0 0 14px rgba(231,194,122,.6)}
.entries{display:flex;flex-direction:column;gap:12px}
.entry{position:relative;border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px 17px;background:linear-gradient(180deg,var(--panel-2),var(--panel));box-shadow:0 12px 40px rgba(0,0,0,.14);overflow:hidden}
.entry:before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--platform,var(--web));opacity:.9}
.entry:hover{border-color:var(--line-2)}
.entry-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.plat{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:3px 9px;font-size:10.5px;font-weight:650;letter-spacing:.02em;white-space:nowrap}
.plat:before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor}
.plat.web{color:#d8ccff;background:rgba(196,181,253,.12);border:1px solid rgba(196,181,253,.24)}
.plat.win{color:#a5f3fc;background:rgba(103,232,249,.10);border:1px solid rgba(103,232,249,.22)}
.plat.and{color:#a7f3d0;background:rgba(110,231,183,.10);border:1px solid rgba(110,231,183,.22)}
.plat.exc{color:#f5d0fe;background:rgba(240,171,252,.10);border:1px solid rgba(240,171,252,.22)}
.plat.gasw{color:#f5dfad;background:rgba(231,194,122,.10);border:1px solid rgba(231,194,122,.24)}
.entry-title{font-size:15.5px;font-weight:650;color:#eef3fb;letter-spacing:.01em}
.latest{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:2px 8px;font-size:9.5px;font-weight:700;letter-spacing:.08em;color:#07110d;background:var(--emerald);text-transform:uppercase}
.entry ul{margin:9px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}
.entry li{position:relative;padding-left:17px;color:#c3cfdf;font-size:13px;line-height:1.75}
.entry li:before{content:"";position:absolute;left:0;top:.72em;width:5px;height:5px;border-radius:50%;background:var(--line-2)}
.entry code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.88em;color:var(--gold-2);background:rgba(231,194,122,.08);border:1px solid rgba(231,194,122,.12);border-radius:5px;padding:1px 5px}
.tagx{display:inline-flex;align-items:center;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:700;letter-spacing:.02em;margin-right:6px;vertical-align:.08em}
.t-new{color:#a7f3d0;background:rgba(110,231,183,.12);border:1px solid rgba(110,231,183,.18)}
.t-chg{color:#fde68a;background:rgba(253,230,138,.10);border:1px solid rgba(253,230,138,.16)}
.t-fix{color:#fecaca;background:rgba(252,165,165,.10);border:1px solid rgba(252,165,165,.16)}
.t-iss{color:#c4b5fd;background:rgba(196,181,253,.10);border:1px solid rgba(196,181,253,.18)}
.known{margin:18px 0 70px;border:1px solid var(--line);border-radius:var(--radius);padding:20px 22px;background:rgba(15,23,36,.46)}
.known h2{margin:0 0 12px;font-size:16px}
.known ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}
.known li{font-size:12.5px;color:var(--dim);padding-left:16px;position:relative}
.known li:before{content:"";position:absolute;left:0;top:.72em;width:5px;height:5px;border-radius:50%;background:var(--violet)}
.empty{display:none;border:1px dashed var(--line-2);border-radius:var(--radius);padding:28px;text-align:center;color:var(--faint);margin-bottom:30px}
footer.site-foot{border-top:1px solid var(--line);padding:26px 0 40px;color:var(--faint);font-size:11.5px;display:flex;gap:14px;flex-wrap:wrap;align-items:center}
footer.site-foot nav{display:flex;gap:14px;margin-left:auto;flex-wrap:wrap}
footer.site-foot nav a{color:var(--dim);text-decoration:none}
footer.site-foot nav a:hover{color:var(--gold)}
@media(max-width:760px){
  .wrap{width:min(100% - 24px,1160px)}
  header.site-head{padding-top:16px}
  header.site-head nav{width:100%;margin-left:0;gap:12px}
  .hero{padding:38px 0 24px}
  h1{font-size:44px}
  .layout{grid-template-columns:1fr;gap:0;padding-top:18px}
  .rail{display:none}
  .day-head .dot{display:block}
  .day-head .year{margin-left:0}
  .entry{padding:15px 16px 14px}
  .entry-title{font-size:14.5px}
  .toolbar{position:static}
}
`;

function makePage(locale, entries) {
  const L = LOCALE[locale];
  const groups = group(entries);
  const total = entries.length;
  const latestDate = groups[0]?.dateKey || '';
  let rail = '';
  let stream = '';
  let index = 0;
  for (const g of groups) {
    const p = dateParts(g.dateKey, locale);
    rail += `<div class="stop${index === 0 ? ' first' : ''}"><i class="dot"></i><b>${p.short}</b><span>${p.year}</span></div>`;
    const latestGroup = index === 0;
    stream += `<section class="day" data-day="${g.dateKey}">\n  <div class="day-head"><i class="dot"></i><h2>${p.long}</h2><span class="year">${p.year}</span><span class="count">${g.items.length} ${L.updates}</span></div>\n  <div class="entries">\n`;
    g.items.forEach((e, itemIndex) => {
      const cls = platformClass[e.platform] || 'web';
      stream += `<article class="entry" data-platform="${cls}">\n  <div class="entry-top"><span class="plat ${cls}">${e.platformLabel}</span><span class="entry-title">${e.title}</span>${latestGroup && itemIndex === 0 ? `<span class="latest">${L.latest}</span>` : ''}</div>\n  ${e.list}\n</article>\n`;
    });
    stream += `  </div>\n</section>\n`;
    index++;
  }

  const filterDefs = [
    ['all', L.all],
    ['web', locale === 'en' ? 'Web' : '网页版'],
    ['win', 'Windows'],
    ['and', 'Android'],
  ];
  const filters = filterDefs.map(([key, label], i) => `<button data-filter="${key}"${i === 0 ? ' class="on"' : ''}>${label}</button>`).join('');

  const nav = L.nav.map(([href, label]) => `<a href="${href}">${label}</a>`).join('');
  const canonical = locale === 'en'
    ? 'https://www.liuzifeng.top/en/changelog/'
    : 'https://www.liuzifeng.top/changelog/';
  const alt = locale === 'en' ? 'https://www.liuzifeng.top/changelog/' : 'https://www.liuzifeng.top/en/changelog/';
  const langAttr = locale === 'en' ? 'en' : 'zh-CN';

  return `<!doctype html>
<html lang="${langAttr}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${L.title} · Excαlibur</title>
<meta name="description" content="${L.subtitle}">
<meta property="og:type" content="website">
<meta property="og:title" content="${L.title} · Excαlibur">
<meta property="og:description" content="${L.subtitle}">
<meta property="og:url" content="${canonical}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="${langAttr}" href="${canonical}">
<link rel="alternate" hreflang="${locale === 'en' ? 'zh-CN' : 'en'}" href="${alt}">
<link rel="alternate" hreflang="x-default" href="${canonical}">
<link rel="icon" href="/images/app-icon.png">
<link rel="stylesheet" href="/lang.css">
<script src="/lang.js" defer></script>
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="site-head">
    <img class="logo" src="/images/app-icon.png" alt="Excαlibur">
    <div class="brand"><b>${L.title}</b><span>EXCALIBUR · GASW</span></div>
    <nav>${nav}</nav>
  </header>

  <section class="hero">
    <p class="kicker">${L.kicker} / 2026</p>
    <h1>${L.title}</h1>
    <p>${L.subtitle}</p>
    <div class="hero-meta">
      <span class="chip"><i class="dot"></i><b>${total}</b> ${L.updates}</span>
      <span class="chip">${L.latest} <b>${latestDate}</b></span>
      <span class="chip">2026-10-25 → ${latestDate}</span>
    </div>
  </section>

  <div class="toolbar">
    <span class="toolbar-label">${L.filters}</span>
    <div class="filters">${filters}</div>
  </div>

  <div class="layout">
    <aside class="rail" aria-hidden="true">${rail}</aside>
    <main class="stream">
      ${stream}
      <div class="empty" id="empty">—</div>
    </main>
  </div>

  <section class="known">
    <h2>${L.known}</h2>
    <ul>
      <li><span class="tagx t-iss">${locale === 'en' ? 'Issue' : '问题'}</span>${locale === 'en' ? 'The embedded console requires WebView2; otherwise open it in a browser.' : 'WebView2 未安装时内嵌控制台不可用（会提示，可用浏览器打开）'}</li>
      <li><span class="tagx t-iss">${locale === 'en' ? 'Issue' : '问题'}</span>${locale === 'en' ? 'Netlify cold backup will sync after the 2026-12-06 quota reset.' : 'Netlify 冷备待 2026-12-06 额度重置后同步'}</li>
      <li><span class="tagx t-iss">${locale === 'en' ? 'Issue' : '问题'}</span>${locale === 'en' ? 'Archive screenshots for 2023–2025 are still missing.' : '档案馆 2023–2025 年份截图仍缺'}</li>
    </ul>
  </section>

  <footer class="site-foot">
    <span>${L.footer}</span>
    <nav><a href="${locale === 'en' ? '/en/' : '/'}">${L.back}</a><a href="${locale === 'en' ? '/en/changelog/' : '/changelog/'}">${L.title}</a><a href="https://gitee.com/liuzifeng114514/Ga1ahad-and-Scientific-Witchery/issues" target="_blank" rel="noopener">${L.contact}</a></nav>
  </footer>
</div>

<script>
(() => {
  const buttons = [...document.querySelectorAll('.filters button')];
  const entries = [...document.querySelectorAll('.entry')];
  const days = [...document.querySelectorAll('.day')];
  const empty = document.getElementById('empty');
  const apply = (filter) => {
    let visible = 0;
    entries.forEach((el) => {
      const ok = filter === 'all' || el.dataset.platform === filter;
      el.style.display = ok ? '' : 'none';
      if (ok) visible++;
    });
    days.forEach((day) => {
      const any = [...day.querySelectorAll('.entry')].some((el) => el.style.display !== 'none');
      day.style.display = any ? '' : 'none';
    });
    if (empty) empty.style.display = visible ? 'none' : 'block';
    buttons.forEach((b) => b.classList.toggle('on', b.dataset.filter === filter));
  };
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter)));
})();
</script>
</body>
</html>
`;
}

for (const [locale, file] of Object.entries(files)) {
  const html = execFileSync('git', ['show', `HEAD:${file}`], { encoding: 'utf8' });
  const entries = parseEntries(html);
  if (!entries.length) throw new Error(`no entries in ${file}`);
  const out = makePage(locale, entries);
  fs.writeFileSync(file, out);
  console.log(locale, entries.length, 'entries');
}
