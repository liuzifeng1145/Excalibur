#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 /alice/ 子页面（萌百迁移 · WIKI 化）
内容整理自萌娘百科对应条目（CC BY-NC-SA 4.0），由用户本人自行迁移备份。
"""
import pathlib, html, textwrap

SITE = pathlib.Path(__file__).resolve().parents[1] / "docs" / "site"
BASE = "https://zh.moegirl.org.cn/"

SERIES = [
    ("/alice/", "乐团主页", "アリスシャッハと魔法の楽団"),
    ("/alice/maze-no-9/", "Maze No.9", "Arcaea 原创曲"),
    ("/alice/a-little-servant/", "A Little Servant", "Deemo / Deemo II"),
    ("/alice/apocalypse/", "Apocalypse", "Lanota 原创曲"),
    ("/alice/pygmalion/", "皮格马利翁的咒文", "CHUNITHM / maimai"),
    ("/alice/wonder-shaffen/", "创造奇迹的法则", "maimai / CHUNITHM"),
]

PAGES = {
    "maze-no-9": {
        "title": "Maze No.9",
        "jp": "九番目の迷路 · Maze No.9",
        "src": "Maze_No.9",
        "lead": "由アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 Arcaea 的原创曲目。收录于专辑《アリスシャッハと追憶の図書館》，官方专辑《Arcaea Sound Collection: Memories of Light》亦有收录。",
        "sections": [
            ("简介", [
                "《Maze No.9》（九番目の迷路）是由 アリスシャッハと魔法の楽団 的南ゆに feat. 赤川ねね 创作并提供给 Arcaea 的歌曲。",
                "本曲收录于曲师的专辑《アリスシャッハと追憶の図書館》，在官方专辑《Arcaea Sound Collection: Memories of Light》也有收录。",
            ]),
            ("收录情况 · Arcaea", [
                "2018 年 7 月 16 日，本曲收录于 Arcaea 1.7.0 版本，位于该版本更新的主线剧情曲包「Luminous Sky」。",
                "本曲的三个难度谱面定数为 3.0 / 3.5 / 8.9，三难度谱师均是 Toaster（使用小東星马甲）。目前唯一一个 PST 和 PRS 难度相等的歌曲。",
            ]),
            ("Future 难度", [
                "谱面整体不难，需要注意的是歌曲高潮段的蛇。不会玩蛇的认为这是个 9，会玩蛇的认为这是个 7，于是 lowiro 就取平均值了。",
                "来自 Nagiha0798 的理论值手元；双迷宫警告。",
            ]),
            ("收录情况 · Cytus II", [
                "2023 年 6 月 28 日，本曲通过联动收录于 Cytus II 中，位于 Tairitsu 角色曲包内。",
                "CHAOS 难度谱面 TP100 手元 by Stelayuri。",
            ]),
            ("相关梗", [
                "**六指光**：在 Luminous Sky 曲包刚刚上线的时候，本曲曲绘上的光有六个手指——「妈妈我只有五个手指，是不是少了一个啊」，于后续版本更新中修复。",
                "**这蛇怎么就断了呢.jpg**：本曲 Ftr 谱面存在上下波动的蛇，稍不注意就会漏掉一点点导致断连，而你还以为你接上了。事实上如果用手机玩的话，可以一根手指平移过去解决问题；办法就是更正手法以及多练。",
            ]),
        ],
        "links": [
            ("Arcaea 中文维基对本曲目的介绍", "https://wiki.arcaea.cn/index.php/Maze_No.9"),
            ("Fandom 维基对本曲目的介绍（英文）", "https://lowiro.fandom.com/wiki/Maze_No.9"),
        ],
    },
    "a-little-servant": {
        "title": "A Little Servant",
        "jp": "A Little Servant",
        "src": "A_Little_Servant",
        "lead": "由日本乐团 アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 Deemo 的歌曲，收录于《アリスシャッハと追憶の図書館》。",
        "sections": [
            ("简介", [
                "本曲收录于《アリスシャッハと追憶の図書館》。",
                "作词 / 作曲：アリスシャッハと魔法の楽団。",
            ]),
            ("收录情况 · Deemo", [
                "2020 年 6 月 30 日，本曲作为 3.6 版本免费曲包《Shattered Memories 2》后续追加。",
                "Hard LV.7 AC 手元 by 白WhiteFuu。",
            ]),
            ("收录情况 · Deemo II", [
                "2022 年 5 月 11 日，本曲在 1.2.2 版本更新，位于《RMST 01 - The Glimmer of Daybreak》曲包。",
                "Hard LV.7 AC 屏元 by Robo_甲猫。",
            ]),
        ],
        "links": [],
        "note": "歌词部分在萌百原条目中为外链译文（翻译来源：网易云音乐用户 @汻皮木反米唐），因版权原因本站不转载全文，仅保留出处说明。",
    },
    "apocalypse": {
        "title": "Apocalypse",
        "jp": "Apocalypse",
        "src": "Apocalypse(%E7%88%B1%E4%B8%BD%E4%B8%9D%E5%A4%8F%E8%B5%AB%E4%B8%8E%E9%AD%94%E6%B3%95%E4%B9%90%E5%9B%A2)",
        "lead": "由爱丽丝夏赫与魔法乐团创作并演唱的 Lanota 原创曲，在 Lanota 1.5–2.0 版本间为游戏标题画面 BGM。",
        "sections": [
            ("简介", [
                "《Apocalypse》是由 アリスシャッハと魔法の楽団 创作并演唱的 Lanota 原创曲。",
                "在 Lanota 1.5–2.0 版本间为游戏标题画面 BGM。",
            ]),
            ("收录情况 · Lanota", [
                "2017 年 6 月 29 日，本曲作为主线第三章「国家音矿研究所的地道」的第一曲收录于 Lanota。",
                "Master 谱面 Perfect Purified 手元 by 天堂EGHD。",
            ]),
            ("收录情况 · Groove Coaster", [
                "2019 年 8 月 21 日，本曲作为 Lanota 二次联动的交换曲收录于 Groove Coaster 4 Starlight Road，位于「音楽ゲーム」分类。",
                "Hard 谱面确认。",
            ]),
            ("收录情况 · OverRapid", [
                "2020 年 9 月 20 日，本曲作为 Lanota 二次联动的第二曲收录于 OverRapid，位于 Act.2 Sentimentalism 曲包。",
                "6k PRO16 谱面确认。",
            ]),
            ("收录情况 · 阳春白雪", [
                "2020 年 5 月 8 日，本曲作为 Lanota 联动的第一曲收录于阳春白雪，位于 Lanota1 曲包。",
                "宗师谱面 卅 手元 by 天堂EGHD。",
            ]),
            ("收录情况 · WACCA", [
                "2021 年 3 月 11 日，本曲作为 Lanota 联动的第二曲收录于 WACCA，位于「バラエティ」分类。",
                "Expert 难度手元 by つむつむ的雪豹。",
            ]),
            ("收录情况 · Phigros", [
                "2022 年 6 月 10 日，本曲作为 Lanota 联动的第一曲收录于 Phigros，位于 Lanota 精选集。",
                "IN 难度 Phi 手元 by Peter_the_Honey。",
            ]),
            ("收录情况 · Rotaeno", [
                "2024 年 4 月 18 日，本曲在与 Lanota 的联动中收录于 Rotaeno，位于基础歌曲包。",
                "IV 难度 AP+ 录屏 by AddY丨Cetthy。",
            ]),
        ],
        "links": [],
        "note": "歌词译文来源：网易云音乐用户 @H1torie；因版权原因本站不转载全文。",
    },
    "pygmalion": {
        "title": "皮格马利翁的咒文",
        "jp": "ピュグマリオンの呪文",
        "src": "%E7%9A%AE%E6%A0%BC%E9%A9%AC%E5%88%A9%E7%BF%81%E7%9A%84%E5%92%92%E6%96%87",
        "lead": "由 アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 CHUNITHM 的歌曲，收录于官方专辑《CHUNITHM NEW ORIGINAL SOUND TRACK》。",
        "sections": [
            ("简介", [
                "《ピュグマリオンの呪文》是由 アリスシャッハと魔法の楽団 南ゆに feat. 赤川ねね 创作并提供给 CHUNITHM 的歌曲。",
                "本曲收录于官方专辑《CHUNITHM NEW ORIGINAL SOUND TRACK》。",
            ]),
            ("收录情况 · CHUNITHM", [
                "2022 年 7 月 7 日，在 CHUNITHM NEW 版本作为 NEW ep.I - Side.A 课题曲解锁；国际服在 2023 年 3 月 23 日解禁，国服在 2024 年 3 月 1 日解禁，位于《ORIGINAL》。",
                "MASTER LV.14 AJ 手元 by Naira-ナイラ。",
            ]),
            ("收录情况 · maimai", [
                "2023 年 1 月 20 日，在 maimai でらっくす FESTiVAL 版本解禁；国际服在 2023 年 3 月 23 日解禁，国服在 2024 年 3 月 1 日解禁，位于《ONGEKI & CHUNITHM》。",
                "MASTER LV.13+ AP 手元 by 神のiuu。",
            ]),
        ],
        "links": [],
        "note": "萌百原条目歌词部分标注「暂无」，本站同样留空。",
    },
    "wonder-shaffen": {
        "title": "创造奇迹的法则",
        "jp": "ワンダーシャッフェンの法則",
        "src": "%E5%88%9B%E9%80%A0%E5%A5%87%E8%BF%B9%E7%9A%84%E6%B3%95%E5%88%99",
        "lead": "由 アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 maimai 的歌曲，收录于官方专辑《maimai でらっくす ベストアルバム ちほー》。",
        "sections": [
            ("简介", [
                "《ワンダーシャッフェンの法則》是由 アリスシャッハと魔法の楽団 南ゆに feat. 赤川ねね 创作并提供给 maimai 的歌曲。",
                "本曲收录于官方专辑《maimai でらっくす ベストアルバム ちほー》。",
            ]),
            ("收录情况 · maimai", [
                "2021 年 1 月 19 日，在 maimai でらっくす Splash 版本中只要在天界 3 区域总距离达到 84KM 即可解锁；国际服在 2021 年 6 月 17 日解禁，国服在 2022 年 4 月 8 日解禁，位于《maimai》。",
                "MASTER LV.14 AP 手元 by SOMAKU。",
            ]),
            ("收录情况 · CHUNITHM", [
                "2023 年 11 月 22 日随着 CHUNITHM SUN PLUS 版本更新，作为 maimai でらっくす MAP 9 区域解锁曲目；国际服在 2024 年 1 月 17 日解禁，国服在 2025 年 1 月 16 日解禁，位于《ゲキマイ》。",
                "MASTER LV.14 AJ 手元 by 困锁Lockeder。",
            ]),
        ],
        "links": [],
        "note": "萌百原条目歌词部分仅注明版权说明，本站不转载全文。",
    },
}

PAGE_TMPL = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · 爱丽丝夏赫与魔法乐团</title>
<meta name="description" content="{lead_short}">
<link rel="canonical" href="https://www.liuzifeng.top{alice_path}">
<link rel="stylesheet" href="/alice/wiki.css">
<link rel="preload" href="/fonts/HarmonyOS-Sans-SC-Regular.woff2" as="font" type="font/woff2" crossorigin>
<style id="harmony-font">
@font-face{{font-family:"HarmonyOS Sans SC";src:url('/fonts/HarmonyOS-Sans-SC-Regular.woff2') format('woff2');font-weight:400;font-display:swap}}
@font-face{{font-family:"HarmonyOS Sans SC";src:url('/fonts/HarmonyOS-Sans-SC-Medium.woff2') format('woff2');font-weight:500;font-display:swap}}
@font-face{{font-family:"HarmonyOS Sans SC";src:url('/fonts/HarmonyOS-Sans-SC-Bold.woff2') format('woff2');font-weight:700;font-display:swap}}
</style>
<style id="page-transition">
  @view-transition{{ navigation:auto }}
  ::view-transition-old(root){{ animation:pt-out 1s cubic-bezier(.4,0,.2,1) both }}
  ::view-transition-new(root){{ animation:pt-in  1s cubic-bezier(.22,.61,.36,1) both }}
  @keyframes pt-out{{ to{{ opacity:0; transform:scale(.992); filter:blur(2px) }} }}
  @keyframes pt-in {{ from{{ opacity:0; transform:scale(1.006); filter:blur(2px) }} }}
</style>
</head>
<body>
{navbox}
<div class="wrap">
  <header class="whead">
    <div class="crumb"><a href="/">主官网</a> › <a href="/alice/">爱丽丝夏赫与魔法乐团</a> › <span>{title}</span></div>
  </header>

  <h1>{title}</h1>
  <div class="jp">{jp}</div>
  <p class="lead">{lead}</p>
  {note}
{toc}
  <article>
{body}
  </article>

  {refs}
  <footer>
    正文迁移自萌娘百科 <a href="{src_url}" target="_blank" rel="noopener">《{title}》</a>（原编写者见该页历史），
    依 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a> 使用并整理；本页同样以该协议提供。<br>
    因原账号已注销，自行迁移备份，非官方站点。歌曲名称、曲绘与音频版权归 アリスシャッハと魔法の楽団 / 各游戏发行商所有。
  </footer>
</div>
<script id="lg-spy">
(function(){{
  var toc=document.getElementById('lg-toc'); if(!toc) return;
  var links=[].slice.call(toc.querySelectorAll('a'));
  var heads=links.map(function(a){{return document.getElementById(a.getAttribute('href').slice(1));}});
  links.forEach(function(a){{
    a.addEventListener('click',function(e){{
      e.preventDefault();
      var h=document.getElementById(a.getAttribute('href').slice(1)); if(!h) return;
      window.scrollTo({{top:h.getBoundingClientRect().top+window.scrollY-24,behavior:'smooth'}});
      history.replaceState(null,'',a.getAttribute('href'));
    }});
  }});
  var t=false;
  function spy(){{ t=false; var y=window.scrollY+130,cur=0;
    heads.forEach(function(h,i){{ if(h&&h.offsetTop<=y)cur=i; }});
    links.forEach(function(a,i){{ a.classList.toggle('on',i===cur); }}); }}
  addEventListener('scroll',function(){{ if(!t){{t=true;requestAnimationFrame(spy);}} }},{{passive:true}});
  spy();
}})();
</script>
</body></html>
"""

