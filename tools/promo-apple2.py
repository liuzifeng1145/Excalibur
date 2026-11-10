import subprocess, math, os, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FF = r"C:\Users\liuzi\AppData\Local\JianyingPro\Apps\11.6.0.14552\ffmpeg.exe"
AUD = r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\docs\site\audio\Excalibur-Mili.ogg"
OUT = r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\dist\promo\Excalibur-promo-apple-1080p60.mp4"
ICON = r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\docs\site\images\app-icon.png"
FD = pathlib.Path(r"G:\迅雷下载\HarmonyOS-Sans\HarmonyOS Sans\HarmonyOS_Sans_SC")

W, H, FPS = 1920, 1080, 60
DUR = 178.55
N = int(DUR * FPS)

# Apple-ish palette
BG0 = (8, 8, 10)
TXT = (245, 245, 247)
SUB = (142, 142, 147)
DIM = (86, 86, 92)
ACC = (41, 151, 255)      # 系统蓝
CARD = (22, 22, 26)
HAIR = (44, 44, 50)

_fc = {}


def fnt(w, s):
    k = (w, s)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(str(FD / f"HarmonyOS_Sans_SC_{w}.ttf"), s)
    return _fc[k]


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def lerp(a, b, k):
    return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))


# ---------- 背景（缓存，每 0.5s 一张） ----------
_bgc = {}


def bg(t):
    key = 0
    if key in _bgc:
        return _bgc[key].copy()
    tt = key / 2
    im = Image.new("RGB", (W, H), BG0)
    d = ImageDraw.Draw(im)
    for y in range(0, H, 3):
        k = y / H
        d.rectangle([0, y, W, y + 3], fill=lerp((8, 8, 10), (13, 13, 18), k))
    gx = W * 0.5 + math.sin(tt * 0.18) * W * 0.2
    gy = H * 0.3 + math.cos(tt * 0.14) * H * 0.1
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([gx - 620, gy - 420, gx + 620, gy + 420], fill=(26, 26, 40))
    gd.ellipse([W * 0.12 - 420, H * 0.85 - 300, W * 0.12 + 420, H * 0.85 + 300], fill=(8, 16, 28))
    glow = glow.filter(ImageFilter.GaussianBlur(170))
    im = Image.blend(im, glow, 0.6)
    if len(_bgc) > 400:
        _bgc.clear()
    _bgc[key] = im
    return im.copy()


def text_a(base, xy, s, f, fill, alpha, anchor="la"):
    """带透明度的文字（局部 RGBA 贴片）"""
    if alpha <= 0.01 or not s:
        return
    d0 = ImageDraw.Draw(base)
    bb = d0.textbbox((0, 0), s, font=f)
    w, h = max(1, bb[2] - bb[0] + 8), max(1, bb[3] - bb[1] + 8)
    patch = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(patch).text((4 - bb[0], 4 - bb[1]), s, font=f, fill=fill + (255,))
    if alpha < 1:
        a = patch.split()[3].point(lambda v: int(v * alpha))
        patch.putalpha(a)
    x, y = xy
    if anchor[0] == "m":
        x -= w // 2
    elif anchor[0] == "r":
        x -= w
    if anchor[1] == "m":
        y -= h // 2
    elif anchor[1] == "b":
        y -= h
    base.paste(patch, (int(x), int(y)), patch)


def rise(lt, start, dur=0.55):
    """淡入 + 上浮"""
    k = ease((lt - start) / dur)
    return k, (1 - k) * 18


def card(im, box, r=26, fill=CARD, outline=HAIR):
    ImageDraw.Draw(im).rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=1)


