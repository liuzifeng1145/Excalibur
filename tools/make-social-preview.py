"""Generate the GitHub social preview (1280x640) for Excαlibur.

左：标题 + 一句话 + 规格标签；右：桌面控制台截图（圆角、描边）。
"""
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
SHOT = ROOT / "docs" / "images" / "desktop-overview.png"
OUT = ROOT / "docs" / "images" / "social-preview.png"

W, H = 1280, 640
BG_TOP = (10, 12, 18)
BG_BOTTOM = (18, 20, 30)
ACCENT = (139, 92, 246)
ACCENT2 = (34, 211, 238)
TEXT = (236, 238, 244)
MUTED = (150, 157, 172)

FONT_BOLD = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_REG = r"C:\Windows\Fonts\msyh.ttc"
FONT_LATIN = r"C:\Windows\Fonts\segoeuib.ttf"


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def gradient(size, top, bottom):
    img = Image.new("RGB", size, top)
    d = ImageDraw.Draw(img)
    for y in range(size[1]):
        t = y / max(1, size[1] - 1)
        d.line([(0, y), (size[0], y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return img


def rounded(img, radius):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, img.size[0] - 1, img.size[1] - 1], radius=radius, fill=255)
    out = img.convert("RGBA")
    out.putalpha(mask)
    return out


def main():
    canvas = gradient((W, H), BG_TOP, BG_BOTTOM).convert("RGBA")
    d = ImageDraw.Draw(canvas)

    # 顶部一条极细的渐变色带
    for x in range(W):
        t = x / W
        color = tuple(int(ACCENT[i] + (ACCENT2[i] - ACCENT[i]) * t) for i in range(3))
        d.line([(x, 0), (x, 3)], fill=color)

    # 左侧标题
    d.text((72, 96), "Excαlibur", font=font(FONT_LATIN, 86), fill=TEXT)
    d.text((74, 200), "跨平台硬件监控", font=font(FONT_BOLD, 34), fill=(196, 181, 253))
    d.text((74, 252), "Windows 主端 + Android 接收端", font=font(FONT_REG, 22), fill=MUTED)

    # 规格标签
    tags = ["AIDA64 / HWiNFO", "五语言", "自建中继", "AI 代码 100%", "免装 Node"]
    x, y = 74, 306
    f_tag = font(FONT_REG, 17)
    for tag in tags:
        tw = d.textlength(tag, font=f_tag)
        bw = int(tw) + 30
        if x + bw > 470:
            x = 74
            y += 44
        d.rounded_rectangle([x, y, x + bw, y + 34], radius=17, outline=(70, 74, 92), width=1)
        d.text((x + 15, y + 8), tag, font=f_tag, fill=MUTED)
        x += bw + 12

    d.text((74, 486), "致敬 Mili《Excαlibur》", font=font(FONT_REG, 18), fill=(120, 126, 140))
    d.text((74, 520), "github.com/dasabi114514/Excalibur", font=font(FONT_LATIN, 20), fill=ACCENT2)

    # 右侧截图
    if SHOT.exists():
        shot = Image.open(SHOT).convert("RGB")
        target_w = 620
        target_h = int(shot.height * target_w / shot.width)

        # 边缘渐变光晕
        glow = Image.new("RGBA", (target_w + 60, target_h + 60), (0, 0, 0, 0))
        ImageDraw.Draw(glow).rounded_rectangle([10, 10, glow.width - 10, glow.height - 10], radius=26, fill=(60, 46, 120, 110))

        thumb = shot.resize((target_w, target_h), Image.LANCZOS)
        thumb = rounded(thumb, 14)
        box_x = W - target_w - 96
        box_y = (H - target_h) // 2
        canvas.alpha_composite(glow, (box_x - 30, box_y - 30))
        canvas.alpha_composite(thumb, (box_x, box_y))
        d.rounded_rectangle([box_x, box_y, box_x + target_w, box_y + target_h], radius=14, outline=(70, 74, 92), width=2)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(OUT, "PNG")
    print("saved", OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
