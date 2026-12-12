"""App icon generator for খরচের খাতা — run: python tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)
S = 2048  # draw big, downscale for smooth edges


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(size):
    c1, c2, c3 = (106, 76, 255), (168, 76, 255), (255, 92, 154)
    g = Image.new("RGB", (size, size))
    px = g.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * size)
            px[x, y] = lerp(c1, c2, t * 2) if t < 0.5 else lerp(c2, c3, (t - 0.5) * 2)
    return g


def draw_icon(maskable=False):
    bg = gradient(256).resize((S, S), Image.BICUBIC).convert("RGBA")
    # soft decorative bubbles
    deco = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(deco)
    d.ellipse((1250, -350, 2350, 750), fill=(255, 255, 255, 34))
    d.ellipse((-400, 1400, 600, 2400), fill=(255, 255, 255, 26))
    bg = Image.alpha_composite(bg, deco)

    # content scale (maskable icons need content inside the central safe zone)
    k = 0.78 if maskable else 1.0
    ox = oy = S * (1 - k) / 2

    def P(x, y):
        return (ox + x * k, oy + y * k)

    def R(x1, y1, x2, y2):
        return (*P(x1, y1), *P(x2, y2))

    # shadow layer
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle(R(470, 430, 1430, 1650), radius=110 * k, fill=(40, 10, 90, 120))
    sd.ellipse(R(1060, 1080, 1760, 1780), fill=(60, 20, 60, 130))
    sh = sh.filter(ImageFilter.GaussianBlur(45))
    bg = Image.alpha_composite(bg, sh)

    lay = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    # notebook (khata)
    d.rounded_rectangle(R(440, 380, 1400, 1600), radius=100 * k, fill=(255, 255, 255, 255))
    d.rounded_rectangle(R(440, 380, 620, 1600), radius=100 * k, fill=(232, 224, 255, 255))
    d.rectangle(R(540, 380, 620, 1600), fill=(232, 224, 255, 255))
    # spiral rings
    for y in range(500, 1550, 150):
        d.rounded_rectangle(R(500, y, 680, y + 46), radius=23 * k, fill=(120, 90, 230, 255))
    # margin + lines
    d.rectangle(R(740, 430, 754, 1550), fill=(255, 120, 160, 255))
    for i, y in enumerate(range(600, 1500, 150)):
        w = 1260 if i % 2 == 0 else 1120
        d.rounded_rectangle(R(810, y, w, y + 34), radius=17 * k, fill=(205, 195, 245, 255))
    # title bar on page
    d.rounded_rectangle(R(810, 470, 1180, 530), radius=30 * k, fill=(106, 76, 255, 255))

    # coin
    d.ellipse(R(1080, 1100, 1740, 1760), fill=(255, 176, 32, 255))
    d.ellipse(R(1120, 1140, 1700, 1720), fill=(255, 205, 64, 255))
    d.ellipse(R(1170, 1190, 1650, 1670), outline=(235, 150, 20, 255), width=int(16 * k))
    # shine
    d.pieslice(R(1170, 1190, 1650, 1670), 200, 250, fill=(255, 232, 140, 255))
    d.ellipse(R(1200, 1220, 1620, 1640), fill=(255, 205, 64, 255))

    font = ImageFont.truetype("C:/Windows/Fonts/seguibl.ttf", int(420 * k))
    cx, cy = P(1410, 1430)
    d.text((cx + 10 * k, cy + 14 * k), "₹", font=font, anchor="mm", fill=(210, 120, 10, 255))
    d.text((cx, cy), "₹", font=font, anchor="mm", fill=(255, 255, 255, 255))

    img = Image.alpha_composite(bg, lay)

    if not maskable:  # rounded square app shape
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.225), fill=255)
        out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        out.paste(img, (0, 0), mask)
        img = out
    return img


regular = draw_icon(False)
maskable = draw_icon(True)
for size in (512, 192, 96, 32):
    name = "favicon-32.png" if size == 32 else f"icon-{size}.png"
    regular.resize((size, size), Image.LANCZOS).save(OUT / name)
maskable.resize((512, 512), Image.LANCZOS).save(OUT / "icon-maskable-512.png")
maskable.resize((192, 192), Image.LANCZOS).save(OUT / "icon-maskable-192.png")
maskable.convert("RGB").resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png")
print("icons written to", OUT)
