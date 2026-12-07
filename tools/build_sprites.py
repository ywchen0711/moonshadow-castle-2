"""Build the game's sprite sheets from the PixelLab art in assets/art/pixellab (see tools/pixellab/build_pl.py).

For every sprite (the hero, monsters, bosses) it takes the chosen animations, trims each animation to the union of its
frames' opaque pixels, stacks the animations as rows of one PNG per sprite in assets/sprites/, and writes
js/spritedata.js with, per animation: where its row is, the cell size, frame count, speed, and the anchor (the point
between the feet, in cell pixels) so that every animation stands on the same spot.

    python tools/build_sprites.py
"""
import hashlib, json, os, statistics, sys
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pixellab'))
from pngpal import save_png

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'assets', 'art')
OUT = os.path.join(ROOT, 'assets', 'sprites')

# an animation: (file, frame_w, frame_h, row, first, count, fps[, loop])  — row/first index frames in the source sheet
def A(file, fw, fh, n, fps=10, row=0, first=0, loop=True, hit=None):
    return dict(file=file, fw=fw, fh=fh, row=row, first=first, n=n, fps=fps, loop=loop, hit=hit)

# Every sprite is PixelLab art (tools/pixellab: manifest.json -> fetch.py -> build_pl.py), unpacked to one strip per
# animation in assets/art/pixellab/<id>/<anim>.png, all facing right, listed in assets/art/pixellab/index.json.
# The hero keeps the key 'hero'; Grim and Seline are 'npc_grim' and 'npc_seline'; every monster and boss is 'pl_<id>'.
# float: a flyer (one anchor height per animation, so its bobbing stays in the art)
PL = json.load(open(os.path.join(ART, 'pixellab', 'index.json'), encoding='utf-8'))
SPRITES = {}
for _id, _s in PL.items():
    _key = 'hero' if _id == 'hero' else ('npc_' + _id) if _id in ('grim', 'seline') else 'pl_' + _id
    SPRITES[_key] = dict(float=_s['float'], anims={an: A(f'pixellab/{_id}/{an}.png', a['w'], a['h'], a['n'], a['fps'], loop=a['loop'], hit=a.get('hit'))
                                                   for an, a in _s['anims'].items()})

# sprites drawn facing left in their source art (the game flips them to face right): none, build_pl.py mirrors those
FACE_LEFT = set()

def frames_of(a):
    im = Image.open(os.path.join(ART, a['file'])).convert('RGBA')
    cols = im.width // a['fw']
    out = []
    for k in range(a['first'], a['first'] + a['n']):
        idx = a['row'] * cols + k
        cx, cy = (idx % cols) * a['fw'], (idx // cols) * a['fh']
        f = im.crop((cx, cy, cx + a['fw'], cy + a['fh']))
        if f.getbbox(): out.append(f)
    return out

def leg_center(f):
    """horizontal middle of the lowest dozen rows of opaque pixels (the feet and legs)"""
    a = f.split()[3]; bb = a.getbbox()
    if not bb: return f.width / 2
    top = max(bb[1], bb[3] - 12)
    xs = [x for y in range(top, bb[3]) for x in range(bb[0], bb[2]) if a.getpixel((x, y)) > 40]
    return (min(xs) + max(xs)) / 2 if xs else (bb[0] + bb[2]) / 2

def build():
    os.makedirs(OUT, exist_ok=True)
    data = {}
    for key, S in SPRITES.items():
        rows, meta = [], {}
        for name, a in S['anims'].items():
            fr = frames_of(a)
            if not fr: raise SystemExit(f'{key}.{name}: no frames in {a["file"]}')
            boxes = [f.getbbox() for f in fr]
            x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
            x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
            cells = [f.crop((x0, y0, x1, y1)) for f in fr]
            ax = statistics.median(leg_center(f) for f in fr) - x0
            # grounded: each frame stands on its own lowest pixel; flyers keep one height so they bob as drawn
            ay = (y1 - y0) if S.get('float') else [b[3] - y0 for b in boxes]
            rows.append((name, cells, a))
            meta[name] = dict(w=x1 - x0, h=y1 - y0, n=len(cells), fps=a['fps'], loop=a['loop'], ax=round(ax, 1), ay=ay)
            if a.get('hit') is not None: meta[name]['hit'] = a['hit']
        W = max(len(c) * c[0].width for _, c, _ in rows)
        H = sum(c[0].height for _, c, _ in rows)
        sheet = Image.new('RGBA', (W, H)); y = 0
        for name, cells, a in rows:
            for i, c in enumerate(cells): sheet.paste(c, (i * c.width, y))
            meta[name]['y'] = y; y += cells[0].height
        save_png(sheet, os.path.join(OUT, key + '.png'))
        # the size of the body: the idle (or first) animation's cell, trimmed of attack reach
        first = meta.get('idle') or meta.get('walk') or next(iter(meta.values()))
        h_ = hashlib.sha1(open(os.path.join(OUT, key + '.png'), 'rb').read()).hexdigest()[:10]   # the URL changes with the art: never a stale cached sheet
        data[key] = dict(src=f'assets/sprites/{key}.png?h={h_}', float=bool(S.get('float')), left=key in FACE_LEFT, body=[first['w'], first['h']], anims=meta)
        print(f'{key:12s} {W}x{H}  ' + ' '.join(f'{n}:{m["n"]}' for n, m in meta.items()))
    js = ('// Built by tools/build_sprites.py from the art packs in assets/art (see assets/art/CREDITS.md). Do not edit.\n'
          '// Per sprite: its sheet, whether it flies, whether it faces left in the sheet, its body size, and per animation the row (y), cell size (w, h), frame\n'
          '// count, speed, whether it loops, and the anchor between the feet (ax, and ay: one number, or one per frame).\n'
          'export const SPRITES = ' + json.dumps(data, separators=(',', ':')) + ';\n'
          + "export const PORTRAIT_SRC = 'assets/sprites/portrait.png?h=" + hashlib.sha1(open(os.path.join(OUT, 'portrait.png'), 'rb').read()).hexdigest()[:10] + "';   // made by tools/build_portrait_cg.py\n")
    open(os.path.join(ROOT, 'js', 'spritedata.js'), 'w', encoding='utf-8').write(js)
    print('sprites:', len(data), ' total bytes:', sum(os.path.getsize(os.path.join(OUT, k + '.png')) for k in data))

if __name__ == '__main__':
    build()
