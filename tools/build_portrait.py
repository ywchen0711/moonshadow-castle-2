"""Draw the hero's HUD portrait (assets/sprites/portrait.png, 64x64 pixel art): Rowan, white-haired, red-eyed, in the
red scarf, dark armour and gold pauldron of his sprite, three-quarter view facing right.

    python tools/build_portrait.py [preview.png]
"""
import os, sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = {
    'bg0': (26, 22, 48), 'bg1': (58, 48, 96), 'moon': (132, 118, 186), 'moon2': (96, 82, 150),
    'armor': (30, 24, 44), 'armor2': (52, 42, 72), 'armorhi': (86, 74, 112),
    'gold': (232, 176, 72), 'gold2': (176, 116, 40), 'goldhi': (255, 226, 140),
    'scarf': (206, 32, 58), 'scarf2': (128, 16, 40), 'scarfhi': (240, 84, 96),
    'skin': (250, 218, 190), 'skin2': (228, 180, 150), 'skin3': (190, 130, 108), 'blush': (244, 176, 160),
    'hair': (240, 238, 232), 'hair2': (196, 194, 212), 'hair3': (138, 132, 164), 'hairhi': (255, 255, 255),
    'eye': (78, 160, 236), 'eye2': (30, 72, 150), 'white': (250, 250, 255), 'lash': (78, 50, 52), 'brow': (196, 192, 214), 'mouth': (200, 120, 112),
}

