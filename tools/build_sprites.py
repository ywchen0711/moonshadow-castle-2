"""Build the game's sprite sheets from the open art packs in assets/art.

For every sprite (the hero, monsters, bosses) it takes the chosen animations, trims each animation to the union of its
frames' opaque pixels, stacks the animations as rows of one PNG per sprite in assets/sprites/, and writes
js/spritedata.js with, per animation: where its row is, the cell size, frame count, speed, and the anchor (the point
between the feet, in cell pixels) so that every animation stands on the same spot.

    python tools/build_sprites.py
"""
import colorsys, hashlib, json, os, statistics
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'assets', 'art')
OUT = os.path.join(ROOT, 'assets', 'sprites')

# an animation: (file, frame_w, frame_h, row, first, count, fps[, loop])  — row/first index frames in the source sheet
def A(file, fw, fh, n, fps=10, row=0, first=0, loop=True, upright=0, hit=None, rects=None, key=None):
    return dict(file=file, fw=fw, fh=fh, row=row, first=first, n=n, fps=fps, loop=loop, upright=upright, hit=hit, rects=rects, key=key)

LM = 'luizmelo-monsters-creatures-fantasy'
LM2 = 'luizmelo-monsters-creatures-fantasy-2'
GP = 'gothicvania-patreon'
AN = 'ars-notoria-bosses'
# float: a flyer (one anchor height per animation, so its bobbing stays in the art)
SPRITES = {
    'hero': dict(anims={
        'idle': A(f'{GP}/gothic-hero/idle.png', 38, 48, 4, 6, upright=0.34),
        'run': A(f'{GP}/gothic-hero/run.png', 66, 48, 12, 16, upright=0.16),
        'jump': A(f'{GP}/gothic-hero/jump.png', 61, 77, 5, 10, loop=False, upright=0.12),
        'attack': A(f'{GP}/gothic-hero/attack.png', 96, 48, 6, 22, loop=False, upright=0.16),
        'crouch': A(f'{GP}/gothic-hero/crouch.png', 48, 48, 3, 12, loop=False),
        'crouchslash': A(f'{GP}/gothic-hero/crouch-slash.png', 80, 32, 4, 20, loop=False),
        'hurt': A(f'{GP}/gothic-hero/hurt.png', 48, 48, 3, 10, loop=False, upright=0.22),
        'jumpattack': A(f'{GP}/gothic-hero/jump-attack.png', 84, 80, 6, 22, loop=False, upright=0.1),
    }),
    # ---- monsters
    'skelC': dict(anims={'walk': A('gothicvania-cemetery/skeleton-sheet.png', 44, 52, 8, 10), 'rise': A('gothicvania-cemetery/skeleton-sheet.png', 44, 52, 6, 10, row=1, loop=False)}),
    'skelC2': dict(anims={'walk': A('gothicvania-cemetery/skeleton-clothed-sheet.png', 44, 52, 8, 10), 'rise': A('gothicvania-cemetery/skeleton-clothed-sheet.png', 44, 52, 6, 10, row=1, loop=False)}),
    'ghostC': dict(float=True, anims={'idle': A('gothicvania-cemetery/ghost-strip.png', 37, 65, 4, 8)}),
    'ghostH': dict(float=True, anims={'idle': A('gothicvania-cemetery/ghost-halo-strip.png', 37, 65, 4, 8)}),
    'hellcat': dict(anims={'run': A('gothicvania-cemetery/hell-gato-strip.png', 96, 53, 4, 10)}),
    'angel': dict(float=True, anims={'idle': A('gothicvania-church/angel-sheet.png', 122, 117, 8, 10), 'attack': A('gothicvania-church/angel-sheet.png', 122, 117, 3, 8, row=1, loop=False)}),
    'ghoulFire': dict(anims={'walk': A('gothicvania-church/burning-ghoul-strip.png', 57, 60, 8, 10)}),
    'skelWiz': dict(anims={'idle': A('gothicvania-church/skeleton-wizard-sheet.png', 81, 66, 5, 8), 'attack': A('gothicvania-church/skeleton-wizard-sheet.png', 81, 66, 10, 14, row=1, loop=False)}),
    'swampGhost': dict(float=True, anims={'idle': A('gothicvania-swamp/ghost-strip.png', 31, 44, 4, 8)}),
    'spiderS': dict(anims={'walk': A('gothicvania-swamp/spider-strip.png', 32, 21, 4, 10)}),
    'swampThing': dict(anims={'walk': A('gothicvania-swamp/swamp-thing-strip.png', 33, 45, 4, 6)}),
    'banshee': dict(float=True, anims={'idle': A(f'{GP}/ghost/idle.png', 64, 80, 7, 8), 'attack': A(f'{GP}/ghost/shriek.png', 64, 80, 4, 8, loop=False)}),
    'fireSkull': dict(float=True, anims={'idle': A(f'{GP}/fire-skull/fire-skull.png', 96, 112, 8, 10)}),
    'hellhound': dict(anims={'idle': A(f'{GP}/hell-hound/idle.png', 64, 32, 6, 8), 'walk': A(f'{GP}/hell-hound/walk.png', 64, 32, 12, 14), 'run': A(f'{GP}/hell-hound/run.png', 67, 32, 5, 12), 'jump': A(f'{GP}/hell-hound/jump.png', 65, 48, 6, 10, loop=False)}),
    'hellbeast': dict(anims={'idle': A(f'{GP}/hell-beast/idle.png', 55, 67, 6, 8), 'attack': A(f'{GP}/hell-beast/breath.png', 64, 64, 4, 8, loop=False)}),
    'wolf': dict(anims={'run': A(f'{GP}/wolf/run.png', 56, 32, 4, 10)}),
    'wispGhost': dict(float=True, anims={'idle': A('ansimuz-sideview-fantasy/enemy-ghost.png', 64, 64, 6, 10)}),
    'fireworm': dict(anims={'idle': A('luizmelo-fire-worm/worm/idle.png', 90, 90, 9, 10), 'walk': A('luizmelo-fire-worm/worm/walk.png', 90, 90, 9, 10), 'attack': A('luizmelo-fire-worm/worm/attack.png', 90, 90, 16, 18, loop=False), 'hurt': A('luizmelo-fire-worm/worm/get-hit.png', 90, 90, 3, 10, loop=False)}),
    'flyeye': dict(float=True, anims={'idle': A(f'{LM}/flying-eye/flight.png', 150, 150, 8, 12), 'attack': A(f'{LM}/flying-eye/attack.png', 150, 150, 8, 14, loop=False), 'hurt': A(f'{LM}/flying-eye/take-hit.png', 150, 150, 4, 10, loop=False)}),
    'goblin': dict(anims={'idle': A(f'{LM}/goblin/idle.png', 150, 150, 4, 8), 'walk': A(f'{LM}/goblin/run.png', 150, 150, 8, 12), 'attack': A(f'{LM}/goblin/attack.png', 150, 150, 8, 14, loop=False), 'hurt': A(f'{LM}/goblin/take-hit.png', 150, 150, 4, 10, loop=False)}),
    'mushroom': dict(anims={'idle': A(f'{LM}/mushroom/idle.png', 150, 150, 4, 8), 'walk': A(f'{LM}/mushroom/run.png', 150, 150, 8, 12), 'attack': A(f'{LM}/mushroom/attack.png', 150, 150, 8, 14, loop=False), 'hurt': A(f'{LM}/mushroom/take-hit.png', 150, 150, 4, 10, loop=False)}),
    'skelL': dict(anims={'idle': A(f'{LM}/skeleton/idle.png', 150, 150, 4, 8), 'walk': A(f'{LM}/skeleton/walk.png', 150, 150, 4, 8), 'attack': A(f'{LM}/skeleton/attack.png', 150, 150, 8, 14, loop=False), 'hurt': A(f'{LM}/skeleton/take-hit.png', 150, 150, 4, 10, loop=False)}),
    'batL': dict(float=True, anims={'idle': A(f'{LM2}/bat/fly.png', 87, 87, 11, 16), 'attack': A(f'{LM2}/bat/attack.png', 87, 87, 11, 16, loop=False), 'hurt': A(f'{LM2}/bat/hurt.png', 87, 87, 3, 10, loop=False)}),
    'mimic': dict(anims={'closed': A(f'{LM2}/mimic/idle_closed.png', 146, 146, 1, 1), 'idle': A(f'{LM2}/mimic/idle_transformed.png', 146, 146, 9, 10), 'walk': A(f'{LM2}/mimic/walk.png', 146, 146, 6, 10), 'attack': A(f'{LM2}/mimic/attack_1.png', 146, 146, 14, 18, loop=False), 'hurt': A(f'{LM2}/mimic/hurt.png', 146, 146, 3, 10, loop=False)}),
    'rat': dict(anims={'idle': A(f'{LM2}/rat/idle.png', 70, 70, 10, 10), 'walk': A(f'{LM2}/rat/run.png', 70, 70, 8, 12), 'attack': A(f'{LM2}/rat/attack_bite.png', 70, 70, 12, 16, loop=False)}),
    'slimeL': dict(anims={'idle': A(f'{LM2}/slime/idle.png', 156, 156, 14, 12), 'walk': A(f'{LM2}/slime/walk.png', 156, 156, 6, 10), 'attack': A(f'{LM2}/slime/attack.png', 156, 156, 19, 20, loop=False), 'hurt': A(f'{LM2}/slime/hurt.png', 156, 156, 3, 10, loop=False)}),
    'iceGolem': dict(anims={'walk': A('tautomer-ice-golem/walking-ice-golem-48px.png', 48, 48, 4, 6)}),
    'steelGolem': dict(anims={'walk': A('danyoctrome-steel-golem/steel-golem-walk.png', 32, 32, 8, 8)}),
    'creepyGhost': dict(float=True, anims={'idle': A('zanin-creepy-ghost/fly.png', 64, 64, 4, 8), 'attack': A('zanin-creepy-ghost/attack.png', 64, 64, 4, 10, loop=False)}),
    'disciple': dict(anims={'idle': A(f'{AN}/disciple-45x51.png', 45, 51, 4, 8), 'attack': A(f'{AN}/disciple-45x51.png', 45, 51, 4, 10, row=1, loop=False)}),
    'minion': dict(float=True, anims={'idle': A(f'{AN}/minion-45x66.png', 45, 66, 3, 8), 'attack': A(f'{AN}/minion-45x66.png', 45, 66, 3, 8, row=1, loop=False)}),
    # ---- bosses
    'demon': dict(float=True, anims={'idle': A(f'{GP}/demon/idle.png', 160, 144, 6, 10), 'attack': A(f'{GP}/demon/attack.png', 176, 192, 15, 16, loop=False)}),
    'nightmare': dict(anims={'idle': A(f'{GP}/nightmare/idle.png', 128, 96, 4, 8), 'run': A(f'{GP}/nightmare/galloping.png', 144, 96, 4, 10)}),
    'wizard': dict(anims={'idle': A('luizmelo-evil-wizard/idle.png', 150, 150, 8, 10), 'walk': A('luizmelo-evil-wizard/move.png', 150, 150, 8, 10), 'attack': A('luizmelo-evil-wizard/attack.png', 150, 150, 8, 14, loop=False), 'hurt': A('luizmelo-evil-wizard/take-hit.png', 150, 150, 4, 10, loop=False)}),
    'wizard2': dict(anims={'idle': A('luizmelo-evil-wizard-2/idle.png', 250, 250, 8, 10), 'walk': A('luizmelo-evil-wizard-2/run.png', 250, 250, 8, 12), 'attack': A('luizmelo-evil-wizard-2/attack1.png', 250, 250, 8, 14, loop=False), 'attack2': A('luizmelo-evil-wizard-2/attack2.png', 250, 250, 8, 14, loop=False), 'hurt': A('luizmelo-evil-wizard-2/take-hit.png', 250, 250, 3, 10, loop=False)}),
    'mage1': dict(float=True, anims={'idle': A(f'{AN}/mage-1-85x94.png', 85, 94, 4, 8), 'attack': A(f'{AN}/mage-1-85x94.png', 85, 94, 4, 8, row=1, loop=False)}),
    'mage2': dict(float=True, anims={'idle': A(f'{AN}/mage-2-122x110.png', 122, 110, 4, 8), 'attack': A(f'{AN}/mage-2-122x110.png', 122, 110, 4, 8, row=1, loop=False)}),
    'mage3': dict(float=True, anims={'idle': A(f'{AN}/mage-3-87x110.png', 87, 110, 4, 8), 'attack': A(f'{AN}/mage-3-87x110.png', 87, 110, 4, 8, row=1, loop=False)}),
    'andromalius': dict(anims={'idle': A(f'{AN}/andromalius-57x88.png', 57, 88, 8, 10), 'walk': A(f'{AN}/andromalius-57x88.png', 57, 88, 8, 10, row=1), 'attack': A(f'{AN}/andromalius-57x88.png', 57, 88, 8, 12, row=2, loop=False)}),
    'gnu': dict(anims={'idle': A(f'{AN}/gnu-120x100.png', 120, 100, 5, 8), 'walk': A(f'{AN}/gnu-120x100.png', 120, 100, 5, 10, row=1), 'attack': A(f'{AN}/gnu-120x100.png', 120, 100, 5, 10, row=2, loop=False)}),
}

