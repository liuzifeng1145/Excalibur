/* GASW official site — small, dependency-free enhancements. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* Header state */
  const head = $('.site-head');
  const onScroll = () => head && head.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Scroll reveals */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* Official 1.0 start marker from 2027-01-01 00:00 UTC+8 */
  const onezeroState = $('#onezero-road-state');
  if (onezeroState) {
    const setOnezeroUnderway = () => { if (onezeroState.dataset.underway) onezeroState.textContent = onezeroState.dataset.underway; };
    const onezeroAt = new Date('2027-01-01T12:00:00+08:00').getTime();
    if (Date.now() >= onezeroAt) setOnezeroUnderway();
    else { const ms = onezeroAt - Date.now(); if (ms < 2147483647) setTimeout(setOnezeroUnderway, ms); }
  }

  /* Background MV: one self-contained video carries both picture and audio. */
  const bgm = $('#bgm');
  const bgVideo = $('.gasw-bg-video');
  const lang = (document.documentElement.lang || 'zh-CN').toLowerCase();
  const lyricEls = $$('.lyric-line');
  const lyricTimes = lyricEls.map((el) => Number(el.dataset.t) || 0);
  const lyricBox = $('#lyricsScroll');
  const lyricNow = $('#lyricsNow');
  const idleNow = lyricNow ? lyricNow.textContent : '';
  let lyricIdx = -1;
  let playing = false;
  const sub = bgm ? $('#bgmSub') : null;
  const use = bgm ? bgm.querySelector('.bgm-icon use') : null;
  const copy = lang.startsWith('ja')
    ? { idle: 'Mili · クリックで再生', play: 'Mili · 再生中', title: 'BGM' }
    : lang.startsWith('en')
    ? { idle: 'Mili · click to play', play: 'Mili · now playing', title: 'Background music' }
    : { idle: 'Mili · 点击播放', play: 'Mili · 正在播放', title: '背景音乐' };

  const findLyric = (t) => {
    let lo = 0, hi = lyricTimes.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lyricTimes[mid] <= t) { ans = mid; lo = mid + 1; } else { hi = mid - 1; }
    }
    return ans;
  };

  const setLyric = (t, scroll = true) => {
    if (!lyricEls.length) return;
    const i = findLyric(t);
    if (i === lyricIdx) return;
    if (lyricIdx >= 0) lyricEls[lyricIdx].classList.remove('is-active');
    lyricIdx = i;
    if (i >= 0) lyricEls[i].classList.add('is-active');
    const textEl = i >= 0 ? lyricEls[i].querySelector('.lyric-text') : null;
    const trEl = i >= 0 ? lyricEls[i].querySelector('.lyric-tr') : null;
    const text = i >= 0 ? ((textEl ? textEl.textContent : lyricEls[i].textContent).trim() || '♪') : '';
    const tr = trEl ? trEl.textContent.trim() : '';
    const isZh = lang.startsWith('zh');
    if (lyricNow) {
      if (i >= 0 && text) {
        lyricNow.textContent = '';
        const en = document.createElement('span');
        en.className = 'now-en';
        en.textContent = text;
        lyricNow.appendChild(en);
        if (isZh && tr) {
          const cn = document.createElement('span');
          cn.className = 'now-tr';
          cn.textContent = tr;
          lyricNow.appendChild(cn);
        }
      } else {
        lyricNow.textContent = idleNow;
      }
    }
    if (sub) {
      if (playing && text) {
        sub.textContent = isZh && tr ? tr : text;
        bgm.classList.add('has-lyric');
      } else if (!playing) {
        sub.textContent = copy.idle;
        bgm.classList.remove('has-lyric');
      }
    }
    if (scroll && i >= 0 && lyricBox) {
      const line = lyricEls[i];
      lyricBox.scrollTo({
        top: Math.max(0, line.offsetTop - lyricBox.clientHeight / 2 + line.offsetHeight / 2),
        behavior: 'smooth',
      });
    }
  };

  const paint = () => {
    playing = !!(bgVideo && !bgVideo.paused && !bgVideo.muted);
    if (bgm) {
      bgm.classList.toggle('is-playing', playing);
      bgm.setAttribute('aria-pressed', playing ? 'true' : 'false');
      bgm.setAttribute('aria-label', `${copy.title}：${playing ? copy.play : copy.idle}`);
    }
    if (sub) sub.textContent = playing ? copy.play : copy.idle;
    if (use) use.setAttribute('href', playing ? '#i-pause' : '#i-play');
    if (!playing && bgm) bgm.classList.remove('has-lyric');
    if (playing && bgVideo) setLyric(bgVideo.currentTime, true);
  };

  const playMedia = () => {
    if (!bgVideo) return;
    bgVideo.muted = false;
    bgVideo.volume = 0.42;
    const p = bgVideo.play();
    if (p && p.catch) p.catch(() => paint());
    paint();
  };

  if (bgVideo) {
    bgVideo.loop = true;
    bgVideo.playsInline = true;
    bgVideo.setAttribute('playsinline', '');
    bgVideo.setAttribute('webkit-playsinline', '');
    bgVideo.volume = 0.42;
    bgVideo.muted = false;
    bgVideo.addEventListener('play', paint);
    bgVideo.addEventListener('pause', paint);
    bgVideo.addEventListener('volumechange', paint);
    bgVideo.addEventListener('timeupdate', () => setLyric(bgVideo.currentTime));
    bgVideo.addEventListener('seeked', () => setLyric(bgVideo.currentTime, false));
    const initial = bgVideo.play();
    if (initial && initial.catch) {
      initial.catch(() => {
        bgVideo.muted = true;
        const fallback = bgVideo.play();
        if (fallback && fallback.catch) fallback.catch(() => {});
        paint();
      });
    }
  }

  lyricEls.forEach((el) => {
    if (el.classList.contains('is-gap')) return;
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    const seek = () => {
      const t = Number(el.dataset.t) || 0;
      if (bgVideo) {
        try { bgVideo.currentTime = t; } catch { }
      }
      setLyric(t, true);
      playMedia();
    };
    el.addEventListener('click', seek);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seek(); }
    });
  });

  if (bgm) {
    bgm.addEventListener('click', () => {
      stopGestureWatch();
      if (!bgVideo) return;
      if (!bgVideo.paused && !bgVideo.muted) bgVideo.pause();
      else playMedia();
    });
  }

  function onGesture(e) {
    const t = e.target;
    if (t && t.closest && t.closest('#bgm')) return;
    stopGestureWatch();
    if (bgVideo && (bgVideo.muted || bgVideo.paused)) playMedia();
  }
  function stopGestureWatch() {
    document.removeEventListener('pointerdown', onGesture, true);
    document.removeEventListener('keydown', onGesture, true);
  }
  document.addEventListener('pointerdown', onGesture, true);
  document.addEventListener('keydown', onGesture, true);
  paint();

  /* Page transition: View Transitions when available, opacity fallback otherwise.
     This is the same navigation animation language as the main site. */
  if (!('startViewTransition' in document)) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || a.target === '_blank' || /^(https?:)?\/\//.test(href)) return;
      e.preventDefault();
      document.documentElement.classList.add('page-leave');
      setTimeout(() => { location.href = href; }, 500);
    });
    window.addEventListener('pageshow', () => document.documentElement.classList.remove('page-leave'));
  }

  /* Direct-download links: Gitee serves APK attachments with a zip MIME type,
     which makes some browsers save them as *.apk.zip. Fetch the same Gitee URL
     with CORS and hand the browser an explicit .apk filename instead. */
  document.addEventListener('click', async (e) => {
    const a = e.target.closest && e.target.closest('a[data-direct-download]');
    if (!a) return;
    e.preventDefault();
    const name = a.getAttribute('download') || 'GASW-android-0.2.apk';
    try {
      const res = await fetch(a.href, { mode: 'cors', credentials: 'omit' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/vnd.android.package-archive' }));
      const dl = document.createElement('a');
      dl.href = url;
      dl.download = name;
      document.body.appendChild(dl);
      dl.click();
      dl.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    } catch (_) {
      location.href = a.href;
    }
  });

  /* Footer year */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
