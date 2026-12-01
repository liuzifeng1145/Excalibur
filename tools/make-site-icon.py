#!/usr/bin/env python3
"""Generate the personal-site icon set and OG image from the alpha mark.

The master artwork lives at docs/site/images/site-icon-source.png (the
Excαlibur alpha tile). It feeds the favicon, PWA icons, apple-touch icon,
header avatar and OG image so the browser tab and the site share one mark.

Outputs (docs/site):
  favicon.ico
  apple-touch-icon.png
  images/site-icon-192.png
  images/site-icon-512.png
  images/site-icon.png
  images/site-og.jpg
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs" / "site"
IMG = SITE / "images"
SOURCE = IMG / "site-icon-source.png"

src = Image.open(SOURCE).convert("RGBA")
src.save(IMG / "site-icon.png")
for size, path in [
    (192, IMG / "site-icon-192.png"),
    (512, IMG / "site-icon-512.png"),
    (180, SITE / "apple-touch-icon.png"),
]:
    src.resize((size, size), Image.LANCZOS).save(path)
src.save(SITE / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])

# 1200x630 OG card: dark gradient, soft emerald glow, centered alpha tile.
og = Image.new("RGB", (1200, 630))
d = ImageDraw.Draw(og)
for y in range(630):
    t = y / 629
    d.line([(0, y), (1200, y)], fill=(round(11 + 9 * t), round(13 + 5 * t), round(18 + 8 * t)))
glow = Image.new("RGBA", (1200, 630), (0, 0, 0, 0))
ImageDraw.Draw(glow).ellipse([440, 135, 760, 455], fill=(94, 234, 212, 38))
og = Image.alpha_composite(og.convert("RGBA"), glow.filter(ImageFilter.GaussianBlur(45))).convert("RGB")
icon = src.resize((300, 300), Image.LANCZOS)
og.paste(icon, (450, 165), icon)
og.save(IMG / "site-og.jpg", quality=90, optimize=True)
print("site icon set generated from", SOURCE)