# ---- added with the monster and boss art upgrade (also in Moonshadow Castle): packs from OpenGameArt, recoloured at
# build time where a hue shift cannot do it (grey stone and steel)
BONE = ['#1a120c', '#4a3c2c', '#8a7a5c', '#cfc2a0', '#f6efdc']
def R(op, h=None, s=0.0, l=None, rgb=None): return dict(op=op, h=h, s=s, l=l, rgb=rgb)
SPRITES.update({
    'lpcGolemBone': dict(col=[R(('ramp', BONE, 1.0))], anims={
        'walk': A('redshrike-lpc-golem/golem-walk.png', 64, 64, 7, 7, row=3),
        'attack': A('redshrike-lpc-golem/golem-atk.png', 64, 96, 7, 8, row=3, loop=False, hit=4),
        'death': A('redshrike-lpc-golem/golem-die.png', 64, 64, 7, 8, row=0, loop=False)}),
    'lpcGolemStone': dict(col=[R(('ramp', ['#121216', '#36363e', '#626270', '#9c9caa', '#d8d8e2'], 1.0))], anims={
        'walk': A('redshrike-lpc-golem/golem-walk.png', 64, 64, 7, 7, row=3),
        'attack': A('redshrike-lpc-golem/golem-atk.png', 64, 96, 7, 9, row=3, loop=False, hit=4),
        'death': A('redshrike-lpc-golem/golem-die.png', 64, 64, 7, 8, row=0, loop=False)}),
    'lpcSpiderCrystal': dict(col=[R(('hue', 196, 0.9, 0.08), h=(330, 25), s=0.2), R(('hue', 180, 0.5, 0.2), h=(30, 80), s=0.2)], anims={
        'idle': A('redshrike-lpc-spider/spider04.png', 64, 64, 1, 4, row=3),
        'walk': A('redshrike-lpc-spider/spider04.png', 64, 64, 5, 12, row=3, first=5),
        'attack': A('redshrike-lpc-spider/spider04.png', 64, 64, 4, 9, row=3, first=1, loop=False, hit=3),
        'hurt': A('redshrike-lpc-spider/spider04.png', 64, 64, 1, 8, row=3, first=1, loop=False)}),
    'treant': dict(anims={
        'walk': A('reemax-treant/treant.png', 32, 64, 3, 5, row=0),
        'attack': A('reemax-treant/treant.png', 32, 64, 3, 6, row=0, first=6, loop=False, hit=2)}),
    'redDragon': dict(float=True, anims={
        'idle': A('zapaper-red-dragon/reddragonfly.png', 205, 161, 4, 9, row=0),
        'attack': A('zapaper-red-dragon/reddragonfly.png', 205, 161, 4, 8, row=3, loop=False, hit=1),
        'hurt': A('zapaper-red-dragon/reddragonfly.png', 205, 161, 3, 10, row=2, first=1, loop=False)}),
    'frogmanEB': dict(anims={
        'walk': A('emceeflesher-bestiary/frogman.png', 80, 40, 6, 10, row=0), 'attack': A('emceeflesher-bestiary/frogman.png', 80, 40, 4, 10, row=1, loop=False, hit=2)}),
    'heroKnight': dict(anims={
        'idle': A('luizmelo-hero-knight/idle.png', 180, 180, 11, 10), 'walk': A('luizmelo-hero-knight/run.png', 180, 180, 8, 14),
        'attack': A('luizmelo-hero-knight/attack1.png', 180, 180, 7, 16, loop=False, hit=4), 'hurt': A('luizmelo-hero-knight/take-hit.png', 180, 180, 4, 12, loop=False)}),
    'heroKnight2': dict(anims={
        'idle': A('luizmelo-hero-knight-2/idle.png', 140, 140, 11, 10), 'walk': A('luizmelo-hero-knight-2/run.png', 140, 140, 8, 12),
        'attack': A('luizmelo-hero-knight-2/attack.png', 140, 140, 6, 12, loop=False, hit=3), 'hurt': A('luizmelo-hero-knight-2/take-hit.png', 140, 140, 4, 12, loop=False)}),
})
# ---- the hand-drawn monsters and bosses (tools/draw_monsters.py -> assets/art/handdrawn): key hd_<name>
import draw_monsters as DM
HD_FLY = {'shieldgargoyle', 'belfrygargoyle', 'redgargoyle', 'bellgargoyle', 'mothharpy', 'bellharpy', 'stormharpy', 'frostharpy', 'sageowl', 'brassowl', 'crow', 'wareagle',
          'chapeljelly', 'vatjelly', 'eeljelly', 'tomeswarm', 'stonemedusa', 'skyknight', 'choirangel', 'vampirebride', 'seraph', 'cryptbat', 'cogbat', 'minebat', 'bloodbat', 'curtainbat', 'codex', 'griffin'}
