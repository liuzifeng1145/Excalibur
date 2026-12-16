"""Generate localized Excαlibur social previews (1280x640): zh, en, ja."""
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
W, H = 1280, 640
BG_TOP, BG_BOTTOM = (10, 12, 18), (18, 20, 30)
ACCENT, ACCENT2 = (139, 92, 246), (34, 211, 238)
TEXT, MUTED = (236, 238, 244), (150, 157, 172)
F_ZH_B = r"C:\Windows\Fonts\msyhbd.ttc"
F_ZH = r"C:\Windows\Fonts\msyh.ttc"
F_LATIN_B = r"C:\Windows\Fonts\segoeuib.ttf"
F_LATIN = r"C:\Windows\Fonts\segoeui.ttf"
F_JA_B = r"C:\Windows\Fonts\YuGothB.ttc"
F_JA = r"C:\Windows\Fonts\YuGothM.ttc"

LANGS = {
 "zh": {"out": "social-preview.png", "shot": "desktop-overview.png",
        "title": "跨平台硬件监控", "sub": "Windows 主端 + Android 接收端",
        "tags": ["AIDA64 / HWiNFO", "五语言", "自建中继", "AI 代码 100%", "免装 Node"],
        "credit": "致敬 Mili《Excαlibur》", "fb": F_ZH_B, "fr": F_ZH},
 "en": {"out": "social-preview.en.png", "shot": "desktop-overview.en.png",
        "title": "Cross-platform hardware telemetry", "sub": "Windows host + Android receiver",
        "tags": ["AIDA64 / HWiNFO", "5 languages", "Self-hosted relay", "AI code 100%", "No Node needed"],
        "credit": "Tribute to Mili — “Excαlibur”", "fb": F_LATIN_B, "fr": F_LATIN},
 "ja": {"out": "social-preview.ja.png", "shot": "desktop-overview.ja.png",
        "title": "クロスプラットフォーム・ハードウェア監視", "sub": "Windows ホスト + Android 受信端",
        "tags": ["AIDA64 / HWiNFO", "5言語", "自前リレー", "AI コード 100%", "Node 不要"],
        "credit": "Mili「Excαlibur」に敬意を表して", "fb": F_JA_B, "fr": F_JA},
}

def font(path, size):
    try: return ImageFont.truetype(path, size)
    except Exception: return ImageFont.load_default()

def gradient(size, top, bottom):
    img = Image.new("RGB", size, top); d = ImageDraw.Draw(img)
    for y in range(size[1]):
        t = y / max(1, size[1]-1)
        d.line([(0,y),(size[0],y)], fill=tuple(int(top[i] + (bottom[i]-top[i])*t) for i in range(3)))
    return img

def rounded(img, radius):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0,0,img.size[0]-1,img.size[1]-1], radius=radius, fill=255)
    out = img.convert("RGBA"); out.putalpha(mask); return out

for lang, L in LANGS.items():
    canvas = gradient((W,H), BG_TOP, BG_BOTTOM).convert("RGBA"); d = ImageDraw.Draw(canvas)
    for x in range(W):
        t = x / W
        d.line([(x,0),(x,3)], fill=tuple(int(ACCENT[i] + (ACCENT2[i]-ACCENT[i])*t) for i in range(3)))
    d.text((72,96), "Excαlibur", font=font(F_LATIN_B, 86), fill=TEXT)
    d.text((74,200), L["title"], font=font(L["fb"], 34), fill=(196,181,253))
    d.text((74,252), L["sub"], font=font(L["fr"], 22), fill=MUTED)
    x, y = 74, 306; f_tag = font(L["fr"], 17)
    for tag in L["tags"]:
        tw = d.textlength(tag, font=f_tag); bw = int(tw) + 30
        if x + bw > 500: x = 74; y += 44
        d.rounded_rectangle([x,y,x+bw,y+34], radius=17, outline=(70,74,92), width=1)
        d.text((x+15,y+8), tag, font=f_tag, fill=MUTED)
        x += bw + 12
    d.text((74,486), L["credit"], font=font(L["fr"], 18), fill=(120,126,140))
    d.text((74,520), "github.com/liuzifeng1145/Excalibur", font=font(F_LATIN_B, 20), fill=ACCENT2)
    shot_path = ROOT / "docs/images" / L["shot"]
    if shot_path.exists():
        shot = Image.open(shot_path).convert("RGB")
        target_w = 620; target_h = int(shot.height * target_w / shot.width)
        thumb = rounded(shot.resize((target_w,target_h), Image.LANCZOS), 14)
        glow = Image.new("RGBA", (target_w+60, target_h+60), (0,0,0,0))
        ImageDraw.Draw(glow).rounded_rectangle([10,10,glow.width-10,glow.height-10], radius=26, fill=(60,46,120,110))
        box_x = W - target_w - 96; box_y = (H - target_h)//2
        canvas.alpha_composite(glow, (box_x-30, box_y-30)); canvas.alpha_composite(thumb, (box_x, box_y))
        d.rounded_rectangle([box_x,box_y,box_x+target_w,box_y+target_h], radius=14, outline=(70,74,92), width=2)
    out = ROOT / "docs/images" / L["out"]; out.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out, "PNG"); print("saved", out.name, out.stat().st_size)
