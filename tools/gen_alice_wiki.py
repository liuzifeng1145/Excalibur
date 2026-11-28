#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 /alice/ WIKI（互动模板版）
数据整理自萌娘百科对应条目（CC BY-NC-SA 4.0），本人自行迁移备份。
"""
import pathlib, html, json

ROOT = pathlib.Path(__file__).resolve().parents[1]
SITE = ROOT / "docs" / "site"
ALICE = SITE / "alice"
BASE = "https://zh.moegirl.org.cn/"

# ── 系列条目数据 ────────────────────────────────────────────────
SERIES = [
    ("/alice/", "乐团主页", "团体", "アリスシャッハと魔法の楽団"),
    ("/alice/maze-no-9/", "Maze No.9", "曲目", "Arcaea 原创曲"),
    ("/alice/a-little-servant/", "A Little Servant", "曲目", "Deemo / Deemo II"),
    ("/alice/apocalypse/", "Apocalypse", "曲目", "Lanota 原创曲"),
    ("/alice/pygmalion/", "皮格马利翁的咒文", "曲目", "CHUNITHM / maimai"),
    ("/alice/wonder-shaffen/", "创造奇迹的法则", "曲目", "maimai / CHUNITHM"),
]

SONGS = {
    "maze-no-9": {
        "title": "Maze No.9", "jp": "九番目の迷路", "src": "Maze_No.9", "img": "/images/alice/maze-no-9.svg",
        "cat": "曲目",
        "ib": [
            ("曲名", "Maze No.9（九番目の迷路）"),
            ("作曲", "南ゆに"),
            ("演唱", "赤川ねね"),
            ("社团", "アリスシャッハと魔法の楽団"),
            ("首发平台", "Arcaea（2018-07-16，v1.7.0）"),
            ("所属曲包", "Luminous Sky"),
            ("收录专辑", "《アリスシャッハと追憶の図書館》<br>《Arcaea Sound Collection: Memories of Light》"),
        ],
        "diff": [
            ("Arcaea · PST", "3.0", "Toaster"),
            ("Arcaea · PRS", "3.5", "Toaster"),
            ("Arcaea · FTR", "8.9", "Toaster"),
            ("Cytus II · CHAOS", "—", "—"),
        ],
        "lead": "由アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 Arcaea 的原创曲目，收录于专辑《アリスシャッハと追憶の図書館》。",
        "sections": [
            ("简介", ["《Maze No.9》（九番目の迷路）是由 アリスシャッハと魔法の楽団 的南ゆに feat. 赤川ねね 创作并提供给 Arcaea 的歌曲。",
                      "本曲收录于曲师的专辑《アリスシャッハと追憶の図書館》，在官方专辑《Arcaea Sound Collection: Memories of Light》也有收录。"]),
            ("收录情况", ["2018 年 7 月 16 日收录于 Arcaea 1.7.0，位于主线剧情曲包「Luminous Sky」。",
                          "2023 年 6 月 28 日通过联动收录于 Cytus II，位于 Tairitsu 角色曲包内。"]),
            ("难度与谱面", ["三难度谱面定数 3.0 / 3.5 / 8.9，谱师均为 Toaster（使用小東星马甲）。",
                           "本曲是目前唯一一个 PST 与 PRS 难度相等的歌曲。",
                           "Future 谱面整体不难，需要注意的是高潮段的蛇：不会玩蛇的认为这是个 9，会玩蛇的认为这是个 7，于是 lowiro 就取平均值了。"]),
            ("相关梗", ["**六指光**：Luminous Sky 曲包刚上线时，本曲曲绘上的光有六个手指——「妈妈我只有五个手指，是不是少了一个啊」，于后续版本更新中修复。",
                       "**这蛇怎么就断了呢.jpg**：Ftr 谱面存在上下波动的蛇，稍不注意就会漏掉一点点导致断连，而你还以为你接上了。用手机玩可以一根手指平移过去解决，办法就是更正手法以及多练。"]),
        ],
        "links": [("Arcaea 中文维基", "https://wiki.arcaea.cn/index.php/Maze_No.9"),
                  ("Fandom（英文）", "https://lowiro.fandom.com/wiki/Maze_No.9")],
    },
    "a-little-servant": {
        "title": "A Little Servant", "jp": "A Little Servant", "src": "A_Little_Servant", "cat": "曲目", "img": "/images/alice/a-little-servant.svg",
        "ib": [
            ("曲名", "A Little Servant"),
            ("作曲 / 作词", "アリスシャッハと魔法の楽団"),
            ("演唱", "赤川ねね"),
            ("首发平台", "Deemo（2020-06-30，v3.6 后续追加）"),
            ("所属曲包", "Shattered Memories 2 / RMST 01"),
            ("收录专辑", "《アリスシャッハと追憶の図書館》"),
        ],
        "diff": [
            ("Deemo · Hard", "LV.7", "白WhiteFuu（AC）"),
            ("Deemo II · Hard", "LV.7", "Robo_甲猫（AC 屏元）"),
        ],
        "lead": "由 アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 Deemo 的歌曲。",
        "sections": [
            ("简介", ["本曲收录于《アリスシャッハと追憶の図書館》，作词 / 作曲均为 アリスシャッハと魔法の楽団。"]),
            ("收录情况", ["2020 年 6 月 30 日，作为 Deemo 3.6 版本免费曲包《Shattered Memories 2》后续追加。",
                          "2022 年 5 月 11 日，在 Deemo II 1.2.2 版本更新，位于《RMST 01 - The Glimmer of Daybreak》曲包。"]),
        ],
        "note": "歌词译文来源：网易云音乐用户 @汻皮木反米唐；因版权原因本站不转载全文。",
        "links": [],
    },
    "apocalypse": {
        "title": "Apocalypse", "jp": "Apocalypse", "src": "Apocalypse(%E7%88%B1%E4%B8%BD%E4%B8%9D%E5%A4%8F%E8%B5%AB%E4%B8%8E%E9%AD%94%E6%B3%95%E4%B9%90%E5%9B%A2)", "cat": "曲目", "img": "/images/alice/apocalypse.svg",
        "ib": [
            ("曲名", "Apocalypse"),
            ("作曲 / 作词", "アリスシャッハと魔法の楽団"),
            ("首发平台", "Lanota（2017-06-29）"),
            ("特殊用途", "Lanota 1.5–2.0 版本标题画面 BGM"),
            ("联动收录", "Groove Coaster / OverRapid / 阳春白雪 / WACCA / Phigros / Rotaeno"),
        ],
        "diff": [
            ("Lanota · Master", "—", "天堂EGHD（PP）"),
            ("Groove Coaster · Hard", "—", "—"),
            ("OverRapid · 6k PRO", "16", "—"),
            ("阳春白雪 · 宗师", "卅", "天堂EGHD"),
            ("WACCA · Expert", "—", "つむつむ的雪豹"),
            ("Phigros · IN", "Phi", "Peter_the_Honey"),
            ("Rotaeno · IV", "—", "AddY丨Cetthy（AP+）"),
        ],
        "lead": "由爱丽丝夏赫与魔法乐团创作并演唱的 Lanota 原创曲，在 1.5–2.0 版本间为游戏标题画面 BGM。",
        "sections": [
            ("简介", ["《Apocalypse》是由 アリスシャッハと魔法の楽団 创作并演唱的 Lanota 原创曲，在 Lanota 1.5–2.0 版本间为标题画面 BGM。"]),
            ("收录情况", ["2017 年 6 月 29 日，作为主线第三章「国家音矿研究所的地道」第一曲收录于 Lanota。",
                          "2019 年 8 月 21 日，作为 Lanota 二次联动的交换曲收录于 Groove Coaster 4 Starlight Road（「音楽ゲーム」分类）。",
                          "2020 年 9 月 20 日，作为 Laonota 二次联动第二曲收录于 OverRapid（Act.2 Sentimentalism 曲包）。",
                          "2020 年 5 月 8 日，作为 Lanota 联动第一曲收录于阳春白雪（Lanota1 曲包）。",
                          "2021 年 3 月 11 日，作为 Lanota 联动第二曲收录于 WACCA（「バラエティ」分类）。",
                          "2022 年 6 月 10 日，作为 Lanota 联动第一曲收录于 Phigros（Lanota 精选集）。",
                          "2024 年 4 月 18 日，在与 Lanota 的联动中收录于 Rotaeno（基础歌曲包）。"]),
        ],
        "note": "歌词译文来源：网易云音乐用户 @H1torie；因版权原因本站不转载全文。",
        "links": [],
    },
    "pygmalion": {
        "title": "皮格马利翁的咒文", "jp": "ピュグマリオンの呪文", "src": "%E7%9A%AE%E6%A0%BC%E9%A9%AC%E5%88%A9%E7%BF%81%E7%9A%84%E5%92%92%E6%96%87", "cat": "曲目", "img": "/images/alice/pygmalion.svg",
        "ib": [
            ("曲名", "ピュグマリオンの呪文（皮格马利翁的咒文）"),
            ("作曲", "南ゆに"),
            ("演唱", "赤川ねね"),
            ("首发平台", "CHUNITHM（2022-07-07，NEW）"),
            ("配套收录", "maimai でらっくす FESTiVAL（2023-01-20）"),
            ("收录专辑", "《CHUNITHM NEW ORIGINAL SOUND TRACK》"),
        ],
        "diff": [
            ("CHUNITHM · MASTER", "14", "Naira-ナイラ（AJ）"),
            ("maimai · MASTER", "13+", "神のiuu（AP）"),
        ],
        "lead": "由 アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 CHUNITHM 的歌曲。",
        "sections": [
            ("简介", ["《ピュグマリオンの呪文》由 アリスシャッハと魔法の楽団 的南ゆに feat. 赤川ねね 创作，收录于官方专辑《CHUNITHM NEW ORIGINAL SOUND TRACK》。"]),
            ("收录情况", ["2022 年 7 月 7 日，在 CHUNITHM NEW 版本作为 NEW ep.I - Side.A 课题曲解锁；国际服 2023-03-23 解禁，国服 2024-03-01 解禁，位于《ORIGINAL》。",
                          "2023 年 1 月 20 日，在 maimai でらっくす FESTiVAL 版本解禁；国际服 2023-03-23 解禁，国服 2024-03-01 解禁，位于《ONGEKI & CHUNITHM》。"]),
        ],
        "note": "萌百原条目歌词部分标注「暂无」，本站同样留空。",
        "links": [],
    },
    "wonder-shaffen": {
        "title": "创造奇迹的法则", "jp": "ワンダーシャッフェンの法則", "src": "%E5%88%9B%E9%80%A0%E5%A5%87%E8%BF%B9%E7%9A%84%E6%B3%95%E5%88%99", "cat": "曲目", "img": "/images/alice/wonder-shaffen.svg",
        "ib": [
            ("曲名", "ワンダーシャッフェンの法則（创造奇迹的法则）"),
            ("作曲", "南ゆに"),
            ("演唱", "赤川ねね"),
            ("首发平台", "maimai でらっくす Splash（2021-01-19）"),
            ("配套收录", "CHUNITHM SUN PLUS（2023-11-22）"),
            ("收录专辑", "《maimai でらっくす ベストアルバム ちほー》"),
        ],
        "diff": [
            ("maimai · MASTER", "14", "SOMAKU（AP）"),
            ("CHUNITHM · MASTER", "14", "困锁Lockeder（AJ）"),
        ],
        "lead": "由 アリスシャッハと魔法の楽団（南ゆに feat. 赤川ねね）创作并提供给 maimai 的歌曲。",
        "sections": [
            ("简介", ["《ワンダーシャッフェンの法則》由 アリスシャッハと魔法の楽団 的南ゆに feat. 赤川ねね 创作，收录于官方专辑《maimai でらっくす ベストアルバム ちほー》。"]),
            ("收录情况", ["2021 年 1 月 19 日，在 maimai でらっくす Splash 中，只要在天界 3 区域总距离达到 84KM 即可解锁；国际服 2021-06-17 解禁，国服 2022-04-08 解禁。",
                          "2023 年 11 月 22 日随 CHUNITHM SUN PLUS 更新，作为 maimai でらっくす MAP 9 区域解锁曲目；国际服 2024-01-17 解禁，国服 2025-01-16 解禁，位于《ゲキマイ》。"]),
        ],
        "note": "萌百原条目歌词部分仅注明版权说明，本站不转载全文。",
        "links": [],
    },
}

TEAM = {
    "title": "爱丽丝夏赫与魔法乐团", "jp": "アリスシャッハと魔法の楽団 · Alice Schach and the Magic Orchestra",
    "src": "%E7%88%B1%E4%B8%BD%E4%B8%9D%E5%A4%8F%E8%B5%AB%E4%B8%8E%E9%AD%94%E6%B3%95%E4%B9%90%E5%9B%A2", "cat": "团体", "img": "/images/alice/team.svg",
    "ib": [
        ("团体名", "アリスシャッハと魔法の楽団"),
        ("中文名", "爱丽丝夏赫与魔法乐团"),
        ("成员", "赤川ねね（作词 / 演唱）<br>南ゆに（作曲 / 编曲）"),
        ("所属", "Saihate Records"),
        ("活动期", "2012 年 – 2024 年（前身 Lost in the Fog / tokyo babel）"),
        ("使用语言", "原创架空语 Alician（アリシアン）"),
    ],
    "lead": "日本的音乐社团。所有歌曲以原创架空语言「Alician（アリシアン）」演唱（另含四首纯音乐），曲目曾以童话风小调为主，现风格转向猎奇黑暗。所属公司为 Saihate Records，是该社继 Mili、chiepomme 之后推出的第三个乐团。",
    "sections": [
        ("乐团历史", [
            "**2012–2014 · Lost in the Fog**：南ゆに、赤川ねね与三位乐手组成 Lost in the Fog，首张专辑《The Grave Of Einzvach》梦幻颓废，能找到 Alice Schach 的准日耳曼／维多利亚风格根源。此后只发行一张专辑与 EP《Angst》，2013–2014 年左右停止活动。",
            "**2014–2016 · tokyo babel**：以 tokyo babel（前期叫 Babel）名义活动。Yuni 首次进入节奏游戏——将 Luna hare et cetera 等曲发行到 pop'n music，还为《杀戮天使》《尚贤之月》创作 BGM。2016 年首张全长专辑《Sputnik Sunrise》发布后停止活动。",
            "**2017–2024 · アリスシャッハと魔法の楽団**：以人物爱丽丝夏赫（Alice Schach）的冒险为主题，使用自创爱丽丝语写词。随着《NEW GAME》发表转向「黑魔法」风格，架空语吟唱变为咒语般狂病；角色设计变更，部分粉丝有负面意见。2022 年停用 X 账号，2024-11-14 发布《EAT YOU UP》后 YouTube 无限期停更。",
        ]),
        ("主要成员", [
            "**赤川ねね**：2012 年开始活动，曾在 t+pazolite 曲目中担任 vocal，现负责爱丽丝语创作、作词与演唱。",
            "**南ゆに**：2009 年 4 月开始活动，以 Yuni-P 名义制作 Vocaloid 音乐，也是 Diverse System 供稿人；作品被 Arcaea、Deemo、maimai、CHUNITHM 等收录。",
        ]),
        ("曲风转变的原因", [
            "小组中两位插画师 ARiKEM 与 Chikuwamiel 在 2018 年 5 月离开，主要原因是小组活动越来越侧重音乐。乐团相应地决定改变 Alice Schach 的设计——之前的设计是插画师们的版权作品，乐团觉得他们离开后继续使用不太好。",
        ]),
    ],
    "note": None, "links": [],
}

ALBUMS = [
    ("Lost in the Fog", "The Grave Of Einzvach／アインズヴァッハの墓", "2013-03-25", "首张专辑"),
    ("Lost in the Fog", "Angst", "2013-11-02", "最后一张专辑（EP）"),
    ("tokyo babel", "Babel Demo World.1", "2014-12-30", "早期两张之一，3 首"),
    ("tokyo babel", "水银のリクタ", "2014-12-30", "早期两张之一，3 首"),
    ("tokyo babel", "幻燈蟲", "2015-08-30", "第三张，10 首"),
    ("tokyo babel", "Sputnik Sunrise", "2016-10-30", "最后一张，10 首"),
    ("アリスシャッハ", "Alice Schach and the Magic Orchestra", "2014-08-22", "出道前早期专辑，3 首"),
    ("アリスシャッハ", "アリスシャッハと氷の世界樹", "2017-09-06", "出道后首张，12 首（封面曾更换）"),
    ("アリスシャッハ", "アリスシャッハと追憶の図書館", "2018-11-21", "第二张，13 首"),
    ("アリスシャッハ", "SCHACH", "2021-10-01", "最后一张，11 首；风格差异较大"),
]


# ── 站外引用资料（所有页面共用） ────────────────────────────────
EXTRA_REFS = [
    ("Lost in the Fog · Bandcamp（前身时期作品）", "https://lostinthefog.bandcamp.com/"),
    ("bilibili 视频（BV1mx411J7uB）", "https://www.bilibili.com/video/BV1mx411J7uB"),
    ("YouTube 官方频道", "https://www.youtube.com/channel/UC-Tgzhfl_-F383X76kklrWg"),
    ("YouTube 官方频道 @alice-orchestra", "https://www.youtube.com/@alice-orchestra"),
    ("Discogs · アリスシャッハと魔法の楽団", "https://www.discogs.com/artist/7604845-%E3%82%A2%E3%83%AA%E3%82%B9%E3%82%B7%E3%83%A3%E3%83%83%E3%83%8F%E3%81%A8%E9%AD%94%E6%B3%95%E3%81%AE%E6%A5%BD%E5%9B%A3"),
    ("X @inonote 相关推文（2022-12-08）", "https://x.com/inonote/status/1600877516172177409"),
]

# ── 模板片段 ────────────────────────────────────────────────────
def sidebar(active):
    rows = ['<div class="sb-h">条目</div>']
    for path, name, cat, sub in SERIES:
        cur = ' class="cur"' if path == active else ''
        rows.append(f'<a href="{path}"{cur}>{name}</a>')
    rows.append('<div class="sb-h sb-grp">分类</div>')
    for c in ["团体", "曲目", "专辑"]:
        rows.append(f'<a href="/alice/#cat-{c}">{c}</a>')
    rows.append('<div class="sb-h sb-grp">参与</div>')
    rows.append('<a href="/alice/edit/">提案编辑（需署名）</a>')
    rows.append('<div class="sb-h sb-grp">其他</div>')
    rows.append('<a href="/">主官网</a>')
    rows.append('<a href="/manosaba/">死局档案</a>')
    rows.append('<a href="/changelog/">更新记录</a>')
    return '<aside class="sidebar">\n' + "\n".join(rows) + "\n</aside>"

def topbar():
    return '''<div class="topbar">
  <img class="wikilogo" src="/images/app-icon.png" alt="">
  <div><b>爱丽丝夏赫与魔法乐团 Wiki</b> <span class="sb-tag">ARCHIVE</span></div>
  <nav><a href="/alice/">首页</a><a href="/alice/maze-no-9/">曲目</a><a href="/alice/#cat-专辑">专辑</a><a href="/">主官网</a></nav>
</div>'''

def infobox(data):
    rows = "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in data["ib"])
    img = data.get("img", "")
    attrs = f' data-title="{data["title"]}" data-jp="{data.get("jp","")}"'
    if img:
        attrs += f' data-img="{img}"'
    return f'<div data-tpl="infobox"{attrs}>{rows}</div>'

def diff_table(rows):
    body = "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>" for a, b, c in rows)
    return f'''<table data-tpl="diff"><thead><tr><th>平台 · 难度</th><th>等级</th><th>谱师 / 手元</th></tr></thead>
<tbody>{body}</tbody></table>'''

def toc(items):
    links = "\n".join(f'    <a href="#{i}">{t}</a>' for i, t in items)
    return f'<div class="aside-toc"><aside id="lg-toc"><div class="t">目录</div>\n{links}\n</aside></div>'

def refs_block(data, extra=None):
    out = ['<section class="refs"><h2 id="refs">引用资料</h2><ol>']
    out.append(f'  <li>萌娘百科：<a href="{BASE}{data["src"]}" target="_blank" rel="noopener">{data["title"]}</a>'
               '（2026-11 抓取存档，CC BY-NC-SA 4.0）</li>')
    if extra:
        out.append(extra)
    for name, url in data.get("links", []):
        out.append(f'  <li>{name}：<a href="{url}" target="_blank" rel="noopener">{url}</a></li>')
    for name, url in EXTRA_REFS:
        out.append(f'  <li>站外资料 · {name}：<a href="{url}" target="_blank" rel="noopener">{url}</a></li>')
    out.append('  <li>游戏内定数、谱师与手元信息来自萌百原条目引用之游戏内数据与玩家录像。</li>')
    out.append('</ol></section>')
    return "\n".join(out)

SHELL = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · 爱丽丝夏赫与魔法乐团 Wiki</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://www.liuzifeng.top{path}">
<link rel="stylesheet" href="/alice/wiki.css?v=4">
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
{topbar}
<div class="wiki-layout">
{sidebar}
<main id="content">
{main}
{refs}
  <footer>
    正文迁移自萌娘百科 <a href="{src_url}" target="_blank" rel="noopener">《{title}》</a>（原编写者见该页历史），
    依 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a> 使用并整理；本页同样以该协议提供。<br>
    因原账号已注销，自行迁移备份，非官方站点。曲名、曲绘与音频版权归 アリスシャッハと魔法の楽団 及各游戏发行商。
  </footer>
</main>
{toc}
</div>
<script src="/alice/wiki.js?v=4" defer></script>
</body></html>
"""

