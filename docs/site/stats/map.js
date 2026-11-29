/* /stats/map.js · 在标准地图 GS(2016)2948号 上叠加访问气泡
 *
 * 标定依据（来自底图上标注的中国/日本/美国锚点，反解线性映射）：
 *   120°E → x 39.2%     138°E → x 42.1%     150°W → x 57.4%   98°W → x 66.8%
 *   → 经度比例 ≈ 0.19 %/°，中央经线取 120°E，跨 180° 时环绕
 *   36°N → y 37.5%      64°N → y 24.0%       0°   → y 54.9%
 *   → 纬度比例 ≈ 0.482 %/°
 */
(function () {
  'use strict';

  var NAMES = {"CN":"China (incl. Hong Kong, Macao & Taiwan)","HK":"Hong Kong SAR (China)","TW":"Taiwan (China)","MO":"Macao SAR (China)","US":"United States","CA":"Canada","MX":"Mexico","BR":"Brazil","AR":"Argentina","CL":"Chile","PE":"Peru","CO":"Colombia","VE":"Venezuela","UY":"Uruguay","PY":"Paraguay","BO":"Bolivia","EC":"Ecuador","CU":"Cuba","CR":"Costa Rica","PA":"Panama","GT":"Guatemala","DO":"Dominican Republic","PR":"Puerto Rico","JM":"Jamaica","GB":"United Kingdom","IE":"Ireland","FR":"France","DE":"Germany","NL":"Netherlands","BE":"Belgium","LU":"Luxembourg","CH":"Switzerland","AT":"Austria","IT":"Italy","ES":"Spain","PT":"Portugal","PL":"Poland","CZ":"Czechia","SK":"Slovakia","HU":"Hungary","RO":"Romania","BG":"Bulgaria","GR":"Greece","HR":"Croatia","SI":"Slovenia","RS":"Serbia","BA":"Bosnia and Herzegovina","ME":"Montenegro","MK":"North Macedonia","AL":"Albania","MD":"Moldova","UA":"Ukraine","BY":"Belarus","LT":"Lithuania","LV":"Latvia","EE":"Estonia","FI":"Finland","SE":"Sweden","NO":"Norway","DK":"Denmark","IS":"Iceland","RU":"Russia","TR":"Türkiye","CY":"Cyprus","MT":"Malta","JP":"Japan","KR":"Republic of Korea","IN":"India","PK":"Pakistan","BD":"Bangladesh","NP":"Nepal","LK":"Sri Lanka","SG":"Singapore","MY":"Malaysia","TH":"Thailand","VN":"Viet Nam","ID":"Indonesia","PH":"Philippines","MM":"Myanmar","KH":"Cambodia","LA":"Lao PDR","AU":"Australia","NZ":"New Zealand","FJ":"Fiji","PG":"Papua New Guinea","KZ":"Kazakhstan","UZ":"Uzbekistan","AZ":"Azerbaijan","GE":"Georgia","AM":"Armenia","AF":"Afghanistan","IR":"Iran","IQ":"Iraq","SA":"Saudi Arabia","AE":"United Arab Emirates","QA":"Qatar","KW":"Kuwait","BH":"Bahrain","OM":"Oman","IL":"Israel","JO":"Jordan","LB":"Lebanon","SY":"Syria","EG":"Egypt","LY":"Libya","TN":"Tunisia","DZ":"Algeria","MA":"Morocco","SD":"Sudan","ET":"Ethiopia","KE":"Kenya","TZ":"Tanzania","UG":"Uganda","NG":"Nigeria","GH":"Ghana","CI":"Côte d Ivoire","SN":"Senegal","CM":"Cameroon","ZA":"South Africa","NA":"Namibia","BW":"Botswana","ZW":"Zimbabwe","ZM":"Zambia","MZ":"Mozambique","AO":"Angola","MG":"Madagascar","MU":"Mauritius","RE":"Réunion","MR":"Mauritania","ML":"Mali","NE":"Niger","TD":"Chad"};

  var CENTROID = {
    CN:[106,34],US:[-98,39],HK:[114.2,22.3],BE:[4.5,50.5],NL:[5.3,52.1],TW:[121,23.7],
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

  /* 个别国家微调（百分比坐标），用于锚点拟合后的残余误差修正 */
  var NUDGE = {
    US:[-1.5, 1.2],   /* 美国含阿拉斯加，取本土位置略修正 */
    JP:[0.4, 0.6],
    KR:[-0.4, 0.8],
    TW:[0.3, 0.5],
    HK:[0.2, 0.8]
  };

  function wrap180(d) {
    d = ((d + 180) % 360 + 360) % 360 - 180;
    return d;
  }

  /* 经纬 → 百分比坐标（标定所得） */
  var X0 = 39.2, LON0 = 120, SX = 0.190;
  var Y0 = 54.9, SY = 0.482;
  function project(lon, lat) {
    var x = X0 + wrap180(lon - LON0) * SX;
    var y = Y0 - lat * SY;
    return [x, y];
  }

  var layer = document.getElementById('wm-dots');
  if (!layer) return;

  /* 中国 + 香港 + 澳门 + 台湾 合并为一个统计单元 */
  function mergeCN(geo) {
    var out = {}, cn = 0;
    Object.keys(geo).forEach(function (k) {
      if (k === 'CN' || k === 'HK' || k === 'TW' || k === 'MO') { cn += geo[k]; }
      else { out[k] = geo[k]; }
    });
    if (cn > 0) { out['CN'] = cn; }
    return out;
  }

  function render(raw) {
    var geo = mergeCN(raw);
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    var codes = Object.keys(geo).filter(function (k) { return CENTROID[k] && geo[k] > 0; });
    if (!codes.length) return;
    var total = codes.reduce(function (a, k) { return a + geo[k]; }, 0) || 1;
    var max = Math.max.apply(null, codes.map(function (k) { return geo[k]; })) || 1;

    var pts = codes.map(function (k) {
      var c = CENTROID[k], p = project(c[0], c[1]), n = NUDGE[k] || [0, 0];
      return { k: k, v: geo[k], x: p[0] + n[0], y: p[1] + n[1],
               r: 0.55 + Math.pow(geo[k] / max, 0.5) * 2.2 };
    });

    pts.slice().sort(function (a, b) { return a.v - b.v; }).forEach(function (p) {
      var halo = document.createElement('i');
      halo.className = 'wm-halo';
      halo.style.cssText = 'left:' + p.x + '%;top:' + p.y + '%;width:' + (p.r * 2.4) + '%;padding-bottom:' + (p.r * 2.4) + '%';
      layer.appendChild(halo);
      var dot = document.createElement('i');
      dot.className = 'wm-dot';
      dot.style.cssText = 'left:' + p.x + '%;top:' + p.y + '%;width:' + p.r + '%;padding-bottom:' + p.r + '%';
      layer.appendChild(dot);
    });

    var top = pts.slice().sort(function (a, b) { return b.v - a.v; }).slice(0, 8);
    var placed = [];
    top.forEach(function (p, i) {
      var el = document.createElement('b');
      el.className = 'wm-label';
      var nm = NAMES[p.k] || p.k;
      el.textContent = nm + ' ' + (p.v / total * 100).toFixed(1) + '%';
      var cands = [[-50, -170], [-50, 75], [-118, -55], [18, -55], [18, 35], [-50, -260], [-50, 165], [-130, 20]];
      var pick = cands[i % cands.length];
      for (var c = 0; c < cands.length; c++) {
        var tx = cands[c][0], ty = cands[c][1];
        var clash = placed.some(function (o) {
          return Math.abs(o.x - p.x) < 7.5 && Math.abs(o.ty - ty) < 52;
        });
        if (!clash) { pick = [tx, ty]; break; }
      }
      el.style.left = p.x + '%';
      el.style.top = p.y + '%';
      el.style.transform = 'translate(' + pick[0] + '%,' + pick[1] + '%)';
      layer.appendChild(el);
      placed.push({ x: p.x, ty: pick[1] });
    });
  }

  window.__wmRender = render;
  if (window.__wmGeo) render(window.__wmGeo);
  // 数据可能晚到：轮询等待并自动渲染
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    if (window.__wmGeo) { render(window.__wmGeo); clearInterval(timer); }
    else if (tries > 40) clearInterval(timer);
  }, 500);
})();
