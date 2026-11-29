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
    padding:8px 16px 8px 12px;border-radius:999px;border:1px solid rgba(60,70,90,.9);
    background:rgba(14,16,24,.9);backdrop-filter:blur(10px);cursor:pointer;
    box-shadow:0 10px 30px rgba(0,0,0,.5);font:12.5px "HarmonyOS Sans SC","PingFang SC",system-ui,sans-serif;
    color:#e9ecf2;transition:border-color .2s ease,transform .2s ease}
  #bgm-bar:hover{border-color:rgba(192,132,252,.65);transform:translateX(-50%) translateY(-1px)}
  #bgm-bar .dot{width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399;flex:none}
  #bgm-bar.paused .dot{background:#6b7386;box-shadow:none}
  #bgm-bar .note{color:#c084fc;font-size:14px;line-height:1;flex:none}
  #bgm-bar .name{font-weight:700;white-space:nowrap;flex:none}
  #bgm-bar .lyr{color:#9aa3b6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:min(46vw,420px)}
  #bgm-bar .lyr::before{content:'· ';color:#5c6478}
  @media (max-width:620px){
    #bgm-bar .name{max-width:42vw;overflow:hidden;text-overflow:ellipsis}
    #bgm-bar .lyr{display:none}
  }

  /* 展开面板：只有 播放/暂停 + 音量 */
  #bgm-panel{position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:9999;
    display:none;align-items:center;gap:12px;padding:10px 14px;border-radius:14px;
    border:1px solid #2a3140;background:rgba(16,18,26,.96);backdrop-filter:blur(10px);
    box-shadow:0 20px 50px rgba(0,0,0,.6);font:12.5px "HarmonyOS Sans SC","PingFang SC",system-ui,sans-serif;color:#e9ecf2}
  #bgm-panel.open{display:flex}
  #bgm-panel .btn{border:1px solid #3a4152;background:rgba(255,255,255,.07);color:#e9ecf2;border-radius:9px;
    cursor:pointer;font:12px inherit;padding:6px 14px;white-space:nowrap}
  #bgm-panel .btn:hover{border-color:rgba(192,132,252,.7)}
  #bgm-panel .vol{display:flex;align-items:center;gap:7px}
  #bgm-panel .vol .lb{font-size:11px;color:#9aa3b6;white-space:nowrap}
  #bgm-panel .vol input{width:110px;accent-color:#c084fc;height:3px}
  #bgm-panel .vol .pc{font-size:10.5px;color:#8f99ab;width:30px;text-align:right;font-variant-numeric:tabular-nums}
  #bgm-panel .meta{font-size:10.5px;color:#6b7386;white-space:nowrap}
  `;
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.id = 'bgm-bar';
  bar.className = 'paused';
  bar.title = '点击展开：播放 / 暂停 · 音量';
  bar.innerHTML =
    '<span class="dot"></span>' +
    '<span class="note">♪</span>' +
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

  if (/bgm=open/.test(location.search)) panel.classList.add('open');

  volEl.value = Math.round(vol * 100);
  volPc.textContent = Math.round(vol * 100) + '%';

  function ui(on) {
    bar.classList.toggle('paused', !on);
    playBtn.textContent = on ? '暂停' : '播放';
  }
  function play() { audio.play().then(function () { ui(true); }).catch(function () {}); }
  function pause() { audio.pause(); ui(false); }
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
    var kick = function () { audio.currentTime = 0; play(); };   // 每次刷新从头
    if (audio.readyState >= 2) kick();
    else audio.addEventListener('canplay', kick, { once: true });

    var firstGesture = function () {
      if (audio.paused) play();
      window.removeEventListener('pointerdown', firstGesture);
      window.removeEventListener('keydown', firstGesture);
    };
    window.addEventListener('pointerdown', firstGesture);
    window.addEventListener('keydown', firstGesture);
  }
})();