HD_HIT = {'attack': 2}
for name, (w, h, mats, anims, fn) in DM.SHEETS.items():
    A_ = {}
    for r, (an, n) in enumerate(anims.items()):
        fps = {'idle': 7, 'walk': 9, 'attack': 9, 'closed': 2, 'jump': 1, 'hang': 1}.get(an, 8)
        if an == 'idle' and ('bat' in name or 'owl' in name or name in ('crow', 'wareagle', 'tomeswarm') or 'gargoyle' in name or 'harpy' in name): fps *= 2
        A_[an] = A(f'handdrawn/{name}.png', w, h, n, fps, row=r, loop=an not in ('attack', 'jump', 'hang'), hit=(1 if n <= 2 else 2) if an == 'attack' else None)
    SPRITES['hd_' + name] = dict(float=name in HD_FLY, anims=A_)

def hx(c):
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
def ramp_at(cols, t):
    t = max(0.0, min(1.0, t)) * (len(cols) - 1); i = min(int(t), len(cols) - 2); f = t - i
    a, b = cols[i], cols[i + 1]
    return tuple(a[k] + (b[k] - a[k]) * f for k in range(3))
def in_hue(h, rng):
    lo, hi = rng
    return lo <= h <= hi if lo <= hi else (h >= lo or h <= hi)
