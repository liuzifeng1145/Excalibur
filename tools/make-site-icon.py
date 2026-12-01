#!/usr/bin/env python3
"""Generate the personal-site icon set and OG image for liuzifeng.top.

One master tile (dark, white "mc", violet→cyan underline) is used for the
favicon, PWA icons, apple-touch icon and the avatar. OG image reuses the tile.

Outputs (docs/site):
  favicon.ico
  apple-touch-icon.png
  images/site-icon-192.png
  images/site-icon-512.png
  images/site-icon.png
  images/site-og.jpg
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs" / "site"
IMG = SITE / "images"
FONT_BOLD = ROOT / "apps" / "windows-agent" / "web" / "fonts" / "HarmonySansSC-Bold.ttf"
FONT_REG = ROOT / "apps" / "windows-agent" / "web" / "fonts" / "HarmonySansSC-Regular.ttf"

INK = (11, 13, 18, 255)
INK2 = (19, 26, 42, 255)
WHITE = (244, 246, 250, 255)
VIOLET = (139, 92, 246, 255)
CYAN = (34, 211, 238, 255)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(4))


def gradient_bar(size, top, bottom, w, h, radius):
    bar = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(bar)
    for x in range(w):
        d.line([(x, 0), (x, h)], fill=lerp(top, bottom, x / max(1, w - 1)))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=255)
    bar.putalpha(mask)
    return bar


def tile(size=1024):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = int(size * 0.225)
    for y in range(size):
        t = y / max(1, size - 1)
        d.line([(0, y), (size, y)], fill=lerp(INK2, INK, t))

    # soft corner glows
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([-size * .22, -size * .28, size * .72, size * .55], fill=(139, 92, 246, 62))
    g.ellipse([size * .42, size * .45, size * 1.22, size * 1.1], fill=(34, 211, 238, 42))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(size * .09)))

    # clip to rounded square
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=255)
    img.putalpha(mask)

    # inner hairline
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([2, 2, size - 3, size - 3], radius=r - 2,
                        outline=(255, 255, 255, 26), width=max(1, int(size * .004)))

    # "mc" monogram
    font = ImageFont.truetype(str(FONT_BOLD), int(size * .43))
    text = "mc"
    box = d.textbbox((0, 0), text, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    tx = (size - tw) / 2 - box[0]
    ty = size * .445 - th / 2 - box[1]
    d.text((tx + size * .006, ty + size * .012), text, font=font, fill=(0, 0, 0, 120))
    d.text((tx, ty), text, font=font, fill=WHITE)

    # violet→cyan underline
    bw, bh = int(size * .34), int(size * .032)
    bar = gradient_bar(size, VIOLET, CYAN, bw, bh, bh // 2)
    img.alpha_composite(bar, (int((size - bw) / 2), int(size * .655)))

    # cyan status dot
    dot = int(size * .034)
    d.ellipse([size * .725 - dot, size * .275 - dot, size * .725 + dot, size * .275 + dot],
              fill=CYAN, outline=INK, width=max(1, int(size * .008)))
    return img


def og_image(master):
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), INK[:3])
    d = ImageDraw.Draw(img)
    # background glows
    for cx, cy, rad, col in [(180, 80, 520, (139, 92, 246, 70)), (1050, 560, 560, (34, 211, 238, 42))]:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(layer).ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=col)
        img.paste(Image.alpha_composite(img.convert("RGBA"), layer.filter(ImageFilter.GaussianBlur(80))).convert("RGB"), (0, 0))

    d = ImageDraw.Draw(img)
    icon = master.resize((190, 190), Image.LANCZOS)
    img.paste(icon, (76, 74), icon)

    f_title = ImageFont.truetype(str(FONT_BOLD), 62)
    f_sub = ImageFont.truetype(str(FONT_REG), 30)
    f_small = ImageFont.truetype(str(FONT_REG), 24)
    d.text((76, 320), "我宣布个事", font=f_title, fill=WHITE)
    d.text((76, 396), "叫我mc玩家", font=f_title, fill=WHITE)
    d.text((76, 490), "独立开发者 / 数码爱好者 / B 站 UP 主", font=f_sub, fill=(168, 176, 192, 255))
    d.text((78, 548), "liuzifeng.top", font=f_small, fill=(34, 211, 238, 255))

    bar = gradient_bar(1200, VIOLET, CYAN, 420, 10, 5)
    img.paste(bar, (76, 300), bar)
    return img


def main():
    IMG.mkdir(parents=True, exist_ok=True)
    master = tile(1024)
    master.resize((512, 512), Image.LANCZOS).save(IMG / "site-icon-512.png")
    master.resize((192, 192), Image.LANCZOS).save(IMG / "site-icon-192.png")
    master.resize((512, 512), Image.LANCZOS).save(IMG / "site-icon.png")
    master.save(SITE / "favicon.ico", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    master.resize((180, 180), Image.LANCZOS).convert("RGB").save(SITE / "apple-touch-icon.png")
    og_image(master).save(IMG / "site-og.jpg", quality=90, optimize=True)
    print("site icon + og written")
    for p in ["favicon.ico", "apple-touch-icon.png", "images/site-icon-192.png",
              "images/site-icon-512.png", "images/site-og.jpg"]:
        print(p, (SITE / p).stat().st_size)


if __name__ == "__main__":
    main()
