/* Keep the background MV video locked to the BGM audio timeline.
 *
 * The audio element is the master clock: it drives the LRC lyrics and (on the
 * main site) resumes from its previous position after a reload. The muted
 * background video follows audio.currentTime on play, seek, reload, and loops.
 */
(function () {
  'use strict';

  var audio = null;
  var video = null;

  function getAudio() {
    if (!audio) {
      audio = document.getElementById('bgm-audio') || document.getElementById('bgmAudio');
    }
    return audio;
  }

  function getVideo() {
    if (video && video.isConnected !== false) return video;
    video = document.getElementById('gasw-bg-video') || document.querySelector('.gasw-bg-video');
    return video;
  }

  function playVideo(v) {
    try {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function sync(forceSeek) {
    var a = getAudio();
    if (!a || a.paused || a.ended) return;
    var v = getVideo();
    if (!v || v.readyState < 1) return;

    var t = a.currentTime;
    if (!isFinite(t)) return;

    var d = (isFinite(v.duration) && v.duration > 0) ? v.duration : 0;
    if (d > 0) {
      if (t >= d) t = t % d;
      var maxT = Math.max(0, d - 0.05);
      if (t > maxT) t = maxT;
    }

    if (forceSeek || Math.abs(v.currentTime - t) > 0.25) {
      try { v.currentTime = t; } catch (e) {}
    }
    if (v.paused) playVideo(v);
  }

  function bind() {
    var a = getAudio();
    if (!a) return false;

    ['play', 'playing', 'seeked', 'loadedmetadata', 'canplay', 'ratechange'].forEach(function (ev) {
      a.addEventListener(ev, function () { sync(true); });
    });
    a.addEventListener('timeupdate', function () { sync(false); });
    a.addEventListener('pause', function () {
      var v = getVideo();
      if (v && !v.paused) v.pause();
    });

    function loop() {
      sync(false);
      if (window.requestAnimationFrame) window.requestAnimationFrame(loop);
    }
    if (window.requestAnimationFrame) window.requestAnimationFrame(loop);

    if (window.MutationObserver && document.body) {
      new MutationObserver(function () {
        if (getVideo()) sync(true);
      }).observe(document.body, { childList: true, subtree: true });
    }

    sync(true);
    return true;
  }

  if (!bind()) {
    document.addEventListener('DOMContentLoaded', bind, { once: true });
  }
})();