def recolour(img, rules):
    """build-time palette rules: the first rule whose hue/saturation/lightness test matches a pixel recolours it"""
    if not rules: return img
    rules = [dict(r, op=('ramp', [hx(c) for c in r['op'][1]], r['op'][2]) if r['op'][0] == 'ramp' else r['op']) for r in rules]
    px = img.load(); cache = {}
    for y in range(img.height):
        for x in range(img.width):
            p_ = px[x, y]
            if p_[3] == 0: continue
            key = p_[:3]
            if key not in cache:
                r, g, b = (v / 255 for v in key); hh, ll, ss = colorsys.rgb_to_hls(r, g, b); deg = hh * 360; out = key
                for rule in rules:
                    if rule.get('rgb') is not None and key not in rule['rgb']: continue
                    if rule['h'] is not None and (ss < 0.08 or not in_hue(deg, rule['h'])): continue
                    if ss < rule['s']: continue
                    if rule['l'] is not None and not (rule['l'][0] <= ll <= rule['l'][1]): continue
                    op = rule['op']
                    if op[0] == 'hue': nr, ng, nb = colorsys.hls_to_rgb((op[1] % 360) / 360, max(0, min(1, ll + op[3])), max(0, min(1, ss * op[2])))
                    else:
                        lum = 0.3 * r + 0.59 * g + 0.11 * b; cr, cg, cb = ramp_at(op[1], lum * 1.15); k = op[2]
                        nr, ng, nb = r + (cr - r) * k, g + (cg - g) * k, b + (cb - b) * k
                    out = (round(nr * 255), round(ng * 255), round(nb * 255)); break
                cache[key] = out
            q = cache[key]; px[x, y] = (q[0], q[1], q[2], p_[3])
    return img

