"""Save an RGBA image as an exact palette PNG when it has 256 colours or fewer (lossless, far smaller), else as RGBA."""
from PIL import Image


def save_png(im, path):
    im = im.convert('RGBA')
    cols = im.getcolors(256)
    if cols is None: return im.save(path, optimize=True)
    pal = [c for _, c in cols]
    idx = {bytes(c): i for i, c in enumerate(pal)}
    raw = im.tobytes()
    out = Image.frombytes('P', im.size, bytes(idx[raw[i:i + 4]] for i in range(0, len(raw), 4)))
    out.putpalette([v for c in pal for v in c[:3]])
    out.save(path, optimize=True, transparency=bytes(c[3] for c in pal))