def shadow_card(im, box, r=26, fill=CARD):
    sh = Image.new("RGBA", (im.width, im.height), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([box[0] + 6, box[1] + 12, box[2] + 6, box[3] + 12], radius=r, fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(26))
    im.paste(sh, (0, 0), sh)
    card(im, box, r, fill)


# ---------- 场景 1：标题 ----------
def sc_title(t, lt):
    im = bg(t)
    d = ImageDraw.Draw(im)
    icon = Image.open(ICON).convert("RGBA").resize((150, 150), Image.LANCZOS)
    k, dy = rise(lt, 0.15, 0.9)
    ic = icon.copy()
    ic.putalpha(ic.split()[3].point(lambda v: int(v * k)))
    im.paste(ic, (W // 2 - 75, int(300 + dy)), ic)
    k2 = ease((lt - 0.7) / 1.0)
    text_a(im, (W // 2, 500), "Excαlibur", fnt("Bold", 118), TXT, k2, "ma")
    k3 = ease((lt - 1.4) / 0.9)
    text_a(im, (W // 2, 660), "把机器的每一次心跳，看清楚", fnt("Regular", 40), SUB, k3, "ma")
    k4 = ease((lt - 2.0) / 0.9)
    text_a(im, (W // 2, 730), "Windows 主端  ·  Android 接收端  ·  数据留在自己机器上", fnt("Regular", 24), DIM, k4, "ma")
    return im


# ---------- 通用：左文右图 ----------
def feature(t, lt, kicker, title, bullets, draw_visual, accent=ACC):
    im = bg(t)
    for i, b in enumerate(bullets):
        k, dy = rise(lt, 2.0 + i * 0.55)
        text_a(im, (150, 560 + i * 54 + dy), "·  " + b, fnt("Regular", 27), SUB, k)
    k, dy = rise(lt, 0.6, 0.7)
    text_a(im, (150, 300 + dy), kicker, fnt("Medium", 22), accent, k)
    k2, dy2 = rise(lt, 0.9, 0.8)
    text_a(im, (150, 350 + dy2), title, fnt("Bold", 62), TXT, k2)
    draw_visual(im, lt)
    return im


def vis_dash(im, lt):
    k = ease((lt - 0.5) / 0.9)
    x0, y0 = 900, 210
    yoff = int((1 - k) * 40)
    box = [x0, y0 + yoff, 1780, y0 + 640 + yoff]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    text_a(im, (x0 + 34, y0 + 30 + yoff), "DESKTOP-Q2FDTCl", fnt("Bold", 26), TXT, k)
    text_a(im, (x0 + 34, y0 + 66 + yoff), "i5-13600K · RTX 3080 · 32 GB", fnt("Regular", 17), SUB, k)
    d.ellipse([x0 + 800, y0 + 34 + yoff, x0 + 812, y0 + 46 + yoff], fill=(52, 199, 89) if k > .5 else HAIR)
    vals = [(0.42 + 0.16 * math.sin(lt * 1.1), (191, 90, 242), "CPU", "%"),
            (0.61 + 0.13 * math.sin(lt * .9 + 1), ACC, "GPU", "%"),
            (0.37, (52, 199, 89), "内存", "%"),
            (0.66 + 0.05 * math.sin(lt * 1.7), (255, 159, 10), "温度", "℃")]
    for i, (f, col, lab, unit) in enumerate(vals):
        cx = x0 + 130 + i * 220
        cy = y0 + 250 + yoff
        r = 74
        d.arc([cx - r, cy - r, cx + r, cy + r], 0, 360, fill=HAIR, width=9)
        fr = clamp(f if unit == "%" else f / 1.0)
        d.arc([cx - r, cy - r, cx + r, cy + r], -90, -90 + 360 * clamp(fr), fill=col, width=9)
        num = (f * 100 if unit == "%" else 55 + f * 20)
        text_a(im, (cx, cy - 8), f"{num:.0f}{unit}", fnt("Bold", 28), TXT, k, "mm")
        text_a(im, (cx, cy + 30), lab, fnt("Regular", 15), SUB, k, "mm")
    # 折线
    pts1, pts2 = [], []
    for i in range(140):
        xx = x0 + 34 + i * (810 / 139)
        yy = y0 + 560 + yoff - (24 * math.sin(i * 0.16 + lt * 1.8) + 10 * math.sin(i * 0.47 + lt))
        pts1.append((xx, yy))
        pts2.append((xx, yy + 26 + 8 * math.sin(i * 0.2 + lt * 1.3)))
    if k > 0.7:
        d.line(pts2, fill=(70, 70, 80), width=2, joint="curve")
        d.line(pts1, fill=ACC, width=3, joint="curve")
    return im


def vis_fan(im, lt):
    k = ease((lt - 0.5) / 0.9)
    yoff = int((1 - k) * 40)
    box = [900, 210 + yoff, 1780, 850 + yoff]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    text_a(im, (934, 250 + yoff), "风扇曲线 · 8 点温控", fnt("Bold", 26), TXT, k)
    text_a(im, (934, 288 + yoff), "NVML 直写 · ≥83℃ 交回固件", fnt("Regular", 17), SUB, k)
    ox, oy, gw, gh = 960, 780 + yoff, 780, 380
    d.line([ox, oy, ox + gw, oy], fill=(60, 60, 68), width=2)
    d.line([ox, oy, ox, oy - gh], fill=(60, 60, 68), width=2)
    for i in range(0, 101, 20):
        x = ox + gw * i / 100
        d.line([x, oy, x, oy + 7], fill=(60, 60, 68))
        text_a(im, (x, oy + 14), f"{i}", fnt("Regular", 14), DIM, k, "ma")
    pts = [(40, 30), (50, 35), (60, 45), (70, 58), (75, 70), (80, 82), (83, 92), (88, 100)]
    prog = clamp((lt - 1.2) / 5.0)
    shown = max(1, int(len(pts) * prog) + 1)
    xy = [(ox + gw * p / 100, oy - gh * v / 100) for p, v in pts]
    if prog > 0.05:
        d.line(xy[:shown], fill=ACC, width=4, joint="curve")
    for x, y in xy[:shown]:
        d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=ACC)
    if prog >= 0.98:
        d.rounded_rectangle([ox + gw * 0.62, oy - gh - 52, ox + gw * 0.86, oy - gh - 10], radius=10, fill=(48, 22, 22), outline=(140, 50, 50))
        text_a(im, (ox + gw * 0.64, oy - gh - 44), "≥83℃ 交回固件", fnt("Medium", 16), (255, 138, 138), 1)
    return im


def vis_media(im, lt):
    k = ease((lt - 0.5) / 0.9)
    yoff = int((1 - k) * 40)
    box = [900, 250 + yoff, 1780, 780 + yoff]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    cover = Image.new("RGB", (300, 300), (30, 26, 46))
    cd = ImageDraw.Draw(cover)
    for i in range(300):
        cd.line([(i, 0), (i, 300)], fill=lerp((36, 26, 60), (18, 30, 48), i / 300))
    cover = cover.resize((260, 260), Image.LANCZOS)
    mask = Image.new("L", (260, 260), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 259, 259], radius=18, fill=255)
    im.paste(cover, (934, 300 + yoff), mask)
    text_a(im, (1230, 320 + yoff), "Mili — Excαlibur", fnt("Bold", 28), TXT, k)
    text_a(im, (1230, 364 + yoff), "正在播放 · 手机端可遥控", fnt("Regular", 18), SUB, k)
    d.rectangle([1230, 430 + yoff, 1740, 436 + yoff], fill=(52, 52, 58))
    d.rectangle([1230, 430 + yoff, 1230 + 510 * (0.35 + 0.3 * abs(math.sin(lt * 0.6))), 436 + yoff], fill=ACC)
    cx, cy = 1480, 540 + yoff
    d.polygon([(cx - 26, cy - 26), (cx - 26, cy + 26), (cx + 26, cy)], fill=TXT)
    for dx in (-90, 90):
        d.polygon([(cx + dx - 12, cy - 20), (cx + dx - 12, cy + 20), (cx + dx + 12, cy)], fill=(170, 170, 176))
    for i, s in enumerate(["播放 / 暂停", "上一首 / 下一首", "音量", "进度拖动"]):
        kk, dy = rise(lt, 1.6 + i * 0.45)
        text_a(im, (934, 620 + i * 42 + yoff + dy), "·  " + s, fnt("Regular", 20), SUB, kk)
    return im


def vis_disk(im, lt):
    k = ease((lt - 0.5) / 0.9)
    yoff = int((1 - k) * 40)
    box = [900, 230 + yoff, 1780, 800 + yoff]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    text_a(im, (934, 270 + yoff), "磁盘健康", fnt("Bold", 26), TXT, k)
    rows = [("C:", 0.62, (52, 199, 89)), ("D:", 0.91, (255, 69, 58)), ("E:", 0.38, ACC)]
    for i, (name, used, col) in enumerate(rows):
        y = 340 + i * 130 + yoff
        text_a(im, (934, y - 34), f"{name}  {int(used*100)}% 已用", fnt("Medium", 20), TXT, k)
        d.rounded_rectangle([934, y, 1740, y + 12], radius=6, fill=(40, 40, 46))
        d.rounded_rectangle([934, y, 934 + 806 * used, y + 12], radius=6, fill=col)
        sub = "正常" if used < 0.9 else "占用 ≥90% · 标记为红色"
        text_a(im, (934, y + 22), sub, fnt("Regular", 16), SUB if used < .9 else (255, 120, 110), k)
    text_a(im, (934, 720 + yoff), "活动时间与剩余空间分开看，避免被 100% 卡顿骗", fnt("Regular", 18), DIM, k)
    return im


# ---------- 手机接收端 ----------
def sc_phone(t, lt):
    im = bg(t)
    px, py, pw, ph = 1180, 560, 430, 860
    k = ease((lt - 0.3) / 0.9)
    yoff = int((1 - k) * 60)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([px - pw // 2 + 6, py - ph // 2 + yoff + 16, px + pw // 2 + 6, py + ph // 2 + yoff + 16], radius=52, fill=(0, 0, 0))
    d.rounded_rectangle([px - pw // 2, py - ph // 2 + yoff, px + pw // 2, py + ph // 2 + yoff], radius=52, fill=(14, 14, 17), outline=(52, 52, 58), width=2)
    d.rounded_rectangle([px - pw // 2 + 12, py - ph // 2 + 12 + yoff, px + pw // 2 - 12, py + ph // 2 - 12 + yoff], radius=44, fill=(9, 9, 12))
    x0 = px - pw // 2 + 34
    text_a(im, (x0, py - ph // 2 + 60 + yoff), "DESKTOP-Q2FDTCl", fnt("Bold", 20), TXT, k)
    text_a(im, (x0, py - ph // 2 + 88 + yoff), "实时概览 · 2 秒刷新", fnt("Regular", 14), SUB, k)
    data = [("CPU", 42 + 14 * math.sin(lt * 1.2), (191, 90, 242), "%"),
            ("GPU", 61 + 11 * math.sin(lt * .9 + 1), ACC, "%"),
            ("内存", 37.2, (52, 199, 89), "GB"),
            ("温度", 66 + 4 * math.sin(lt * 1.6), (255, 159, 10), "℃")]
    for i, (lab, val, col, unit) in enumerate(data):
        kk, dy = rise(lt, 1.0 + i * 0.5)
        y = py - ph // 2 + 130 + i * 132 + yoff + dy
        d.rounded_rectangle([x0 - 6, y, px + pw // 2 - 30, y + 112], radius=16, fill=(22, 22, 26))
        text_a(im, (x0 + 12, y + 14), lab, fnt("Medium", 15), SUB, kk)
        txt = f"{val:.1f}" if unit == "GB" else f"{val:.0f}{unit}"
        text_a(im, (x0 + 12, y + 40), txt, fnt("Bold", 30), TXT, kk)
        cx2, cy2, r = px + pw // 2 - 74, y + 56, 26
        d.arc([cx2 - r, cy2 - r, cx2 + r, cy2 + r], 0, 360, fill=(44, 44, 50), width=5)
        d.arc([cx2 - r, cy2 - r, cx2 + r, cy2 + r], -90, -90 + 300 * clamp(val / (100 if unit == "%" else 80)), fill=col, width=5)

    text_a(im, (150, 300), "05 · 手机接收端", fnt("Medium", 22), ACC, ease((lt - .5) / .6))
    text_a(im, (150, 350), "iOS 风格 · 同一份数据", fnt("Bold", 60), TXT, ease((lt - .8) / .7))
    for i, s in enumerate(["局域网直连 / 配对码 / 扫码 / 4G", "出门也能看，数据不出自己机器", "深色浅色自动跟随", "桌面小组件（2×1 / 4×2）"]):
        kk, dy = rise(lt, 1.8 + i * 0.5)
        text_a(im, (150, 470 + i * 48 + dy), "·  " + s, fnt("Regular", 25), SUB, kk)
    return im


# ---------- Web 控制台 ----------
def sc_web(t, lt):
    im = bg(t)
    k = ease((lt - 0.4) / 0.9)
    yoff = int((1 - k) * 50)
    box = [520, 210 + yoff, 1780, 830 + yoff]
    shadow_card(im, box, r=20)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([box[0], box[1], box[2], box[1] + 44], radius=20, fill=(28, 28, 33))
    for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
        d.ellipse([box[0] + 20 + i * 26, box[1] + 15, box[0] + 34 + i * 26, box[1] + 29], fill=c)
    d.rounded_rectangle([box[0] + 120, box[1] + 11, box[2] - 30, box[1] + 33], radius=11, fill=(18, 18, 22))
    text_a(im, (box[0] + 136, box[1] + 13), "http://127.0.0.1:8900", fnt("Regular", 15), DIM, k)

    cols = [("CPU", 42 + 12 * math.sin(lt * 1.1), (191, 90, 242)),
            ("GPU", 61 + 10 * math.sin(lt * .8 + 1), ACC),
            ("MEM", 37, (52, 199, 89))]
    for i, (lab, v, c) in enumerate(cols):
        x = box[0] + 60 + i * 380
        d.rounded_rectangle([x, box[1] + 90, x + 340, box[1] + 300], radius=18, fill=(22, 22, 26))
        text_a(im, (x + 24, box[1] + 116), lab, fnt("Medium", 18), SUB, k)
        text_a(im, (x + 24, box[1] + 150), f"{v:.0f}%", fnt("Bold", 54), TXT, k)
        d.rounded_rectangle([x + 24, box[1] + 240, x + 316, box[1] + 252], radius=6, fill=(40, 40, 46))
        d.rounded_rectangle([x + 24, box[1] + 240, x + 24 + 292 * clamp(v / 100), box[1] + 252], radius=6, fill=c)
    for i in range(6):
        x = box[0] + 60 + i * 200
        d.rounded_rectangle([x, box[1] + 340, x + 180, box[1] + 420], radius=14, fill=(19, 19, 23))
        text_a(im, (x + 16, box[1] + 356), ["风扇", "媒体", "磁盘", "进程", "网络", "设置"][i], fnt("Regular", 18), SUB, k)

    text_a(im, (150, 300), "06 · 手机 Web 控制台", fnt("Medium", 22), ACC, ease((lt - .5) / .6))
    text_a(im, (150, 350), "不装 App 也能用", fnt("Bold", 58), TXT, ease((lt - .8) / .7))
    for i, s in enumerate(["手机浏览器打开控制台地址", "界面与桌面端一致", "适合临时查看 / 借别人手机"]):
        kk, dy = rise(lt, 1.6 + i * 0.5)
        text_a(im, (150, 470 + i * 48 + dy), "·  " + s, fnt("Regular", 24), SUB, kk)
    return im


# ---------- 配对 / 背景 / 语言 ----------
def sc_pair(t, lt):
    im = bg(t)
    k = ease((lt - 0.4) / 0.9)
    yoff = int((1 - k) * 40)
    box = [980, 240 + yoff, 1500, 760 + yoff]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    qx, qy, qs = 1040, 330 + yoff, 300
    d.rectangle([qx, qy, qx + qs, qy + qs], fill=(245, 245, 247))
    for r in range(16):
        for c in range(16):
            if (r * 5 + c * 11 + r * c) % 3 == 0:
                d.rectangle([qx + 18 + c * 17, qy + 18 + r * 17, qx + 18 + c * 17 + 15, qy + 18 + r * 17 + 15], fill=(10, 10, 12))
    sy = qy + qs * ((lt * 0.8) % 1.0)
    d.rectangle([qx, sy, qx + qs, sy + 4], fill=ACC)
    text_a(im, (1040, 660 + yoff), "扫一次，之后自动连上", fnt("Regular", 20), SUB, k)

    text_a(im, (150, 300), "07 · 连接与个性化", fnt("Medium", 22), ACC, ease((lt - .5) / .6))
    text_a(im, (150, 350), "扫码配对 · 自定义背景 · 五语言", fnt("Bold", 52), TXT, ease((lt - .8) / .7))
    for i, s in enumerate(["配对码 / 二维码，一次搞定", "PC 与手机都能换背景（带遮罩）", "简体中文 · 繁體 · English · 日本語 · 한국어"]):
        kk, dy = rise(lt, 1.6 + i * 0.6)
        text_a(im, (150, 470 + i * 48 + dy), "·  " + s, fnt("Regular", 24), SUB, kk)
    return im


def sc_update(t, lt):
    im = bg(t)
    d = ImageDraw.Draw(im)
    k = ease((lt - 0.4) / 0.9)
    box = [520, 260, 1400, 760]
    shadow_card(im, box)
    text_a(im, (560, 300), "检查更新", fnt("Bold", 30), TXT, k)
    text_a(im, (560, 350), "当前版本 1.2 · 最新版本 1.2", fnt("Regular", 20), SUB, k)
    text_a(im, (560, 392), "正在校验签名…", fnt("Regular", 17), DIM, k)
    d.rounded_rectangle([560, 450, 1360, 470], radius=8, fill=(40, 40, 46))
    prog = clamp((lt - 1.0) / 3.0)
    d.rounded_rectangle([560, 450, 560 + 800 * prog, 470], radius=8, fill=ACC)
    text_a(im, (560, 490), f"{int(prog*100)}%", fnt("Medium", 20), TXT, k)
    text_a(im, (560, 560), "MIT 开源 · 可自行构建", fnt("Regular", 20), DIM, k)

    text_a(im, (150, 300), "08 · 版本与更新", fnt("Medium", 22), ACC, ease((lt - .5) / .6))
    text_a(im, (150, 350), "更新检查 · 更新日志", fnt("Bold", 56), TXT, ease((lt - .8) / .7))
    for i, s in enumerate(["启动时静默检查，发现新版提示一次", "更新日志按版本归档"]):
        kk, dy = rise(lt, 1.5 + i * 0.6)
        text_a(im, (150, 480 + i * 48 + dy), "·  " + s, fnt("Regular", 24), SUB, kk)
    return im


def sc_outro(t, lt):
    im = bg(t)
    k, dy = rise(lt, 0.2, 0.9)
    icon = Image.open(ICON).convert("RGBA").resize((110, 110), Image.LANCZOS)
    ic = icon.copy()
    ic.putalpha(ic.split()[3].point(lambda v: int(v * k)))
    im.paste(ic, (W // 2 - 55, int(240 + dy)), ic)
    text_a(im, (W // 2, 400), "Excαlibur 1.2", fnt("Bold", 84), TXT, ease((lt - .5) / .8), "ma")
    text_a(im, (W // 2, 510), "Windows 10/11  ·  Android 8.0+  ·  MIT 开源", fnt("Regular", 26), SUB, ease((lt - 1.0) / .8), "ma")
    d = ImageDraw.Draw(im)
    bw, bh = 470, 82
    pulse = 0.5 + 0.5 * math.sin(lt * 2.6)
    col = lerp((28, 120, 210), (60, 170, 255), pulse)
    d.rounded_rectangle([W // 2 - bw // 2, 570, W // 2 + bw // 2, 570 + bh], radius=41, fill=col)
    text_a(im, (W // 2, 570 + bh // 2), "www.liuzifeng.top", fnt("Bold", 30), (255, 255, 255), ease((lt - 1.3) / .6), "mm")
    return im


FADE = 0.35
SCENES = [
    ("dash", None), ("fan", None), ("phone", None), ("media", None),
    ("disk", None), ("web", None), ("pair", None), ("update", None),
]

def seg_list():
    t = 8.0
    out = []
    i = 0
    while t < 167.0:
        name, _ = SCENES[i % len(SCENES)]
        d = 4.5
        out.append((t, min(t + d, 168.0), name, i // len(SCENES)))
        t += d
        i += 1
    return out

SEGS = seg_list()

def draw_scene(name, t, local_t):
    if name == "dash":  return feature(t, local_t, "01 · 三源合一", "桌面控制台",
        ["AIDA64 / HWiNFO 共享内存优先", "缺失时回退 WMI / PDH / NVML", "实时曲线 · 历史无侵入"], vis_dash)
    if name == "fan":   return feature(t, local_t, "02 · 风扇控制", "8 点温度曲线",
        ["直写 NVML，不依赖 Afterburner", "≥83℃ 自动交回固件", "一键恢复自动曲线"], vis_fan)
    if name == "media": return feature(t, local_t, "03 · 媒体控制", "手机遥控播放",
        ["读取 Windows 正在播放", "播放 / 暂停 / 切歌 / 音量"], vis_media)
    if name == "disk":  return feature(t, local_t, "04 · 磁盘健康", "分别看时间与空间",
        ["活动时间 ≥90% 直接标红", "避免被 100% 卡顿误导"], vis_disk)
    if name == "phone": return sc_phone(t, local_t)
    if name == "web":   return sc_web(t, local_t)
    if name == "pair":  return sc_pair(t, local_t)
    return sc_update(t, local_t)

def frame_at(t):
    if t < 8:
        return sc_title(t, t)
    if t >= 168:
        return sc_outro(t, t - 168)
    cur = None
    for k, (a, b, name, rep) in enumerate(SEGS):
        if a <= t < b:
            cur = (k, a, b, name, rep)
            break
    if not cur:
        return sc_outro(t, 1.0)
    k, a, b, name, rep = cur
    lt = t - a + rep * 0.55
    im = draw_scene(name, t, lt)
    base = bg(0)
    win = clamp((t - a) / FADE)
    if win < 1:
        im = Image.blend(base, im, win)
    else:
        wout = clamp((b - t) / FADE)
        if wout < 1:
            im = Image.blend(base, im, wout)
    return im


def main():
    pathlib.Path(OUT).parent.mkdir(parents=True, exist_ok=True)
    cmd = [FF, "-hide_banner", "-loglevel", "error", "-y",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", AUD, "-map", "0:v", "-map", "1:a",
           "-c:v", "h264_nvenc", "-preset", "p5", "-b:v", "10M", "-maxrate", "14M",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
           "-shortest", "-movflags", "+faststart", OUT]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(N):
        p.stdin.write(frame_at(i / FPS).tobytes())
        if i % 900 == 0:
            print(f"{i}/{N}", flush=True)
    p.stdin.close()
    print("rc:", p.wait(), "| MB:", os.path.getsize(OUT) // 1048576)


if __name__ == "__main__":
    main()
