/* Floating language switch: /en/ mirrors the Chinese site one-for-one. */
(() => {
  'use strict';
  const path = location.pathname;
  const isEn = path === '/en' || path.startsWith('/en/');
  const base = isEn ? (path.replace(/^\/en/, '') || '/') : ('/en' + (path === '/' ? '/' : path));
  const a = document.createElement('a');
  a.className = 'lang-switch';
  a.href = base + location.search + location.hash;
  a.dataset.lang = isEn ? 'en' : 'zh';
  a.hreflang = isEn ? 'zh-CN' : 'en';
  a.lang = isEn ? 'zh-CN' : 'en';
  a.textContent = isEn ? '中文' : 'EN';
  a.setAttribute('aria-label', isEn ? '切换到中文' : 'Switch to English');
  document.body.appendChild(a);
})();
