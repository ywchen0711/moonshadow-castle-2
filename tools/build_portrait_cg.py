"""The hero's HUD portrait from Charles Gabriel's 48x48 faces (CC-BY 3.0, OpenGameArt): the young warrior, his blond
hair recoloured silver-white to match Rowan's sprite. Writes assets/sprites/portrait.png (48x48).

    python tools/build_portrait_cg.py [preview.png]
"""
import colorsys, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'art', 'portraits', 'charlesgabriel-48x48-faces', 'CGabrielFaces48x48.png')
CELL = (0, 48, 48, 96)   # the young warrior

def is_hair(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    return 0.095 <= h <= 0.19 and s > 0.35 and l > 0.18      # blond and its golden-brown shading, not the peach skin

def silver(r, g, b, a):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    l2 = min(0.97, 0.30 + l * 0.85)                         # brighter: white hair, the darkest shading a cool grey
    r2, g2, b2 = colorsys.hls_to_rgb(0.70, l2, 0.12 + (1 - l2) * 0.25)   # a faint lavender tint in the shadows
    return (round(r2 * 255), round(g2 * 255), round(b2 * 255), a)

def build():
    im = Image.open(SRC).convert('RGBA').crop(CELL)
    px = im.load(); W, H = im.size
    done = set()
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if a and is_hair(r, g, b): px[x, y] = silver(r, g, b, a); done.add((x, y))
    # the darkest strand edges are a deep orange-brown, like the skin's shadow: take those that touch the hair, above the chin
    for _ in range(3):
        add = []
        for y in range(0, 34):
            for x in range(W):
                if (x, y) in done: continue
                r, g, b, a = px[x, y]
                if not a: continue
                h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
                if 0.03 <= h <= 0.12 and l < 0.42 and s > 0.3 and any((x + dx, y + dy) in done for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                    add.append((x, y))
        for x, y in add: px[x, y] = silver(*px[x, y]); done.add((x, y))
    return im

if __name__ == '__main__':
    im = build()
    im.save(os.path.join(ROOT, 'assets', 'sprites', 'portrait.png'))
    if len(sys.argv) > 1:
        src = Image.open(SRC).convert('RGBA').crop(CELL)
        out = Image.new('RGBA', (48 * 2 + 8, 48), (40, 36, 60, 255)); out.alpha_composite(src, (0, 0)); out.alpha_composite(im, (56, 0))
        out.resize((out.width * 6, out.height * 6), Image.NEAREST).save(sys.argv[1])
    print('portrait.png', im.size)
