import subprocess, math, os, pathlib, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FF = r"C:\Users\liuzi\AppData\Local\JianyingPro\Apps\11.6.0.14552\ffmpeg.exe"
AUD = r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\docs\site\audio\Excalibur-Mili.ogg"
OUT = r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\dist\promo\Excalibur-promo-full.mp4"
FONTD = pathlib.Path(r"G:\迅雷下载\HarmonyOS-Sans\HarmonyOS Sans\HarmonyOS_Sans_SC")

W, H, FPS = 1600, 900, 24
DUR = 178.55
N = int(DUR * FPS)

BG = (11, 13, 18)
TXT = (233, 236, 242)
SUB = (150, 158, 172)
C1 = (34, 211, 238)    # cyan
C2 = (139, 92, 246)    # violet
CARD = (19, 23, 32)
LINE = (35, 42, 54)


def fnt(w, s):
    return ImageFont.truetype(str(FONTD / f"HarmonyOS_Sans_SC_{w}.ttf"), s)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(t):
    return t * t * (3 - 2 * t)


def fade_in(t, start, dur=0.8):
    return clamp((t - start) / dur)


def bg_frame(t):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    for y in range(0, H, 4):
        k = y / H
        d.rectangle([0, y, W, y + 4], fill=(int(11 + 9 * k), int(13 + 8 * k), int(18 + 18 * k)))
    # 缓慢移动的柔光
    gx = W * 0.5 + math.sin(t * 0.25) * W * 0.18
    gy = H * 0.35 + math.cos(t * 0.19) * H * 0.12
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([gx - 520, gy - 380, gx + 520, gy + 380], fill=(46, 38, 104))
    gd.ellipse([W * 0.15 - 400 + math.sin(t * 0.3) * 120, H * 0.8 - 320, W * 0.15 + 400, H * 0.8 + 320], fill=(8, 48, 58))
    glow = glow.filter(ImageFilter.GaussianBlur(150))
    return Image.blend(im, glow, 0.55)


def card(im, box, r=18, fill=CARD, outline=LINE):
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline)


def ring(d, cx, cy, rad, frac, color, label, val, w=9):
    d.arc([cx - rad, cy - rad, cx + rad, cy + rad], 0, 360, fill=LINE, width=w)
    d.arc([cx - rad, cy - rad, cx + rad, cy + rad], -90, -90 + 360 * clamp(frac), fill=color, width=w)
    d.text((cx, cy - 10), val, font=fnt("Bold", 30), fill=TXT, anchor="mm")
    d.text((cx, cy + 26), label, font=fnt("Regular", 16), fill=SUB, anchor="mm")


def spark(d, pts, color, w=3):
    if len(pts) > 1:
        d.line(pts, fill=color, width=w, joint="curve")