# ---- Knight of Finlandia (Master484, CC-BY 3.0): the armoured knights, one palette each. The sheet's frames sit in 50x50
# boxes on a blue background; armour greys, the white tabard and the violet trim are recoloured separately.
KOF = 'master484-knight-of-finlandia/KnightOfFinlandia.png'
KOF_KEY = [(112, 146, 190), (163, 73, 164)]
def kbox(x, y): return (x + 1, y + 1, 50, 50)
KOF_ANIMS = lambda armed: {
    'idle': A(KOF, 50, 50, 2, 3, rects=[kbox(27, 51), kbox(81, 51)] if not armed else [kbox(822, 357)], key=KOF_KEY),
    'walk': A(KOF, 50, 50, 6, 10, rects=[kbox(27 + 54 * i, 152) for i in range(6)], key=KOF_KEY),
    'attack': A(KOF, 50, 50, 3, 7, rects=[kbox(822, 357), kbox(876, 357), kbox(930, 357)], key=KOF_KEY, loop=False, hit=2) if armed else
              A(KOF, 50, 50, 2, 6, rects=[kbox(27, 308), kbox(81, 308)], key=KOF_KEY, loop=False, hit=1),
    'hurt': A(KOF, 50, 50, 1, 8, rects=[kbox(81, 711)], key=KOF_KEY, loop=False),
    'death': A(KOF, 50, 50, 5, 9, rects=[kbox(27 + 54 * i, 806) for i in range(5)], key=KOF_KEY, loop=False)}
