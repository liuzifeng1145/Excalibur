import importlib.util, pathlib, os

BASE = pathlib.Path(r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\tools\promo-apple2.py")
spec = importlib.util.spec_from_file_location("base", str(BASE))
B = importlib.util.module_from_spec(spec)
spec.loader.exec_module(B)

from PIL import Image, ImageDraw, ImageFont
import math, subprocess

W, H, FPS = B.W, B.H, B.FPS
DUR = B.DUR
N = int(DUR * FPS)
TXT, SUB, DIM, ACC = B.TXT, B.SUB, B.DIM, B.ACC
CARD, HAIR = B.CARD, B.HAIR
fnt, clamp, ease, rise, text_a, card, shadow_card = B.fnt, B.clamp, B.ease, B.rise, B.text_a, B.card, B.shadow_card
bg, feature = B.bg, B.feature
vis_dash, vis_fan, vis_media, vis_disk = B.vis_dash, B.vis_fan, B.vis_media, B.vis_disk
sc_title, sc_outro = B.sc_title, B.sc_outro

OUT = r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\dist\promo\Excalibur-promo-apple-final-1080p60.mp4"


# ---------- 新场景视觉 ----------
def vis_tray(im, lt):
    k = B.ease((lt - 0.4) / 0.9)
    box = [960, 260, 1780, 780]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    text_a(im, (1000, 300), "托盘菜单", fnt("Bold", 26), TXT, k)
    items = ["打开控制台", "风扇：自动 / 曲线", "媒体：播放 / 暂停", "开机自启：已开启", "退出 Excαlibur"]
    for i, it in enumerate(items):
        kk, dy = rise(lt, 1.0 + i * 0.45)
        y = 360 + i * 74 + dy
        d.rounded_rectangle([1000, y, 1740, y + 58], radius=12, fill=(26, 26, 31))
        text_a(im, (1024, y + 16), it, fnt("Regular", 20), txt_col := (TXT if i == 0 else SUB), kk)
    return im


def vis_widget(im, lt):
    k = B.ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    # 4×2
    b1 = [960, 250, 1780, 470]
    shadow_card(im, b1, r=22)
    text_a(im, (990, 272), "4×2 小组件", fnt("Medium", 16), DIM, k)
    vals = [("CPU", 42 + 8 * math.sin(lt)), ("GPU", 61 + 6 * math.sin(lt * .8)), ("内存", 37.2), ("温度", 66)]
    for i, (lab, v) in enumerate(vals):
        x = 990 + i * 195
        text_a(im, (x, 306), lab, fnt("Regular", 15), SUB, k)
        text = f"{v:.1f}" if lab == "内存" else (f"{v:.0f}℃" if lab == "温度" else f"{v:.0f}%")
        text_a(im, (x, 330), text, fnt("Bold", 30), TXT, k)
        d.rounded_rectangle([x, 392, x + 170, 400], radius=4, fill=(40, 40, 46))
        d.rounded_rectangle([x, 392, x + 170 * clamp(v / (100 if lab != "温度" else 90)), 400], radius=4, fill=ACC)
    # 2×1
    b2 = [960, 520, 1370, 700]
    shadow_card(im, b2, r=22)
    text_a(im, (990, 542), "2×1 小组件", fnt("Medium", 16), DIM, k)
    text_a(im, (990, 580), "CPU 42%", fnt("Bold", 34), TXT, k)
    text_a(im, (990, 636), "GPU 61% · 66℃", fnt("Regular", 18), SUB, k)
    # 断连
    b3 = [1400, 520, 1780, 700]
    shadow_card(im, b3, r=22)
    text_a(im, (1430, 542), "断开时", fnt("Medium", 16), DIM, k)
    text_a(im, (1430, 590), "点击重连", fnt("Bold", 26), (255, 149, 0), k)
    text_a(im, (1430, 640), "不会只剩一堆「--」", fnt("Regular", 16), SUB, k)
    return im


def vis_relay(im, lt):
    k = B.ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    box = [960, 300, 1780, 720]
    shadow_card(im, box)
    text_a(im, (1000, 340), "外网访问路径", fnt("Bold", 24), TXT, k)
    nodes = [("手机", 1030), ("中继隧道", 1320), ("你的电脑", 1610)]
    for i, (n, x) in enumerate(nodes):
        kk, dy = rise(lt, 1.0 + i * 0.5)
        d.rounded_rectangle([x - 70, 420 + dy, x + 70, 500 + dy], radius=16, fill=(26, 26, 31), outline=(52, 52, 60))
        text_a(im, (x, 460 + dy), n, fnt("Medium", 19), TXT, kk, "mm")
    prog = clamp((lt - 2.6) / 2.0)
    if prog > 0:
        for y in (455, 470):
            d.line([1100, y, 1100 + 220 * prog, y], fill=ACC, width=3)
            d.line([1390, y, 1390 + 220 * prog, y], fill=ACC, width=3)
    text_a(im, (1000, 560), "relay.liuzifeng.top", fnt("Regular", 20), SUB, ease((lt - 3.0) / .6))
    text_a(im, (1000, 610), "隧道断开自动重连 · 15 秒健康自检兜底", fnt("Regular", 17), DIM, ease((lt - 3.4) / .6))
    return im


def vis_theme(im, lt):
    k = B.ease((lt - 0.4) / 0.9)
    d = ImageDraw.Draw(im)
    b1 = [960, 250, 1360, 560]
    d.rounded_rectangle(b1, radius=22, fill=(20, 20, 24), outline=(52, 52, 60))
    text_a(im, (990, 280), "深色", fnt("Medium", 18), SUB, k)
    d.rounded_rectangle([990, 320, 1330, 360], radius=10, fill=(34, 34, 40))
    d.rounded_rectangle([990, 380, 1240, 420], radius=10, fill=(44, 44, 52))
    b2 = [1390, 250, 1790, 560]
    d.rounded_rectangle(b2, radius=22, fill=(238, 238, 242), outline=(210, 210, 216))
    text_a(im, (1420, 280), "浅色", fnt("Medium", 18), (120, 120, 128), k)
    d.rounded_rectangle([1420, 320, 1760, 360], radius=10, fill=(255, 255, 255))
    d.rounded_rectangle([1420, 380, 1670, 420], radius=10, fill=(226, 226, 232))
    langs = ["简体中文", "繁體中文", "English", "日本語", "한국어"]
    for i, l in enumerate(langs):
        kk, dy = rise(lt, 1.6 + i * 0.35)
        x = 960 + i * 168
        d.rounded_rectangle([x, 620 + dy, x + 150, 682 + dy], radius=14, fill=(26, 26, 31), outline=(52, 52, 60))
        text_a(im, (x + 75, 651 + dy), l, fnt("Regular", 17), TXT, kk, "mm")
    return im


def vis_oss(im, lt):
    k = B.ease((lt - 0.4) / 0.9)
    box = [960, 300, 1780, 700]
    shadow_card(im, box)
    d = ImageDraw.Draw(im)
    text_a(im, (1000, 340), "MIT License", fnt("Bold", 26), TXT, k)
    lines = ["源码可读，可自行构建", "Gitee / GitHub 双仓", "更新日志按版本归档", "无遥测，数据不出本机"]
    for i, l in enumerate(lines):
        kk, dy = rise(lt, 1.2 + i * 0.45)
        text_a(im, (1000, 400 + i * 56 + dy), "·  " + l, fnt("Regular", 21), SUB, kk)
    return im


def vis_mobile2(im, lt):
    """手机端：趋势图与明细分页"""
    k = B.ease((lt - 0.4) / 0.9)
    box = [960, 240, 1500, 820]
    shadow_card(im, box, r=22)
    d = ImageDraw.Draw(im)
    text_a(im, (996, 276), "趋势", fnt("Medium", 18), SUB, k)
    for gi in range(4):
        y = 360 + gi * 90
        d.line([996, y, 1464, y], fill=(34, 34, 40), width=1)
    pts = []
    for i in range(80):
        x = 996 + i * (468 / 79)
        y = 700 - (60 * math.sin(i * 0.2 + lt * 1.4) + 30 * math.sin(i * 0.6))
        pts.append((x, y))
    if k > .3:
        d.line(pts, fill=ACC, width=3, joint="curve")
    text_a(im, (996, 740), "近 1 分钟 · CPU / GPU / 温度", fnt("Regular", 16), DIM, k)
    return im


# ---------- 时间轴（每段长度不同，不循环） ----------
# (名称, 权重秒数, 标题, kicker, bullets, 视觉)
PLAN = [
    ("dash", 12, "桌面控制台", "01 · 三源合一",
     ["AIDA64 / HWiNFO 共享内存优先", "缺失时回退 WMI / PDH / NVML", "实时曲线 · 历史无侵入"], vis_dash),
    ("fan", 11, "8 点温度曲线", "02 · 风扇控制",
     ["直写 NVML，不依赖 Afterburner", "≥83℃ 自动交回固件", "一键恢复自动曲线"], vis_fan),
    ("media", 12, "手机遥控播放", "03 · 媒体控制",
     ["读取 Windows 正在播放", "播放 / 暂停 / 切歌 / 音量"], vis_media),
    ("disk", 10, "分别看时间与空间", "04 · 磁盘健康",
     ["活动时间 ≥90% 直接标红", "避免被 100% 卡顿误导"], vis_disk),
    ("phone", 13, "iOS 风格 · 同一份数据", "05 · 手机接收端",
     ["局域网直连 / 配对码 / 扫码 / 4G", "深色浅色自动跟随"], None),
    ("mobile2", 11, "趋势与明细", "06 · 手机端图表",
     ["近 1 分钟趋势曲线", "分项明细：CPU / GPU / 内存 / 温度"], vis_mobile2),
    ("widget", 12, "桌面小组件", "07 · 2×1 / 4×2",
     ["断连显示「点击重连」", "温度与负载一眼可见"], vis_widget),
    ("web", 11, "不装 App 也能用", "08 · Web 控制台",
     ["手机浏览器打开控制台地址", "界面与桌面端一致"], None),
    ("pair", 10, "扫码配对", "09 · 连接方式",
     ["配对码 / 二维码，一次搞定", "同网直连 · 外网走隧道"], None),
    ("relay", 11, "出门也能连", "10 · 中继隧道",
     ["relay.liuzifeng.top", "断线自动重连"], vis_relay),
    ("tray", 10, "托盘常驻 · 开机自启", "11 · 常驻运行",
     ["单实例运行，重复启动只提醒", "开机自启 + 15 秒健康自检"], vis_tray),
    ("theme", 12, "五语言 · 深浅主题", "12 · 界面",
     ["简体 / 繁體 / English / 日本語 / 한국어", "深色为主，浅色同样精修"], vis_theme),
    ("oss", 9, "开源与更新", "13 · MIT",
     ["源码可读，可自行构建", "更新检查 + 更新日志"], vis_oss),
]
INTRO, OUTRO, FADE = 9.0, 11.0, 0.35
_total_w = sum(p[1] for p in PLAN)
_avail = DUR - INTRO - OUTRO
SCALE = _avail / _total_w
SEGS = []
_t = INTRO
for name, w, title, kick, bullets, fn in PLAN:
    d = round(w * SCALE, 2)
    SEGS.append((_t, _t + d, name, title, kick, bullets, fn))
    _t += d
# 末尾对齐
if SEGS:
    a, b, n, ti, ki, bu, fn = SEGS[-1]
    SEGS[-1] = (a, DUR - OUTRO, n, ti, ki, bu, fn)


def draw_seg(seg, t, local_t):
    name, title, kick, bullets, fn = seg[2], seg[3], seg[4], seg[5], seg[6]
    if name == "phone":
        return B.sc_phone(t, local_t)
    if name == "web":
        return B.sc_web(t, local_t)
    if name == "pair":
        return B.sc_pair(t, local_t)
    return feature(t, local_t, kick, title, bullets, fn)


def frame_at(t):
    if t < INTRO:
        return sc_title(t, t)
    if t >= DUR - OUTRO:
        return sc_outro(t, t - (DUR - OUTRO))
    for seg in SEGS:
        if seg[0] <= t < seg[1]:
            lt = t - seg[0]
            im = draw_seg(seg, t, lt)
            base = bg(0)
            win = clamp(lt / FADE)
            if win < 1:
                im = Image.blend(base, im, win)
            else:
                wout = clamp((seg[1] - t) / FADE)
                if wout < 1:
                    im = Image.blend(base, im, wout)
            return im
    return sc_outro(t, 1.0)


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
    for s in SEGS:
        print(f"  {s[0]:6.1f}–{s[1]:6.1f}  {s[2]:7}  {s[3]}")
    main()
