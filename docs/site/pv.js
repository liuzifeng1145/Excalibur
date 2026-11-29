/* 轻量打点：每页每小时最多一次（localStorage 去重），失败静默 */
(function () {
  'use strict';
  try {
    var API = 'https://edit-api.liuzifeng.top/pv';
    var key = 'pv:' + location.pathname + ':' + new Date().toISOString().slice(0, 13);
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    var payload = JSON.stringify({ p: location.pathname });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(API, new Blob([payload], { type: 'application/json' }));
    } else {
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(function () {});
    }
  } catch (e) { /* 静默 */ }
})();
