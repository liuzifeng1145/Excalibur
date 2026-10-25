"""Generate the adaptive launcher icon (foreground layers + XML) for Excαlibur.

Legacy mipmap PNGs are left untouched; we add an anydpi-v26 adaptive icon so Android 8+
renders the α mark on the app's dark background instead of a white square.
"""
import pathlib

from PIL import Image, ImageDraw, ImageFont

RES = pathlib.Path(__file__).resolve().parents[1] / "apps" / "android" / "app" / "src" / "main" / "res"

# 108dp foreground, 72dp safe zone -> draw the glyph at ~55% of the canvas
SIZES = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}
BG = "#0B0D12"
GLYPH = "#C4B5FD"

FONTS = [
    r"C:\Windows\Fonts\segoeui.ttf",
    r"C:\Windows\Fonts\arial.ttf",
    r"C:\Windows\Fonts\calibri.ttf",
]


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONTS:
        try:
            return ImageFont.truetype(path, size)
        except Exception:
            continue
    return ImageFont.load_default()


def make_foreground(px: int) -> Image.Image:
    img = Image.new("RGBA", (px, px), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    font = load_font(int(px * 0.52))
    text = "α"
    box = draw.textbbox((0, 0), text, font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    draw.text(((px - w) / 2 - box[0], (px - h) / 2 - box[1]), text, font=font, fill=GLYPH)
    return img


def main() -> None:
    for density, px in SIZES.items():
        folder = RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        image = make_foreground(px)
        image.save(folder / "ic_launcher_foreground.png")
        print(f"mipmap-{density}: ic_launcher_foreground.png {px}x{px}")

    values = RES / "values"
    values.mkdir(parents=True, exist_ok=True)
    (values / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">'
        + BG
        + "</color>\n</resources>\n",
        encoding="utf-8",
    )

    anydpi = RES / "mipmap-anydpi-v26"
    anydpi.mkdir(parents=True, exist_ok=True)
    adaptive = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@color/ic_launcher_background" />\n'
        '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n'
        '    <monochrome android:drawable="@mipmap/ic_launcher_foreground" />\n'
        "</adaptive-icon>\n"
    )
    (anydpi / "ic_launcher.xml").write_text(adaptive, encoding="utf-8")
    (anydpi / "ic_launcher_round.xml").write_text(adaptive, encoding="utf-8")
    print("adaptive icon xml written")


if __name__ == "__main__":
    main()
