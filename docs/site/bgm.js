/* /bgm.js · /stats/ 背景音乐条（参照首页 GTA VI 模式的内嵌歌词条）
 * 曲目：RADICAL DREAMERS ～盗めない宝石～ / みとせのりこ
 * 形态：底部胶囊条（♪ + 曲名 + 当前歌词），点开只有 播放/暂停 + 音量
 * 行为：单曲循环 · 每次刷新从头播放 · 音量记忆
 */
(function () {
  'use strict';

  var SRC = '/audio/radical-dreamers.mp3';
  var LRC = '/audio/radical-dreamers.json';
  var VOL_KEY = 'bgm:vol';
  var TITLE = 'RADICAL DREAMERS ～盗めない宝石～';
  var ARTIST = 'みとせのりこ · Chrono Cross ED';
  var AUTO = document.body.getAttribute('data-bgm-autoplay') === '1';

  var vol = 0.45;
  try { var v = localStorage.getItem(VOL_KEY); if (v !== null) vol = parseFloat(v) || 0.45; } catch (e) {}

  var css = document.createElement('style');
  css.textContent = `
  /* 底部胶囊条 */
  #bgm-bar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9998;
    display:flex;align-items:center;gap:10px;max-width:calc(100vw - 40px);
    padding:8px 16px 8px 12px;border-radius:999px;border:1px solid rgba(122,222,252,.42);
    background:linear-gradient(180deg,rgba(0,28,62,.32),rgba(0,20,46,.46));backdrop-filter:blur(18px) saturate(1.35);cursor:pointer;
    box-shadow:0 10px 30px rgba(0,0,0,.5);font:12.5px "HarmonyOS Sans SC","PingFang SC",system-ui,sans-serif;
    color:#eaf8ff;transition:border-color 1.5s ease,transform 1.5s ease,background 1.5s ease,box-shadow 1.5s ease,opacity 1.5s ease}
  #bgm-bar:hover{border-color:rgba(122,222,252,.75);transform:translateX(-50%) translateY(-1px)}
  #bgm-bar .dot{width:8px;height:8px;border-radius:50%;background:#7adefc;box-shadow:0 0 12px rgba(122,222,252,.9);flex:none;
    transition:background 1.5s ease,box-shadow 1.5s ease,transform 1.5s ease}
  #bgm-bar.paused .dot{background:#4c5568;box-shadow:none;transform:scale(.78)}
  #bgm-bar.paused{opacity:.72;box-shadow:0 6px 18px rgba(0,0,0,.35)}
  #bgm-bar.paused .name,#bgm-bar.paused .note{opacity:.7;transition:opacity .45s ease}
  #bgm-bar .name{transition:opacity 1.5s ease}
  #bgm-bar .note{color:#b6e8f5;font-size:14px;line-height:1;flex:none;transition:color 1.5s ease}
  #bgm-bar .name{font-weight:700;white-space:nowrap;flex:none;color:#b6e8f5}
  #bgm-bar .lyr{color:#7adefc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:min(46vw,420px);transition:opacity 1.5s ease}
  #bgm-bar .lyr::before{content:'· ';color:#5c6478}
  @media (max-width:620px){
    #bgm-bar .name{max-width:42vw;overflow:hidden;text-overflow:ellipsis}
    #bgm-bar .lyr{display:none}
  }


  /* 仅 /stats/ 页面使用三色渐变文字 */
  #bgm-bar.grad .name{
    background-image:linear-gradient(100deg,#0049a7 0%,#7adefc 18%,#b6e8f5 46%,#7adefc 76%,#b6e8f5 100%);background-clip:text;-webkit-background-clip:text;
    color:transparent;-webkit-text-fill-color:transparent}
  #bgm-bar.grad .lyr{
    background-image:linear-gradient(100deg,#0049a7 0%,#7adefc 18%,#b6e8f5 46%,#7adefc 76%,#b6e8f5 100%);background-clip:text;-webkit-background-clip:text;
    color:transparent;-webkit-text-fill-color:transparent}
    /* 展开面板：只有 播放/暂停 + 音量 */
  #bgm-panel{position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:9999;
    display:none;align-items:center;gap:12px;padding:10px 14px;border-radius:14px;
    border:1px solid rgba(122,222,252,.38);background:rgba(0,24,52,.4);backdrop-filter:blur(20px) saturate(1.35);
    box-shadow:0 20px 50px rgba(0,0,0,.6);font:12.5px "HarmonyOS Sans SC","PingFang SC",system-ui,sans-serif;color:#eaf8ff}
  #bgm-panel.open{display:flex}
  #bgm-panel .btn{border:1px solid rgba(122,222,252,.45);background:rgba(182,232,245,.10);color:#eaf8ff !important;-webkit-text-fill-color:#eaf8ff !important;border-radius:9px;
    cursor:pointer;font:12px inherit;padding:6px 14px;white-space:nowrap}
  #bgm-panel .btn:hover{border-color:rgba(182,232,245,.85)}
  #bgm-panel .vol{display:flex;align-items:center;gap:7px}
  #bgm-panel .vol .lb{font-size:11px;color:#b6e8f5;white-space:nowrap}
  #bgm-panel .vol input{width:110px;accent-color:#7adefc;height:3px}
  #bgm-panel .vol .pc{font-size:10.5px;color:#7faac6;width:30px;text-align:right;font-variant-numeric:tabular-nums}
  #bgm-panel .meta{font-size:10.5px;color:#7faac6;white-space:nowrap}
  `;
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.id = 'bgm-bar';
  bar.className = 'paused';
  bar.title = '点击展开：播放 / 暂停 · 音量';
  bar.innerHTML =
    '<span class="dot"></span>' +
    '<span class="name">' + TITLE + '</span>' +
    '<span class="lyr" id="bgm-inline">' + ARTIST + '</span>';
  document.body.appendChild(bar);

  var panel = document.createElement('div');
  panel.id = 'bgm-panel';
  panel.innerHTML =
    '<button class="btn" id="bgm-play">播放</button>' +
    '<div class="vol"><span class="lb">音量</span>' +
      '<input id="bgm-vol" type="range" min="0" max="100" value="45" aria-label="音量">' +
      '<span class="pc" id="bgm-vol-pc">45%</span></div>';
  document.body.appendChild(panel);

  var audio = new Audio();
  audio.src = SRC;
  audio.loop = true;
  audio.preload = 'metadata';
  audio.volume = vol;
  window.__bgm = { audio: audio, lines: [], ready: false };

  var inline = panel.ownerDocument.getElementById('bgm-inline') || bar.querySelector('#bgm-inline');
  var volEl = panel.querySelector('#bgm-vol');
  var volPc = panel.querySelector('#bgm-vol-pc');
  var playBtn = panel.querySelector('#bgm-play');
  var lines = [], lastIdx = -1;

  var IS_STATS = /^\/stats(\/|$)/.test(location.pathname);
  if (IS_STATS) bar.classList.add('grad');
  if (/bgm=open/.test(location.search)) panel.classList.add('open');

  volEl.value = Math.round(vol * 100);
  volPc.textContent = Math.round(vol * 100) + '%';

  function ui(on) {
    bar.classList.toggle('paused', !on);
    playBtn.textContent = on ? '暂停' : '播放';
  }
  /* 音量淡入淡出：2 秒过渡，避免突然开始/停止 */
  var fadeTimer = null;
  function fadeTo(target, done) {
    clearInterval(fadeTimer);
    var start = audio.volume, t0 = Date.now(), dur = 1500;
    fadeTimer = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / dur);
      audio.volume = start + (target - start) * k;
      if (k >= 1) { clearInterval(fadeTimer); if (done) done(); }
    }, 16);
  }
  function play() {
    var target = (+volEl.value || 45) / 100;
    audio.volume = 0;
    audio.play().then(function () { ui(true); fadeTo(target); }).catch(function () {});
  }
  function pause() {
    ui(false);
    fadeTo(0, function () { audio.pause(); audio.volume = (+volEl.value || 45) / 100; });
  }
  function toggle() { audio.paused ? play() : pause(); }

  playBtn.addEventListener('click', toggle);
  bar.addEventListener('click', function (e) {
    if (e.target === volEl) return;
    panel.classList.toggle('open');
  });

  volEl.addEventListener('input', function () {
    var p = +volEl.value;
    audio.volume = p / 100;
    volPc.textContent = p + '%';
    try { localStorage.setItem(VOL_KEY, String(audio.volume)); } catch (e) {}
  });

  fetch(LRC).then(function (r) { return r.json(); }).then(function (d) {
    lines = d.lines || [];
    window.__bgm.lines = lines;
    window.__bgm.ready = true;
  }).catch(function () {});

  /* 内嵌歌词：当前句显示在胶囊条上 */
  audio.addEventListener('timeupdate', function () {
    if (!lines.length) return;
    var t = audio.currentTime, idx = -1;
    for (var i = 0; i < lines.length; i++) { if (lines[i].t <= t + 0.15) idx = i; else break; }
    if (idx === lastIdx) return;
    lastIdx = idx;
    inline.textContent = idx >= 0 && lines[idx].x ? lines[idx].x : ARTIST;
  });

  audio.addEventListener('play', function () { ui(true); });
  audio.addEventListener('pause', function () { ui(false); });

  if (AUTO) {
    var started = false;
    var kick = function () {
      if (started && !audio.paused) return;
      try { audio.currentTime = 0; } catch (e) {}   // 每次刷新从头播放
      started = true; play();
    };
    kick();
    audio.addEventListener('loadedmetadata', kick);
    audio.addEventListener('canplay', kick);
    audio.addEventListener('canplaythrough', kick);

    var firstGesture = function () {
      if (audio.paused) { try { audio.currentTime = 0; } catch (e) {} play(); }
      window.removeEventListener('pointerdown', firstGesture);
      window.removeEventListener('keydown', firstGesture);
      window.removeEventListener('touchstart', firstGesture);
    };
    window.addEventListener('pointerdown', firstGesture);
    window.addEventListener('keydown', firstGesture);
    window.addEventListener('touchstart', firstGesture);

    /* 被拦截时静音兜底：静音自动播放通常允许，随后恢复音量 */
    setTimeout(function () {
      if (!audio.paused) return;
      var v = audio.volume;
      audio.muted = true;
      audio.play().then(function () {
        audio.muted = false; audio.volume = v; ui(true);
      }).catch(function () { audio.muted = false; audio.volume = v; });
    }, 900);
  }
})();
