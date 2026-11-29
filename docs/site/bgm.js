/* /bgm.js · 站点背景音乐播放器（Chrono Cross ED）
 * 曲目：RADICAL DREAMERS ～盗めない宝石～ / みとせのりこ
 * 特性：右下角浮钮、封面背景、LRC 同步歌词、跨页续播（记录进度）
 */
(function () {
  'use strict';

  var SRC = '/audio/radical-dreamers.mp3';
  var LRC = '/audio/radical-dreamers.json';
  var COVER = '/images/bgm-cover.jpg';
  var KEY = 'bgm:v1';

  var state = { playing: false, time: 0, vol: 0.45, open: false };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(state, JSON.parse(raw));
  } catch (e) {}
  var forceOpen = /bgm=open/.test(location.search);

  var css = document.createElement('style');
  css.textContent = `
  #bgm-fab{position:fixed;right:18px;bottom:18px;z-index:9998;width:46px;height:46px;border-radius:50%;
    border:1px solid rgba(192,132,252,.55);background:rgba(18,20,28,.9);color:#e9ecf2;cursor:pointer;
    display:flex;align-items:center;justify-content:center;font-size:18px;line-height:1;
    box-shadow:0 8px 24px rgba(0,0,0,.45);backdrop-filter:blur(6px);transition:transform .2s ease,border-color .2s ease}
  #bgm-fab:hover{transform:translateY(-2px);border-color:rgba(192,132,252,.9)}
  #bgm-fab.on{border-color:#22d3ee;color:#22d3ee;animation:bgmspin 4s linear infinite}
  @keyframes bgmspin{from{box-shadow:0 0 0 0 rgba(34,211,238,.35)}50%{box-shadow:0 0 0 8px rgba(34,211,238,0)}to{box-shadow:0 0 0 0 rgba(34,211,238,0)}}

  #bgm-panel{position:fixed;right:18px;bottom:76px;z-index:9999;width:330px;max-width:calc(100vw - 36px);
    border-radius:16px;overflow:hidden;display:none;border:1px solid #2a3140;
    box-shadow:0 24px 60px rgba(0,0,0,.6);font-family:"HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif}
  #bgm-panel.open{display:block}
  #bgm-panel .bg{position:absolute;inset:0;background:url('${COVER}') center/cover no-repeat}
  #bgm-panel .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,16,.55),rgba(8,10,16,.88))}
  #bgm-panel .inner{position:relative;padding:14px 16px 12px;color:#e9ecf2}
  #bgm-panel .t{font-size:14px;font-weight:700;line-height:1.4}
  #bgm-panel .a{font-size:11.5px;color:#a4adbd;margin-top:2px}
  #bgm-lyr{margin:10px 0 8px;height:132px;overflow:hidden;position:relative;
    mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent);
    -webkit-mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent)}
  #bgm-lyr .ln{font-size:12px;line-height:1.9;color:#96a0b2;text-align:center;transition:color .25s,transform .25s;
    cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #bgm-lyr .ln.on{color:#fff;font-weight:700;transform:scale(1.03)}
  #bgm-bar{height:3px;border-radius:2px;background:rgba(255,255,255,.16);overflow:hidden;cursor:pointer}
  #bgm-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8b5cf6,#22d3ee)}
  #bgm-ctl{display:flex;align-items:center;gap:10px;margin-top:10px}
  #bgm-ctl button{border:1px solid #3a4152;background:rgba(255,255,255,.06);color:#e9ecf2;
    border-radius:9px;cursor:pointer;font:12px inherit;padding:5px 10px}
  #bgm-ctl button:hover{border-color:rgba(192,132,252,.7)}
  #bgm-ctl input{flex:1;accent-color:#c084fc;height:3px}
  #bgm-time{font-size:10.5px;color:#8f99ab;font-variant-numeric:tabular-nums;white-space:nowrap}
  `;
  document.head.appendChild(css);

  var fab = document.createElement('button');
  fab.id = 'bgm-fab';
  fab.title = '播放 / 暂停 BGM';
  fab.textContent = '♪';
  document.body.appendChild(fab);

  var panel = document.createElement('div');
  panel.id = 'bgm-panel';
  panel.innerHTML =
    '<div class="bg"></div><div class="veil"></div>' +
    '<div class="inner">' +
      '<div class="t">RADICAL DREAMERS ～盗めない宝石～</div>' +
      '<div class="a">みとせのりこ · Chrono Cross ED</div>' +
      '<div id="bgm-lyr"></div>' +
      '<div id="bgm-bar"><i></i></div>' +
      '<div id="bgm-ctl">' +
        '<button id="bgm-play">播放</button>' +
        '<input id="bgm-vol" type="range" min="0" max="100" value="45">' +
        '<span id="bgm-time">0:00 / 0:00</span>' +
      '</div>' +
    '</div>';
  document.body.appendChild(panel);

  var audio = new Audio();
  audio.src = SRC;
  audio.loop = true;
  audio.preload = 'metadata';
  audio.volume = state.vol;

  window.__bgm = { audio: audio, lines: [], ready: false };

  var lyr = panel.querySelector('#bgm-lyr');
  var bar = panel.querySelector('#bgm-bar i');
  var timeEl = panel.querySelector('#bgm-time');
  var volEl = panel.querySelector('#bgm-vol');
  var playBtn = panel.querySelector('#bgm-play');
  var lines = [], lastIdx = -1;

  volEl.value = Math.round(state.vol * 100);

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  fetch(LRC)
    .then(function (r) { return r.json(); })
    .then(function (d) {
      lines = d.lines || [];
      window.__bgm.lines = lines; window.__bgm.ready = true;
      lyr.innerHTML = lines.map(function (l, i) {
        return '<div class="ln" data-i="' + i + '">' + (l.x || '⋯') + '</div>';
      }).join('');
      lyr.addEventListener('click', function (e) {
        var el = e.target.closest('.ln');
        if (!el) return;
        var l = lines[+el.dataset.i];
        if (l) { audio.currentTime = l.t; if (!audio.paused) return; toggle(true); }
      });
    })
    .catch(function () {});

  function highlight(t) {
    if (!lines.length) return;
    var idx = -1;
    for (var i = 0; i < lines.length; i++) { if (lines[i].t <= t + 0.15) idx = i; else break; }
    if (idx === lastIdx) return;
    lastIdx = idx;
    var nodes = lyr.children;
    for (var j = 0; j < nodes.length; j++) nodes[j].classList.toggle('on', j === idx);
    if (nodes[idx]) {
      var target = nodes[idx].offsetTop - lyr.clientHeight / 2 + nodes[idx].clientHeight / 2;
      lyr.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
  }

  function paint() {
    bar.style.width = (audio.duration ? (audio.currentTime / audio.duration * 100) : 0) + '%';
    timeEl.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
    highlight(audio.currentTime);
  }

  function save() {
    state.playing = !audio.paused;
    state.time = audio.currentTime || 0;
    state.vol = audio.volume;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function toggle(on) {
    if (on === undefined) on = audio.paused;
    if (on) {
      audio.play().then(function () {
        fab.classList.add('on'); playBtn.textContent = '暂停'; save();
      }).catch(function () {});
    } else {
      audio.pause(); fab.classList.remove('on'); playBtn.textContent = '播放'; save();
    }
  }

  playBtn.addEventListener('click', function () { toggle(); });
  volEl.addEventListener('input', function () { audio.volume = volEl.value / 100; save(); });
  bar.parentNode.addEventListener('click', function (e) {
    var r = e.currentTarget.getBoundingClientRect();
    if (audio.duration) audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
  });
  audio.addEventListener('timeupdate', paint);
  audio.addEventListener('loadedmetadata', function () {
    // 跨页续播：恢复到上次进度
    if (state.time > 0 && state.time < audio.duration - 2) audio.currentTime = state.time;
    paint();
  });

  fab.addEventListener('click', function () {
    state.open = !panel.classList.contains('open');
    panel.classList.toggle('open', state.open);
    if (state.open) toggle(true);
  });

  if (forceOpen) { panel.classList.add('open'); }

  /* 自动播放：data-bgm-autoplay="1" 的页面加载即尝试；被浏览器拦截则首次交互时补播 */
  var AUTO = document.body.getAttribute('data-bgm-autoplay') === '1';
  if (AUTO) {
    audio.volume = state.vol || 0.45;
    var tryAuto = function () {
      audio.play().then(function () {
        fab.classList.add('on'); playBtn.textContent = '暂停';
        state.playing = true; save();
      }).catch(function () { /* 等用户交互 */ });
    };
    if (audio.readyState >= 2) tryAuto();
    else audio.addEventListener('canplay', tryAuto, { once: true });
  }

  // 首次交互后再尝试续播（浏览器自动播放策略）
  function resumeOnce() {
    if (AUTO && audio.paused) {
      audio.play().then(function () {
        fab.classList.add('on'); playBtn.textContent = '暂停'; state.playing = true; save();
      }).catch(function () {});
      window.removeEventListener('pointerdown', resumeOnce);
      window.removeEventListener('keydown', resumeOnce);
      return;
    }
    if (state.playing) {
      audio.currentTime = state.time || 0;
      audio.play().then(function () {
        fab.classList.add('on'); playBtn.textContent = '暂停';
      }).catch(function () {});
    }
    window.removeEventListener('pointerdown', resumeOnce);
    window.removeEventListener('keydown', resumeOnce);
  }
  window.addEventListener('pointerdown', resumeOnce, { once: false });
  window.addEventListener('keydown', resumeOnce, { once: false });

  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
})();