WHITE = [(255, 255, 255)]
def kof(metal, tabard, trim, armed=False):
    """metal: a 5-colour ramp for the armour; tabard: the white surcoat's new colour (hex); trim: the violet's new hue"""
    t = hx(tabard); dk = '#%02x%02x%02x' % tuple(int(c * 255 * 0.45) for c in t)
    trule = R(('ramp', metal, 1.0), h=(200, 290), s=0.3) if trim == 'steel' else R(('hue', trim[0], trim[1], trim[2]), h=(200, 290), s=0.3)
    return dict(col=[R(('ramp', [dk, tabard, tabard], 1.0), l=(0.9, 1.0)), trule, R(('ramp', metal, 1.0))], anims=KOF_ANIMS(armed))
STEEL = ['#16181e', '#3e4250', '#70768a', '#a8aec0', '#e4e8f0']
SPRITES.update({
    'kofAxe': kof(['#0e1016', '#262a36', '#464c5e', '#7a8296', '#c8d0e4'], '#6a1418', 'steel', armed=True),   # the axe head is the sheet's violet: steel here   # the axe armour: dark steel, an axe
    'kofLiving': kof(STEEL, '#e8e8f0', (215, 1.0, 0.0)),
    'kofRaven': kof(['#06060a', '#16161e', '#2a2a36', '#4a4a5a', '#7a7a8e'], '#3a1a3a', (330, 1.0, -0.05)),
    'kofDancing': kof(['#2a1a2e', '#5a3e60', '#9a78a0', '#d0b0d8', '#f4e8f8'], '#ff8ac8', (48, 1.0, 0.05)),
    'kofEclipse': kof(['#0a0614', '#1e1636', '#3a2c66', '#6a58a8', '#a898e0'], '#2a1a4a', (48, 1.0, 0.1)),
    'kofSpear': kof(STEEL, '#2a4aa8', (45, 1.0, 0.05)),
    'kofCrimson': kof(['#140406', '#3a0c12', '#6a1a24', '#a83a44', '#e0848c'], '#ffd84a', (45, 1.0, 0.05)),
    'kofFrozen': kof(['#0a1a2a', '#24486a', '#5a8ab8', '#9ac8e8', '#e8f8ff'], '#d0f0ff', (195, 1.0, 0.1)),
    'kofGlass': kof(['#2a3e5a', '#5a7ea8', '#94c0e4', '#c8e8fa', '#ffffff'], '#a8d8f8', (190, 0.6, 0.15)),
    'kofClock': kof(['#1a1206', '#4a3414', '#8a6a2a', '#c8a050', '#f4e0a0'], '#6a4a20', (35, 1.0, 0.0)),
})
# ---- the gargoyles: Redshrike's bat-winged creature (from Emcee Flesher's bestiary, CC-BY), recoloured to stone; its red
# eyes kept. idle: the wings beating (front view), attack: the swoop (side view)
def garg(ramp):
    return dict(float=True, col=[R(('hue', 0, 1.1, 0.0), h=(330, 20), s=0.45), R(('ramp', ramp, 1.0))], anims={
        'idle': A('emceeflesher-bestiary/blatty.png', 64, 64, 4, 10, row=1),
        'attack': A('emceeflesher-bestiary/blatty.png', 64, 64, 2, 6, row=0, first=2, loop=False, hit=1)})
