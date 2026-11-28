/* ──────────────────────────────────────────────────────────────
   Liquid Glass · WebGL 折射层
   - 单张全屏 canvas（z-index -1，位于底图之上、内容之下）
   - 只在玻璃卡片所在区域绘制「被折射的背景样本」
   - 背景是固定图，因此可用卡片屏幕坐标反推 UV，实现真实折射
   - 失败/不支持时自动回退到 CSS 玻璃（不加 body.lg-webgl）
   ────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var CARDS = '.work, .card, .panel, .ev li, .item';
  var MAX_RECTS = 64;

  function bgUrl() {
    if (document.documentElement.classList.contains('gta-mode')) return '/images/gta6-cover.jpg';
    var v = getComputedStyle(document.documentElement).getPropertyValue('--g-bg-img').trim();
    var m = v.match(/url\(['"]?([^'")]+)['"]?\)/);
    return m ? m[1] : '/images/hue-bg.jpg';
  }

  var canvas = document.createElement('canvas');
  canvas.id = 'lg-gl';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block';
  document.body.appendChild(canvas);

  var gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) { canvas.remove(); return; }

  var VS = [
    'attribute vec2 p; varying vec2 vUv;',
    'void main(){ vUv = vec2((p.x+1.0)*0.5, 1.0-(p.y+1.0)*0.5); gl_Position = vec4(p,0.0,1.0); }'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uTex;',
    'uniform vec2 uRes;',
    'uniform float uImgAspect;',
    'uniform vec2 uImgSize;',      // 图片像素尺寸
    'uniform float uScale;',       // cover 缩放
    'uniform vec2 uOffset;',       // cover 偏移（CSS px）
    'uniform vec4 uRects[' + MAX_RECTS + '];',   // x,y,w,h  (CSS px)
    'uniform float uRadii[' + MAX_RECTS + '];',
    'uniform int uCount;',
    'uniform float uTime;',
    'uniform float uDpr;',

    // 复刻 CSS: background: center 24% / cover
    'vec2 bgUv(vec2 screenPx){',
    '  vec2 t = (screenPx - uOffset) / uScale / uImgSize;',
    '  return vec2(t.x, 1.0 - t.y);',
    '}',

    // 圆角矩形距离场
    'float sdRound(vec2 p, vec2 b, float r){',
    '  vec2 q = abs(p) - b + r;',
    '  return min(max(q.x,q.y),0.0) + length(max(q,0.0)) - r;',
    '}',

    'void main(){',
    '  vec2 px = gl_FragCoord.xy / uDpr;',           // 转 CSS 像素（左下原点）
    '  vec2 spx = vec2(px.x, uRes.y - px.y);',       // 转成左上原点，和 DOM 一致
    '  vec3 col = vec3(0.0);',
    '  float alpha = 0.0;',

    '  for (int i = 0; i < ' + MAX_RECTS + '; i++){',
    '    if (i >= uCount) break;',
    '    vec4 r = uRects[i];',
    '    if (r.z <= 1.0) continue;',
    '    vec2 c = r.xy + r.zw*0.5;',
    '    vec2 half_ = r.zw*0.5;',
    '    float d = sdRound(spx - c, half_, min(uRadii[i], min(half_.x, half_.y)));',
    '    if (d > 1.0) continue;',
    '    float inside = smoothstep(10.0, -26.0, d);',

    // —— 折射：用卡片内相对坐标构造“厚玻璃”法线 ——
    '    vec2 rel = (spx - c) / max(half_.x, half_.y);',
    '    float r2 = dot(rel, rel);',
    '    float edge = smoothstep(1.0, 0.25, r2);',        // 越靠边折射越强
    '    vec2 bend = normalize(rel + vec2(0.0001)) * (1.0 - edge) * 0.022;',
    // 轻微流动，模拟液态（很慢）
    '    float w = sin(uTime*0.30 + rel.y*2.2) * 0.0025 + cos(uTime*0.22 + rel.x*2.8) * 0.002;',
    '    vec2 uv = bgUv(spx + (bend + vec2(w)) * uRes);',

    '    vec3 sample_ = texture2D(uTex, uv).rgb;',
    // 玻璃增亮 + 饱和度提升
    '    float lum = dot(sample_, vec3(0.299,0.587,0.114));',
    '    sample_ = mix(vec3(lum), sample_, 1.0);',
    '    sample_ = sample_;',

    // 顶部斜向镜面高光
    '    float sheen = smoothstep(0.9, -0.2, rel.x + rel.y*0.8);',
    '    sample_ += vec3(sheen) * 0.012;',

    // 边缘亮线
    '    float rim = smoothstep(0.0, -3.0, d) - smoothstep(-3.0, -9.0, d);',
    '    sample_ += vec3(rim) * 0.05;',

    '    col = mix(col, sample_, inside);',       // 玻璃整体半透
    '    alpha = max(alpha, inside);',
    '  }',

    '  if (alpha <= 0.001) discard;',
    '  gl_FragColor = vec4(col / max(alpha, 0.001) * alpha, alpha);',
    '}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[lg-gl]', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { canvas.remove(); return; }
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var U = {
    tex: gl.getUniformLocation(prog, 'uTex'),
    res: gl.getUniformLocation(prog, 'uRes'),
    imgSize: gl.getUniformLocation(prog, 'uImgSize'),
    scale: gl.getUniformLocation(prog, 'uScale'),
    offset: gl.getUniformLocation(prog, 'uOffset'),
    rects: gl.getUniformLocation(prog, 'uRects'),
    radii: gl.getUniformLocation(prog, 'uRadii'),
    count: gl.getUniformLocation(prog, 'uCount'),
    time: gl.getUniformLocation(prog, 'uTime'),
    dpr: gl.getUniformLocation(prog, 'uDpr')
  };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  var tex = gl.createTexture();
  var imgAspect = 1;
  var loaded = false;
  var img = new Image();
  var curSrc = '';
  img.crossOrigin = 'anonymous';
  img.onload = function () {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    imgAspect = img.width / img.height;
    loaded = true;
    document.body.classList.add('lg-webgl');   // CSS 侧让卡片更透，显现折射层
    resize();
    loop();
  };
  img.onerror = function () { canvas.remove(); document.body.classList.remove('lg-webgl'); };
  curSrc = bgUrl();
  img.src = curSrc;

  function syncBg() {
    var want = bgUrl();
    if (want === curSrc) return;
    curSrc = want; loaded = false;
    var i2 = new Image();
    i2.crossOrigin = 'anonymous';
    i2.onload = function(){
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i2);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      img = i2; imgAspect = i2.width / i2.height; loaded = true;
      document.body.classList.add('lg-webgl');
    };
    i2.src = want;
  }
  /* 每帧校验，避免 GTA 模式切换后采样错图 */

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    collect();
    draw();
  }

  var rectArr = new Float32Array(MAX_RECTS * 4);
  var radArr = new Float32Array(MAX_RECTS);
  var count = 0;

  function collect() {
    var nodes = document.querySelectorAll(CARDS);
    count = 0;
    for (var i = 0; i < nodes.length && count < MAX_RECTS; i++) {
      var el = nodes[i];
      if (el.closest('#lg-toc') || el.closest('header')) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 30) continue;
      if (r.bottom < -200 || r.top > innerHeight + 200) continue;   // 视口外的先跳过
      var cs = getComputedStyle(el);
      var radius = parseFloat(cs.borderTopLeftRadius) || 18;
      rectArr[count*4]   = r.left;
      rectArr[count*4+1] = r.top;
      rectArr[count*4+2] = r.width;
      rectArr[count*4+3] = r.height;
      radArr[count] = radius;
      count++;
    }
  }

  function draw(t) {
    if (!loaded) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.res, innerWidth, innerHeight);
    var iw = img.width, ih = img.height;
    var vw = innerWidth, vh = innerHeight;
    var sc = Math.max(vw / iw, vh / ih);
    var ox = (vw - iw * sc) / 2;
    var oy = (vh - ih * sc) * 0.24;      // 对应 background-position: center 24%
    gl.uniform2f(U.imgSize, iw, ih);
    gl.uniform1f(U.scale, sc);
    gl.uniform2f(U.offset, ox, oy);
    gl.uniform4fv(U.rects, rectArr);
    gl.uniform1fv(U.radii, radArr);
    gl.uniform1i(U.count, count);
    gl.uniform1f(U.time, (t || 0) / 1000);
    gl.uniform1f(U.dpr, dpr);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(U.tex, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  var raf = 0, last = 0;
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    if (t - last < 33) return;          // 约 30fps，够用且省电
    last = t;
    syncBg();
    collect();
    draw(t);
  }

  addEventListener('resize', function(){ clearTimeout(resize._t); resize._t = setTimeout(resize, 120); });
  addEventListener('scroll', function(){ /* rects 在每帧 collect 里更新 */ }, { passive: true });

  // 页面切换（View Transition）时同步重算
  addEventListener('pageshow', function(){ setTimeout(resize, 60); });
})();