def song_page(key, d):
    path = f"/alice/{key}/"
    heads = [(f"s{i}", h) for i, (h, _) in enumerate(d["sections"], 1)]
    heads.append(("diff", "难度一览"))
    heads.append(("refs", "引用资料"))
    parts = ['<div class="crumb"><a href="/alice/">Wiki 首页</a> › <span>' + d["title"] + "</span></div>",
             f'<h1>{d["title"]}<a class="edit-link" href="/alice/edit/?page=/alice/{key}/" title="提案编辑">✎ 提案编辑</a></h1>',
             f'<div class="jp">{d.get("jp","")}</div>', infobox(d),
             f'<p class="lead">{d["lead"]}</p>']
    if d.get("note"):
        parts.append(f'<div class="note">{d["note"]}</div>')
    for i, (h, paras) in enumerate(d["sections"], 1):
        parts.append(f'<h2 id="s{i}">{h}</h2>')
        for p in paras:
            if p.startswith("**"):
                name, rest = p[2:].split("**", 1)
                parts.append(f'<div class="card"><b>{name}</b>{rest}</div>')
            else:
                parts.append(f"<p>{p}</p>")
    parts.append('<h2 id="diff">难度一览</h2>')
    parts.append(diff_table(d["diff"]))
    parts.append('<p class="note" style="border:0;background:none;padding-left:0">点击表头可排序。</p>')
    return SHELL.format(title=d["title"], desc=html.escape(d["lead"][:90]), path=path,
                        topbar=topbar(), sidebar=sidebar(path), main="\n".join(parts),
                        toc=toc(heads), src_url=BASE + d["src"], refs=refs_block(d))

