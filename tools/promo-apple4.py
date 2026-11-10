import importlib.util, pathlib, os, math, subprocess
from PIL import Image, ImageDraw

BASE3 = pathlib.Path(r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\tools\promo-apple3.py")
spec = importlib.util.spec_from_file_location("b3", str(BASE3))
B3 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(B3)
B = B3.B

W, H, FPS, DUR = B3.W, B3.H, B3.FPS, B3.DUR
N = int(DUR * FPS)
TXT, SUB, DIM, ACC = B3.TXT, B3.SUB, B3.DIM, B3.ACC
fnt, clamp, ease, rise, text_a, shadow_card = B.fnt, B.clamp, B.ease, B.rise, B.text_a, B.shadow_card
bg, feature = B3.bg, B3.feature

OUT = r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\dist\promo\Excalibur-promo-final3-1080p60.mp4"
BRAND = pathlib.Path(r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\docs\site\images\brand")


# ---------- 真实曲线：多频叠加 + 伪随机游走 + 平滑 ----------
def _noise(i, seed):
    x = math.sin(i * 12.9898 + seed * 78.233) * 43758.5453
    return (x - math.floor(x)) * 2 - 1


def series(n, base, amp, seed, drift=0.0):
    """返回 0..100 的平滑曲线（模拟真实传感器读数）"""
    raw = []
    v = base
    for i in range(n):
        v += _noise(i, seed) * amp * 0.35 + (base - v) * 0.12 + drift
        w = 0.65 * math.sin(i * 0.21 + seed) + 0.35 * math.sin(i * 0.53 + seed * 1.7)
        raw.append(v + w * amp)
    # 3 点滑动平均
    out = []
    for i in range(n):
        a = raw[max(0, i - 1):i + 2]
        out.append(sum(a) / len(a))
    lo, hi = min(out), max(out)
    if hi - lo < 1e-6:
        return [50.0] * n
    return [clamp((x - lo) / (hi - lo) * 0.55 + 0.22) * 100 for x in out]


def draw_chart(d, im, box, data, color, fill_alpha=42, grid=True, smooth=True):
    x0, y0, x1, y1 = box
    if grid:
        for g in range(1, 4):
            yy = y0 + (y1 - y0) * g / 4
            d.line([x0, yy, x1, yy], fill=(30, 30, 36), width=1)
    n = len(data)
    pts = [(x0 + (x1 - x0) * i / (n - 1), y1 - (y1 - y0) * (data[i] / 100)) for i in range(n)]
    if fill_alpha and n > 1:
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.polygon(pts + [(x1, y1), (x0, y1)], fill=color + (fill_alpha,))
        im.paste(layer, (0, 0), layer)
    if smooth and n > 2:
        d.line(pts, fill=color, width=3, joint="curve")
    return pts


# ---------- 场景覆盖 ----------
def sc_dash(t, lt):
    im = feature(t, lt, "01 · 三源合一", "桌面控制台",
                 ["AIDA64 / HWiNFO 共享内存优先", "缺失时回退 WMI / PDH / NVML", "实时曲线 · 历史无侵入"], lambda i, l: None)
    k = ease((lt - 0.5) / 0.9)
    d = ImageDraw.Draw(im)
    box = [960, 210, 1780, 850]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    text_a(im, (994, 246), "DESKTOP-Q2FDTCl", fnt("Bold", 26), TXT, k)
    text_a(im, (994, 282), "i5-13600K · RTX 3080 · 32 GB", fnt("Regular", 17), SUB, k)
    d.ellipse([1712, 250, 1726, 264], fill=(52, 199, 89) if k > .5 else (44, 44, 50))

    cpu = series(int(lt * 12) + 4, 55, 26, 1.0)
    gpu = series(int(lt * 12) + 4, 68, 22, 2.0)
    mem = series(int(lt * 12) + 4, 37, 4, 3.0)
    tmp = series(int(lt * 12) + 4, 64, 9, 4.0)
    vals = [(cpu[-1], (191, 90, 242), "CPU", "%"), (gpu[-1], ACC, "GPU", "%"),
            (mem[-1], (52, 199, 89), "内存", "%"), (tmp[-1], (255, 159, 10), "温度", "℃")]
    for i, (v, col, lab, unit) in enumerate(vals):
        cx, cy, r = 1060 + i * 220, 470, 74
        d.arc([cx - r, cy - r, cx + r, cy + r], 0, 360, fill=(40, 40, 46), width=9)
        d.arc([cx - r, cy - r, cx + r, cy + r], -90, -90 + 360 * clamp(v / 100), fill=col, width=9)
        show = v if unit == "%" else v * 0.9
        text_a(im, (cx, cy - 6), f"{show:.0f}{unit}", fnt("Bold", 28), TXT, k, "mm")
        text_a(im, (cx, cy + 32), lab, fnt("Regular", 15), SUB, k, "mm")

    draw_chart(d, im, (1000, 600, 1740, 800), gpu, ACC, fill_alpha=46)
    pts_line = [(1000 + 740 * i / (len(mem) - 1), 720 - 60 * (mem[i] / 100)) for i in range(len(mem))]
    d.line(pts_line, fill=(52, 199, 89), width=2, joint="curve")
    # 数据源 logo 行
    try:
        lh = 30
        aida = Image.open(BRAND / "aida64.png").convert("RGBA").resize((lh, lh), Image.LANCZOS)
        hw = Image.open(BRAND / "hwinfo.png").convert("RGBA").resize((lh, lh), Image.LANCZOS)
        ylogo = 552
        im.paste(aida, (1000, ylogo), aida)
        text_a(im, (1040, ylogo + 3), "AIDA64", fnt("Medium", 17), TXT, k)
        im.paste(hw, (1150, ylogo), hw)
        text_a(im, (1190, ylogo + 3), "HWiNFO", fnt("Medium", 17), TXT, k)
        text_a(im, (1300, ylogo + 4), "共享内存优先 · 缺失时回退内置引擎", fnt("Regular", 15), DIM, k)
    except Exception:
        text_a(im, (1000, 560), "实时负载 · 近 60 秒", fnt("Regular", 15), DIM, k)
    return im


def sc_fan(t, lt):
    im = feature(t, lt, "02 · 风扇控制", "8 点温度曲线",
                 ["直写 NVML，不依赖 Afterburner", "≥83℃ 自动交回固件", "一键恢复自动曲线"], lambda i, l: None)
    k = ease((lt - 0.5) / 0.9)
    d = ImageDraw.Draw(im)
    box = [960, 210, 1780, 850]
    shadow_card(im, box)
    text_a(im, (994, 246), "风扇曲线 · 8 点温控", fnt("Bold", 26), TXT, k)
    text_a(im, (994, 284), "NVML 直写 · ≥83℃ 交回固件", fnt("Regular", 17), SUB, k)
    ox, oy, gw, gh = 1020, 790, 700, 380
    d.line([ox, oy, ox + gw, oy], fill=(56, 56, 64), width=2)
    d.line([ox, oy, ox, oy - gh], fill=(56, 56, 64), width=2)
    for i in range(0, 101, 20):
        x = ox + gw * i / 100
        d.line([x, oy, x, oy + 8], fill=(56, 56, 64))
        text_a(im, (x, oy + 16), f"{i}", fnt("Regular", 14), DIM, k, "ma")
    for i in range(0, 101, 25):
        y = oy - gh * i / 100
        text_a(im, (ox - 14, y), f"{i}", fnt("Regular", 14), DIM, k, "rm")
    pts = [(40, 28), (50, 32), (60, 40), (70, 52), (75, 64), (80, 78), (83, 90), (88, 100)]
    prog = clamp((lt - 1.0) / 4.0)
    shown = max(2, int(len(pts) * prog) + 1)
    xy = [(ox + gw * p / 100, oy - gh * v / 100) for p, v in pts]
    if prog > 0.03 and shown >= 2:
        d.line(xy[:shown], fill=ACC, width=4, joint="curve")
        for x, y in xy[:shown]:
            d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=ACC)
    if prog >= 0.98:
        d.rounded_rectangle([ox + gw * 0.60, oy - gh - 54, ox + gw * 0.88, oy - gh - 12], radius=10, fill=(48, 22, 22), outline=(140, 50, 50))
        text_a(im, (ox + gw * 0.62, oy - gh - 46), "≥83℃ 交回固件", fnt("Medium", 16), (255, 138, 138), 1)
    return im


def vis_mobile2_fixed(im, lt):
    k = ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    box = [960, 230, 1520, 830]
    shadow_card(im, box, r=24)
    text_a(im, (996, 262), "趋势 · 近 1 分钟", fnt("Medium", 18), SUB, k)
    data = series(int(lt * 14) + 4, 58, 22, 7.0)
    draw_chart(d, im, (996, 300, 1484, 560), data, ACC, fill_alpha=38)
    # 图例与统计
    stats = [("CPU 峰值", f"{max(data):.0f}%"), ("均值", f"{sum(data)/len(data):.0f}%"), ("当前", f"{data[-1]:.0f}%")]
    for i, (lab, v) in enumerate(stats):
        kk, dy = rise(lt, 1.2 + i * 0.35)
        x = 996 + i * 170
        text_a(im, (x, 600 + dy), lab, fnt("Regular", 15), SUB, kk)
        text_a(im, (x, 624 + dy), v, fnt("Bold", 24), TXT, kk)
    rows = [("CPU", 42), ("GPU", 61), ("内存", 37), ("温度", 66)]
    for i, (lab, v) in enumerate(rows):
        kk, dy = rise(lt, 2.0 + i * 0.3)
        y = 700 + i * 34 + dy
        text_a(im, (996, y), lab, fnt("Regular", 17), SUB, kk)
        unit = "℃" if lab == "温度" else "%"
        text_a(im, (1484, y), f"{v}{unit}", fnt("Medium", 17), TXT, kk, "ra")
    return im


def sc_web_fixed(t, lt):
    im = bg(t)
    k = ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    box = [700, 200, 1800, 840]
    shadow_card(im, box, r=20)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([box[0], box[1], box[2], box[1] + 46], radius=20, fill=(30, 30, 36))
    for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
        d.ellipse([box[0] + 22 + i * 26, box[1] + 16, box[0] + 36 + i * 26, box[1] + 30], fill=c)
    d.rounded_rectangle([box[0] + 130, box[1] + 12, box[2] - 30, box[1] + 34], radius=11, fill=(18, 18, 22))
    text_a(im, (box[0] + 146, box[1] + 14), "http://127.0.0.1:8900", fnt("Regular", 15), DIM, k)

    cols = [("CPU", series(int(lt * 10) + 4, 52, 20, 11.0)[-1], (191, 90, 242)),
            ("GPU", series(int(lt * 10) + 4, 66, 18, 12.0)[-1], ACC),
            ("MEM", 37.0, (52, 199, 89))]
    for i, (lab, v, c) in enumerate(cols):
        x = box[0] + 50 + i * 360
        d.rounded_rectangle([x, box[1] + 80, x + 330, box[1] + 300], radius=18, fill=(22, 22, 26))
        text_a(im, (x + 22, box[1] + 104), lab, fnt("Medium", 17), SUB, k)
        text_a(im, (x + 22, box[1] + 136), f"{v:.0f}%", fnt("Bold", 52), TXT, k)
        d.rounded_rectangle([x + 22, box[1] + 240, x + 308, box[1] + 252], radius=6, fill=(40, 40, 46))
        d.rounded_rectangle([x + 22, box[1] + 240, x + 22 + 286 * clamp(v / 100), box[1] + 252], radius=6, fill=c)
    tabs = ["风扇", "媒体", "磁盘", "进程", "网络", "设置"]
    for i, tb in enumerate(tabs):
        x = box[0] + 50 + i * 180
        d.rounded_rectangle([x, box[1] + 340, x + 160, box[1] + 410], radius=14, fill=(19, 19, 23))
        text_a(im, (x + 18, box[1] + 366), tb, fnt("Regular", 18), SUB, k)
    draw_chart(d, im, (box[0] + 50, box[1] + 450, box[2] - 60, box[1] + 600),
               series(int(lt * 12) + 4, 55, 18, 13.0), ACC, fill_alpha=32)

    text_a(im, (150, 330), "08 · Web 控制台", fnt("Medium", 22), ACC, ease((lt - .5) / .6))
    text_a(im, (150, 380), "不装 App 也能用", fnt("Bold", 46), TXT, ease((lt - .8) / .7))
    for i, s in enumerate(["手机浏览器打开控制台地址", "界面与桌面端一致", "适合临时查看 / 借别人手机"]):
        kk, dy = rise(lt, 1.4 + i * 0.5)
        text_a(im, (150, 500 + i * 46 + dy), "·  " + s, fnt("Regular", 23), SUB, kk)
    return im


def sc_pair_fixed(t, lt):
    im = bg(t)
    k = ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    box = [1020, 230, 1560, 800]
    shadow_card(im, box, r=24)
    qx, qy, qs = 1090, 320, 320
    d.rectangle([qx, qy, qx + qs, qy + qs], fill=(245, 245, 247))
    for r in range(16):
        for c in range(16):
            if (r * 5 + c * 11 + r * c) % 3 == 0:
                d.rectangle([qx + 20 + c * 18, qy + 20 + r * 18, qx + 20 + c * 18 + 16, qy + 20 + r * 18 + 16], fill=(10, 10, 12))
    sy = qy + qs * ((lt * 0.7) % 1.0)
    d.rectangle([qx, sy, qx + qs, sy + 4], fill=ACC)
    text_a(im, (1090, 680), "扫一次，之后自动连上", fnt("Regular", 20), SUB, k)

    text_a(im, (150, 320), "09 · 连接与个性化", fnt("Medium", 22), ACC, ease((lt - .5) / .6))
    text_a(im, (150, 370), "扫码配对 · 自定义背景", fnt("Bold", 52), TXT, ease((lt - .8) / .7))
    for i, s in enumerate(["配对码 / 二维码，一次搞定", "PC 与手机都能换背景（带遮罩）",
                           "简体中文 · 繁體中文 · English", "日本語 · 한국어"]):
        kk, dy = rise(lt, 1.4 + i * 0.5)
        text_a(im, (150, 480 + i * 46 + dy), "·  " + s, fnt("Regular", 23), SUB, kk)
    return im


def vis_relay_fixed(im, lt):
    k = ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    box = [960, 300, 1800, 760]
    shadow_card(im, box, r=24)
    text_a(im, (996, 336), "外网访问路径", fnt("Bold", 24), TXT, k)
    # 先画连线，后画节点
    xs = [1110, 1380, 1650]
    prog = clamp((lt - 1.4) / 1.6)
    if prog > 0:
        d.line([xs[0] + 84, 478, xs[0] + 84 + (xs[1] - xs[0] - 168) * min(prog * 2, 1), 478], fill=ACC, width=3)
        if prog > 0.5:
            d.line([xs[1] + 84, 478, xs[1] + 84 + (xs[2] - xs[1] - 168) * (prog - 0.5) * 2, 478], fill=ACC, width=3)
    names = ["手机", "中继隧道", "你的电脑"]
    for i, (n, x) in enumerate(zip(names, xs)):
        kk, dy = rise(lt, 1.0 + i * 0.45)
        d.rounded_rectangle([x - 84, 430 + dy, x + 84, 526 + dy], radius=18, fill=(26, 26, 31), outline=(58, 58, 66), width=1)
        text_a(im, (x, 478 + dy), n, fnt("Medium", 19), TXT, kk, "mm")
    text_a(im, (996, 580), "relay.liuzifeng.top", fnt("Medium", 22), TXT, ease((lt - 2.6) / .6))
    text_a(im, (996, 624), "隧道断开自动重连 · 15 秒健康自检兜底", fnt("Regular", 17), SUB, ease((lt - 3.0) / .6))
    return im


def vis_theme_fixed(im, lt):
    k = ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    b1 = [960, 240, 1350, 560]
    d.rounded_rectangle(b1, radius=22, fill=(20, 20, 24), outline=(52, 52, 60))
    text_a(im, (990, 268), "深色", fnt("Medium", 17), SUB, k)
    d.rounded_rectangle([990, 306, 1320, 344], radius=10, fill=(34, 34, 40))
    d.rounded_rectangle([990, 366, 1230, 404], radius=10, fill=(44, 44, 52))
    d.rectangle([990, 440, 1320, 446], fill=(38, 38, 44))
    d.rectangle([990, 476, 1180, 482], fill=(38, 38, 44))
    b2 = [1380, 240, 1770, 560]
    d.rounded_rectangle(b2, radius=22, fill=(240, 240, 244), outline=(214, 214, 220))
    text_a(im, (1410, 268), "浅色", fnt("Medium", 17), (128, 128, 136), k)
    d.rounded_rectangle([1410, 306, 1740, 344], radius=10, fill=(255, 255, 255))
    d.rounded_rectangle([1410, 366, 1650, 404], radius=10, fill=(228, 228, 234))
    d.rectangle([1410, 440, 1740, 446], fill=(222, 222, 228))
    d.rectangle([1410, 476, 1600, 482], fill=(222, 222, 228))

    import os
    from PIL import ImageFont as _IF
    kr_path = r"C:\Windows\Fonts\malgunbd.ttf" if os.path.exists(r"C:\Windows\Fonts\malgunbd.ttf") else r"C:\Windows\Fonts\malgun.ttf"
    kr = _IF.truetype(kr_path, 17)
    langs = ["简体中文", "繁體中文", "English", "日本語", "한국어"]
    for i, l in enumerate(langs):
        kk, dy = rise(lt, 1.5 + i * 0.3)
        x = 960 + i * 168
        d.rounded_rectangle([x, 620 + dy, x + 152, 682 + dy], radius=14, fill=(26, 26, 31), outline=(54, 54, 62))
        text_a(im, (x + 76, 651 + dy), l, kr if l == "한국어" else fnt("Regular", 17), TXT, kk, "mm")
    return im


PLAN2 = []
for name, w, title, kick, bullets, fn in B3.PLAN:
    if name == "dash":
        fn = lambda im, lt: None
        draw = sc_dash
    elif name == "fan":
        draw = sc_fan
    elif name == "mobile2":
        draw = lambda t, lt: (lambda im: (vis_mobile2_fixed(im, lt), im)[1])(feature(t, lt, "06 · 手机端图表", "趋势与明细",
                                                                                     ["近 1 分钟趋势曲线", "分项明细：CPU / GPU / 内存 / 温度"], lambda i, l: None))
    elif name == "web":
        draw = sc_web_fixed
    elif name == "pair":
        draw = sc_pair_fixed
    elif name == "relay":
        draw = lambda t, lt: (lambda im: (vis_relay_fixed(im, lt), im)[1])(feature(t, lt, "10 · 中继隧道", "出门也能连",
                                                                                  ["relay.liuzifeng.top", "断线自动重连"], lambda i, l: None))
    elif name == "theme":
        draw = lambda t, lt: (lambda im: (vis_theme_fixed(im, lt), im)[1])(feature(t, lt, "12 · 界面", "五语言 · 深浅主题",
                                                                                  ["简体 / 繁體 / English / 日本語 / 한국어", "深色为主，浅色同样精修"], lambda i, l: None))
    else:
        draw = None
    PLAN2.append((name, w, title, kick, bullets, fn, draw))

_t = B3.INTRO
SEGS = []
_avail = DUR - B3.INTRO - B3.OUTRO
_scale = _avail / sum(p[1] for p in PLAN2)
for name, w, title, kick, bullets, fn, draw in PLAN2:
    dur = round(w * _scale, 2)
    SEGS.append((_t, _t + dur, name, title, kick, bullets, fn, draw))
    _t += dur
a, b, n, ti, ki, bu, fn, dr = SEGS[-1]
SEGS[-1] = (a, DUR - B3.OUTRO, n, ti, ki, bu, fn, dr)


def frame_at(t):
    if t < B3.INTRO:
        return B3.sc_title(t, t)
    if t >= DUR - B3.OUTRO:
        return B3.sc_outro(t, t - (DUR - B3.OUTRO))
    for seg in SEGS:
        if seg[0] <= t < seg[1]:
            lt = t - seg[0]
            name = seg[2]
            if seg[7]:
                im = seg[7](t, lt)
            elif name == "phone":
                im = B.sc_phone(t, lt)
            else:
                im = feature(t, lt, seg[4], seg[3], seg[5], seg[6])
            base = bg(0)
            win = clamp(lt / B3.FADE)
            if win < 1:
                im = Image.blend(base, im, win)
            else:
                wout = clamp((seg[1] - t) / B3.FADE)
                if wout < 1:
                    im = Image.blend(base, im, wout)
            return im
    return B3.sc_outro(t, 1.0)


def main():
    pathlib.Path(OUT).parent.mkdir(parents=True, exist_ok=True)
    cmd = [B.FF, "-hide_banner", "-loglevel", "error", "-y",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", B.AUD, "-map", "0:v", "-map", "1:a",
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
