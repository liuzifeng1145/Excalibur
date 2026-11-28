/* ══════════════════════════════════════════════════════════════
   /alice/ · 互动 WIKI 运行时
   - 模板渲染：<div data-tpl="infobox|difftable|navbox|tabber">
   - 交互：分类筛选、页内搜索、表格排序、折叠、TOC 高亮
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 1. 简易模板引擎：{{ infobox | key=value }} 风格不好写，改用 data-tpl + data-* ── */

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* infobox：data-tpl="infobox" 下的 dl 结构 */
  document.querySelectorAll('[data-tpl="infobox"]').forEach(function (box) {
    var title = box.dataset.title || '';
    var jp = box.dataset.jp || '';
    var rows = [];
    box.querySelectorAll('dt').forEach(function (dt) {
      var dd = dt.nextElementSibling;
      rows.push([dt.textContent.trim(), dd ? dd.innerHTML.trim() : '']);
    });
    var img = box.dataset.img || '';
    box.innerHTML =
      (img ? '<img class="ib-img" src="' + img + '" alt="' + title + '">' : '') +
      '<div class="ib-h"><div class="ib-t">' + title + '</div>' +
      (jp ? '<div class="ib-jp">' + jp + '</div>' : '') + '</div>' +
      '<table class="ib-tb">' + rows.map(function (r) {
        return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>';
      }).join('') + '</table>';
    box.classList.add('ib');
  });

  /* 难度表：data-tpl="diff" 的每一行 tr 可点击排序 */
  document.querySelectorAll('table[data-tpl="diff"]').forEach(function (tb) {
    tb.classList.add('wiki-table', 'sortable');
    tb.querySelectorAll('thead th').forEach(function (th, i) {
      th.addEventListener('click', function () {
        sortTable(tb, i, th);
      });
    });
  });

  function sortTable(tb, col, th) {
    var tbody = tb.tBodies[0];
    var rows = [].slice.call(tbody.rows);
    var asc = th.dataset.asc !== '1';
    th.dataset.asc = asc ? '1' : '0';
    tb.querySelectorAll('thead th').forEach(function (h) { h.classList.remove('asc', 'desc'); });
    th.classList.add(asc ? 'asc' : 'desc');
    rows.sort(function (a, b) {
      var x = a.cells[col].textContent.trim(), y = b.cells[col].textContent.trim();
      var nx = parseFloat(x.replace(/[^\d.]/g, '')), ny = parseFloat(y.replace(/[^\d.]/g, ''));
      if (!isNaN(nx) && !isNaN(ny)) return asc ? nx - ny : ny - nx;
      return asc ? x.localeCompare(y, 'zh') : y.localeCompare(x, 'zh');
    });
    rows.forEach(function (r) { tbody.appendChild(r); });
  }

  /* 标签页：data-tpl="tabber" → .tab-h > button + .tab-b > div */
  document.querySelectorAll('[data-tpl="tabber"]').forEach(function (box) {
    var heads = [].slice.call(box.querySelectorAll('.tab-h button'));
    var panes = [].slice.call(box.querySelectorAll('.tab-b > section'));
    function pick(i) {
      heads.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      panes.forEach(function (p, k) { p.hidden = k !== i; });
    }
    heads.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    if (heads.length) pick(0);
  });

  /* 折叠 */
  document.querySelectorAll('[data-collapse]').forEach(function (box) {
    var btn = el('button', 'collapse-btn', '展开');
    btn.type = 'button';
    var body = box.querySelector('.collapse-body');
    if (!body) return;
    body.hidden = true;
    btn.addEventListener('click', function () {
      body.hidden = !body.hidden;
      btn.textContent = body.hidden ? '展开' : '收起';
    });
    box.insertBefore(btn, body);
  });

  /* ── 2. 右侧目录高亮 ── */
  var toc = document.getElementById('lg-toc');
  if (toc) {
    var links = [].slice.call(toc.querySelectorAll('a'));
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var h = document.getElementById(a.getAttribute('href').slice(1));
        if (!h) return;
        window.scrollTo({ top: h.getBoundingClientRect().top + scrollY - 24, behavior: 'smooth' });
        history.replaceState(null, '', a.getAttribute('href'));
      });
    });
    var ticking = false;
    function spy() {
      ticking = false;
      var y = scrollY + 140, cur = 0;
      heads.forEach(function (h, i) { if (h && h.offsetTop <= y) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();
  }

  /* ── 3. 分类筛选 + 搜索（仅 WIKI 首页） ── */
  var list = document.getElementById('wiki-list');
  if (list) {
    var q = document.getElementById('wiki-q');
    var cats = [].slice.call(document.querySelectorAll('[data-cat]'));
    var activeCat = 'all';

    function apply() {
      var kw = (q && q.value || '').trim().toLowerCase();
      list.querySelectorAll('.wi').forEach(function (row) {
        var okCat = activeCat === 'all' || row.dataset.cat === activeCat;
        var okKw = !kw || row.textContent.toLowerCase().indexOf(kw) >= 0;
        row.style.display = okCat && okKw ? '' : 'none';
      });
    }
    if (q) q.addEventListener('input', apply);
    cats.forEach(function (c) {
      c.addEventListener('click', function () {
        cats.forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on');
        activeCat = c.dataset.cat;
        apply();
      });
      if (c.dataset.cat === 'all') c.classList.add('on');
    });
  }

  /* ── 4. 页面切换时的渐进增强标记 ── */
  document.documentElement.classList.add('wiki-ready');
})();