SPRITES.update({
    'gargStone': garg(['#141418', '#3a3a44', '#6a6a78', '#a0a0ae', '#dcdce6']),
    'gargSlate': garg(['#0e1018', '#262c3a', '#465064', '#7a8498', '#c8a050']),
    'gargRed': garg(['#160606', '#401414', '#7a2a26', '#b05a4a', '#e8b098']),
    # the Bell Gargoyle (the boss): ansimuz's flying demon, in stone, its skull glowing orange
    'demonStone': dict(float=True, col=[R(('hue', 24, 1.0, 0.0), h=(165, 215), s=0.3), R(('ramp', ['#2c2c34', '#5c5c68', '#8e8e9c', '#bcbcc8', '#e6e6ee'], 1.0), h=(330, 40), s=0.15), R(('ramp', ['#101016', '#34343e', '#5e5e6a', '#9a9aa8', '#d6d6e0'], 0.92))], anims={
        'idle': A('gothicvania-patreon/demon/idle.png', 160, 144, 6, 10), 'attack': A('gothicvania-patreon/demon/attack.png', 176, 192, 15, 18, loop=False, hit=8)}),
})

# sprites drawn facing left in their packs (the game flips them to face right by default)
FACE_LEFT = {'skelC', 'skelC2', 'ghostC', 'ghostH', 'hellcat', 'ghoulFire', 'skelWiz', 'swampThing', 'hellhound', 'wispGhost', 'nightmare', 'creepyGhost', 'iceGolem'}