def team_page():
    path = "/alice/"
    heads = [("s1", "乐团历史"), ("s2", "主要成员"), ("albums", "专辑年表"), ("s3", "曲风转变的原因"), ("contrib", "公共编辑"), ("index", "条目索引"), ("refs", "引用资料")]
    parts = ['<div class="crumb"><span>Wiki 首页</span></div>',
             f'<h1>{TEAM["title"]}<a class="edit-link" href="/alice/edit/?page=/alice/" title="提案编辑">✎ 提案编辑</a></h1>',
             f'<div class="jp">{TEAM["jp"]}</div>', infobox(TEAM),
             f'<p class="lead">{TEAM["lead"]}</p>']
    for i, (h, paras) in enumerate(TEAM["sections"], 1):
        parts.append(f'<h2 id="s{i}">{h}</h2>')
        for p in paras:
            if p.startswith("**"):
                name, rest = p[2:].split("**", 1)
                parts.append(f'<div class="card"><b>{name}</b>{rest}</div>')
            else:
                parts.append(f"<p>{p}</p>")
    # WIKI 首页：搜索 + 分类 + 条目索引
    parts.append('<h2 id="contrib">公共编辑</h2>')
    parts.append('<div class="card"><b>本站开放公共编辑。</b>任何人都可以提案补充或修正内容，但<b>必须署名</b>并留下联系方式，'
                 '否则提案不会进入审核队列。新增事实还需附可核验来源；提交内容视为同意以 CC BY-NC-SA 4.0 发布。'
                 '<br><a href="/alice/edit/">→ 前往提案编辑</a></div>')
    parts.append('<h2 id="index">条目索引</h2>')
    parts.append('<div class="search"><input id="wiki-q" type="search" placeholder="搜索条目、曲名、平台…"></div>')
    parts.append('<div class="catbar">'
                 '<button data-cat="all">全部</button>'
                 '<button data-cat="团体">团体</button>'
                 '<button data-cat="曲目">曲目</button>'
                 '</div>')
    rows = ['<div id="wiki-list">']
    rows.append(f'<div class="wi" data-cat="团体"><img class="wi-thumb" src="/images/alice/team.svg" alt=""><span class="wi-k">团体</span>'
                f'<div><div class="wi-t"><a href="/alice/">爱丽丝夏赫与魔法乐团</a></div>'
                f'<div class="wi-d">アリスシャッハと魔法の楽団 · Saihate Records · 2012–2024</div></div></div>')
    for k, v in SONGS.items():
        rows.append(f'<div class="wi" data-cat="曲目"><img class="wi-thumb" src="{v.get("img","")}" alt=""><span class="wi-k">{v.get("jp","")}</span>'
                    f'<div><div class="wi-t"><a href="/alice/{k}/">{v["title"]}</a></div>'
                    f'<div class="wi-d">{html.escape(v["lead"][:64])}</div></div></div>')
    rows.append('</div>')
    parts.append("\n".join(rows))

    parts.append('<h2 id="albums">专辑年表</h2>')
    rows = "".join(f'<tr><td>{a}</td><td>{b}</td><td class="date">{c}</td><td>{d}</td></tr>' for a, b, c, d in ALBUMS)
    parts.append('<table data-tpl="diff" class="wiki-table"><thead><tr><th>时期</th><th>专辑 / EP</th><th>发行</th><th>备注</th></tr></thead>'
                 f'<tbody>{rows}</tbody></table>')
    parts.append('<p class="note" style="border:0;background:none;padding-left:0">点击表头可排序。</p>')
    parts.append('<h2 id="ext">外部链接</h2>')
    parts.append('<ul>' + "".join(f'<li>{n}：<a href="{u}" target="_blank" rel="noopener">{u}</a></li>'
                                  for n, u in EXTRA_REFS) + '</ul>')
    parts.append('<h2 id="entries">曲目条目</h2>')
    parts.append('<ul>' + "".join(f'<li><a href="/alice/{k}/">{v["title"]}</a> · {v["ib"][4][1]}</li>'
                                   for k, v in SONGS.items()) + '</ul>')
    extra = '  <li>萌娘百科模板：<a href="' + BASE + 'Template:%E7%88%B1%E4%B8%BD%E4%B8%9D%E5%A4%8F%E8%B5%AB%E4%B8%8E%E9%AD%94%E6%B3%95%E4%B9%90%E5%9B%A2" target="_blank" rel="noopener">Template:爱丽丝夏赫与魔法乐团</a>（系列导航结构参考，已改为本站左侧条目栏与顶部导航）</li>'
    return SHELL.format(title=TEAM["title"], desc=html.escape(TEAM["lead"][:90]), path=path,
                        topbar=topbar(), sidebar=sidebar(path), main="\n".join(parts),
                        toc=toc(heads), src_url=BASE + TEAM["src"],
                        refs=refs_block(TEAM, extra))

def build():
    ALICE.mkdir(parents=True, exist_ok=True)
    (ALICE / "index.html").write_text(team_page(), encoding="utf-8")
    print("生成: /alice/")
    for key, d in SONGS.items():
        p = ALICE / key
        p.mkdir(parents=True, exist_ok=True)
        (p / "index.html").write_text(song_page(key, d), encoding="utf-8")
        print("生成:", f"/alice/{key}/")
    # 索引（供搜索扩展用）
    idx = [{"t": v["title"], "u": f"/alice/{k}/", "c": v["cat"], "d": v["lead"]} for k, v in SONGS.items()]
    idx.insert(0, {"t": TEAM["title"], "u": "/alice/", "c": "团体", "d": TEAM["lead"][:60]})
    (ALICE / "index.json").write_text(json.dumps(idx, ensure_ascii=False, indent=2), encoding="utf-8")
    print("生成: /alice/index.json")

if __name__ == "__main__":
    build()
