"""Rebuild assets/env_pl/rock9.png as a 3x3 atlas of rock autotiles, so big rock walls repeat every 48 px instead of 16.

Source: a 48x48 seamless rock texture (PixelLab create_image_pro job 365d7d2d, candidate 10, the 48x48 texture inside
its 64x64 canvas; tools/pixellab/_rock64_src.png). Each of the 3x3 variants is a 48x48 autotile block laid out like the
old rock9 (col 0/1/2 = left-open/neither/right-open, row 0/1/2 = top-open/neither/bottom-open); its centre texture is
the 16x16 window of the big texture at that variant's offset, and its rims (the light jagged top, the side and bottom
outlines) are copied from the old single rock9 wherever the old edge pieces differ from the old centre.
js/env.js wallTile picks the variant from the tile's position (x % 3, y % 3), so neighbouring tiles join seamlessly.
    python tools/pixellab/build_rock9.py   (reads the first, single 48x48 rock9: tools/pixellab/_rock9_single.png)"""
import os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
old = np.asarray(Image.open(os.path.join(ROOT, 'tools/pixellab/_rock9_single.png')).convert('RGBA')).astype(float)
src = np.asarray(Image.open(os.path.join(HERE, '_rock64_src.png')).convert('RGBA'))[8:56, 8:56].astype(float)
C = old[16:32, 16:32]
# the candidate's canvas corners are rounded off in white: fill near-white pixels from their dark neighbours
for y, x in zip(*np.where(src[..., :3].mean(-1) > 200)):
    nb = [src[(y + dy) % 48, (x + dx) % 48, :3] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if src[(y + dy) % 48, (x + dx) % 48, :3].mean() <= 200]
    src[y, x, :3] = np.mean(nb, 0) if nb else (40, 40, 40)
# match the new texture's brightness and contrast to the old centre (env.js recolours by luminance)
lum = lambda a: a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11
l0, l1 = lum(C), lum(src)
k = l0.std() / max(1e-6, l1.std())
src[..., :3] = np.clip((src[..., :3] - l1.mean()) * k + l0.mean(), 0, 255)
out = np.zeros((144, 144, 4))
for vy in range(3):
    for vx in range(3):
        for r in range(3):
            for c in range(3):
                P = old[r * 16:(r + 1) * 16, c * 16:(c + 1) * 16]
                # the new centre: the window of the texture at this variant's place (rows/cols wrap through 48)
                ys = [(vy * 16 + j) % 48 for j in range(16)]; xs = [(vx * 16 + i) % 48 for i in range(16)]
                T = src[np.ix_(ys, xs)].copy()
                if (r, c) != (1, 1):
                    diff = np.abs(P - C).sum(-1) > 6
                    T[diff] = P[diff]
                out[vy * 48 + r * 16: vy * 48 + (r + 1) * 16, vx * 48 + c * 16: vx * 48 + (c + 1) * 16] = T
Image.fromarray(out.round().astype(np.uint8), 'RGBA').save(os.path.join(ROOT, 'assets/env_pl/rock9.png'))
print('rock9 atlas', out.shape)
