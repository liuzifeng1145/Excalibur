/* /stats/calibrate.js · 标准地图坐标标定器
 * 用法：打开 /stats/?cal=1，依次点击地图上的目标国家位置
 * 每点一次会记录一个 (国家代码, x%, y%)，右侧列出清单，可一键复制 JSON
 */
(function () {
  'use strict';
  if (!/cal=1/.test(location.search)) return;

  var ORDER = ['CN', 'HK', 'TW', 'JP', 'US', 'CA', 'GB', 'FR', 'DE', 'NL', 'BE', 'PL',
               'RU', 'QA', 'SG', 'IN', 'AU', 'BR', 'AR', 'ZA', 'EG', 'KR', 'ES', 'IT',
               'ID', 'MY', 'TH', 'VN', 'PH', 'TR', 'SA', 'AE', 'IL', 'UA', 'SE', 'NO',
               'MX', 'CL', 'CO', 'PE', 'NG', 'KE', 'ET', 'PK', 'BD'];

  var stage = document.getElementById('wm-stage');
  var layer = document.getElementById('wm-dots');
  if (!stage || !layer) return;

  // 关掉自动渲染，避免与标定互扰
  window.__wmRender = function () {};
  while (layer.firstChild) layer.removeChild(layer.firstChild);

  var idx = 0;
  var out = {};

  var panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;right:16px;top:16px;z-index:99999;width:290px;max-height:80vh;overflow:auto;' +
    'background:rgba(14,16,22,.95);border:1px solid #2a3140;border-radius:12px;padding:12px 14px;' +
    'font:12px/1.7 "HarmonyOS Sans SC",system-ui,sans-serif;color:#dfe5f0;box-shadow:0 20px 50px rgba(0,0,0,.6)';
  panel.innerHTML = '<b style="font-size:13px">坐标标定模式</b>' +
    '<div id="cal-now" style="margin:6px 0;color:#c084fc;font-weight:700"></div>' +
    '<div style="color:#8f99ab;font-size:11.5px">在地图上点击对应国家的位置；点错了按 Ctrl+Z 撤销</div>' +
    '<ol id="cal-list" style="margin:8px 0 8px 16px;padding:0;font-size:11.5px;color:#b9c1d1"></ol>' +
    '<button id="cal-copy" style="width:100%;padding:7px;border-radius:8px;border:1px solid rgba(192,132,252,.6);' +
    'background:rgba(192,132,252,.25);color:#fff;font:12px inherit;cursor:pointer">复制 JSON</button>';
  document.body.appendChild(panel);

  var now = panel.querySelector('#cal-now');
  var list = panel.querySelector('#cal-list');

  function refreshNow() {
    now.textContent = idx < ORDER.length ? ('请点击：' + ORDER[idx]) : '全部完成，点「复制 JSON」';
  }
  refreshNow();

  function addMark(code, xPct, yPct) {
    var dot = document.createElement('i');
    dot.className = 'wm-dot';
    dot.dataset.code = code;
    dot.style.cssText = 'left:' + xPct + '%;top:' + yPct + '%;width:.9%;padding-bottom:.9%';
    layer.appendChild(dot);
    var lb = document.createElement('b');
    lb.className = 'wm-label';
    lb.textContent = code;
    lb.style.cssText = 'left:' + xPct + '%;top:' + yPct + '%;transform:translate(-50%,-150%)';
    layer.appendChild(lb);
  }

  stage.addEventListener('click', function (e) {
    if (idx >= ORDER.length) return;
    var r = stage.getBoundingClientRect();
    var xPct = (e.clientX - r.left) / r.width * 100;
    var yPct = (e.clientY - r.top) / r.height * 100;
    var code = ORDER[idx];
    out[code] = [Math.round(xPct * 10) / 1000, Math.round(yPct * 10) / 1000];
    addMark(code, xPct, yPct);
    var li = document.createElement('li');
    li.textContent = code + ' → ' + out[code][0] + ', ' + out[code][1];
    list.appendChild(li);
    idx++;
    refreshNow();
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && idx > 0) {
      idx--;
      delete out[ORDER[idx]];
      list.removeChild(list.lastChild);
      var marks = layer.querySelectorAll('[data-code="' + ORDER[idx] + '"]');
      [].forEach.call(marks, function (m) { m.remove(); });
      // 标签同步移除
      var labels = layer.querySelectorAll('.wm-label');
      [].forEach.call(labels, function (l) { if (l.textContent === ORDER[idx]) l.remove(); });
      refreshNow();
    }
  });

  panel.querySelector('#cal-copy').addEventListener('click', function () {
    var text = JSON.stringify(out, null, 0);
    if (navigator.clipboard) navigator.clipboard.writeText(text);
    now.textContent = '已复制，发给维护者即可';
  });
})();