def navbox(active_path):
    items = []
    for path, name, sub in SERIES:
        cur = ' class="cur"' if path == active_path else ""
        items.append(f'<a href="{path}"{cur}><b>{name}</b><span>{sub}</span></a>')
    return (
        '<nav class="navbox" aria-label="系列作品">\n'
        '  <div class="nb-t">系列作品 · アリスシャッハと魔法の楽団</div>\n  '
        + "\n  ".join(items) + "\n</nav>"
    )

def build(key, data):
    alice_path = f"/alice/{key}/"
    body_parts, toc_items = [], []
    for i, (h2, paras) in enumerate(data["sections"], 1):
        sid = f"s{i}"
        toc_items.append(f'    <a href="#{sid}">{h2}</a>')
        body_parts.append(f'  <h2 id="{sid}">{h2}</h2>')
        for p in paras:
            if p.startswith("**"):
                # 粗体小标题 + 说明
                name, rest = p[2:].split("**", 1)
                body_parts.append(f'  <div class="card"><b>{name}</b>{rest}</div>')
            else:
                body_parts.append(f"  <p>{p}</p>")
    if data.get("links"):
        toc_items.append('    <a href="#links">外部链接</a>')
        body_parts.append('  <h2 id="links">外部链接</h2>\n  <ul>')
        for name, url in data["links"]:
            body_parts.append(f'    <li><a href="{url}" target="_blank" rel="noopener">{name}</a></li>')
        body_parts.append("  </ul>")

    refs = ['  <section class="refs"><h2 id="refs">引用资料</h2><ol>']
    refs.append(f'    <li>萌娘百科：<a href="{BASE}{data["src"]}" target="_blank" rel="noopener">{data["title"]}</a>（2026-11 抓取存档，CC BY-NC-SA 4.0）</li>')
    for name, url in data.get("links", []):
        refs.append(f'    <li>{name}：<a href="{url}" target="_blank" rel="noopener">{url}</a></li>')
    refs.append('    <li>游戏内定数、谱师与手元信息均来自萌百原条目所引用的游戏内数据与玩家录像。</li>')
    refs.append("  </ol></section>")

    toc = '  <aside id="lg-toc" aria-label="本页目录">\n    <div class="t">目录</div>\n' + "\n".join(toc_items) + "\n  </aside>"
    note = f'  <div class="note">{data["note"]}</div>' if data.get("note") else ""

    return PAGE_TMPL.format(
        title=data["title"], jp=data["jp"], lead=data["lead"],
        lead_short=html.escape(data["lead"][:80]),
        alice_path=alice_path, navbox=navbox(alice_path),
        note=note, toc=toc, body="\n".join(body_parts), refs="\n".join(refs),
        src_url=BASE + data["src"],
    )

for key, data in PAGES.items():
    d = SITE / "alice" / key
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(build(key, data), encoding="utf-8")
    print("生成:", f"/alice/{key}/")
