"""Unpack the PixelLab art (tools/pixellab/manifest.json) into the strips tools/build_sprites.py reads.

Reads the spritesheet ZIPs fetched by tools/pixellab/fetch.py (assets/_pl_raw_staging/<id>.zip, git-ignored), cuts each
animation the manifest names out of its sheet, mirrors it where the art faces left (tools/pixellab/sheets.json: flip), and
writes one horizontal strip per animation to assets/art/pixellab/<id>/<anim>.png, all facing RIGHT, plus
assets/art/pixellab/index.json (per sheet: float, per animation: cell size, frames, fps, loop, hit) for build_sprites.py.

    python tools/pixellab/fetch.py          # once: download (never committed)
    python tools/pixellab/build_pl.py       # strips + index.json
    python tools/build_sprites.py           # sheets + js/spritedata.js
    python tools/pixellab/build_pl.py --contact   # contact sheets of every entry to shots/pl_contact_*.png (for checking facing)
"""
import json, os, sys, zipfile, io
from PIL import Image, ImageDraw
from pngpal import save_png

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'assets', '_pl_raw_staging')
OUT = os.path.join(ROOT, 'assets', 'art', 'pixellab')
HERE = os.path.dirname(os.path.abspath(__file__))

FPS = {'idle': 7, 'walk': 10, 'run': 16, 'attack': 12, 'hurt': 10, 'jump': 8, 'hang': 4, 'closed': 2, 'talk': 7}
ONCE = {'attack', 'hurt', 'jump', 'crouch', 'crouchslash', 'jumpattack'}
# the hero: the speeds his code was tuned to, and (where the art has more frames than the code reads) which frames to keep
HERO_FPS = {'idle': 6, 'run': 14, 'jump': 10, 'attack': 22, 'crouch': 12, 'crouchslash': 20, 'hurt': 10, 'jumpattack': 22}


def load_sheet(sid):
    z = zipfile.ZipFile(os.path.join(RAW, sid + '.zip'))
    meta = next(json.loads(z.read(n)) for n in z.namelist() if n.endswith('.json'))
    png = next(n for n in z.namelist() if n.endswith('.png'))
    im = Image.open(io.BytesIO(z.read(png))).convert('RGBA')
    ss = meta['spritesheet']; cw, ch = ss['cell_size']['width'], ss['cell_size']['height']
    anims = {}
    for r in ss['rows']:
        if r['type'] != 'animation' or r.get('direction') not in ('unknown', 'east', None): continue
        y = r['row'] * ch
        anims[r['animation']] = [im.crop((i * cw, y, (i + 1) * cw, y + ch)) for i in range(r['frame_count'])]
    return anims


def unwrap(f):
    """PixelLab sometimes wraps what sticks out of the canvas round to the other side (a spear tip, a flame at the far
    edge): drop small pieces that touch the left or right edge and are not joined to the body"""
    w, h = f.size; a = f.getchannel('A').load(); seen = {}; comps = []
    for y0 in range(h):
        for x0 in range(w):
            if a[x0, y0] < 8 or (x0, y0) in seen: continue
            st = [(x0, y0)]; seen[(x0, y0)] = len(comps); pts = []
            while st:
                x, y = st.pop(); pts.append((x, y))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w and 0 <= ny < h and a[nx, ny] >= 8 and (nx, ny) not in seen:
                            seen[(nx, ny)] = len(comps); st.append((nx, ny))
            comps.append(pts)
    if len(comps) < 2: return f
    big = max(len(c) for c in comps)
    out = f.copy(); px = out.load()
    for c in comps:
        if len(c) < big * 0.25 and any(x in (0, w - 1) for x, _ in c):
            for x, y in c: px[x, y] = (0, 0, 0, 0)
    return out


def entries():
    man = json.load(open(os.path.join(HERE, 'manifest.json'), encoding='utf8'))['entries']
    cfg = json.load(open(os.path.join(HERE, 'sheets.json'), encoding='utf8'))
    return man, cfg


def build():
    man, cfg = entries()
    index = {}
    for sid, e in man.items():
        c = cfg[sid]
        src = load_sheet(sid)
        d = os.path.join(OUT, sid); os.makedirs(d, exist_ok=True)
        info = dict(float=bool(c.get('float')), anims={})
        for an, disp in e['anims'].items():
            fr = src[disp]
            keep = c.get('frames', {}).get(an)
            if keep: fr = [fr[i] for i in keep]
            fr = [unwrap(f) for f in fr]
            if c.get('flip'): fr = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in fr]
            bb = [f.getbbox() for f in fr if f.getbbox()]   # the union of the frames' pixels (build_sprites trims again)
            box = (min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb))
            fr = [f.crop(box) for f in fr]
            w, h = fr[0].size
            strip = Image.new('RGBA', (w * len(fr), h))
            for i, f in enumerate(fr): strip.paste(f, (i * w, 0))
            save_png(strip, os.path.join(d, an + '.png'))
            fps = (HERO_FPS if sid == 'hero' else FPS).get(an, 8)
            a = dict(w=w, h=h, n=len(fr), fps=c.get('fps', {}).get(an, fps), loop=an not in ONCE)
            if an == 'attack' and sid in cfg and c.get('hit') is not None: a['hit'] = c['hit']
            elif an == 'attack' and c.get('boss'): a['hit'] = max(1, round(len(fr) * 0.5))
            info['anims'][an] = a
        index[sid] = info
    json.dump(index, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf8'), indent=0, sort_keys=True)
    print('pixellab strips:', len(index))


def contact():
    """one row per entry: every animation's first and middle frame, at 2x on grey; the manifest's facing and ours in the label"""
    man, cfg = entries()
    pick = [a for a in sys.argv[1:] if not a.startswith('--')]
    ids = pick or list(man)
    page = 24
    for p0 in range(0, len(ids), page):
        rows = []
        for sid in ids[p0:p0 + page]:
            src = load_sheet(sid); e = man[sid]
            cells = []
            for an, disp in e['anims'].items():
                fr = src[disp]
                for i in sorted({0, len(fr) // 2}): cells.append((an, fr[i]))
            rows.append((sid, e.get('facing'), cfg.get(sid, {}).get('flip'), cells))
        S = (4 if pick else 2) if max(f.width for r in rows for _, f in r[3]) <= 64 else (2 if pick else 1)
        cw = max(f.width for r in rows for _, f in r[3]) * S
        rh = [max(f.height for _, f in r[3]) * S + 10 for r in rows]
        W = 130 + cw * max(len(r[3]) for r in rows); H = sum(rh)
        sheet = Image.new('RGBA', (W, H), (70, 70, 80, 255)); dr = ImageDraw.Draw(sheet); y = 0
        for (sid, fc, fl, cells), h in zip(rows, rh):
            dr.text((4, y + 4), f'{sid}\n{fc}\nflip={fl}', fill=(255, 255, 200))
            for i, (an, f) in enumerate(cells):
                x = 130 + i * cw
                sheet.paste(f.resize((f.width * S, f.height * S), Image.NEAREST), (x, y + 10), f.resize((f.width * S, f.height * S), Image.NEAREST))
                dr.text((x + 2, y), an, fill=(180, 220, 255))
            dr.line((0, y + h - 1, W, y + h - 1), fill=(30, 30, 30)); y += h
        out = os.path.join(ROOT, 'shots', f'pl_contact_{"pick" if pick else "%02d" % (p0 // page)}.png')
        sheet.convert('RGB').save(out); print(out, sheet.size)


if __name__ == '__main__':
    contact() if '--contact' in sys.argv else build()
