"""Build the environment images (wall tiles and backdrops) from the open art packs into assets/env.

  bricks9.png / rock9.png   3x3 autotiles (16 px): corners, edges and centre of a solid mass, in grey, recoloured per
                            area at run time
  the backdrops              copied as they are; the game recolours the interior ones to each area's palette

    python tools/build_env.py
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'assets', 'art')
OUT = os.path.join(ROOT, 'assets', 'env')

def nine(src, pieces):
    im = Image.open(os.path.join(ART, src)).convert('RGBA')
    out = Image.new('RGBA', (48, 48))
    for (c, r), (x, y) in pieces.items(): out.paste(im.crop((x, y, x + 16, y + 16)), (c * 16, r * 16))
    return out

def build():
    os.makedirs(OUT, exist_ok=True)
    # grey dungeon bricks (MoikMellah, CC0): the frame of the 3x3 block, the centre from the plain brick block beside it
    B = {(c, r): (c * 16, 288 + r * 16) for c in range(3) for r in range(3)}; B[(1, 1)] = (64, 304)
    nine('moik-dungeon-bricks/bricks.db32.png', B).save(os.path.join(OUT, 'bricks9.png'))
    # cave rock (ansimuz caverns, CC0)
    C = {(0, 0): (112, 144), (1, 0): (160, 144), (2, 0): (368, 144), (0, 1): (112, 192), (1, 1): (160, 208), (2, 1): (368, 192), (0, 2): (112, 80), (1, 2): (160, 80), (2, 2): (368, 80)}
    nine('ansimuz-caverns/tiles.png', C).save(os.path.join(OUT, 'rock9.png'))
    copies = {
        'sky.png': 'gothicvania-cemetery/background-moon-sky.png',        # 384x224 night sky with a moon
        'mountains.png': 'gothicvania-cemetery/background-mountains.png',
        'graves.png': 'gothicvania-cemetery/background-graveyard.png',
        'townfar.png': 'gothicvania-town/background.png',
        'townmid.png': 'gothicvania-town/middleground.png',
        'interior.png': 'gothicvania-patreon/old-dark-castle/background.png',  # 960x304 castle hall with windows
        'castle.png': 'gothicvania-patreon/gothic-castle/background.png',
        'church.png': 'gothicvania-church/backgrounds.png',
        'cavebg.png': 'ansimuz-caverns/background.png',
        'cavewalls.png': 'ansimuz-caverns/back-walls.png',
        'woods1.png': 'gothicvania-swamp/mid-layer-01.png',
        'woods2.png': 'gothicvania-swamp/mid-layer-02.png',
        'clouds.png': 'gothicvania-patreon/gothic-horror/clouds.png',
        'silhouette.png': 'gothicvania-patreon/gothic-horror/town.png',
    }
    for dst, src in copies.items():
        Image.open(os.path.join(ART, src)).convert('RGBA').save(os.path.join(OUT, dst), optimize=True)
    print('env images:', len(os.listdir(OUT)), 'bytes:', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)))

if __name__ == '__main__':
    build()
