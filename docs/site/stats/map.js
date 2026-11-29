/* /stats/map.js · 实时墨卡托世界地图（无国境线，仅陆地轮廓）
   - 数据：/stats（实时打点）+ /stats/history.json（Cloudflare 历史）
   - 投影：Web Mercator
   - 标注：国家中文名（前 10），气泡大小按访问量
*/
(function () {
  'use strict';

  var NAMES = {
    CN:'中国', US:'美国', HK:'中国香港', TW:'中国台湾', MO:'中国澳门', BE:'比利时', NL:'荷兰',
    PL:'波兰', QA:'卡塔尔', DE:'德国', FR:'法国', SG:'新加坡', GB:'英国', FI:'芬兰', CH:'瑞士',
    CA:'加拿大', JP:'日本', RU:'俄罗斯', ZA:'南非', CL:'智利', BR:'巴西', AU:'澳大利亚',
    IN:'印度', KR:'韩国', MY:'马来西亚', TH:'泰国', VN:'越南', ID:'印度尼西亚', PH:'菲律宾',
    TR:'土耳其', ES:'西班牙', IT:'意大利', SE:'瑞典', NO:'挪威', DK:'丹麦', AT:'奥地利',
    CZ:'捷克', UA:'乌克兰', RO:'罗马尼亚', IL:'以色列', AE:'阿联酋', SA:'沙特阿拉伯',
    EG:'埃及', NG:'尼日利亚', KE:'肯尼亚', AR:'阿根廷', MX:'墨西哥', PE:'秘鲁', CO:'哥伦比亚',
    PT:'葡萄牙', GR:'希腊', HU:'匈牙利', BD:'孟加拉国', PK:'巴基斯坦', NP:'尼泊尔', IE:'爱尔兰',
    IS:'冰岛', LU:'卢森堡', SK:'斯洛伐克', SI:'斯洛文尼亚', HR:'克罗地亚', RS:'塞尔维亚',
    BG:'保加利亚', LT:'立陶宛', LV:'拉脱维亚', EE:'爱沙尼亚', BY:'白俄罗斯', MD:'摩尔多瓦',
    AL:'阿尔巴尼亚', MK:'北马其顿', BA:'波黑', ME:'黑山', CY:'塞浦路斯', MT:'马耳他',
    LB:'黎巴嫩', JO:'约旦', KW:'科威特', OM:'阿曼', BH:'巴林', MA:'摩洛哥', DZ:'阿尔及利亚',
    TN:'突尼斯', GH:'加纳', ET:'埃塞俄比亚', TZ:'坦桑尼亚', UG:'乌干达', ZW:'津巴布韦',
    MU:'毛里求斯', KZ:'哈萨克斯坦', UZ:'乌兹别克斯坦', AZ:'阿塞拜疆', GE:'格鲁吉亚',
    AM:'亚美尼亚', FJ:'斐济', PG:'巴布亚新几内亚', PR:'波多黎各', DO:'多米尼加', CR:'哥斯达黎加',
    PA:'巴拿马', UY:'乌拉圭', PY:'巴拉圭', BO:'玻利维亚', EC:'厄瓜多尔', VE:'委内瑞拉',
    GT:'危地马拉', SV:'萨尔瓦多', HN:'洪都拉斯', NI:'尼加拉瓜', CU:'古巴', JM:'牙买加',
    TT:'特立尼达和多巴哥', SN:'塞内加尔', CI:'科特迪瓦', CM:'喀麦隆', AO:'安哥拉',
    MZ:'莫桑比克', ZM:'赞比亚', BW:'博茨瓦纳', NA:'纳米比亚', AF:'阿富汗', IQ:'伊拉克',
    SY:'叙利亚', SD:'苏丹', LY:'利比亚', MR:'毛里塔尼亚', ML:'马里', NE:'尼日尔', TD:'乍得',
    MG:'马达加斯加', RE:'留尼汪', XA:'未知', XX:'未知'
  };

  // 国家质心（近似）
  var CENTROID = {
    CN:[104,35],US:[-98,39],HK:[114.2,22.3],BE:[4.5,50.5],NL:[5.3,52.1],TW:[121,23.7],
    PL:[19,52],QA:[51.2,25.3],DE:[10.4,51.2],FR:[2.2,46.6],SG:[103.8,1.35],GB:[-1.5,54],
    FI:[25.7,62],CH:[8.2,46.8],CA:[-106,56],JP:[138,36],RU:[90,61],ZA:[24,-29],CL:[-71,-35],
    BR:[-51,-10],AU:[134,-25],IN:[78,22],KR:[127.8,36],MY:[102,4],TH:[101,15],VN:[106,16],
    ID:[113,-2],PH:[122,12],TR:[35,39],ES:[-3.7,40.4],IT:[12.6,42.8],SE:[15,62],NO:[9,61],
    DK:[10,56],AT:[14.5,47.5],CZ:[15.5,49.8],UA:[31,49],RO:[25,46],IL:[35,31.5],AE:[54,24],
    SA:[45,24],EG:[30,26],NG:[8,10],KE:[37.9,0],AR:[-64,-34],MX:[-102,23],PE:[-75,-10],
    CO:[-73,4],PT:[-8,39.5],GR:[22,39],HU:[19.5,47],BD:[90,24],PK:[69,30],NP:[84,28],
    IE:[-8,53],IS:[-19,65],LU:[6.1,49.8],SK:[19.5,48.7],SI:[14.8,46.1],HR:[16,45.1],
    RS:[20.9,44],BG:[25.5,42.7],LT:[24,55.2],LV:[24.6,56.9],EE:[25.5,58.6],BY:[28,53.5],
    MD:[28.4,47],AL:[20,41],MK:[21.7,41.6],BA:[17.8,44],ME:[19.3,42.8],CY:[33,35],
    MT:[14.4,35.9],LB:[35.8,33.9],JO:[36.5,31],KW:[47.5,29.3],OM:[56,21],BH:[50.6,26],
    MA:[-7,31.8],DZ:[2.6,28],TN:[9.5,34],GH:[-1.2,7.9],ET:[39,9],TZ:[35,-6],UG:[32.3,1.4],
    ZW:[29.8,-19],MU:[57.5,-20.2],KZ:[67,48],UZ:[64,41.4],AZ:[47.5,40.4],GE:[43.4,42.3],
    AM:[45,40.1],FJ:[178,-17.8],PG:[144,-6],PR:[-66.4,18.2],DO:[-70.2,18.8],CR:[-84,10],
    PA:[-80,8.5],UY:[-56,-33],PY:[-58,-23],BO:[-64,-17],EC:[-78.5,-1.8],VE:[-66,7],
    GT:[-90.5,15.5],SV:[-88.9,13.7],HN:[-87,15],NI:[-85,12.9],CU:[-79,21.5],JM:[-77.3,18.1],
    TT:[-61.2,10.4],SN:[-14.5,14.5],CI:[-5.5,7.5],CM:[12.4,5.7],AO:[17.5,-12.3],
    MZ:[35.5,-18.7],ZM:[27.8,-13.1],BW:[24,-22],NA:[17,-22.6],AF:[66,34],IQ:[44,33],
    SY:[38,35],SD:[30,15],LY:[17,27],MR:[-11,20],ML:[-4,17],NE:[9,17],TD:[18,15],
    MG:[46.7,-19],RE:[55.5,-21.1]
  };

  var W = 1000, H = 520;          // 画布（SVG viewBox）
  var LAT_MAX = 80, LAT_MIN = -56;   // 墨卡托裁剪纬度（下界排除南极）
  var svg = document.getElementById('worldmap');
  if (!svg) return;

  function mercY(lat) {
    lat = Math.max(LAT_MIN, Math.min(LAT_MAX, lat));
    var r = lat * Math.PI / 180;
    return Math.log(Math.tan(Math.PI / 4 + r / 2));
  }
  var yTop = mercY(LAT_MAX), yBot = mercY(LAT_MIN);
  function proj(lon, lat) {
    var x = (lon + 180) / 360 * W;
    var y = (mercY(lat) - yTop) / (yBot - yTop) * H;
    return [x, y];
  }

  /* ── 解码 TopoJSON（仅 land，无国境线） ── */
  function decodeTopo(topo) {
    var tr = topo.transform, sx = tr.scale[0], sy = tr.scale[1], tx = tr.translate[0], ty = tr.translate[1];
    var arcs = topo.arcs.map(function (arc) {
      var x = 0, y = 0;
      return arc.map(function (d) { x += d[0]; y += d[1]; return [x * sx + tx, y * sy + ty]; });
    });
    function ring(idx) {
      var out = [];
      idx.forEach(function (a) {
        var pts = a >= 0 ? arcs[a] : arcs[~a].slice().reverse();
        out = out.concat(out.length ? pts.slice(1) : pts);
      });
      return out;
    }

    /* 陆地筛选：
       - 去掉南极洲（均纬 < -58）
       - 去掉跨 180° 经线的环（经度跨度 > 180），避免墨卡托下的横向拉带 */
    function keepRing(r) {
      if (r.length < 3) return false;
      var latSum = 0, lonMin = 180, lonMax = -180;
      for (var i = 0; i < r.length; i++) {
        latSum += r[i][1];
        if (r[i][0] < lonMin) lonMin = r[i][0];
        if (r[i][0] > lonMax) lonMax = r[i][0];
      }
      var latMax = -90;
      for (var j = 0; j < r.length; j++) if (r[j][1] > latMax) latMax = r[j][1];
      if (latMax < -55) return false;                 /* 南极洲整体剔除 */
      if (latSum / r.length < -58) return false;
      if (lonMax - lonMin > 180) return false;
      return true;
    }
    var polys = [];
    topo.objects.land.geometries.forEach(function (g) {
      var push = function (rings) {
        var rr = rings.map(ring);
        var kept = rr.filter(keepRing);
        if (kept.length) polys.push(kept);
      };
      if (g.type === 'MultiPolygon') g.arcs.forEach(push);
      else if (g.type === 'Polygon') push(g.arcs);
    });
    return polys;
  }

  function pathOf(rings) {
    var d = '';
    rings.forEach(function (r) {
      d += r.map(function (p, i) {
        var q = proj(p[0], p[1]);
        return (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1);
      }).join('') + 'Z';
    });
    return d;
  }

  var NS = 'http://www.w3.org/2000/svg';
  function mk(tag, attrs) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function drawLand(polys) {
    var landLayer = mk('g', { fill: '#2f3550', stroke: '#2f3550', 'stroke-width': '0.8' });
    polys.forEach(function (poly) {
      var p = mk('path', { d: pathOf(poly) });
      landLayer.appendChild(p);
    });
    svg.insertBefore(landLayer, svg.firstChild);
  }

  function drawBubbles(geo) {
    var g = document.getElementById('wm-dots');
    while (g.firstChild) g.removeChild(g.firstChild);
    var total = Object.keys(geo).reduce(function (a, k) { return a + geo[k]; }, 0) || 1;
    var items = Object.keys(geo)
      .filter(function (k) { return CENTROID[k] && geo[k] > 0; })
      .map(function (k) { return { k: k, v: geo[k] }; })
      .sort(function (a, b) { return a.v - b.v; });
    var max = Math.max.apply(null, items.map(function (i) { return i.v; })) || 1;

    items.forEach(function (it) {
      var c = CENTROID[it.k];
      var q = proj(c[0], c[1]);
      var r = 1.6 + Math.pow(it.v / max, 0.5) * 16;
      g.appendChild(mk('circle', { cx: q[0], cy: q[1], r: r * 2.1, fill: 'rgba(192,132,252,.12)' }));
      g.appendChild(mk('circle', { cx: q[0], cy: q[1], r: r, fill: 'rgba(168,110,240,.62)',
                                   stroke: 'rgba(255,255,255,.55)', 'stroke-width': '.7' }));
      it.p = q; it.r = r;
    });

    // 前 8 名标注中文名 + 百分比（8 向避让）
    var top = items.slice().sort(function (a, b) { return b.v - a.v; }).slice(0, 8);
    var boxes = [];
    top.forEach(function (it) {
      var label = (NAMES[it.k] || it.k) + ' ' + (it.v / total * 100).toFixed(1) + '%';
      var tw = label.length * 11 + 8, th = 15;
      var cand = [[it.r + 6, -8], [it.r + 6, 6], [-tw - 6, -8], [-tw - 6, 6],
                  [-tw / 2, -it.r - 18], [-tw / 2, it.r + 4], [it.r + 4, -it.r - 16], [-tw - 4, -it.r - 16]];
      var box = null;
      for (var i = 0; i < cand.length; i++) {
        var bx = it.p[0] + cand[i][0], by = it.p[1] + cand[i][1];
        var b = [bx, by, bx + tw, by + th];
        if (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2) continue;
        if (boxes.some(function (o) { return !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]); })) continue;
        box = b; break;
      }
      if (!box) return;
      boxes.push(box);
      g.appendChild(mk('rect', { x: box[0] - 3, y: box[1] - 1, width: tw + 6, height: th + 3,
                                 rx: 4, fill: 'rgba(9,10,15,.72)' }));
      var t = mk('text', { x: box[0], y: box[1] + 12, fill: '#eef1f7', 'font-size': '12' });
      t.textContent = label;
      g.appendChild(t);
    });
  }

  var polysCache = null;
  function renderMap(geo) {
    if (!polysCache) return;
    drawBubbles(geo);
  }

  fetch('/stats/land.json', { cache: 'force-cache' })
    .then(function (r) { return r.json(); })
    .then(function (topo) {
      polysCache = decodeTopo(topo);
      drawLand(polysCache);
      if (window.__wmGeo) renderMap(window.__wmGeo);
    })
    .catch(function () {
      var t = document.createElement('div');
      t.className = 'empty'; t.textContent = '地图底图加载失败';
      svg.parentNode.appendChild(t);
    });

  window.__wmRender = renderMap;
})();
