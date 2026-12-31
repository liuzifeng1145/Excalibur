/* 2027 main-site media: one self-contained MV video with its own audio.
 * No separate audio element. Lyrics, play/pause and mobile autoplay fallback
 * all follow video.currentTime. Designed for the post-2027 permanent theme. */
(function () {
  'use strict';

  var TRACK = 'Mili《Ga1ahad and Scientific Witchery》';
  var VIDEO_SRC = '/video/gasw-mv.mp4';
  var POSTER = '/Ga1ahad-and-Scientific-Witchery/assets/img/ga1ahad-cover.jpg';
  var MARK = '/Ga1ahad-and-Scientific-Witchery/assets/img/mark.svg';
  var lang = (document.documentElement.lang || 'zh-CN').toLowerCase();
  var COPY = lang.indexOf('ja') === 0
    ? { playing: '再生中', paused: '一時停止', muted: 'タップで音声再生', clickPlay: 'クリックで再生', clickPause: 'クリックで一時停止' }
    : lang.indexOf('en') === 0
    ? { playing: 'playing', paused: 'paused', muted: 'tap for sound', clickPlay: 'click to play', clickPause: 'click to pause' }
    : { playing: '播放中', paused: '已暂停', muted: '点击开启声音', clickPlay: '点击播放', clickPause: '点击暂停' };

  var box = document.getElementById('bgm');
  var txt = document.getElementById('bgm-txt');
  var ly = document.getElementById('bgm-lyric');
  var countdown = document.getElementById('bgm-countdown');
  if (countdown) { countdown.textContent = ''; }
  if (box) box.classList.remove('countdown-mode');

  function ensureVideo() {
    var v = document.getElementById('gasw-bg-video');
    if (!v) {
      v = document.createElement('video');
      v.id = 'gasw-bg-video';
      v.muted = false;
      v.defaultMuted = false;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      v.setAttribute('aria-hidden', 'true');
      v.preload = 'auto';
      v.poster = POSTER;
      var source = document.createElement('source');
      source.src = VIDEO_SRC;
      source.type = 'video/mp4';
      v.appendChild(source);
      document.body.appendChild(v);
    }
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.volume = 0.45;
    return v;
  }

  function applyTheme() {
    var root = document.documentElement;
    root.classList.remove('gasw-prelude');
    root.classList.add('gasw-2027');
    var avatar = document.querySelector('header .avatar');
    if (avatar) {
      avatar.src = MARK;
      avatar.alt = 'Ga1ahad and Scientific Witchery';
      avatar.style.objectFit = 'contain';
      avatar.style.padding = '5px';
      avatar.style.background = '#070910';
    }
    document.querySelectorAll('link[rel~="icon"]').forEach(function (link) { link.href = MARK; });
  }

  var video = ensureVideo();
  applyTheme();
  window.__gaswVideo = video;

  function audible() { return !video.paused && !video.muted; }

  function updateUI() {
    var on = audible();
    if (box) {
      box.style.display = 'flex';
      box.style.cursor = 'pointer';
      box.classList.toggle('off', !on);
      box.setAttribute('aria-pressed', on ? 'true' : 'false');
      box.title = on ? COPY.clickPause : COPY.clickPlay;
    }
    if (txt) {
      var status = on ? COPY.playing : (video.paused ? COPY.paused : COPY.muted);
      txt.textContent = TRACK + ' · ' + status;
    }
  }

  function playWithSound() {
    video.muted = false;
    video.volume = 0.45;
    var p = video.play();
    if (p && p.catch) p.catch(function () { updateUI(); });
    updateUI();
  }

  function toggle() {
    stopGestureWatch();
    if (!video.paused && !video.muted) {
      video.pause();
    } else {
      playWithSound();
    }
  }

  if (box) {
    box.setAttribute('role', 'button');
    box.setAttribute('tabindex', '0');
    box.addEventListener('click', toggle);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  }

  video.addEventListener('play', updateUI);
  video.addEventListener('pause', updateUI);
  video.addEventListener('volumechange', updateUI);
  video.addEventListener('playing', updateUI);
  updateUI();

  // Audible autoplay first; if the browser blocks it, keep the picture moving
  // muted (mobile-safe playsinline) and let the first non-player tap enable sound.
  video.muted = false;
  var initial = video.play();
  if (initial && initial.catch) {
    initial.catch(function () {
      video.muted = true;
      var fallback = video.play();
      if (fallback && fallback.catch) fallback.catch(function () { updateUI(); });
      updateUI();
    });
  }

  function onGesture(e) {
    var t = e.target;
    if (t && t.closest && t.closest('#bgm')) return;
    stopGestureWatch();
    if (video.muted || video.paused) playWithSound();
  }
  function stopGestureWatch() {
    document.removeEventListener('pointerdown', onGesture, true);
    document.removeEventListener('keydown', onGesture, true);
  }
  document.addEventListener('pointerdown', onGesture, true);
  document.addEventListener('keydown', onGesture, true);

  // Lyrics follow the video clock.
  var lines = [];
  function parse(text) {
    var out = [];
    text.split(/\r?\n/).forEach(function (line) {
      var m = line.match(/\[(\d+):(\d+)(?:[.:](\d+))?\](.*)/);
      if (m) {
        var frac = m[3] ? Number(m[3]) / Math.pow(10, m[3].length) : 0;
        var s = (m[4] || '').trim();
        if (s) out.push({ t: Number(m[1]) * 60 + Number(m[2]) + frac, s: s });
      }
    });
    return out;
  }
  function merge(enText, zhText) {
    var en = parse(enText), zh = parse(zhText), map = {};
    zh.forEach(function (x) { map[x.t.toFixed(3)] = x.s; });
    return en.map(function (x) { return { t: x.t, s: map[x.t.toFixed(3)] ? x.s + ' — ' + map[x.t.toFixed(3)] : x.s }; });
  }
  function setLyric(t) {
    if (!lines.length || !ly) return;
    var cur = null;
    for (var i = 0; i < lines.length; i++) { if (lines[i].t <= t) cur = lines[i]; else break; }
    if (cur) { ly.textContent = cur.s; ly.style.display = 'inline-block'; }
    else ly.textContent = '';
  }
  Promise.all([
    fetch('/Ga1ahad-and-Scientific-Witchery/assets/lyrics/ga1ahad.lrc').then(function (r) { return r.text(); }),
    fetch('/Ga1ahad-and-Scientific-Witchery/assets/lyrics/ga1ahad.zh.lrc').then(function (r) { return r.text(); })
  ]).then(function (arr) { lines = merge(arr[0], arr[1]); setLyric(video.currentTime); }).catch(function () { lines = []; });

  function frame() {
    setLyric(video.currentTime);
    requestAnimationFrame(frame);
  }
  if (window.requestAnimationFrame) requestAnimationFrame(frame);
})();
