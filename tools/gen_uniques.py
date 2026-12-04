"""Write the sequel's uniques and sets into js/items.js (between the SETS and UNIQUES markers).

Every unique has a hand-picked name, base, level and theme; its mods come from the theme and level, so the power
curve stays even with the rolled items. Run after editing the lists:  python tools/gen_uniques.py
"""
import os, re, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# themes → mods at item level L (a, b) ranges roll in game; single values are fixed
def mods(themes, L, kind):
    w = kind in ('dagger', 'sword', 'rapier', 'greatsword', 'axe', 'greataxe', 'mace', 'hammer', 'spear', 'katana', 'whip')
    a = kind in ('shield', 'helm', 'armor', 'cloak', 'gloves', 'boots')
    out = []
    if w: out.append(['ed', 40 + L * 3, 60 + L * 4])
    if a and kind in ('shield', 'helm', 'armor'): out.append(['edef', 40 + L * 2, 60 + L * 3])
    if a and kind in ('cloak', 'gloves', 'boots'): out.append(['def', 4 + L, 8 + L * 2])
    e = 6 + round(L * 1.1)
    T = {
        'fire': [['fire', e]] if w else [['res_fire', 15 + L // 2]],
        'cold': [['cold', e]] if w else [['res_cold', 15 + L // 2]],
        'ltng': [['ltng', e]] if w else [['res_ltng', 15 + L // 2]],
        'pois': [['pois', e + 4]] if w else [['res_pois', 15 + L // 2]],
        'holy': [['holy', e], ['undead', 30 + L]] if w else [['undead', 20 + L], ['res_all', 5 + L // 6]],
        'vamp': [['ls', 4 + L // 8], ['ms', 2 + L // 12]],
        'speed': [['ias', 10 + L // 3], ['frw', 10 + L // 4]] if w or kind in ('gloves', 'boots') else [['frw', 10 + L // 4]],
        'crit': [['crit', 4 + L // 6]],
        'tank': [['hp', 10 + L * 2], ['dr', 1 + L // 15]],
        'mage': [['int', 4 + L // 5], ['mp', 10 + L], ['subd', 10 + L]],
        'luck': [['lck', 4 + L // 5], ['mf', 15 + L], ['gf', 30 + L * 2]],
        'brute': [['str', 4 + L // 4], ['kb', 1]],
        'life': [['hp', 15 + L * 2], ['hpr', 2 + L // 10]],
        'all': [['all', 3 + L // 8]],
        'thorns': [['thorns', 8 + L], ['block', 6 + L // 6]] if kind == 'shield' else [['thorns', 8 + L]],
        'block': [['block', 8 + L // 5]],
        'reach': [['reach', 4]],
        # the special effects (weapons)
        'ds': [['ds', 15 + L // 3]], 'crush': [['crush', 10 + L // 4]], 'bleed': [['bleed', 25 + L // 2]],
        'stun': [['stun', 15 + L // 4]], 'freeze': [['freeze', 10 + L // 4]], 'ignore': [['ignore', 1]], 'chain': [['chain', 12 + L // 3]],
        'hearts': [['hearts', 10 + L // 2], ['heok', 1]], 'exp': [['exp', 8 + L // 4]], 'jump': [['jump', 1]], 'sock': [['sock', 1]],
    }
    for t in themes: out += T[t]
    return out

# (id, 中文, English, base, level, themes)
UNI = [
    # ---- daggers, swords, rapiers
    ('ravenquill', '渡鴉之羽刃', 'Ravenquill', 'dagger', 3, ['speed', 'crit']),
    ('lanternfang', '提燈之牙', 'Lanternfang', 'kris', 11, ['fire', 'speed']),
    ('whisperpoint', '低語之尖', 'Whisperpoint', 'stiletto', 21, ['ds', 'crit']),
    ('gravedigger', '掘墓人', 'The Gravedigger', 'boneknife', 33, ['holy', 'hearts']),
    ('starsplinter', '星辰碎片', 'Starsplinter', 'mithrildirk', 45, ['ltng', 'crit', 'speed']),
    ('ferrymansedge', '擺渡人之刃', "Ferryman's Edge", 'shortsword', 2, ['life']),
    ('vowkeeper', '守誓者', 'Vowkeeper', 'broadsword', 6, ['holy', 'block']),
    ('eclipseblade', '蝕月之刃', 'Eclipse Blade', 'longsword', 12, ['vamp', 'crit']),
    ('bloodcanticle', '血之頌歌', 'Blood Canticle', 'falchion', 20, ['bleed', 'vamp']),
    ('runeofashes', '灰燼符文劍', 'Rune of Ashes', 'runicsword', 29, ['fire', 'all']),
    ('phasewalker', '相位行者', 'Phasewalker', 'phaseblade', 41, ['speed', 'ignore']),
    ('requiem', '安魂曲', 'Requiem', 'ancientsword', 54, ['holy', 'vamp', 'all']),
    ('candlewick', '燭芯', 'Candlewick', 'rapier', 7, ['fire', 'crit']),
    ('needlepoint', '針尖', 'Needlepoint', 'estoc', 18, ['ds', 'speed']),
    ('duelistsoath', '決鬥者之誓', "Duelist's Oath", 'duelblade', 31, ['crit', 'block']),
    ('ghostlight', '幽光細劍', 'Ghostlight', 'spiritrapier', 47, ['cold', 'mage']),
    # ---- great swords, axes
    ('gatebreaker', '破門者', 'Gatebreaker', 'claymore', 9, ['brute', 'crush']),
    ('wardensgrief', '典獄長之哀', "Warden's Grief", 'zweihander', 19, ['cold', 'stun']),
    ('lastrites', '最後的儀式', 'Last Rites', 'executioner', 31, ['holy', 'ds']),
    ('cathedralfall', '大教堂之殞', 'Cathedral Fall', 'colossusblade', 45, ['ltng', 'crush', 'brute']),
    ('worldender', '終焉之劍', 'World-Ender', 'titanblade', 56, ['fire', 'ds', 'all']),
    ('woodsman', '樵夫', 'The Woodsman', 'handaxe', 4, ['bleed']),
    ('bellcleaver', '鐘裂斧', 'Bellcleaver', 'waraxe', 15, ['stun', 'brute']),
    ('stormhatchet', '風暴手斧', 'Storm Hatchet', 'tomahawk', 27, ['ltng', 'speed']),
    ('bloodfeast', '血宴', 'Bloodfeast', 'berserkeraxe', 43, ['vamp', 'bleed', 'ds']),
    ('headhunter', '獵首者', 'Headhunter', 'battleaxe', 13, ['ds', 'brute']),
    ('frostreaver', '霜之掠奪者', 'Frostreaver', 'greataxe', 25, ['cold', 'freeze']),
    ('mountainsplitter', '裂山者', 'Mountainsplitter', 'giantaxe', 39, ['crush', 'brute', 'life']),
    ('dawnhewer', '破曉斬', 'Dawnhewer', 'gloriousaxe', 51, ['holy', 'fire', 'crush']),
    # ---- maces, hammers
    ('pilgrimsrod', '朝聖者之杖', "Pilgrim's Rod", 'club', 2, ['holy']),
    ('sexton', '司事之錘', 'The Sexton', 'mace', 8, ['holy', 'stun']),
    ('bonegrinder', '碎骨者', 'Bonegrinder', 'morningstar', 17, ['crush', 'undead_only']),
    ('censer', '香爐', 'The Censer', 'flail', 25, ['fire', 'pois']),
    ('penitence', '懺悔', 'Penitence', 'devilstar', 39, ['crush', 'stun', 'vamp']),
    ('cathedralbell', '大教堂之鐘', 'Cathedral Bell', 'reinforcedmace', 51, ['holy', 'stun', 'all']),
    ('anvilheart', '鐵砧之心', 'Anvilheart', 'warhammer', 21, ['brute', 'tank']),
    ('gravebell', '墓鐘', 'Gravebell', 'maul', 35, ['crush', 'cold']),
    ('thunderfall', '雷落', 'Thunderfall', 'thundermaul', 49, ['ltng', 'stun', 'chain']),
    # ---- spears, katanas, whips
    ('boarspear', '野豬矛', 'Boarspear', 'spear', 10, ['reach', 'bleed']),
    ('moonpike', '月之長槍', 'Moonpike', 'pike', 22, ['cold', 'reach']),
    ('guardiansvigil', '守衛者之守', "Guardian's Vigil", 'halberd', 34, ['block', 'tank', 'reach']),
    ('heavensreach', '天穹之槍', "Heaven's Reach", 'hyperionspear', 48, ['ltng', 'holy', 'reach']),
    ('ashblossom', '灰燼之花', 'Ash Blossom', 'katana', 17, ['fire', 'ds']),
    ('lastblossom', '殘花', 'Last Blossom', 'tachi', 31, ['bleed', 'speed', 'crit']),
    ('moonsever', '斷月', 'Moonsever', 'odachi', 45, ['cold', 'ds', 'freeze']),
    ('crowsnare', '鴉羅網', "Crow's Snare", 'leatherwhip', 5, ['speed']),
    ('chainofpenance', '贖罪之鍊', 'Chain of Penance', 'chainwhip', 15, ['stun', 'ltng']),
    ('brambleking', '荊棘之王', 'Bramble King', 'thornwhip', 27, ['pois', 'bleed', 'thorns']),
    ('vowofdawn', '黎明之誓', 'Vow of Dawn', 'holywhip', 41, ['holy', 'chain', 'all']),
    # ---- shields
    ('lidofcoffin', '棺蓋', 'Coffin Lid', 'buckler', 2, ['block']),
    ('chapeldoor', '禮拜堂之門', 'Chapel Door', 'roundshield', 7, ['holy', 'block']),
    ('ravensward', '渡鴉之護', "Raven's Ward", 'kiteshield', 15, ['thorns', 'life']),
    ('bastion', '堡壘', 'The Bastion', 'towershield', 25, ['tank', 'block']),
    ('nightglass', '夜之玻璃盾', 'Nightglass', 'gothicshield', 35, ['cold', 'ltng', 'block']),
    ('ossuarywall', '骸骨之牆', 'Ossuary Wall', 'boneshield', 43, ['thorns', 'tank']),
    ('lastdawn', '最後的黎明', 'The Last Dawn', 'aegis', 51, ['all', 'block', 'holy']),
    # ---- helms
    ('ferrymanshood', '擺渡人之兜', "Ferryman's Hood", 'cap', 2, ['luck']),
    ('graveguard', '墓衛之盔', 'Graveguard', 'skullcap', 6, ['tank']),
    ('lampkeeper', '守燈人', 'Lampkeeper', 'helm', 12, ['fire', 'life']),
    ('choirmask', '詩班假面', 'Choir Mask', 'greathelm', 21, ['mage', 'holy']),
    ('crownofthorns', '荊棘之冠', 'Crown of Thorns', 'crown', 29, ['thorns', 'vamp']),
    ('mourningvisage', '哀悼之顏', 'Mourning Visage', 'bonevisage', 39, ['cold', 'mage']),
    ('eclipsecorona', '蝕月之冠', 'Eclipse Corona', 'corona', 51, ['all', 'luck', 'mage']),
    # ---- armour
    ('shroudofthelake', '湖之裹布', 'Shroud of the Lake', 'quilted', 2, ['life']),
    ('nightwatch', '守夜人', 'Nightwatch', 'leatherarmor', 5, ['speed', 'cold']),
    ('ironchapel', '鐵禮拜堂', 'Iron Chapel', 'ringmail', 10, ['holy', 'tank']),
    ('veilofash', '灰之紗衣', 'Veil of Ash', 'chainmail', 16, ['fire', 'life']),
    ('wardenscoat', '典獄長之衣', "Warden's Coat", 'breastplate', 21, ['tank', 'thorns']),
    ('stormmantle', '暴風之鎧', 'Storm Mantle', 'plate', 27, ['ltng', 'speed']),
    ('bloodvestment', '血之聖袍', 'Blood Vestment', 'gothicplate', 35, ['vamp', 'life']),
    ('glacialplate', '冰河之鎧', 'Glacial Plate', 'ornateplate', 45, ['cold', 'tank', 'freeze_def']),
    ('saintsrequiem', '聖者安魂', "Saint's Requiem", 'sacredarmor', 55, ['holy', 'all', 'life']),
    # ---- cloaks, gloves, boots
    ('ravencloak', '渡鴉披風', 'Ravencloak', 'clothcape', 3, ['speed']),
    ('velvetdusk', '天鵝絨黃昏', 'Velvet Dusk', 'velvetcape', 13, ['mage', 'luck']),
    ('twilightshroud', '暮光之裹', 'Twilight Shroud', 'twilightcloak', 27, ['all', 'speed']),
    ('regalmourning', '王者之哀', 'Regal Mourning', 'royalcloak', 41, ['vamp', 'mage']),
    ('mantleofnight', '夜之斗篷', 'Mantle of Night', 'abysscloak', 53, ['all', 'luck', 'speed']),
    ('gravediggersgrip', '掘墓人之握', "Gravedigger's Grip", 'leathergloves', 3, ['brute']),
    ('chainhands', '鎖鏈之手', 'Chainhands', 'chaingloves', 13, ['speed', 'crit']),
    ('irongrasp', '鐵握', 'Iron Grasp', 'gauntlets', 23, ['brute', 'tank']),
    ('vampirestouch', '吸血鬼之觸', "Vampire's Touch", 'vampiregloves', 39, ['vamp', 'speed']),
    ('mudtreaders', '涉泥長靴', 'Mudtreaders', 'boots', 3, ['speed', 'pois']),
    ('quietsteps', '無聲之步', 'Quiet Steps', 'heavyboots', 11, ['speed', 'luck']),
    ('chainwalkers', '鎖鏈行者', 'Chainwalkers', 'chainboots', 19, ['jump', 'tank']),
    ('stormstriders', '風暴步者', 'Stormstriders', 'greaves', 31, ['ltng', 'speed', 'jump']),
    ('wyrmtread', '龍之足跡', 'Wyrmtread', 'wyrmboots', 45, ['fire', 'speed', 'all']),
    # ---- rings and amulets
    ('ferrymanscoin', '擺渡人的錢幣', "Ferryman's Coin", 'ring', 4, ['luck']),
    ('bandofvigil', '守夜之環', 'Band of Vigil', 'ring', 9, ['life', 'tank']),
    ('ravenring', '渡鴉之戒', 'Raven Ring', 'ring', 14, ['speed', 'crit']),
    ('bloodseal', '血之印', 'Blood Seal', 'ring', 20, ['vamp']),
    ('stormcoil', '風暴之捲', 'Stormcoil', 'ring', 26, ['ltng', 'mage']),
    ('frostband', '霜之環', 'Frostband', 'ring', 32, ['cold', 'all']),
    ('eclipsering', '蝕月之戒', 'Eclipse Ring', 'ring', 40, ['vamp', 'all']),
    ('ringofrequiem', '安魂之戒', 'Ring of Requiem', 'ring', 52, ['all', 'luck', 'life']),
    ('lakestone', '湖之石', 'Lakestone', 'amulet', 3, ['life']),
    ('pilgrimstoken', '朝聖者的信物', "Pilgrim's Token", 'amulet', 10, ['holy', 'exp']),
    ('candlelocket', '燭火墜飾', 'Candle Locket', 'amulet', 17, ['fire', 'hearts']),
    ('owlseye', '貓頭鷹之眼', "Owl's Eye", 'amulet', 24, ['luck', 'mage']),
    ('hearthofwinter', '冬之心', 'Heart of Winter', 'amulet', 33, ['cold', 'life']),
    ('choirpendant', '聖歌墜飾', 'Choir Pendant', 'amulet', 42, ['holy', 'all']),
    ('eyeoftheeclipse', '蝕之瞳墜', 'Eye of the Eclipse Pendant', 'amulet', 54, ['all', 'vamp', 'luck']),
    # ---- more weapons for the deeper levels (each species gets its own elite drop)
    ('mistcutter', '斬霧', 'Mistcutter', 'longsword', 23, ['cold', 'speed']),
    ('cinderfang', '餘燼之牙', 'Cinderfang', 'kris', 26, ['fire', 'ds']),
    ('shadowstitch', '影之縫線', 'Shadowstitch', 'stiletto', 37, ['pois', 'bleed', 'speed']),
    ('bellringer', '敲鐘人', 'The Bellringer', 'maul', 42, ['stun', 'brute']),
    ('mirrorsedge', '鏡之刃', "Mirror's Edge", 'phaseblade', 50, ['cold', 'crit', 'ds']),
    ('foundryfist', '鑄造之拳', 'Foundry Fist', 'warhammer', 30, ['fire', 'crush']),
    ('aqueductkeeper', '水道守護者', 'Aqueduct Keeper', 'pike', 36, ['cold', 'chain']),
    ('choirsword', '聖歌之劍', 'Choirsword', 'runicsword', 38, ['holy', 'ltng']),
    ('bonewingscythe', '骨翼之鐮', 'Bonewing Scythe', 'halberd', 52, ['bleed', 'vamp', 'reach']),
    ('thornqueenslash', '荊棘女王之鞭', "Thorn Queen's Lash", 'thornwhip', 33, ['pois', 'thorns', 'speed']),
    ('colossuskey', '巨像之鑰', "Colossus Key", 'devilstar', 47, ['ltng', 'crush']),
    ('magusstaff', '星象術士之杖', "Magus's Rod", 'reinforcedmace', 44, ['mage', 'ltng']),
    ('countessfang', '伯爵夫人之牙', "Countess's Fang", 'duelblade', 40, ['vamp', 'fire', 'crit']),
    ('diva', '歌姬之扇', "Diva's Fan", 'tomahawk', 35, ['speed', 'mage', 'crit']),
    ('reaperskiss', '死神之吻', "Reaper's Kiss", 'executioner', 49, ['ds', 'vamp', 'bleed']),
    ('crystalcarapace', '水晶甲殼', 'Crystal Carapace', 'gothicplate', 47, ['cold', 'thorns', 'tank']),
    ('leviathanscale', '利維坦之鱗', 'Leviathan Scale', 'ornateplate', 53, ['cold', 'ltng', 'life']),
    ('nightmarebridle', '夢魘韁繩', 'Nightmare Bridle', 'vampiregloves', 50, ['fire', 'speed', 'crit']),
    ('hourglassamulet', '沙漏墜飾', 'Hourglass', 'amulet', 47, ['speed', 'mage', 'all']),
    ('moonlesscrown', '無月之冠', 'Moonless Crown', 'corona', 58, ['all', 'vamp', 'mage', 'luck']),
    ('mordainsseal', '莫爾丹之印', "Mordain's Seal", 'ring', 58, ['all', 'mage', 'holy']),
    # ---- sub-weapons
    ('crowfeathers', '鴉羽飛刀', 'Crowfeathers', 'knives', 6, ['subw']),
    ('woodsmanshatchets', '樵夫之斧', "Woodsman's Hatchets", 'axes', 12, ['subw']),
    ('lakewater', '湖之聖水', 'Lakewater', 'holywater', 16, ['subw', 'holy_sub']),
    ('pilgrimscross', '朝聖者之十字', "Pilgrim's Cross", 'cross', 22, ['subw', 'holy_sub']),
    ('astralcodex', '星象抄本', 'Astral Codex', 'bible', 28, ['subw', 'mage_sub']),
    ('returningmoon', '回歸之月', 'Returning Moon', 'boomerang', 30, ['subw']),
    ('stormlance', '風暴標槍', 'Storm Lance', 'javelin', 34, ['subw', 'ltng_sub']),
    ('emberhearts', '餘燼之心', 'Ember Hearts', 'firebomb', 38, ['subw', 'fire_sub']),
    ('starfall', '星落', 'Starfall', 'shuriken', 42, ['subw', 'crit']),
    ('stilledhour', '凝止之時', 'The Stilled Hour', 'stopwatch', 46, ['subw', 'speed']),
    ('heavensorb', '天穹之珠', "Heaven's Orb", 'lightningorb', 50, ['subw', 'ltng_sub', 'chain']),
    ('eclipseshard', '蝕之碎晶', 'Eclipse Shard', 'crystal', 56, ['subw', 'holy_sub', 'all']),
]

SETS = [
    # (id, 中文, English, level, bonus 2, bonus 3, full, pieces [(id, 中文, English, base, mods)])
    ('lakeward', '湖畔守護者', 'Lakeward', 8, [['res_cold', 15]], [['hp', 30]], [['def', 40], ['hpr', 4]], [
        ('lakeblade', '湖畔守護者之劍', "Lakeward's Blade", 'broadsword', [['ed', 60], ['cold', 8]]),
        ('lakehood', '湖畔守護者之兜', "Lakeward's Hood", 'skullcap', [['def', 12], ['lck', 4]]),
        ('lakecoat', '湖畔守護者之衣', "Lakeward's Coat", 'leatherarmor', [['def', 18], ['hp', 15]]),
        ('lakeboots', '湖畔守護者之靴', "Lakeward's Boots", 'boots', [['frw', 15], ['res_cold', 15]])]),
    ('ravenguard', '渡鴉衛隊', 'Ravenguard', 13, [['crit', 6]], [['ias', 15]], [['frw', 20], ['ds', 15]], [
        ('ravenblade', '渡鴉衛隊之刃', "Ravenguard's Edge", 'estoc', [['ed', 90], ['crit', 6]]),
        ('ravenmask', '渡鴉衛隊之面', "Ravenguard's Mask", 'helm', [['edef', 70], ['dex_crit', 0]]),
        ('ravenwings', '渡鴉衛隊之翼', "Ravenguard's Wings", 'velvetcape', [['frw', 15], ['res_all', 6]]),
        ('ravengrip', '渡鴉衛隊之握', "Ravenguard's Grip", 'chaingloves', [['ias', 15], ['str', 5]])]),
    ('choir', '蝕月聖歌隊', 'Eclipse Choir', 20, [['mp', 30]], [['subd', 35], ['ms', 4]], [['int', 15], ['subc', 1], ['mpr', 6]], [
        ('choircirclet', '聖歌隊之冠', "Choir's Circlet", 'crown', [['int', 8], ['mp', 25]]),
        ('choirrobe', '聖歌隊之袍', "Choir's Robe", 'plate', [['edef', 80], ['mp', 20]]),
        ('choirring', '聖歌隊之戒', "Choir's Signet", 'ring', [['subd', 20], ['ms', 3]]),
        ('choiramulet', '聖歌隊之墜', "Choir's Pendant", 'amulet', [['mpr', 4], ['res_all', 10]])]),
    ('clockwork', '發條工匠', 'Clockmaker', 26, [['ias', 15]], [['ltng', 30]], [['chain', 15], ['res_ltng', 40], ['frw', 15]], [
        ('clockhammer', '發條工匠之錘', "Clockmaker's Hammer", 'warhammer', [['ed', 120], ['ltng', 40]]),
        ('clockgauntlets', '發條工匠之手', "Clockmaker's Hands", 'gauntlets', [['ias', 20], ['str', 8]]),
        ('clockboots', '發條工匠之靴', "Clockmaker's Boots", 'greaves', [['frw', 20], ['res_ltng', 25]]),
        ('clockmonocle', '發條工匠之鏡', "Clockmaker's Monocle", 'amulet', [['crit', 6], ['lck', 6]])]),
    ('ossuary', '骸骨君王', 'Ossuary King', 32, [['hp', 50]], [['ls', 6]], [['undead', 80], ['hpr', 8], ['all', 5]], [
        ('ossuarycrown', '骸骨君王之冠', "Ossuary King's Crown", 'bonevisage', [['edef', 100], ['hp', 30]]),
        ('ossuarymail', '骸骨君王之鎧', "Ossuary King's Mail", 'gothicplate', [['edef', 110], ['res_pois', 30]]),
        ('ossuaryshield', '骸骨君王之盾', "Ossuary King's Aegis", 'boneshield', [['block', 15], ['thorns', 25]]),
        ('ossuarymace', '骸骨君王之錘', "Ossuary King's Mace", 'devilstar', [['ed', 160], ['crush', 15]])]),
    ('ember', '赤焰熔爐', 'Ember Forge', 40, [['fire', 40]], [['str', 15]], [['res_fire', 50], ['ed', 80], ['jump', 1]], [
        ('emberspear', '赤焰熔爐之槍', "Ember Forge Lance", 'halberd', [['ed', 160], ['fire', 45]]),
        ('embermail', '赤焰熔爐之鎧', "Ember Forge Mail", 'ornateplate', [['edef', 130], ['str', 10]]),
        ('emberhelm', '赤焰熔爐之盔', "Ember Forge Helm", 'bonevisage', [['edef', 110], ['res_fire', 30]]),
        ('embergreaves', '赤焰熔爐之脛甲', "Ember Forge Greaves", 'greaves', [['frw', 25], ['def', 30]])]),
    ('frostreliquary', '霜之聖物', 'Frost Reliquary', 46, [['cold', 40]], [['ias', 25], ['crit', 8]], [['res_cold', 60], ['frw', 25], ['all', 8]], [
        ('frostodachi', '霜之聖物之刀', "Reliquary Blade", 'odachi', [['ed', 180], ['cold', 45]]),
        ('frostmantle', '霜之聖物之斗篷', "Reliquary Mantle", 'royalcloak', [['def', 50], ['res_cold', 30]]),
        ('frosthands', '霜之聖物之手', "Reliquary Hands", 'vampiregloves', [['ias', 25], ['cold', 20]]),
        ('frostamulet', '霜之聖物之墜', "Reliquary Charm", 'amulet', [['cold', 20], ['all', 5]])]),
    ('lucien', '路西安的遺志', "Lucien's Legacy", 55, [['ls', 8]], [['ms', 8], ['hp', 80]], [['ed', 150], ['all', 12], ['mf', 50]], [
        ('luciensword', '路西安的長劍', "Lucien's Sword", 'ancientsword', [['ed', 220], ['holy', 30]]),
        ('luciencape', '路西安的披風', "Lucien's Cape", 'abysscloak', [['def', 70], ['frw', 20]]),
        ('lucienring', '路西安的印戒', "Lucien's Signet", 'ring', [['all', 8], ['ms', 6]]),
        ('lucienamulet', '艾莉絲的護符', "Elise's Charm", 'amulet', [['hp', 60], ['res_all', 15]]),
        ('luciencrown', '路西安的冠冕', "Lucien's Diadem", 'corona', [['edef', 160], ['mf', 40]])]),
]

SUBW = {'subw': lambda L: [['subd', 40 + L * 2]], 'holy_sub': lambda L: [['holy', 10 + L], ['hearts', 10 + L // 2]], 'mage_sub': lambda L: [['int', 5 + L // 5], ['subc', 1]],
        'ltng_sub': lambda L: [['ltng', 10 + L]], 'fire_sub': lambda L: [['fire', 10 + L]]}

def build():
    import importlib  # noqa
    p = os.path.join(ROOT, 'js', 'items.js')
    s = open(p, encoding='utf-8').read()
    bases = dict(re.findall(r"\['([a-z0-9]+)', '[^']*', '[^']*', '([a-z]+)'", s))   # weapon/armour id → class
    lines = []
    for uid, zh, en, base, L, themes in UNI:
        kind = 'sub' if any(t == 'subw' for t in themes) else bases.get(base) or ('ring' if base == 'ring' else 'amulet' if base == 'amulet' else None)
        if base in ('dagger',): base = 'dagger'
        m = []
        if kind == 'sub':
            for t in themes:
                if t in SUBW: m += SUBW[t](L)
                elif t in ('crit', 'speed', 'chain', 'all'): m += mods([t], L, 'ring')
        else:
            clean = [t for t in themes if t not in ('undead_only', 'freeze_def')]
            m = mods(clean, L, kind or 'ring')
            if 'undead_only' in themes: m.append(['undead', 60 + L])
            if 'freeze_def' in themes: m.append(['res_cold', 30])
        # merge duplicate stats (keep the larger)
        seen = {}
        for x in m:
            if x[0] in seen and len(x) == 2 and len(seen[x[0]]) == 2: seen[x[0]][1] = max(seen[x[0]][1], x[1])
            elif x[0] not in seen: seen[x[0]] = x
        lines.append(f"  [{json.dumps(uid)}, {json.dumps(zh, ensure_ascii=False)}, {json.dumps(en)}, {json.dumps(base)}, {L}, {json.dumps(list(seen.values()))}],")
    uni_js = "const UNI = [\n" + "\n".join(lines) + "\n];\n"
    set_lines = []
    for sid, zh, en, L, b2, b3, bf, pieces in SETS:
        ps = ', '.join(f"[{json.dumps(i)}, {json.dumps(z, ensure_ascii=False)}, {json.dumps(e)}, {json.dumps(b)}, {json.dumps([x for x in m if x[0] != 'dex_crit'])}]" for i, z, e, b, m in pieces)
        set_lines.append(f"  {sid}: {{ zh: {json.dumps(zh, ensure_ascii=False)}, en: {json.dumps(en)}, lvl: {L}, bonus: {{ 2: {json.dumps(b2)}, 3: {json.dumps(b3)}, full: {json.dumps(bf)} }},\n    pieces: [{ps}] }},")
    sets_js = "export const SETS = {\n" + "\n".join(set_lines) + "\n};\n"
    a = s.index('export const SETS = {'); b = s.index('export const SET_ITEMS = {};')
    s = s[:a] + sets_js + s[b:]
    a = s.index('const UNI = ['); b = s.index('export const UNIQUES =')
    s = s[:a] + uni_js + s[b:]
    open(p, 'w', encoding='utf-8', newline='\n').write(s)
    print('uniques', len(UNI), 'sets', len(SETS), 'set pieces', sum(len(x[7]) for x in SETS))

if __name__ == '__main__':
    build()
