(function () {
  var el = document.getElementById('site-transition');
  if (!el) {
    el = document.createElement('div');
    el.id = 'site-transition';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="st-mark" aria-hidden="true">α</div>';
    document.body.appendChild(el);
  }
  var navigating = false;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reveal() {
    el.classList.add('on');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.remove('on'); });
    });
  }
  function scheduleReveal() {
    requestAnimationFrame(reveal);
    setTimeout(function () { el.classList.remove('on'); }, 1400);
  }
  if (document.readyState === 'complete') scheduleReveal();
  else window.addEventListener('load', scheduleReveal, { once: true });

  window.addEventListener('pageshow', function () {
    navigating = false;
    requestAnimationFrame(function () { el.classList.remove('on'); });
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || a.hasAttribute('data-no-transition') || a.hasAttribute('download')) return;
    if (a.target && a.target !== '_self') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
    var url;
    try { url = new URL(a.href, location.href); } catch { return; }
    if (url.origin !== location.origin) return;
    if (/\.(exe|msi|apk|zip|7z|rar|pdf|png|jpe?g|webp|mp3|ogg|m4a|ogg2?)$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (navigating) return;
    e.preventDefault();
    navigating = true;
    el.classList.add('on');
    setTimeout(function () { location.href = url.href; }, reduced ? 0 : 260);
  }, true);
})();
