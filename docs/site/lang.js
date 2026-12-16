/* Floating language switch: Chinese (root), English (/en/), Japanese (/ja/).
 * Product pages live under /Ga1ahad-and-Scientific-Witchery/{,en/,ja/} and use a
 * hardcoded switch with the same .lang-switch-group markup instead of this script. */
(() => {
  'use strict';
  const path = location.pathname;
  const PROD = '/Ga1ahad-and-Scientific-Witchery/';
  const isProd = path === PROD || path.startsWith(PROD);
  let lang = 'zh', rest = '';
  if (isProd) {
    const tail = path.slice(PROD.length);
    if (tail.startsWith('en/')) { lang = 'en'; rest = tail.slice(3); }
    else if (tail.startsWith('ja/')) { lang = 'ja'; rest = tail.slice(3); }
    else { lang = 'zh'; rest = tail; }
  } else if (path === '/en' || path.startsWith('/en/')) {
    lang = 'en'; rest = path.replace(/^\/en\/?/, '');
  } else if (path === '/ja' || path.startsWith('/ja/')) {
    lang = 'ja'; rest = path.replace(/^\/ja\/?/, '');
  } else {
    lang = 'zh'; rest = path === '/' ? '' : path.replace(/^\//, '');
  }
  rest = rest.replace(/^index\.html$/, '');
  function urlFor(code) {
    if (isProd) return PROD + (code === 'zh' ? '' : code + '/') + rest;
    return (code === 'zh' ? '/' : '/' + code + '/') + rest;
  }
  const nav = document.createElement('nav');
  nav.className = 'lang-switch-group';
  nav.setAttribute('aria-label', 'Language');
  [
    ['zh', '中文', 'zh-CN'],
    ['en', 'EN', 'en'],
    ['ja', '日本語', 'ja'],
  ].forEach(([code, label, hreflang]) => {
    const a = document.createElement('a');
    a.className = 'lang-switch' + (code === lang ? ' is-active' : '');
    a.href = urlFor(code) + location.search + location.hash;
    a.hreflang = hreflang;
    a.lang = hreflang;
    a.textContent = label;
    nav.appendChild(a);
  });
  document.body.appendChild(nav);
})();
