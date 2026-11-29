/* /stats/map.js · 以「中国标准地图 GS(2016)2948号」为基准的访问气泡叠层
 *
 * 底图不是墨卡托，而是「等差分纬线多圆锥投影」。
 * 这里不做边界绘制（底图自带），只用经验标定的经纬→像素映射叠气泡。
 *
 * 标定方式：从标准地图的经纬网取控制点，拟合
 *   x = cx + (lon/180) * halfW * (1 - kx * (|lat|/90)^2)
 *   y = 分段线性查表( lat )   ← 纬线在图上是弯的，取中央经线上的高度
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
    MG:'马达加斯加', RE:'留尼汪'
  };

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

  /* ── 标定参数（归一化到 0..1，对应底图宽高） ──
     cx：中央经线在底图上的横向位置
     halfW：赤道上 180° 经差对应的半宽
     kx：高纬经线收敛系数
     LAT_TABLE：中央经线上的纬线位置（归一化 y） */
  var CX = 0.500, HALFW = 0.472, KX = 0.62;
  var LAT_TABLE = [
    [ 90, 0.075], [ 75, 0.135], [ 60, 0.200], [ 45, 0.259],
    [ 30, 0.317], [ 15, 0.372], [  0, 0.427],
    [-15, 0.485], [-30, 0.545], [-45, 0.610], [-60, 0.680], [-75, 0.760], [-90, 0.860]
  ];

  function projX(lon, lat) {
    var k = 1 - KX * Math.pow(Math.abs(lat) / 90, 2);
    return CX + (lon / 180) * HALFW * k;
  }
  function projY(lat) {
    var t = LAT_TABLE;
    if (lat >= t[0][0]) return t[0][1];
    for (var i = 0; i < t.length - 1; i++) {
      var a = t[i], b = t[i + 1];
      if (lat <= a[0] && lat >= b[0]) {
        var r = (a[0] - lat) / (a[0] - b[0]);
        return a[1] + (b[1] - a[1]) * r;
      }
    }
    return t[t.length - 1][1];
  }

  var stage = document.getElementById('wm-stage');
  var layer = document.getElementById('wm-dots');
  if (!stage || !layer) return;

  function render(geo) {
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    var codes = Object.keys(geo).filter(function (k) { return CENTROID[k] && geo[k] > 0; });
    var total = codes.reduce(function (a, k) { return a + geo[k]; }, 0) || 1;
    var max = Math.max.apply(null, codes.map(function (k) { return geo[k]; })) || 1;

    var pts = codes.map(function (k) {
      var c = CENTROID[k];
      return { k: k, v: geo[k],
               x: projX(c[0], c[1]) * 100,
               y: projY(c[1]) * 100,
               r: 0.6 + Math.pow(geo[k] / max, 0.5) * 2.6 };   // 直径百分比
    });

    pts.sort(function (a, b) { return a.v - b.v; }).forEach(function (p) {
      var halo = document.createElement('i');
      halo.className = 'wm-halo';
      halo.style.cssText = 'left:' + p.x + '%;top:' + p.y + '%;width:' + (p.r * 2.4) + '%;padding-bottom:' + (p.r * 2.4) + '%';
      layer.appendChild(halo);

      var dot = document.createElement('i');
      dot.className = 'wm-dot';
      dot.style.cssText = 'left:' + p.x + '%;top:' + p.y + '%;width:' + p.r + '%;padding-bottom:' + p.r + '%';
      layer.appendChild(dot);
    });

    // 前 8 名：中文名 + 百分比
    var top = pts.slice().sort(function (a, b) { return b.v - a.v; }).slice(0, 8);
    var placed = [];
    top.forEach(function (p, i) {
      var el = document.createElement('b');
      el.className = 'wm-label';
      el.textContent = (NAMES[p.k] || p.k) + ' ' + (p.v / total * 100).toFixed(1) + '%';
      // 8 个方向依次尝试，避开已放置标签
      var cands = [[-50,-165],[-50,65],[-118,-50],[-118,20],[15,-50],[15,20],[-50,-250],[-50,150]];
      var pick = null;
      for (var c = 0; c < cands.length; c++) {
        var tx = cands[c][0] + (c >= 2 && c <= 5 ? 0 : i * 2), ty = cands[c][1];
        var key = Math.round(p.x * 10) + ':' + tx + ':' + ty;
        var overlap = placed.some(function (o) {
          return Math.abs(o.x - p.x) < 9 && Math.abs(o.ty - ty) < 60;
        });
        if (!overlap) { pick = [tx, ty]; break; }
      }
      if (!pick) pick = cands[i % cands.length];
      el.style.left = p.x + '%';
      el.style.top = p.y + '%';
      el.style.transform = 'translate(' + pick[0] + '%,' + pick[1] + '%)';
      layer.appendChild(el);
      placed.push({ x: p.x, ty: pick[1] });
    });
  }

  window.__wmRender = render;
  if (window.__wmGeo) render(window.__wmGeo);
})();
