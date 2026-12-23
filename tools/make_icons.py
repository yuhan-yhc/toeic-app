"""Draw the app icons (public/icons/*.png). Run: python3 tools/make_icons.py"""
import os
from pathlib import Path

import matplotlib
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "icons"
FONT = os.path.join(os.path.dirname(matplotlib.__file__), "mpl-data/fonts/ttf/DejaVuSans-Bold.ttf")


def draw(size: int, pad_ratio: float, rounded: bool) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    bg = (15, 23, 42, 255)
    if rounded:
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=bg)
    else:
        d.rectangle([0, 0, size, size], fill=bg)
    inner = size * (1 - 2 * pad_ratio)
    font = ImageFont.truetype(FONT, int(inner * 0.42))
    text = "900"
    box = d.textbbox((0, 0), text, font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    x, y = (size - w) / 2 - box[0], (size - h) / 2 - box[1] - size * 0.04
    d.text((x, y), text, font=font, fill=(255, 255, 255, 255))
    bar_w, bar_h = inner * 0.5, max(2, size * 0.035)
    by = y + box[3] + size * 0.07
    d.rounded_rectangle([(size - bar_w) / 2, by, (size + bar_w) / 2, by + bar_h], radius=bar_h / 2,
                        fill=(250, 204, 21, 255))
    return img


OUT.mkdir(parents=True, exist_ok=True)
draw(192, 0.08, True).save(OUT / "icon-192.png")
draw(512, 0.08, True).save(OUT / "icon-512.png")
draw(512, 0.18, False).save(OUT / "icon-512-maskable.png")
draw(180, 0.06, False).convert("RGB").save(OUT / "apple-touch-icon.png")
print("icons written to", OUT)
