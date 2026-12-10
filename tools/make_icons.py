"""Draw the budget calendar app icons into ../icons: a #e9503f rounded square with a white calendar glyph.

Run: python tools/make_icons.py   (needs Pillow)
- icon-192.png, icon-512.png: rounded square, transparent corners.
- maskable-512.png: full-bleed square (Android applies its own shape); the glyph stays inside the
  maskable safe zone, a centred circle 80% of the icon wide.
"""
from pathlib import Path

from PIL import Image, ImageDraw

RED = (0xE9, 0x50, 0x3F, 255)
WHITE = (255, 255, 255, 255)
OUT = Path(__file__).resolve().parent.parent / "icons"
SUPERSAMPLE = 4  # draw large, then shrink, for smooth edges


def draw_calendar(d: ImageDraw.ImageDraw, cx: float, cy: float, w: float) -> None:
    """White calendar glyph, w wide, centred on (cx, cy): outlined page, solid header band, two binder rings, 3x2 days."""
    h = w * 0.86
    x0, x1 = cx - w / 2, cx + w / 2
    y0 = cy - h / 2 + w * 0.04  # nudge down so the rings above the page balance the glyph
    y1 = y0 + h
    stroke = round(w * 0.085)
    radius = w * 0.14
    header = h * 0.27

    d.rounded_rectangle((x0, y0, x1, y1), radius=radius, outline=WHITE, width=stroke)
    d.rounded_rectangle((x0, y0, x1, y0 + header), radius=radius, fill=WHITE)
    d.rectangle((x0, y0 + header / 2, x1, y0 + header), fill=WHITE)  # square off the band's bottom corners

    ring_w, ring_h = w * 0.09, h * 0.22
    for fx in (0.3, 0.7):
        rx = x0 + w * fx
        d.rounded_rectangle((rx - ring_w / 2, y0 - ring_h / 2, rx + ring_w / 2, y0 + ring_h / 2), radius=ring_w / 2, fill=WHITE)

    cell = w * 0.13
    left, right = x0 + w * 0.25, x1 - w * 0.25
    top, bottom = y0 + header + h * 0.2, y1 - h * 0.2
    for row in range(2):
        for col in range(3):
            px = left + (right - left) * col / 2
            py = top + (bottom - top) * row
            d.rounded_rectangle((px - cell / 2, py - cell / 2, px + cell / 2, py + cell / 2), radius=cell * 0.28, fill=WHITE)


def make(name: str, size: int, maskable: bool) -> None:
    s = size * SUPERSAMPLE
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle((0, 0, s, s), fill=RED)
        glyph = 0.46
    else:
        d.rounded_rectangle((0, 0, s - 1, s - 1), radius=s * 0.22, fill=RED)
        glyph = 0.56
    draw_calendar(d, s / 2, s / 2, s * glyph)
    img.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    make("icon-192.png", 192, maskable=False)
    make("icon-512.png", 512, maskable=False)
    make("maskable-512.png", 512, maskable=True)
    print("wrote", ", ".join(p.name for p in sorted(OUT.glob("*.png"))))