def head_box(f, top):
    """the head of the gothic hero: the columns of its white hair, from the top down to the red scarf under the chin"""
    px = f.load(); w, h = f.size
    hair = [(x, y) for y in range(top, min(h, top + 8)) for x in range(w) if px[x, y][3] > 0 and min(px[x, y][:3]) > 175]
    if not hair: return None
    x0, x1 = min(x for x, _ in hair) - 1, max(x for x, _ in hair) + 2
    for y in range(top + 6, min(h, top + 20)):   # the scarf: strong red across the head's columns
        reds = sum(1 for x in range(max(0, x0), min(w, x1)) if px[x, y][3] > 0 and px[x, y][0] > 170 and px[x, y][1] < 90 and px[x, y][2] < 110)
        if reds >= 3: return max(0, x0), min(w, x1), y
    return None

def straighten(f, k):
    """stand a hunched figure up. The rows above the hips lean back (to the left: the figure faces right), more the
    higher they are; then the head (its hair columns, down to the scarf) is lifted clear of the shoulders, and the gap
    under the chin becomes neck"""
    bb = f.getbbox()
    if not bb or k <= 0: return f
    top, bottom = bb[1], bb[3]
    hip = top + round((bottom - top) * 0.56)
    neck = top + round((bottom - top) * 0.27)
    pad = round(k * (hip - top)) + 2
    lean = Image.new('RGBA', (f.width + pad, f.height))
    for y in range(f.height):
        sh = 0 if y >= hip else round(k * (hip - max(y, neck)))
        lean.paste(f.crop((0, y, f.width, y + 1)), (pad - sh, y))
    hb = head_box(lean, top)
    if not hb: return lean
    x0, x1, scarf = hb
    lift = 2
    # everything one notch lower, except the head, which stays: so the head stands `lift` pixels higher
    out = Image.new('RGBA', (lean.width, lean.height + lift))
    out.paste(lean, (0, lift))
    out.paste(Image.new('RGBA', (x1 - x0, scarf - top + lift)), (x0, top))          # take the lowered head away
    body = lean.crop((x0, scarf, x1, lean.height)); out.paste(body, (x0, scarf + lift))
    head = lean.crop((x0, top, x1, scarf)); out.paste(head, (x0, top), head)
    # under the chin: the chin's row again, its skin in shadow (a neck), anything else (hair locks) as it was
    po = out.load()
    for j in range(lift):
        for x in range(x0, x1):
            c = lean.getpixel((x, scarf - 1))
            if not c[3]: continue
            skin = c[0] > 150 and c[1] > 90 and c[2] < 150 and c[0] - c[2] > 50
            po[x, scarf + j] = (int(c[0] * 0.75), int(c[1] * 0.66), int(c[2] * 0.66), 255) if skin else c
    return out

def frames_of(a, col=None):
    im = Image.open(os.path.join(ART, a['file'])).convert('RGBA')
    if a.get('key'):   # a sheet on a coloured background with box outlines: those colours become transparent
        px_ = im.load(); keys = set(a['key'])
        for y_ in range(im.height):
            for x_ in range(im.width):
                if px_[x_, y_][:3] in keys: px_[x_, y_] = (0, 0, 0, 0)
    if a.get('rects'):   # frames given as boxes (x, y, w, h), all the same size
        return [recolour(im.crop((x_, y_, x_ + w_, y_ + h_)), col) for x_, y_, w_, h_ in a['rects']]
    cols = im.width // a['fw']
    out = []
    for k in range(a['first'], a['first'] + a['n']):
        idx = a['row'] * cols + k
        cx, cy = (idx % cols) * a['fw'], (idx // cols) * a['fh']
        f = im.crop((cx, cy, cx + a['fw'], cy + a['fh']))
        if f.getbbox(): out.append(recolour(straighten(f, a.get('upright', 0)), col))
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
            fr = frames_of(a, S.get('col'))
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
        sheet.save(os.path.join(OUT, key + '.png'), optimize=True)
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