def draw():
    im = Image.new('RGBA', (64, 64), C['bg0'] + (255,))
    d = ImageDraw.Draw(im)
    P = lambda pts, c: d.polygon(pts, fill=C[c] + (255,))
    px = lambda x, y, c: d.point((x, y), fill=C[c] + (255,))
    rect = lambda x0, y0, x1, y1, c: d.rectangle((x0, y0, x1, y1), fill=C[c] + (255,))
    # background: a dim gradient and the edge of the black moon behind him
    for y in range(64):
        k = y / 63
        d.line((0, y, 63, y), fill=tuple(int(C['bg1'][i] * (1 - k) + C['bg0'][i] * k) for i in range(3)) + (255,))
    d.ellipse((24, -14, 72, 34), fill=C['moon2'] + (255,))
    d.ellipse((28, -10, 68, 30), fill=C['moon'] + (255,))
    # shoulders: dark armour, the gold pauldron on the near shoulder, the red cape's collar behind
    P([(0, 64), (0, 50), (10, 44), (24, 42), (44, 43), (58, 48), (64, 54), (64, 64)], 'armor')
    P([(14, 48), (40, 47), (52, 52), (54, 64), (12, 64)], 'armor2')
    for x in range(16, 50, 6): rect(x, 54, x + 3, 55, 'armorhi')
    P([(0, 52), (4, 45), (14, 42), (20, 46), (18, 54), (8, 58), (0, 60)], 'gold')
    P([(2, 50), (6, 46), (13, 44), (16, 47), (12, 51), (4, 54)], 'goldhi')
    P([(0, 58), (8, 56), (17, 53), (18, 56), (8, 61), (0, 63)], 'gold2')
    P([(46, 44), (58, 46), (64, 52), (64, 58), (56, 52)], 'scarf2')
    # neck
    P([(26, 34), (38, 34), (39, 44), (25, 44)], 'skin2')
    P([(30, 36), (38, 35), (38, 40), (31, 41)], 'skin3')
    # armour collar under the scarf
    P([(18, 50), (48, 50), (52, 56), (14, 56)], 'armor2'); rect(20, 53, 46, 53, 'armorhi')
    # the scarf, wrapped high around the neck, a tail falling over the shoulder
    P([(20, 42), (26, 38), (42, 38), (48, 42), (46, 48), (34, 50), (22, 48)], 'scarf')
    P([(22, 46), (34, 48), (46, 46), (46, 49), (34, 52), (21, 50)], 'scarf2')
    P([(26, 40), (40, 40), (38, 42), (28, 42)], 'scarfhi')
    P([(40, 46), (48, 44), (52, 56), (46, 60), (42, 52)], 'scarf')
    P([(46, 50), (50, 52), (47, 58)], 'scarf2')
    # face: three-quarter to the right, long, with a lean jaw and a pointed chin
    face = [(26, 12), (42, 10), (46, 17), (46, 26), (44, 32), (39, 38), (34, 41), (30, 38), (27, 30), (25, 20)]
    P(face, 'skin')
    P([(25, 20), (30, 22), (31, 31), (34, 41), (30, 38), (27, 30)], 'skin2')        # the far cheek, in shade
    P([(37, 38), (44, 32), (45, 33), (39, 40), (35, 42)], 'skin2')                   # under the jaw
    P([(43, 22), (46, 21), (46, 26), (44, 27)], 'skin2')                             # the near temple
    rect(41, 29, 44, 29, 'skin'); px(45, 28, 'hairhi')                               # cheekbone light
    # (the eyes, brows, nose and mouth are drawn after the hair, so no strand falls across them)
    # hair: silver-white, swept back, spiky, long locks down the far side
    P([(20, 32), (17, 18), (21, 8), (29, 2), (41, 1), (51, 5), (56, 13), (54, 22), (49, 15), (42, 11), (31, 13), (27, 18), (25, 32)], 'hair')
    P([(17, 18), (21, 8), (27, 5), (23, 14), (22, 30), (21, 40), (16, 44), (16, 32)], 'hair2')
    P([(16, 44), (21, 30), (26, 28), (27, 36), (23, 42), (19, 46)], 'hair3')
    P([(24, 26), (28, 24), (29, 34), (26, 38)], 'hair2')                               # a lock down over the far cheek
    # fringe: sharp strands falling over the forehead, one between the eyes
    # fringe: strands swept to the side, ending above the brows so the eyes stay clear
    for pts in ([(27, 12), (33, 10), (29, 18)], [(32, 11), (38, 10), (34, 17)], [(37, 10), (43, 11), (39, 16)], [(42, 11), (49, 13), (45, 17)], [(46, 14), (53, 18), (49, 21)]):
        P(pts, 'hair')
    for pts in ([(29, 13), (31, 12), (30, 16)], [(35, 12), (36, 12), (35, 15)], [(43, 13), (45, 14), (44, 16)]):
        P(pts, 'hair2')
    # spikes on top and the moonlight on the near edge
    for pts in ([(38, 2), (41, -2), (45, 2)], [(48, 4), (56, 2), (52, 9)], [(53, 10), (61, 11), (55, 16)]):
        P(pts, 'hair')
    P([(33, 2), (44, 2), (40, 5), (33, 6)], 'hairhi'); P([(49, 6), (54, 9), (51, 11)], 'hairhi')
    for y in range(12, 22): px(55 - (y - 12) // 3, y, 'hairhi')
    P([(52, 14), (59, 18), (55, 21), (53, 23)], 'hair'); P([(53, 18), (57, 19), (54, 21)], 'hair2')
    # eyes: open and clear, blue with two glints, a white at each corner; the far eye narrower
    for x in range(38, 45): px(x, 23 - (1 if x == 44 else 0), 'lash')
    rect(39, 24, 43, 26, 'eye'); rect(40, 25, 41, 26, 'eye2'); px(39, 24, 'white'); px(43, 25, 'white'); px(42, 24, 'white'); px(40, 26, 'eye')
    rect(40, 27, 42, 27, 'skin2')
    for x in range(29, 34): px(x, 23, 'lash')
    rect(30, 24, 33, 26, 'eye'); rect(31, 25, 32, 26, 'eye2'); px(30, 24, 'white'); px(33, 24, 'white'); rect(30, 27, 32, 27, 'skin2')
    # brows: silver, gently arched, level (calm, not a scowl)
    for x in range(38, 46): px(x, 20 if 40 <= x <= 43 else 21, 'brow')
    for x in range(29, 34): px(x, 20 if 30 <= x <= 32 else 21, 'brow')
    # nose: a soft shadow down one side of the bridge and a lit tip
    for y in range(25, 31): px(36 + (y - 25) // 3, y, 'skin2')
    px(38, 31, 'skin2'); px(39, 31, 'skin3'); px(40, 30, 'skin')
    # a light blush on the near cheek, and a calm, gentle mouth
    rect(42, 29, 44, 29, 'blush')
    rect(36, 35, 39, 35, 'mouth'); px(35, 34, 'skin2'); px(40, 34, 'mouth'); rect(37, 36, 38, 36, 'skin2')
    # a thin dark outline round the head and shoulders, as on the sprite
    a = im.split()[3]
    out = im.copy()
    return out

def outline(im):
    """darken the edge between the figure and the background"""
    px = im.load()
    bgs = {C['bg0'], C['bg1'], C['moon'], C['moon2']}
    w, h = im.size
    isbg = lambda c: any(abs(c[0] - b[0]) + abs(c[1] - b[1]) + abs(c[2] - b[2]) < 40 for b in bgs) or (c[0] < 60 and c[1] < 50 and c[2] < 90 and c not in (C['armor'], C['lash']))
    edge = []
    for y in range(h):
        for x in range(w):
            c = px[x, y][:3]
            if isbg(c): continue
            if any(0 <= x + dx < w and 0 <= y + dy < h and isbg(px[x + dx, y + dy][:3]) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge:
        c = px[x, y]; px[x, y] = (int(c[0] * 0.55), int(c[1] * 0.5), int(c[2] * 0.6), 255)
    return im

if __name__ == '__main__':
    im = outline(draw())
    os.makedirs(os.path.join(ROOT, 'assets', 'sprites'), exist_ok=True)
    im.save(os.path.join(ROOT, 'assets', 'sprites', 'portrait.png'))
    if len(sys.argv) > 1: im.resize((384, 384), Image.NEAREST).save(sys.argv[1])
    print('portrait.png', im.size)