def scene_title(t):
    im = bg_frame(t)
    d = ImageDraw.Draw(im)
    a = fade_in(t, 0.2, 1.2)
    s = 1.0 + 0.04 * (1 - a)
    icon = Image.open(r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\docs\site\images\app-icon.png").convert("RGBA")
    sz = int(170 * s)
    icon = icon.resize((sz, sz), Image.LANCZOS)
    im.paste(icon, (W // 2 - sz // 2, 210), icon)
    d.text((W // 2, 420), "Excαlibur", font=fnt("Bold", 112), fill=TXT, anchor="ma")
    d.text((W // 2, 560), "把机器的每一次心跳，看清楚", font=fnt("Regular", 36), fill=SUB, anchor="ma")
    d.text((W // 2, 620), "Windows 主端 + Android 接收端 · 跨平台硬件监控", font=fnt("Regular", 24), fill=(110, 118, 132), anchor="ma")
    return im


def scene_dash(t, lt):
    im = bg_frame(t)
    d = ImageDraw.Draw(im)
    card(im, [90, 130, 1510, 800])
    d.text((130, 165), "DESKTOP-Q2FDTCl", font=fnt("Bold", 34), fill=TXT)
    d.text((130, 212), "i5-13600K · RTX 3080 · 32 GB · Windows 11 26H2", font=fnt("Regular", 20), fill=SUB)
    d.ellipse([1440, 180, 1456, 196], fill=(74, 222, 128))
    d.text((1470, 178), "已连接", font=fnt("Regular", 18), fill=(120, 200, 150))

    cpu = 42 + 26 * math.sin(lt * 1.1) + 10 * math.sin(lt * 2.7)
    gpu = 58 + 22 * math.sin(lt * 0.9 + 1.2) + 8 * math.sin(lt * 3.3)
    mem = 36 + 8 * math.sin(lt * 0.5)
    temp = 63 + 12 * math.sin(lt * 0.7 + 0.6) + 3 * math.sin(lt * 2.1)
    for i, (cx, frac, col, lab, val) in enumerate([
        (330, cpu / 100, C2, "CPU", f"{cpu:.0f}%"),
        (650, gpu / 100, C1, "GPU", f"{gpu:.0f}%"),
        (970, mem / 100, (74, 222, 128), "内存占用", f"{mem:.0f}%"),
        (1290, temp / 100, (251, 146, 60), "CPU 温度", f"{temp:.0f}℃")]):
        ring(d, cx, 400, 92, frac, col, lab, val)

    # 实时曲线
    d.text((130, 545), "实时负载（近 60 秒）", font=fnt("Medium", 20), fill=SUB)
    for gi in range(5):
        y = 600 + gi * 40
        d.line([130, y, 1470, y], fill=(26, 31, 42), width=1)
    pts_a, pts_b = [], []
    for i in range(120):
        x = 130 + i * (1340 / 119)
        yy = 760 - (30 * math.sin(i * 0.18 + lt * 2.0) + 14 * math.sin(i * 0.53 + lt * 1.1) + 60)
        pts_a.append((x, yy))
        yb = 760 - (24 * math.sin(i * 0.22 + lt * 1.6 + 2) + 60)
        pts_b.append((x, yb))
    spark(d, pts_b, (90, 100, 120), 2)
    spark(d, pts_a, C1, 3)
    d.text((130, 820), "风扇 1280 RPM · 网络 ↑ 12.4 MB/s ↓ 86.1 MB/s · 磁盘 41℃", font=fnt("Regular", 19), fill=(120, 128, 142))
    return im


def scene_fan(t, lt):
    im = bg_frame(t)
    d = ImageDraw.Draw(im)
    card(im, [90, 120, 1510, 810])
    d.text((130, 158), "风扇曲线 · 8 点温控", font=fnt("Bold", 34), fill=TXT)
    d.text((130, 205), "NVML 直写 · 不依赖 Afterburner", font=fnt("Regular", 20), fill=SUB)

    ox, oy, gw, gh = 220, 700, 1180, 420
    d.line([ox, oy, ox + gw, oy], fill=(60, 68, 84), width=2)
    d.line([ox, oy, ox, oy - gh], fill=(60, 68, 84), width=2)
    for i in range(0, 101, 20):
        x = ox + gw * i / 100
        d.line([x, oy, x, oy + 8], fill=(60, 68, 84), width=1)
        d.text((x, oy + 14), f"{i}℃", font=fnt("Regular", 15), fill=(110, 118, 132), anchor="ma")
    for i in range(0, 101, 25):
        y = oy - gh * i / 100
        d.text((ox - 16, y), f"{i}%", font=fnt("Regular", 15), fill=(110, 118, 132), anchor="rm")

    pts = [(40, 30), (50, 35), (60, 45), (70, 58), (75, 70), (80, 82), (83, 92), (88, 100)]
    prog = clamp(lt / 6.0)
    shown = int(len(pts) * prog) + 1
    xy = [(ox + gw * p / 100, oy - gh * v / 100) for p, v in pts]
    spark(d, xy[:shown], C1, 4)
    for i, (x, y) in enumerate(xy[:shown]):
        d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=C1)
    if shown >= len(pts):
        d.rounded_rectangle([ox + gw * 0.80, oy - gh - 46, ox + gw * 0.96, oy - gh - 6], radius=8, fill=(60, 24, 24), outline=(160, 60, 60))
        d.text((ox + gw * 0.815, oy - gh - 38), "≥83℃ 交回固件", font=fnt("Medium", 17), fill=(252, 165, 165))

    cur = clamp((lt - 6) / 4.0)
    if cur > 0:
        tx = ox + gw * (0.4 + 0.45 * cur)
        d.line([tx, oy, tx, oy - gh], fill=(80, 50, 160), width=1)
        d.text((tx, oy - gh - 26), f"{40 + 48 * cur:.0f}℃", font=fnt("Medium", 18), fill=C2, anchor="ma")
    return im


def phone(im, cx, cy, w, h, prog):
    box = [cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2]
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(box, radius=34, fill=(9, 11, 15), outline=(48, 54, 68), width=2)
    d.rounded_rectangle([box[0] + 10, box[1] + 10, box[2] - 10, box[3] - 10], radius=26, fill=(14, 16, 21))
    return box


def scene_phone(t, lt):
    im = bg_frame(t)
    d = ImageDraw.Draw(im)
    box = phone(im, 1180, 450, 420, 700, lt)
    x0, y0 = box[0] + 28, box[1] + 34

    d.text((x0, y0), "DESKTOP-Q2FDTCl", font=fnt("Bold", 20), fill=TXT)
    d.text((x0, y0 + 26), "实时概览 · 每 2 秒刷新", font=fnt("Regular", 14), fill=SUB)

    appear = clamp((lt - 1.0) / 0.8)
    yy = y0 + 66
    for i, (lab, val, col) in enumerate([
        ("CPU", 42 + 18 * math.sin(lt * 1.3), C2),
        ("GPU", 61 + 14 * math.sin(lt * 0.9 + 1), C1),
        ("内存", 37.2, (74, 222, 128)),
        ("温度", 66 + 5 * math.sin(lt * 1.7), (251, 146, 60))]):
        if appear * 4 <= i:
            break
        card(im, [x0 - 4, yy, box[2] - 28, yy + 96], r=14)
        d.text((x0 + 16, yy + 16), lab, font=fnt("Medium", 16), fill=SUB)
        txt = f"{val:.1f}" if isinstance(val, float) and lab == "内存" else (f"{val:.0f}%" if lab != "温度" else f"{val:.0f}℃")
        d.text((x0 + 16, yy + 44), txt, font=fnt("Bold", 30), fill=TXT)
        d.arc([box[2] - 110, yy + 22, box[2] - 46, yy + 86], -90, -90 + 300 * clamp(val / 100 if lab != "温度" else val / 90), fill=col, width=6)
        yy += 108

    d.text((120, 300), "03 · 手机端", font=fnt("Medium", 24), fill=C1)
    d.text((120, 346), "iOS 风格 · 同一份数据", font=fnt("Bold", 64), fill=TXT)
    for i, line in enumerate(["局域网直连 / 配对码 / 扫码 / 4G", "出门也能看，数据不出自己机器"]):
        if lt > 2 + i * 1.0:
            d.text((120, 450 + i * 46), line, font=fnt("Regular", 26), fill=SUB)
    return im


def scene_features(t, lt):
    im = bg_frame(t)
    d = ImageDraw.Draw(im)
    items = [("三源合一", "AIDA64 / HWiNFO 共享内存 → WMI / PDH / NVML 回退"),
             ("风扇控制", "8 点曲线直写 NVML，≥83℃ 自动交回固件"),
             ("媒体控制", "读取 Windows 正在播放，手机端播放/暂停/切歌"),
             ("磁盘健康", "活动时间与剩余空间分开看，占用 ≥90% 标红"),
             ("手机 Web 控制台", "不装 App 也能用：手机浏览器打开控制台地址"),
             ("自定义背景", "PC 与手机都能换图，遮罩保证可读")]
    d.text((120, 120), "它是什么", font=fnt("Bold", 52), fill=TXT)
    d.text((120, 200), "一个常驻托盘的桌面程序 + 一个 iOS 风格的手机端", font=fnt("Regular", 24), fill=SUB)
    for i, (title, desc) in enumerate(items):
        a = clamp((lt - 1.2 - i * 0.9) / 0.7)
        if a <= 0:
            continue
        y = 280 + i * 96
        card(im, [120, y, 1480, y + 78], r=14)
        d.text((146, y + 22), title, font=fnt("Bold", 25), fill=TXT)
        d.text((520, y + 26), desc, font=fnt("Regular", 20), fill=SUB)
        d.rectangle([120, y, 124, y + 78], fill=C2 if i % 2 == 0 else C1)
    return im


def scene_pair(t, lt):
    im = bg_frame(t)
    d = ImageDraw.Draw(im)
    card(im, [120, 140, 760, 760])
    d.text((170, 190), "扫码配对", font=fnt("Bold", 44), fill=TXT)
    d.text((170, 250), "手机扫一次，之后自动连上", font=fnt("Regular", 22), fill=SUB)
    # 二维码
    qx, qy, qs = 210, 320, 300
    d.rectangle([qx, qy, qx + qs, qy + qs], fill=(240, 242, 246))
    for r in range(18):
        for c in range(18):
            if (r * 7 + c * 13 + (r * c) % 5) % 3 == 0:
                d.rectangle([qx + 16 + c * 15, qy + 16 + r * 15, qx + 16 + c * 15 + 13, qy + 16 + r * 15 + 13], fill=(12, 14, 18))
    scan = (lt * 0.9) % 1.0
    sy = qy + qs * scan
    d.rectangle([qx, sy, qx + qs, sy + 3], fill=C1)

    d.text((170, 660), "http://<局域网 IP>:8900", font=fnt("Regular", 22), fill=SUB)

    d.text((840, 300), "04 · 连接方式", font=fnt("Medium", 24), fill=C1)
    d.text((840, 346), "局域网 / 中继 / 扫码", font=fnt("Bold", 52), fill=TXT)
    rows = ["同一 Wi-Fi：直接连 8900", "外网：走 relay.liuzifeng.top 隧道", "配对码 / 二维码：一次搞定"]
    for i, r in enumerate(rows):
        if lt > 1.5 + i * 0.9:
            d.text((840, 440 + i * 52), "· " + r, font=fnt("Regular", 24), fill=SUB)
    return im


def scene_outro(t, lt):
    im = bg_frame(t)
    d = ImageDraw.Draw(im)
    a = fade_in(lt, 0.1, 1.0)
    icon = Image.open(r"G:\Users\liuzi\Documents\deepseek-harness\default-workspace\Excalibur\docs\site\images\app-icon.png").convert("RGBA").resize((120, 120), Image.LANCZOS)
    im.paste(icon, (W // 2 - 60, 200), icon)
    d.text((W // 2, 360), "Excαlibur 1.2", font=fnt("Bold", 86), fill=TXT, anchor="ma")
    d.text((W // 2, 470), "Windows 10/11 · Android 8.0+ · MIT 开源", font=fnt("Regular", 26), fill=SUB, anchor="ma")
    bw, bh = 460, 84
    pulse = 0.5 + 0.5 * math.sin(lt * 3.0)
    d.rounded_rectangle([W // 2 - bw // 2, 540, W // 2 + bw // 2, 540 + bh], radius=16, fill=(34, 211, 238))
    d.text((W // 2, 540 + bh // 2), "www.liuzifeng.top", font=fnt("Bold", 32), fill=(6, 20, 26), anchor="mm")
    d.ellipse([W // 2 - 3, 660, W // 2 + 3, 666], fill=(int(34 + 80 * pulse), int(211 * (1 - pulse * 0.4)), 238))
    return im


FADE = 0.8


def frame_at(t):
    if t < 10:
        im = scene_title(t)
    elif t < 42:
        im = scene_dash(t, t - 10)
    elif t < 74:
        im = scene_fan(t, t - 42)
    elif t < 106:
        im = scene_phone(t, t - 74)
    elif t < 138:
        im = scene_features(t, t - 106)
    elif t < 160:
        im = scene_pair(t, t - 138)
    else:
        im = scene_outro(t, t - 160)
    return im


def main():
    pathlib.Path(OUT).parent.mkdir(parents=True, exist_ok=True)
    cmd = [FF, "-hide_banner", "-loglevel", "error", "-y",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", AUD, "-map", "0:v", "-map", "1:a",
           "-c:v", "h264_nvenc", "-preset", "p5", "-b:v", "6M", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(N):
        t = i / FPS
        im = frame_at(t)
        p.stdin.write(im.tobytes())
        if i % 240 == 0:
            print(f"{i}/{N}  t={t:.1f}s", flush=True)
        # 场景交界淡入
    p.stdin.close()
    rc = p.wait()
    print("rc:", rc, "| out:", OUT, os.path.getsize(OUT) // 1048576, "MB")


if __name__ == "__main__":
    main()
