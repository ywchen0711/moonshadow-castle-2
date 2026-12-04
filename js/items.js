// Moonshadow Castle loot, Diablo II style: item bases with item levels, qualities (normal, superior, magic, rare,
// set, unique), prefixes and suffixes with tiers, sockets and gems, sets with set bonuses, uniques, and the
// sub-weapons as items. Pure data + functions: game.js rolls drops with it, main.js shows it, tests check it.

// ------------------------------------------------------------------ slots
export const SLOTS = ['weapon', 'shield', 'helm', 'armor', 'cloak', 'gloves', 'boots', 'amulet', 'ring1', 'ring2', 'sub'];
// base classes → which slot they go in, and the letter used by affix tables
export const CLASS = {
  dagger: { slot: 'weapon', L: 'W' }, sword: { slot: 'weapon', L: 'W' }, rapier: { slot: 'weapon', L: 'W' }, greatsword: { slot: 'weapon', L: 'W' },
  axe: { slot: 'weapon', L: 'W' }, greataxe: { slot: 'weapon', L: 'W' }, mace: { slot: 'weapon', L: 'W' }, hammer: { slot: 'weapon', L: 'W' },
  spear: { slot: 'weapon', L: 'W' }, katana: { slot: 'weapon', L: 'W' }, whip: { slot: 'weapon', L: 'W' },
  shield: { slot: 'shield', L: 'S' }, helm: { slot: 'helm', L: 'H' }, armor: { slot: 'armor', L: 'A' }, cloak: { slot: 'cloak', L: 'C' },
  gloves: { slot: 'gloves', L: 'G' }, boots: { slot: 'boots', L: 'B' }, ring: { slot: 'ring', L: 'R' }, amulet: { slot: 'amulet', L: 'M' }, sub: { slot: 'sub', L: 'X' },
};
export const slotOf = (it) => CLASS[BASES[it.b].c].slot;

// ------------------------------------------------------------------ bases
// weapons: [id, zh, en, class, qlvl, min, max, attack time (s), reach (px), two-handed]
const WEAPONS = [
  ['dagger', '匕首', 'Dagger', 'dagger', 1, 2, 5, 0.17, 20], ['kris', '波刃短劍', 'Kris', 'dagger', 10, 4, 9, 0.17, 20], ['stiletto', '細刺短劍', 'Stiletto', 'dagger', 20, 7, 14, 0.16, 21],
  ['boneknife', '骨刃', 'Bone Knife', 'dagger', 32, 11, 20, 0.16, 21], ['mithrildirk', '秘銀短劍', 'Mithril Dirk', 'dagger', 44, 15, 28, 0.15, 22],
  ['shortsword', '短劍', 'Short Sword', 'sword', 1, 4, 8, 0.26, 28], ['broadsword', '寬劍', 'Broad Sword', 'sword', 5, 6, 11, 0.27, 29], ['longsword', '長劍', 'Long Sword', 'sword', 11, 9, 17, 0.27, 31],
  ['falchion', '彎刀', 'Falchion', 'sword', 19, 13, 24, 0.26, 31], ['runicsword', '符文劍', 'Runic Sword', 'sword', 28, 18, 32, 0.26, 32], ['phaseblade', '相位之刃', 'Phase Blade', 'sword', 40, 25, 42, 0.24, 32],
  ['ancientsword', '遠古之劍', 'Ancient Sword', 'sword', 52, 32, 54, 0.25, 33],
  ['rapier', '細劍', 'Rapier', 'rapier', 6, 5, 10, 0.2, 32], ['estoc', '刺劍', 'Estoc', 'rapier', 17, 10, 18, 0.2, 34], ['duelblade', '決鬥之劍', 'Duelist Blade', 'rapier', 30, 16, 28, 0.19, 35],
  ['spiritrapier', '靈魂細劍', 'Spirit Rapier', 'rapier', 46, 24, 40, 0.18, 36],
  ['claymore', '雙手巨劍', 'Claymore', 'greatsword', 8, 12, 22, 0.42, 40, 1], ['zweihander', '雙手大劍', 'Zweihander', 'greatsword', 18, 18, 34, 0.42, 42, 1],
  ['executioner', '處刑者之劍', "Executioner's Sword", 'greatsword', 30, 28, 50, 0.43, 43, 1], ['colossusblade', '巨像之刃', 'Colossus Blade', 'greatsword', 44, 40, 72, 0.44, 45, 1],
  ['titanblade', '泰坦之刃', 'Titan Blade', 'greatsword', 54, 52, 90, 0.45, 46, 1],
  ['handaxe', '手斧', 'Hand Axe', 'axe', 3, 5, 11, 0.32, 28], ['waraxe', '戰斧', 'War Axe', 'axe', 14, 11, 22, 0.32, 30], ['tomahawk', '投斧', 'Tomahawk', 'axe', 26, 17, 33, 0.31, 30],
  ['berserkeraxe', '狂戰士之斧', 'Berserker Axe', 'axe', 42, 26, 50, 0.31, 31],
  ['battleaxe', '雙刃戰斧', 'Battle Axe', 'greataxe', 12, 15, 30, 0.46, 38, 1], ['greataxe', '巨斧', 'Great Axe', 'greataxe', 24, 24, 46, 0.46, 39, 1],
  ['giantaxe', '巨人之斧', 'Giant Axe', 'greataxe', 38, 34, 66, 0.47, 40, 1], ['gloriousaxe', '榮耀之斧', 'Glorious Axe', 'greataxe', 50, 46, 86, 0.47, 41, 1],
  ['club', '棍棒', 'Club', 'mace', 1, 4, 9, 0.3, 26], ['mace', '鎚矛', 'Mace', 'mace', 7, 7, 14, 0.3, 27], ['morningstar', '流星錘', 'Morning Star', 'mace', 16, 11, 21, 0.3, 28],
  ['flail', '連枷', 'Flail', 'mace', 24, 14, 28, 0.31, 30], ['devilstar', '惡魔之星', 'Devil Star', 'mace', 38, 22, 40, 0.3, 30], ['reinforcedmace', '強化鎚矛', 'Reinforced Mace', 'mace', 50, 30, 54, 0.3, 31],
  ['warhammer', '戰鎚', 'War Hammer', 'hammer', 20, 22, 40, 0.48, 34, 1], ['maul', '大槌', 'Maul', 'hammer', 34, 32, 58, 0.48, 35, 1], ['thundermaul', '雷霆巨槌', 'Thunder Maul', 'hammer', 48, 46, 82, 0.49, 36, 1],
  ['spear', '長矛', 'Spear', 'spear', 9, 9, 17, 0.34, 52, 1], ['pike', '長槍', 'Pike', 'spear', 21, 15, 28, 0.34, 54, 1], ['halberd', '戟', 'Halberd', 'spear', 33, 22, 42, 0.35, 54, 1],
  ['hyperionspear', '海柏利昂之矛', 'Hyperion Spear', 'spear', 47, 32, 58, 0.34, 56, 1],
  ['katana', '太刀', 'Katana', 'katana', 16, 10, 19, 0.22, 34], ['tachi', '野太刀', 'Tachi', 'katana', 30, 17, 30, 0.22, 35], ['odachi', '大太刀', 'Odachi', 'katana', 44, 30, 52, 0.3, 44, 1],
  ['leatherwhip', '皮鞭', 'Leather Whip', 'whip', 4, 4, 8, 0.36, 62], ['chainwhip', '鎖鏈鞭', 'Chain Whip', 'whip', 14, 8, 15, 0.36, 64], ['thornwhip', '荊棘鞭', 'Thorn Whip', 'whip', 26, 13, 24, 0.36, 66],
  ['holywhip', '聖鞭', 'Holy Whip', 'whip', 40, 20, 36, 0.35, 68],
];
// armour: [id, zh, en, class, qlvl, defence, block% (shields)]
const ARMOUR = [
  ['buckler', '圓盾', 'Buckler', 'shield', 1, 3, 10], ['roundshield', '木製圓盾', 'Round Shield', 'shield', 6, 7, 14], ['kiteshield', '鳶形盾', 'Kite Shield', 'shield', 14, 13, 18],
  ['towershield', '塔盾', 'Tower Shield', 'shield', 24, 22, 24], ['gothicshield', '哥德盾', 'Gothic Shield', 'shield', 34, 30, 22], ['boneshield', '白骨盾', 'Bone Shield', 'shield', 42, 36, 26],
  ['aegis', '神盾', 'Aegis', 'shield', 50, 46, 30],
  ['cap', '布帽', 'Cap', 'helm', 1, 2], ['skullcap', '骷髏帽', 'Skull Cap', 'helm', 5, 4], ['helm', '頭盔', 'Helm', 'helm', 11, 7], ['greathelm', '巨盔', 'Great Helm', 'helm', 20, 11],
  ['crown', '王冠', 'Crown', 'helm', 28, 14], ['bonevisage', '白骨面甲', 'Bone Visage', 'helm', 38, 20], ['corona', '日冕', 'Corona', 'helm', 50, 28],
  ['quilted', '縫製布甲', 'Quilted Armor', 'armor', 1, 3], ['leatherarmor', '皮甲', 'Leather Armor', 'armor', 4, 6], ['ringmail', '環甲', 'Ring Mail', 'armor', 9, 10],
  ['chainmail', '鎖子甲', 'Chain Mail', 'armor', 15, 15], ['breastplate', '胸甲', 'Breast Plate', 'armor', 20, 19], ['plate', '板甲', 'Plate Mail', 'armor', 26, 24],
  ['gothicplate', '哥德板甲', 'Gothic Plate', 'armor', 34, 31], ['ornateplate', '華麗板甲', 'Ornate Plate', 'armor', 44, 40], ['sacredarmor', '神聖鎧甲', 'Sacred Armor', 'armor', 54, 52],
  ['clothcape', '布披風', 'Cloth Cape', 'cloak', 2, 2], ['velvetcape', '絲絨披風', 'Velvet Cape', 'cloak', 12, 5], ['twilightcloak', '暮光斗篷', 'Twilight Cloak', 'cloak', 26, 9],
  ['royalcloak', '皇家斗篷', 'Royal Cloak', 'cloak', 40, 14], ['abysscloak', '深淵斗篷', 'Abyss Cloak', 'cloak', 52, 20],
  ['leathergloves', '皮手套', 'Leather Gloves', 'gloves', 2, 1], ['chaingloves', '鎖鏈手套', 'Chain Gloves', 'gloves', 12, 3], ['gauntlets', '護手', 'Gauntlets', 'gloves', 22, 6],
  ['vampiregloves', '吸血鬼骨手套', 'Vampirebone Gloves', 'gloves', 38, 9],
  ['boots', '靴子', 'Boots', 'boots', 2, 1], ['heavyboots', '厚重長靴', 'Heavy Boots', 'boots', 10, 3], ['chainboots', '鎖鏈靴', 'Chain Boots', 'boots', 18, 5],
  ['greaves', '脛甲', 'Greaves', 'boots', 30, 8], ['wyrmboots', '飛龍皮靴', 'Wyrmhide Boots', 'boots', 44, 12],
  ['ring', '戒指', 'Ring', 'ring', 1, 0], ['amulet', '護身符', 'Amulet', 'amulet', 1, 0],
];
// sub-weapons: [id, zh, en, qlvl, damage, heart cost, behaviour]
const SUBW = [
  ['knives', '飛刀', 'Throwing Knives', 1, 10, 1, 'dagger'], ['axes', '飛斧', 'Throwing Axes', 3, 22, 2, 'axe'], ['holywater', '聖水', 'Holy Water', 6, 9, 2, 'holy'],
  ['cross', '十字架', 'Cross', 10, 18, 3, 'cross'], ['bible', '聖經', 'Holy Bible', 14, 14, 3, 'bible'], ['boomerang', '迴旋鏢', 'Boomerang', 18, 16, 2, 'boomerang'],
  ['javelin', '標槍', 'Javelin', 22, 30, 2, 'javelin'], ['firebomb', '火焰彈', 'Fire Bomb', 26, 34, 3, 'bomb'], ['shuriken', '手裏劍', 'Shuriken', 30, 14, 2, 'stars'],
  ['stopwatch', '懷錶', 'Stopwatch', 34, 0, 5, 'watch'], ['lightningorb', '雷光球', 'Lightning Orb', 40, 40, 4, 'bolt'], ['crystal', '水晶', 'Crystal', 48, 26, 6, 'crystal'],
];
export const BASES = {};
for (const [id, zh, en, c, q, min, max, time, reach, two] of WEAPONS) BASES[id] = { id, zh, en, c, q, min, max, time, reach, two: !!two };
for (const [id, zh, en, c, q, def, blk] of ARMOUR) BASES[id] = { id, zh, en, c, q, def, blk: blk || 0 };
for (const [id, zh, en, q, dmg, cost, k] of SUBW) BASES[id] = { id, zh, en, c: 'sub', q, dmg, cost, k };
const MAXSOCK = { W: 3, S: 3, H: 2, A: 4, C: 0, G: 0, B: 0, R: 0, M: 0, X: 0 };
const BASE_LIST = Object.values(BASES);

// ------------------------------------------------------------------ stats (what a mod does)
// v is a number; elemental damage mods (fire, cold, ltng, pois, holy) give their v as maximum added damage
export const STAT = {
  ed: { zh: '+{v}% 增強傷害', en: '+{v}% Enhanced Damage' }, edef: { zh: '+{v}% 增強防禦', en: '+{v}% Enhanced Defense' },
  maxd: { zh: '+{v} 最大傷害', en: '+{v} to Maximum Damage' }, mind: { zh: '+{v} 最小傷害', en: '+{v} to Minimum Damage' }, def: { zh: '+{v} 防禦', en: '+{v} Defense' },
  fire: { zh: '附加 {a}-{v} 火焰傷害', en: 'Adds {a}-{v} Fire Damage' }, cold: { zh: '附加 {a}-{v} 冰冷傷害（緩速）', en: 'Adds {a}-{v} Cold Damage (slows)' },
  ltng: { zh: '附加 {a}-{v} 閃電傷害', en: 'Adds {a}-{v} Lightning Damage' }, pois: { zh: '{v} 毒素傷害（持續 2 秒）', en: '{v} Poison Damage over 2 seconds' },
  holy: { zh: '附加 {a}-{v} 神聖傷害', en: 'Adds {a}-{v} Holy Damage' },
  res_fire: { zh: '火焰抗性 +{v}%', en: 'Fire Resist +{v}%' }, res_cold: { zh: '冰冷抗性 +{v}%', en: 'Cold Resist +{v}%' }, res_ltng: { zh: '閃電抗性 +{v}%', en: 'Lightning Resist +{v}%' },
  res_pois: { zh: '毒素抗性 +{v}%', en: 'Poison Resist +{v}%' }, res_all: { zh: '所有抗性 +{v}%', en: 'All Resistances +{v}%' },
  str: { zh: '+{v} 力量', en: '+{v} to Strength' }, con: { zh: '+{v} 體質', en: '+{v} to Constitution' }, int: { zh: '+{v} 智力', en: '+{v} to Intelligence' }, lck: { zh: '+{v} 幸運', en: '+{v} to Luck' },
  all: { zh: '+{v} 所有屬性', en: '+{v} to All Attributes' }, hp: { zh: '+{v} 生命', en: '+{v} to Life' }, mp: { zh: '+{v} 魔力', en: '+{v} to Mana' },
  hpr: { zh: '每 5 秒回復 {v} 生命', en: 'Replenish {v} Life every 5 seconds' }, mpr: { zh: '每 5 秒回復 {v} 魔力', en: 'Regenerate {v} Mana every 5 seconds' },
  ls: { zh: '{v}% 生命偷取', en: '{v}% Life Stolen per Hit' }, ms: { zh: '{v}% 魔力偷取', en: '{v}% Mana Stolen per Hit' },
  ias: { zh: '+{v}% 攻擊速度', en: '+{v}% Increased Attack Speed' }, frw: { zh: '+{v}% 移動速度', en: '+{v}% Faster Run/Walk' }, crit: { zh: '{v}% 爆擊率', en: '{v}% Chance of Critical Strike' },
  block: { zh: '+{v}% 格擋率', en: '+{v}% Increased Chance of Blocking' }, thorns: { zh: '攻擊者受到 {v} 點反傷', en: 'Attacker Takes Damage of {v}' },
  mf: { zh: '+{v}% 找到魔法物品機率', en: '+{v}% Better Chance of Getting Magic Items' }, gf: { zh: '+{v}% 額外金幣', en: '+{v}% Extra Gold from Monsters' },
  hearts: { zh: '+{v} 愛心上限', en: '+{v} to Maximum Hearts' }, subd: { zh: '+{v}% 副武器傷害', en: '+{v}% Sub-weapon Damage' }, subc: { zh: '副武器消耗 -{v} 愛心', en: 'Sub-weapons cost {v} fewer Hearts' },
  exp: { zh: '+{v}% 經驗值', en: '+{v}% to Experience Gained' }, undead: { zh: '+{v}% 對不死生物傷害', en: '+{v}% Damage to Undead' }, dr: { zh: '受到傷害減少 {v}', en: 'Damage Reduced by {v}' },
  jump: { zh: '+{v} 空中跳躍次數', en: '+{v} Mid-air Jump' }, chain: { zh: '{v}% 機率在命中時施放連鎖閃電', en: '{v}% Chance to cast Chain Lightning on Hit' },
  reflect: { zh: '格擋時反彈投射物', en: 'Reflects projectiles when blocking' }, hok: { zh: '每次擊殺回復 {v} 生命', en: '+{v} Life after each Kill' }, heok: { zh: '每次擊殺 +{v} 愛心', en: '+{v} Hearts after each Kill' },
  reach: { zh: '+{v} 攻擊距離', en: '+{v} Attack Reach' },
  ds: { zh: '{v}% 致命打擊（雙倍傷害）', en: '{v}% Deadly Strike (double damage)' }, crush: { zh: '{v}% 粉碎打擊（削去目前生命 25%）', en: '{v}% Chance of Crushing Blow' },
  bleed: { zh: '{v}% 撕裂傷口（流血 3 秒）', en: '{v}% Chance of Open Wounds' }, stun: { zh: '{v}% 麻痺敵人', en: '{v}% Chance to Paralyze' },
  freeze: { zh: '{v}% 冰凍敵人', en: '{v}% Chance to Freeze' }, ignore: { zh: '無視目標防禦', en: "Ignore Target's Defense" }, kb: { zh: '強力擊退', en: 'Knockback' }, sock: { zh: '鑲孔 ({v})', en: 'Socketed ({v})' },
};
export const ELEM = ['fire', 'cold', 'ltng', 'pois', 'holy'];

// ------------------------------------------------------------------ affixes: [id, pre|suf, stat, slot letters, tiers [[lvl, min, max, zh, en], …]]
const AFX = [
  ['ed', 'pre', 'ed', 'W', [[1, 20, 30, '鋸齒', 'Jagged'], [6, 31, 45, '致命', 'Deadly'], [12, 46, 65, '兇惡', 'Vicious'], [20, 66, 85, '殘暴', 'Brutal'], [30, 86, 110, '野蠻', 'Savage'], [40, 111, 150, '無情', 'Merciless'], [48, 151, 200, '殘酷', 'Cruel']]],
  ['maxd', 'pre', 'maxd', 'WG', [[1, 2, 3, '銳利', 'Sharp'], [10, 4, 8, '精工', 'Fine'], [25, 9, 15, '大師', "Master's"]]],
  ['edef', 'pre', 'edef', 'SHACGB', [[1, 10, 20, '堅固', 'Sturdy'], [8, 21, 30, '強韌', 'Strong'], [16, 31, 40, '光榮', 'Glorious'], [26, 41, 55, '祝福', 'Blessed'], [36, 56, 70, '聖者', 'Saintly'], [46, 71, 90, '神聖', 'Holy']]],
  ['def', 'pre', 'def', 'SHACGB', [[1, 3, 8, '加固', 'Reinforced'], [10, 9, 18, '鋼鐵', 'Iron'], [22, 19, 32, '精鋼', 'Steel'], [35, 33, 50, '秘銀', 'Mithril']]],
  ['rf', 'pre', 'res_fire', 'SHACGBRM', [[1, 10, 15, '紅色', 'Red'], [12, 16, 25, '深紅', 'Crimson'], [24, 26, 35, '石榴', 'Garnet'], [36, 36, 45, '紅寶', 'Ruby']]],
  ['rc', 'pre', 'res_cold', 'SHACGBRM', [[1, 10, 15, '藍色', 'Blue'], [12, 16, 25, '蔚藍', 'Azure'], [24, 26, 35, '青金', 'Lapis'], [36, 36, 45, '藍寶', 'Sapphire']]],
  ['rl', 'pre', 'res_ltng', 'SHACGBRM', [[1, 10, 15, '黃色', 'Yellow'], [12, 16, 25, '赭黃', 'Ochre'], [24, 26, 35, '琥珀', 'Amber'], [36, 36, 45, '黃玉', 'Topaz']]],
  ['rp', 'pre', 'res_pois', 'SHACGBRM', [[1, 10, 15, '綠色', 'Green'], [12, 16, 25, '翠玉', 'Jade'], [24, 26, 35, '孔雀石', 'Malachite'], [36, 36, 45, '祖母綠', 'Emerald']]],
  ['ra', 'pre', 'res_all', 'SHACRM', [[8, 5, 8, '微光', 'Shimmering'], [20, 9, 15, '彩虹', 'Rainbow'], [32, 16, 22, '閃耀', 'Scintillating'], [44, 23, 30, '稜鏡', 'Prismatic']]],
  ['mp', 'pre', 'mp', 'HCRMX', [[1, 5, 10, '蜥蜴', "Lizard's"], [8, 11, 18, '毒蛇', "Snake's"], [16, 19, 28, '巨蛇', "Serpent's"], [28, 29, 40, '飛龍', "Drake's"], [40, 41, 60, '巨龍', "Dragon's"]]],
  ['mf', 'pre', 'mf', 'HRMGB', [[6, 5, 10, '幸運', 'Lucky'], [18, 11, 20, '好運', 'Fortuitous'], [34, 21, 35, '天命', 'Fated']]],
  ['gf', 'pre', 'gf', 'RMGB', [[3, 20, 40, '鍍金', 'Gilded'], [15, 41, 80, '黃金', 'Golden'], [30, 81, 120, '帝王', 'Imperial']]],
  ['fire', 'pre', 'fire', 'WX', [[3, 4, 8, '灼熱', 'Smoldering'], [12, 9, 18, '火焰', 'Fiery'], [24, 19, 32, '烈焰', 'Blazing'], [38, 33, 50, '煉獄', 'Infernal']]],
  ['cold', 'pre', 'cold', 'WX', [[3, 3, 6, '寒冷', 'Chilling'], [12, 7, 14, '冰霜', 'Frozen'], [24, 15, 26, '凜冬', 'Wintry'], [38, 27, 42, '冰河', 'Glacial']]],
  ['ltng', 'pre', 'ltng', 'WX', [[3, 6, 12, '靜電', 'Static'], [12, 13, 24, '電擊', 'Shocking'], [24, 25, 40, '暴風', 'Stormy'], [38, 41, 60, '天雷', 'Thundering']]],
  ['pois', 'pre', 'pois', 'WX', [[3, 6, 12, '毒性', 'Toxic'], [12, 13, 26, '劇毒', 'Venomous'], [24, 27, 44, '致命毒', 'Pestilent'], [38, 45, 70, '瘟疫', 'Plagued']]],
  ['holy', 'pre', 'holy', 'WX', [[8, 4, 10, '受祝福', 'Hallowed'], [22, 11, 22, '聖光', 'Sacred'], [40, 23, 38, '天使', 'Angelic']]],
  ['subd', 'pre', 'subd', 'XMR', [[1, 10, 20, '投擲者', "Thrower's"], [14, 21, 35, '獵人', "Hunter's"], [30, 36, 60, '神射', "Marksman's"]]],
  ['block', 'pre', 'block', 'S', [[1, 5, 10, '穩固', 'Steady'], [16, 11, 18, '守護', 'Guarding'], [32, 19, 25, '堡壘', 'Bulwark']]],
  ['str', 'suf', 'str', 'WHAGBRM', [[1, 1, 3, '力量', 'of Strength'], [8, 4, 6, '威力', 'of Might'], [16, 7, 10, '蠻牛', 'of the Ox'], [28, 11, 15, '巨人', 'of the Giant'], [42, 16, 22, '泰坦', 'of the Titan']]],
  ['con', 'suf', 'con', 'SHACBRM', [[1, 1, 3, '活力', 'of Vigor'], [8, 4, 6, '耐力', 'of Stamina'], [16, 7, 10, '磐石', 'of the Rock'], [28, 11, 15, '山岳', 'of the Mountain'], [42, 16, 22, '不朽', 'of Immortality']]],
  ['int', 'suf', 'int', 'HCRMX', [[1, 1, 3, '心智', 'of the Mind'], [8, 4, 6, '學者', 'of the Scholar'], [16, 7, 10, '賢者', 'of the Sage'], [28, 11, 15, '法師', 'of the Magus'], [42, 16, 22, '大法師', 'of the Archmage']]],
  ['lck', 'suf', 'lck', 'WHRMGB', [[1, 1, 3, '幸運', 'of Luck'], [10, 4, 7, '機運', 'of Chance'], [24, 8, 12, '命運', 'of Fortune'], [38, 13, 18, '奇蹟', 'of Miracles']]],
  ['hp', 'suf', 'hp', 'SHACGBRM', [[1, 5, 10, '胡狼', 'of the Jackal'], [8, 11, 20, '狐狸', 'of the Fox'], [16, 21, 30, '狼', 'of the Wolf'], [26, 31, 45, '猛虎', 'of the Tiger'], [38, 46, 65, '猛獁', 'of the Mammoth'], [50, 66, 90, '巨神', 'of the Colossus']]],
  ['ias', 'suf', 'ias', 'WG', [[4, 10, 15, '迅捷', 'of Readiness'], [14, 16, 25, '敏捷', 'of Alacrity'], [28, 26, 35, '疾速', 'of Swiftness'], [42, 36, 45, '神速', 'of Quickness']]],
  ['ls', 'suf', 'ls', 'WGRM', [[5, 3, 4, '水蛭', 'of the Leech'], [18, 5, 6, '蝗蟲', 'of the Locust'], [32, 7, 9, '七鰓鰻', 'of the Lamprey'], [46, 10, 12, '吸血鬼', 'of the Vampire']]],
  ['ds', 'suf', 'ds', 'W', [[8, 10, 15, '之殺戮', 'of Slaying'], [22, 16, 25, '之處決', 'of Execution'], [38, 26, 35, '之斬首', 'of Beheading']]],
  ['crush', 'suf', 'crush', 'WG', [[10, 5, 10, '之粉碎', 'of Crushing'], [24, 11, 20, '之碎骨', 'of Bonebreaking'], [40, 21, 30, '之毀滅', 'of Annihilation']]],
  ['bleed', 'suf', 'bleed', 'W', [[4, 10, 20, '之撕裂', 'of Laceration'], [18, 21, 35, '之放血', 'of Bloodletting'], [34, 36, 50, '之血河', 'of Carnage']]],
  ['stun', 'suf', 'stun', 'WG', [[6, 5, 10, '之麻木', 'of Numbing'], [20, 11, 18, '之麻痺', 'of Paralysis'], [36, 19, 25, '之石化', 'of Petrification']]],
  ['freeze', 'suf', 'freeze', 'W', [[14, 5, 8, '之冰封', 'of Frost'], [30, 9, 14, '之冰獄', 'of Glaciers']]],
  ['ignore', 'pre', 'ignore', 'W', [[16, 1, 1, '破甲', 'Piercing']]],
  ['kb', 'pre', 'kb', 'W', [[1, 1, 1, '重擊', 'Forceful']]],
  ['ms', 'suf', 'ms', 'WRM', [[5, 2, 3, '蝙蝠', 'of the Bat'], [22, 4, 6, '幽魂', 'of the Wraith'], [40, 7, 9, '夜魔', 'of the Night']]],
  ['frw', 'suf', 'frw', 'B', [[3, 10, 15, '疾行', 'of Haste'], [16, 16, 25, '奔馳', 'of Speed'], [32, 26, 35, '疾風', 'of the Wind']]],
  ['crit', 'suf', 'crit', 'WGRM', [[6, 3, 5, '精準', 'of Precision'], [20, 6, 9, '屠戮', 'of Slaying'], [38, 10, 14, '死神', 'of Death']]],
  ['thorns', 'suf', 'thorns', 'AS', [[3, 3, 6, '荊棘', 'of Thorns'], [16, 7, 14, '尖刺', 'of Spikes'], [32, 15, 28, '剃刀', 'of Razors']]],
  ['hpr', 'suf', 'hpr', 'AHRMB', [[2, 1, 2, '回復', 'of Regeneration'], [14, 3, 5, '再生', 'of Regrowth'], [30, 6, 9, '復甦', 'of Revivification']]],
  ['mpr', 'suf', 'mpr', 'HCRMX', [[2, 1, 2, '冥想', 'of Meditation'], [14, 3, 5, '專注', 'of Focus'], [30, 6, 9, '永恆', 'of Eternity']]],
  ['hearts', 'suf', 'hearts', 'RMX', [[1, 5, 10, '心', 'of Hearts'], [18, 11, 20, '奉獻', 'of Devotion'], [36, 21, 30, '聖心', 'of the Sacred Heart']]],
  ['subc', 'suf', 'subc', 'X', [[10, 1, 1, '節約', 'of Economy'], [34, 2, 2, '無窮', 'of Plenty']]],
  ['exp', 'suf', 'exp', 'RMH', [[10, 3, 5, '學徒', 'of the Apprentice'], [28, 6, 10, '導師', 'of the Mentor']]],
  ['undead', 'suf', 'undead', 'W', [[4, 20, 35, '驅魔', 'of Exorcism'], [20, 36, 60, '淨化', 'of Purification'], [38, 61, 90, '聖戰', 'of the Crusade']]],
  ['dr', 'suf', 'dr', 'ASB', [[10, 1, 2, '防護', 'of Warding'], [26, 3, 5, '庇護', 'of Sanctuary'], [44, 6, 9, '不滅', 'of the Unbreakable']]],
  ['allst', 'suf', 'all', 'RM', [[24, 1, 2, '和諧', 'of Harmony'], [40, 3, 5, '完美', 'of Perfection']]],
];
export const AFFIX = Object.fromEntries(AFX.map(([id, t, stat, slots, tiers]) => [id, { id, t, stat, slots, tiers }]));

// ------------------------------------------------------------------ gems (stack in p.gems as 'ruby2' etc.; grade 1-4)
export const GEMS = {
  ruby: { zh: '紅寶石', en: 'Ruby', col: '#e8304a', W: ['fire', [6, 12, 20, 32]], A: ['hp', [10, 18, 26, 38]] },
  sapphire: { zh: '藍寶石', en: 'Sapphire', col: '#3a6ae8', W: ['cold', [4, 8, 14, 22]], A: ['mp', [10, 18, 26, 38]] },
  topaz: { zh: '黃玉', en: 'Topaz', col: '#f0c030', W: ['ltng', [10, 20, 32, 50]], A: ['mf', [6, 10, 16, 24]] },
  emerald: { zh: '祖母綠', en: 'Emerald', col: '#30c860', W: ['pois', [8, 16, 26, 40]], A: ['con', [2, 4, 6, 9]] },
  diamond: { zh: '鑽石', en: 'Diamond', col: '#e8f0ff', W: ['undead', [20, 30, 45, 65]], A: ['res_all', [5, 8, 12, 18]] },
  amethyst: { zh: '紫水晶', en: 'Amethyst', col: '#a050e0', W: ['maxd', [2, 4, 7, 11]], A: ['def', [8, 14, 22, 34]] },
  skull: { zh: '骷髏', en: 'Skull', col: '#d8d0c0', W: ['ls', [2, 3, 4, 5]], A: ['hpr', [1, 2, 3, 4]] },
};
export const GEM_GRADE = [null, { zh: '碎裂的', en: 'Chipped' }, { zh: '瑕疵的', en: 'Flawed' }, { zh: '', en: '' }, { zh: '完美的', en: 'Perfect' }];
export const gemName = (g, lang) => { const t = GEMS[g.replace(/\d/, '')], k = +g.slice(-1); return lang === 'zh' ? GEM_GRADE[k].zh + t.zh : (GEM_GRADE[k].en ? GEM_GRADE[k].en + ' ' : '') + t.en; };
export function gemMods(gem, letter) {
  const t = GEMS[gem.replace(/\d/, '')], k = +gem.slice(-1) - 1, e = letter === 'W' ? t.W : t.A;
  return [[e[0], e[1][k]]];
}

// ------------------------------------------------------------------ sets: pieces and bonuses (2 / 3 / full)
export const SETS = {
  lakeward: { zh: "湖畔守護者", en: "Lakeward", lvl: 8, bonus: { 2: [["res_cold", 15]], 3: [["hp", 30]], full: [["def", 40], ["hpr", 4]] },
    pieces: [["lakeblade", "湖畔守護者之劍", "Lakeward's Blade", "broadsword", [["ed", 60], ["cold", 8]]], ["lakehood", "湖畔守護者之兜", "Lakeward's Hood", "skullcap", [["def", 12], ["lck", 4]]], ["lakecoat", "湖畔守護者之衣", "Lakeward's Coat", "leatherarmor", [["def", 18], ["hp", 15]]], ["lakeboots", "湖畔守護者之靴", "Lakeward's Boots", "boots", [["frw", 15], ["res_cold", 15]]]] },
  ravenguard: { zh: "渡鴉衛隊", en: "Ravenguard", lvl: 13, bonus: { 2: [["crit", 6]], 3: [["ias", 15]], full: [["frw", 20], ["ds", 15]] },
    pieces: [["ravenblade", "渡鴉衛隊之刃", "Ravenguard's Edge", "estoc", [["ed", 90], ["crit", 6]]], ["ravenmask", "渡鴉衛隊之面", "Ravenguard's Mask", "helm", [["edef", 70]]], ["ravenwings", "渡鴉衛隊之翼", "Ravenguard's Wings", "velvetcape", [["frw", 15], ["res_all", 6]]], ["ravengrip", "渡鴉衛隊之握", "Ravenguard's Grip", "chaingloves", [["ias", 15], ["str", 5]]]] },
  choir: { zh: "蝕月聖歌隊", en: "Eclipse Choir", lvl: 20, bonus: { 2: [["mp", 30]], 3: [["subd", 35], ["ms", 4]], full: [["int", 15], ["subc", 1], ["mpr", 6]] },
    pieces: [["choircirclet", "聖歌隊之冠", "Choir's Circlet", "crown", [["int", 8], ["mp", 25]]], ["choirrobe", "聖歌隊之袍", "Choir's Robe", "plate", [["edef", 80], ["mp", 20]]], ["choirring", "聖歌隊之戒", "Choir's Signet", "ring", [["subd", 20], ["ms", 3]]], ["choiramulet", "聖歌隊之墜", "Choir's Pendant", "amulet", [["mpr", 4], ["res_all", 10]]]] },
  clockwork: { zh: "發條工匠", en: "Clockmaker", lvl: 26, bonus: { 2: [["ias", 15]], 3: [["ltng", 30]], full: [["chain", 15], ["res_ltng", 40], ["frw", 15]] },
    pieces: [["clockhammer", "發條工匠之錘", "Clockmaker's Hammer", "warhammer", [["ed", 120], ["ltng", 40]]], ["clockgauntlets", "發條工匠之手", "Clockmaker's Hands", "gauntlets", [["ias", 20], ["str", 8]]], ["clockboots", "發條工匠之靴", "Clockmaker's Boots", "greaves", [["frw", 20], ["res_ltng", 25]]], ["clockmonocle", "發條工匠之鏡", "Clockmaker's Monocle", "amulet", [["crit", 6], ["lck", 6]]]] },
  ossuary: { zh: "骸骨君王", en: "Ossuary King", lvl: 32, bonus: { 2: [["hp", 50]], 3: [["ls", 6]], full: [["undead", 80], ["hpr", 8], ["all", 5]] },
    pieces: [["ossuarycrown", "骸骨君王之冠", "Ossuary King's Crown", "bonevisage", [["edef", 100], ["hp", 30]]], ["ossuarymail", "骸骨君王之鎧", "Ossuary King's Mail", "gothicplate", [["edef", 110], ["res_pois", 30]]], ["ossuaryshield", "骸骨君王之盾", "Ossuary King's Aegis", "boneshield", [["block", 15], ["thorns", 25]]], ["ossuarymace", "骸骨君王之錘", "Ossuary King's Mace", "devilstar", [["ed", 160], ["crush", 15]]]] },
  ember: { zh: "赤焰熔爐", en: "Ember Forge", lvl: 40, bonus: { 2: [["fire", 40]], 3: [["str", 15]], full: [["res_fire", 50], ["ed", 80], ["jump", 1]] },
    pieces: [["emberspear", "赤焰熔爐之槍", "Ember Forge Lance", "halberd", [["ed", 160], ["fire", 45]]], ["embermail", "赤焰熔爐之鎧", "Ember Forge Mail", "ornateplate", [["edef", 130], ["str", 10]]], ["emberhelm", "赤焰熔爐之盔", "Ember Forge Helm", "bonevisage", [["edef", 110], ["res_fire", 30]]], ["embergreaves", "赤焰熔爐之脛甲", "Ember Forge Greaves", "greaves", [["frw", 25], ["def", 30]]]] },
  frostreliquary: { zh: "霜之聖物", en: "Frost Reliquary", lvl: 46, bonus: { 2: [["cold", 40]], 3: [["ias", 25], ["crit", 8]], full: [["res_cold", 60], ["frw", 25], ["all", 8]] },
    pieces: [["frostodachi", "霜之聖物之刀", "Reliquary Blade", "odachi", [["ed", 180], ["cold", 45]]], ["frostmantle", "霜之聖物之斗篷", "Reliquary Mantle", "royalcloak", [["def", 50], ["res_cold", 30]]], ["frosthands", "霜之聖物之手", "Reliquary Hands", "vampiregloves", [["ias", 25], ["cold", 20]]], ["frostamulet", "霜之聖物之墜", "Reliquary Charm", "amulet", [["cold", 20], ["all", 5]]]] },
  lucien: { zh: "路西安的遺志", en: "Lucien's Legacy", lvl: 55, bonus: { 2: [["ls", 8]], 3: [["ms", 8], ["hp", 80]], full: [["ed", 150], ["all", 12], ["mf", 50]] },
    pieces: [["luciensword", "路西安的長劍", "Lucien's Sword", "ancientsword", [["ed", 220], ["holy", 30]]], ["luciencape", "路西安的披風", "Lucien's Cape", "abysscloak", [["def", 70], ["frw", 20]]], ["lucienring", "路西安的印戒", "Lucien's Signet", "ring", [["all", 8], ["ms", 6]]], ["lucienamulet", "艾莉絲的護符", "Elise's Charm", "amulet", [["hp", 60], ["res_all", 15]]], ["luciencrown", "路西安的冠冕", "Lucien's Diadem", "corona", [["edef", 160], ["mf", 40]]]] },
};
export const SET_ITEMS = {};
for (const [sid, s] of Object.entries(SETS)) for (const [id, zh, en, base, mods] of s.pieces) SET_ITEMS[id] = { id, set: sid, zh, en, b: base, lvl: s.lvl + Math.floor(BASES[base].q / 10), mods };

// ------------------------------------------------------------------ uniques: [id, zh, en, base, lvl, mods ([stat, v] or [stat, min, max])]
const UNI = [
  ["ravenquill", "渡鴉之羽刃", "Ravenquill", "dagger", 3, [["ed", 49, 72], ["ias", 11], ["frw", 10], ["crit", 4]]],
  ["lanternfang", "提燈之牙", "Lanternfang", "kris", 11, [["ed", 73, 104], ["fire", 18], ["ias", 13], ["frw", 12]]],
  ["whisperpoint", "低語之尖", "Whisperpoint", "stiletto", 21, [["ed", 103, 144], ["ds", 22], ["crit", 7]]],
  ["gravedigger", "掘墓人", "The Gravedigger", "boneknife", 33, [["ed", 139, 192], ["holy", 42], ["undead", 63], ["hearts", 26], ["heok", 1]]],
  ["starsplinter", "星辰碎片", "Starsplinter", "mithrildirk", 45, [["ed", 175, 240], ["ltng", 56], ["crit", 11], ["ias", 25], ["frw", 21]]],
  ["ferrymansedge", "擺渡人之刃", "Ferryman's Edge", "shortsword", 2, [["ed", 46, 68], ["hp", 19], ["hpr", 2]]],
  ["vowkeeper", "守誓者", "Vowkeeper", "broadsword", 6, [["ed", 58, 84], ["holy", 13], ["undead", 36], ["block", 9]]],
  ["eclipseblade", "蝕月之刃", "Eclipse Blade", "longsword", 12, [["ed", 76, 108], ["ls", 5], ["ms", 3], ["crit", 6]]],
  ["bloodcanticle", "血之頌歌", "Blood Canticle", "falchion", 20, [["ed", 100, 140], ["bleed", 35], ["ls", 6], ["ms", 3]]],
  ["runeofashes", "灰燼符文劍", "Rune of Ashes", "runicsword", 29, [["ed", 127, 176], ["fire", 38], ["all", 6]]],
  ["phasewalker", "相位行者", "Phasewalker", "phaseblade", 41, [["ed", 163, 224], ["ias", 23], ["frw", 20], ["ignore", 1]]],
  ["requiem", "安魂曲", "Requiem", "ancientsword", 54, [["ed", 202, 276], ["holy", 65], ["undead", 84], ["ls", 10], ["ms", 6], ["all", 9]]],
  ["candlewick", "燭芯", "Candlewick", "rapier", 7, [["ed", 61, 88], ["fire", 14], ["crit", 5]]],
  ["needlepoint", "針尖", "Needlepoint", "estoc", 18, [["ed", 94, 132], ["ds", 21], ["ias", 16], ["frw", 14]]],
  ["duelistsoath", "決鬥者之誓", "Duelist's Oath", "duelblade", 31, [["ed", 133, 184], ["crit", 9], ["block", 14]]],
  ["ghostlight", "幽光細劍", "Ghostlight", "spiritrapier", 47, [["ed", 181, 248], ["cold", 58], ["int", 13], ["mp", 57], ["subd", 57]]],
  ["gatebreaker", "破門者", "Gatebreaker", "claymore", 9, [["ed", 67, 96], ["str", 6], ["kb", 1], ["crush", 12]]],
  ["wardensgrief", "典獄長之哀", "Warden's Grief", "zweihander", 19, [["ed", 97, 136], ["cold", 27], ["stun", 19]]],
  ["lastrites", "最後的儀式", "Last Rites", "executioner", 31, [["undead", 51], ["res_all", 10], ["ds", 25]]],
  ["cathedralfall", "大教堂之殞", "Cathedral Fall", "colossusblade", 45, [["ed", 175, 240], ["ltng", 56], ["crush", 21], ["str", 15], ["kb", 1]]],
  ["worldender", "終焉之劍", "World-Ender", "titanblade", 56, [["ed", 208, 284], ["fire", 68], ["ds", 33], ["all", 10]]],
  ["woodsman", "樵夫", "The Woodsman", "handaxe", 4, [["ed", 52, 76], ["bleed", 27]]],
  ["bellcleaver", "鐘裂斧", "Bellcleaver", "waraxe", 15, [["ed", 85, 120], ["stun", 18], ["str", 7], ["kb", 1]]],
  ["stormhatchet", "風暴手斧", "Storm Hatchet", "tomahawk", 27, [["ed", 121, 168], ["ltng", 36], ["ias", 19], ["frw", 16]]],
  ["bloodfeast", "血宴", "Bloodfeast", "berserkeraxe", 43, [["ed", 169, 232], ["ls", 9], ["ms", 5], ["bleed", 46], ["ds", 29]]],
  ["headhunter", "獵首者", "Headhunter", "battleaxe", 13, [["ed", 79, 112], ["ds", 19], ["str", 7], ["kb", 1]]],
  ["frostreaver", "霜之掠奪者", "Frostreaver", "greataxe", 25, [["ed", 115, 160], ["cold", 34], ["freeze", 16]]],
  ["mountainsplitter", "裂山者", "Mountainsplitter", "giantaxe", 39, [["ed", 157, 216], ["crush", 19], ["str", 13], ["kb", 1], ["hp", 93], ["hpr", 5]]],
  ["dawnhewer", "破曉斬", "Dawnhewer", "gloriousaxe", 51, [["ed", 193, 264], ["holy", 62], ["undead", 81], ["fire", 62], ["crush", 22]]],
  ["pilgrimsrod", "朝聖者之杖", "Pilgrim's Rod", "club", 2, [["ed", 46, 68], ["holy", 8], ["undead", 32]]],
  ["sexton", "司事之錘", "The Sexton", "mace", 8, [["ed", 64, 92], ["holy", 15], ["undead", 38], ["stun", 17]]],
  ["bonegrinder", "碎骨者", "Bonegrinder", "morningstar", 17, [["ed", 91, 128], ["crush", 14], ["undead", 77]]],
  ["censer", "香爐", "The Censer", "flail", 25, [["ed", 115, 160], ["fire", 34], ["pois", 38]]],
  ["penitence", "懺悔", "Penitence", "devilstar", 39, [["ed", 157, 216], ["crush", 19], ["stun", 24], ["ls", 8], ["ms", 5]]],
  ["cathedralbell", "大教堂之鐘", "Cathedral Bell", "reinforcedmace", 51, [["ed", 193, 264], ["holy", 62], ["undead", 81], ["stun", 27], ["all", 9]]],
  ["anvilheart", "鐵砧之心", "Anvilheart", "warhammer", 21, [["ed", 103, 144], ["str", 9], ["kb", 1], ["hp", 52], ["dr", 2]]],
  ["gravebell", "墓鐘", "Gravebell", "maul", 35, [["ed", 145, 200], ["crush", 18], ["cold", 44]]],
  ["thunderfall", "雷落", "Thunderfall", "thundermaul", 49, [["ed", 187, 256], ["ltng", 60], ["stun", 27], ["chain", 28]]],
  ["boarspear", "野豬矛", "Boarspear", "spear", 10, [["ed", 70, 100], ["reach", 4], ["bleed", 30]]],
  ["moonpike", "月之長槍", "Moonpike", "pike", 22, [["ed", 106, 148], ["cold", 30], ["reach", 4]]],
  ["guardiansvigil", "守衛者之守", "Guardian's Vigil", "halberd", 34, [["ed", 142, 196], ["block", 14], ["hp", 78], ["dr", 3], ["reach", 4]]],
  ["heavensreach", "天穹之槍", "Heaven's Reach", "hyperionspear", 48, [["ed", 184, 252], ["ltng", 59], ["holy", 59], ["undead", 78], ["reach", 4]]],
  ["ashblossom", "灰燼之花", "Ash Blossom", "katana", 17, [["ed", 91, 128], ["fire", 25], ["ds", 20]]],
  ["lastblossom", "殘花", "Last Blossom", "tachi", 31, [["ed", 133, 184], ["bleed", 40], ["ias", 20], ["frw", 17], ["crit", 9]]],
  ["moonsever", "斷月", "Moonsever", "odachi", 45, [["ed", 175, 240], ["cold", 56], ["ds", 30], ["freeze", 21]]],
  ["crowsnare", "鴉羅網", "Crow's Snare", "leatherwhip", 5, [["ed", 55, 80], ["ias", 11], ["frw", 11]]],
  ["chainofpenance", "贖罪之鍊", "Chain of Penance", "chainwhip", 15, [["ed", 85, 120], ["stun", 18], ["ltng", 22]]],
  ["brambleking", "荊棘之王", "Bramble King", "thornwhip", 27, [["ed", 121, 168], ["pois", 40], ["bleed", 38], ["thorns", 35]]],
  ["vowofdawn", "黎明之誓", "Vow of Dawn", "holywhip", 41, [["ed", 163, 224], ["holy", 51], ["undead", 71], ["chain", 25], ["all", 8]]],
  ["lidofcoffin", "棺蓋", "Coffin Lid", "buckler", 2, [["edef", 44, 66], ["block", 8]]],
  ["chapeldoor", "禮拜堂之門", "Chapel Door", "roundshield", 7, [["edef", 54, 81], ["undead", 27], ["res_all", 6], ["block", 9]]],
  ["ravensward", "渡鴉之護", "Raven's Ward", "kiteshield", 15, [["edef", 70, 105], ["thorns", 23], ["block", 8], ["hp", 45], ["hpr", 3]]],
  ["bastion", "堡壘", "The Bastion", "towershield", 25, [["edef", 90, 135], ["hp", 60], ["dr", 2], ["block", 13]]],
  ["nightglass", "夜之玻璃盾", "Nightglass", "gothicshield", 35, [["edef", 110, 165], ["res_cold", 32], ["res_ltng", 32], ["block", 15]]],
  ["ossuarywall", "骸骨之牆", "Ossuary Wall", "boneshield", 43, [["edef", 126, 189], ["thorns", 51], ["block", 13], ["hp", 96], ["dr", 3]]],
  ["lastdawn", "最後的黎明", "The Last Dawn", "aegis", 51, [["edef", 142, 213], ["all", 9], ["block", 18], ["undead", 71], ["res_all", 13]]],
  ["ferrymanshood", "擺渡人之兜", "Ferryman's Hood", "cap", 2, [["edef", 44, 66], ["lck", 4], ["mf", 17], ["gf", 34]]],
  ["graveguard", "墓衛之盔", "Graveguard", "skullcap", 6, [["edef", 52, 78], ["hp", 22], ["dr", 1]]],
  ["lampkeeper", "守燈人", "Lampkeeper", "helm", 12, [["edef", 64, 96], ["res_fire", 21], ["hp", 39], ["hpr", 3]]],
  ["choirmask", "詩班假面", "Choir Mask", "greathelm", 21, [["edef", 82, 123], ["int", 8], ["mp", 31], ["subd", 31], ["undead", 41], ["res_all", 8]]],
  ["crownofthorns", "荊棘之冠", "Crown of Thorns", "crown", 29, [["edef", 98, 147], ["thorns", 37], ["ls", 7], ["ms", 4]]],
  ["mourningvisage", "哀悼之顏", "Mourning Visage", "bonevisage", 39, [["edef", 118, 177], ["res_cold", 34], ["int", 11], ["mp", 49], ["subd", 49]]],
  ["eclipsecorona", "蝕月之冠", "Eclipse Corona", "corona", 51, [["edef", 142, 213], ["all", 9], ["lck", 14], ["mf", 66], ["gf", 132], ["int", 14], ["mp", 61], ["subd", 61]]],
  ["shroudofthelake", "湖之裹布", "Shroud of the Lake", "quilted", 2, [["edef", 44, 66], ["hp", 19], ["hpr", 2]]],
  ["nightwatch", "守夜人", "Nightwatch", "leatherarmor", 5, [["edef", 50, 75], ["frw", 11], ["res_cold", 17]]],
  ["ironchapel", "鐵禮拜堂", "Iron Chapel", "ringmail", 10, [["edef", 60, 90], ["undead", 30], ["res_all", 6], ["hp", 30], ["dr", 1]]],
  ["veilofash", "灰之紗衣", "Veil of Ash", "chainmail", 16, [["edef", 72, 108], ["res_fire", 23], ["hp", 47], ["hpr", 3]]],
  ["wardenscoat", "典獄長之衣", "Warden's Coat", "breastplate", 21, [["edef", 82, 123], ["hp", 52], ["dr", 2], ["thorns", 29]]],
  ["stormmantle", "暴風之鎧", "Storm Mantle", "plate", 27, [["edef", 94, 141], ["res_ltng", 28], ["frw", 16]]],
  ["bloodvestment", "血之聖袍", "Blood Vestment", "gothicplate", 35, [["edef", 110, 165], ["ls", 8], ["ms", 4], ["hp", 85], ["hpr", 5]]],
  ["glacialplate", "冰河之鎧", "Glacial Plate", "ornateplate", 45, [["edef", 130, 195], ["res_cold", 37], ["hp", 100], ["dr", 4]]],
  ["saintsrequiem", "聖者安魂", "Saint's Requiem", "sacredarmor", 55, [["edef", 150, 225], ["undead", 75], ["res_all", 14], ["all", 9], ["hp", 125], ["hpr", 7]]],
  ["ravencloak", "渡鴉披風", "Ravencloak", "clothcape", 3, [["def", 7, 14], ["frw", 10]]],
  ["velvetdusk", "天鵝絨黃昏", "Velvet Dusk", "velvetcape", 13, [["def", 17, 34], ["int", 6], ["mp", 23], ["subd", 23], ["lck", 6], ["mf", 28], ["gf", 56]]],
  ["twilightshroud", "暮光之裹", "Twilight Shroud", "twilightcloak", 27, [["def", 31, 62], ["all", 6], ["frw", 16]]],
  ["regalmourning", "王者之哀", "Regal Mourning", "royalcloak", 41, [["def", 45, 90], ["ls", 9], ["ms", 5], ["int", 12], ["mp", 51], ["subd", 51]]],
  ["mantleofnight", "夜之斗篷", "Mantle of Night", "abysscloak", 53, [["def", 57, 114], ["all", 9], ["lck", 14], ["mf", 68], ["gf", 136], ["frw", 23]]],
  ["gravediggersgrip", "掘墓人之握", "Gravedigger's Grip", "leathergloves", 3, [["def", 7, 14], ["str", 4], ["kb", 1]]],
  ["chainhands", "鎖鏈之手", "Chainhands", "chaingloves", 13, [["def", 17, 34], ["ias", 14], ["frw", 13], ["crit", 6]]],
  ["irongrasp", "鐵握", "Iron Grasp", "gauntlets", 23, [["def", 27, 54], ["str", 9], ["kb", 1], ["hp", 56], ["dr", 2]]],
  ["vampirestouch", "吸血鬼之觸", "Vampire's Touch", "vampiregloves", 39, [["def", 43, 86], ["ls", 8], ["ms", 5], ["ias", 23], ["frw", 19]]],
  ["mudtreaders", "涉泥長靴", "Mudtreaders", "boots", 3, [["def", 7, 14], ["ias", 11], ["frw", 10], ["res_pois", 16]]],
  ["quietsteps", "無聲之步", "Quiet Steps", "heavyboots", 11, [["def", 15, 30], ["ias", 13], ["frw", 12], ["lck", 6], ["mf", 26], ["gf", 52]]],
  ["chainwalkers", "鎖鏈行者", "Chainwalkers", "chainboots", 19, [["def", 23, 46], ["jump", 1], ["hp", 48], ["dr", 2]]],
  ["stormstriders", "風暴步者", "Stormstriders", "greaves", 31, [["def", 35, 70], ["res_ltng", 30], ["ias", 20], ["frw", 17], ["jump", 1]]],
  ["wyrmtread", "龍之足跡", "Wyrmtread", "wyrmboots", 45, [["def", 49, 98], ["res_fire", 37], ["ias", 25], ["frw", 21], ["all", 8]]],
  ["ferrymanscoin", "擺渡人的錢幣", "Ferryman's Coin", "ring", 4, [["lck", 4], ["mf", 19], ["gf", 38]]],
  ["bandofvigil", "守夜之環", "Band of Vigil", "ring", 9, [["hp", 33], ["hpr", 2], ["dr", 1]]],
  ["ravenring", "渡鴉之戒", "Raven Ring", "ring", 14, [["frw", 13], ["crit", 6]]],
  ["bloodseal", "血之印", "Blood Seal", "ring", 20, [["ls", 6], ["ms", 3]]],
  ["stormcoil", "風暴之捲", "Stormcoil", "ring", 26, [["res_ltng", 28], ["int", 9], ["mp", 36], ["subd", 36]]],
  ["frostband", "霜之環", "Frostband", "ring", 32, [["res_cold", 31], ["all", 7]]],
  ["eclipsering", "蝕月之戒", "Eclipse Ring", "ring", 40, [["ls", 9], ["ms", 5], ["all", 8]]],
  ["ringofrequiem", "安魂之戒", "Ring of Requiem", "ring", 52, [["all", 9], ["lck", 14], ["mf", 67], ["gf", 134], ["hp", 119], ["hpr", 7]]],
  ["lakestone", "湖之石", "Lakestone", "amulet", 3, [["hp", 21], ["hpr", 2]]],
  ["pilgrimstoken", "朝聖者的信物", "Pilgrim's Token", "amulet", 10, [["undead", 30], ["res_all", 6], ["exp", 10]]],
  ["candlelocket", "燭火墜飾", "Candle Locket", "amulet", 17, [["res_fire", 23], ["hearts", 18], ["heok", 1]]],
  ["owlseye", "貓頭鷹之眼", "Owl's Eye", "amulet", 24, [["lck", 8], ["mf", 39], ["gf", 78], ["int", 8], ["mp", 34], ["subd", 34]]],
  ["hearthofwinter", "冬之心", "Heart of Winter", "amulet", 33, [["res_cold", 31], ["hp", 81], ["hpr", 5]]],
  ["choirpendant", "聖歌墜飾", "Choir Pendant", "amulet", 42, [["undead", 62], ["res_all", 12], ["all", 8]]],
  ["eyeoftheeclipse", "蝕之瞳墜", "Eye of the Eclipse Pendant", "amulet", 54, [["all", 9], ["ls", 10], ["ms", 6], ["lck", 14], ["mf", 69], ["gf", 138]]],
  ["mistcutter", "斬霧", "Mistcutter", "longsword", 23, [["ed", 109, 152], ["cold", 31], ["ias", 17], ["frw", 15]]],
  ["cinderfang", "餘燼之牙", "Cinderfang", "kris", 26, [["ed", 118, 164], ["fire", 35], ["ds", 23]]],
  ["shadowstitch", "影之縫線", "Shadowstitch", "stiletto", 37, [["ed", 151, 208], ["pois", 51], ["bleed", 43], ["ias", 22], ["frw", 19]]],
  ["bellringer", "敲鐘人", "The Bellringer", "maul", 42, [["ed", 166, 228], ["stun", 25], ["str", 14], ["kb", 1]]],
  ["mirrorsedge", "鏡之刃", "Mirror's Edge", "phaseblade", 50, [["ed", 190, 260], ["cold", 61], ["crit", 12], ["ds", 31]]],
  ["foundryfist", "鑄造之拳", "Foundry Fist", "warhammer", 30, [["ed", 130, 180], ["fire", 39], ["crush", 17]]],
  ["aqueductkeeper", "水道守護者", "Aqueduct Keeper", "pike", 36, [["ed", 148, 204], ["cold", 46], ["chain", 24]]],
  ["choirsword", "聖歌之劍", "Choirsword", "runicsword", 38, [["ed", 154, 212], ["holy", 48], ["undead", 68], ["ltng", 48]]],
  ["bonewingscythe", "骨翼之鐮", "Bonewing Scythe", "halberd", 52, [["ed", 196, 268], ["bleed", 51], ["ls", 10], ["ms", 6], ["reach", 4]]],
  ["thornqueenslash", "荊棘女王之鞭", "Thorn Queen's Lash", "thornwhip", 33, [["ed", 139, 192], ["pois", 46], ["thorns", 41], ["ias", 21], ["frw", 18]]],
  ["colossuskey", "巨像之鑰", "Colossus Key", "devilstar", 47, [["ed", 181, 248], ["ltng", 58], ["crush", 21]]],
  ["magusstaff", "星象術士之杖", "Magus's Rod", "reinforcedmace", 44, [["ed", 172, 236], ["int", 12], ["mp", 54], ["subd", 54], ["ltng", 54]]],
  ["countessfang", "伯爵夫人之牙", "Countess's Fang", "duelblade", 40, [["ed", 160, 220], ["ls", 9], ["ms", 5], ["fire", 50], ["crit", 10]]],
  ["diva", "歌姬之扇", "Diva's Fan", "tomahawk", 35, [["ed", 145, 200], ["ias", 21], ["frw", 18], ["int", 11], ["mp", 45], ["subd", 45], ["crit", 9]]],
  ["reaperskiss", "死神之吻", "Reaper's Kiss", "executioner", 49, [["ds", 31], ["ls", 10], ["ms", 6], ["bleed", 49]]],
  ["crystalcarapace", "水晶甲殼", "Crystal Carapace", "gothicplate", 47, [["edef", 134, 201], ["res_cold", 38], ["thorns", 55], ["hp", 104], ["dr", 4]]],
  ["leviathanscale", "利維坦之鱗", "Leviathan Scale", "ornateplate", 53, [["edef", 146, 219], ["res_cold", 41], ["res_ltng", 41], ["hp", 121], ["hpr", 7]]],
  ["nightmarebridle", "夢魘韁繩", "Nightmare Bridle", "vampiregloves", 50, [["def", 54, 108], ["res_fire", 40], ["ias", 26], ["frw", 22], ["crit", 12]]],
  ["hourglassamulet", "沙漏墜飾", "Hourglass", "amulet", 47, [["frw", 21], ["int", 13], ["mp", 57], ["subd", 57], ["all", 8]]],
  ["moonlesscrown", "無月之冠", "Moonless Crown", "corona", 58, [["edef", 156, 234], ["all", 10], ["ls", 11], ["ms", 6], ["int", 15], ["mp", 68], ["subd", 68], ["lck", 15], ["mf", 73], ["gf", 146]]],
  ["mordainsseal", "莫爾丹之印", "Mordain's Seal", "ring", 58, [["all", 10], ["int", 15], ["mp", 68], ["subd", 68], ["undead", 78], ["res_all", 14]]],
  ["crowfeathers", "鴉羽飛刀", "Crowfeathers", "knives", 6, [["subd", 52]]],
  ["woodsmanshatchets", "樵夫之斧", "Woodsman's Hatchets", "axes", 12, [["subd", 64]]],
  ["lakewater", "湖之聖水", "Lakewater", "holywater", 16, [["subd", 72], ["holy", 26], ["hearts", 18]]],
  ["pilgrimscross", "朝聖者之十字", "Pilgrim's Cross", "cross", 22, [["subd", 84], ["holy", 32], ["hearts", 21]]],
  ["astralcodex", "星象抄本", "Astral Codex", "bible", 28, [["subd", 96], ["int", 10], ["subc", 1]]],
  ["returningmoon", "回歸之月", "Returning Moon", "boomerang", 30, [["subd", 100]]],
  ["stormlance", "風暴標槍", "Storm Lance", "javelin", 34, [["subd", 108], ["ltng", 44]]],
  ["emberhearts", "餘燼之心", "Ember Hearts", "firebomb", 38, [["subd", 116], ["fire", 48]]],
  ["starfall", "星落", "Starfall", "shuriken", 42, [["subd", 124], ["crit", 11]]],
  ["stilledhour", "凝止之時", "The Stilled Hour", "stopwatch", 46, [["subd", 132], ["frw", 21]]],
  ["heavensorb", "天穹之珠", "Heaven's Orb", "lightningorb", 50, [["subd", 140], ["ltng", 60], ["chain", 28]]],
  ["eclipseshard", "蝕之碎晶", "Eclipse Shard", "crystal", 56, [["subd", 152], ["holy", 66], ["hearts", 38], ["all", 10]]],
];
export const UNIQUES = Object.fromEntries(UNI.map(([id, zh, en, b, lvl, mods]) => [id, { id, zh, en, b, lvl, mods }]));

// ------------------------------------------------------------------ rare names
const RARE1 = [['毀滅', 'Doom'], ['冷酷', 'Grim'], ['鮮血', 'Blood'], ['風暴', 'Storm'], ['暗影', 'Shadow'], ['月光', 'Moon'], ['永夜', 'Night'], ['骸骨', 'Bone'], ['死亡', 'Death'], ['符文', 'Rune'],
  ['靈魂', 'Spirit'], ['怨魂', 'Wraith'], ['地獄', 'Hell'], ['天譴', 'Bane'], ['雷霆', 'Thunder'], ['寒霜', 'Frost'], ['烈焰', 'Pyre'], ['腐朽', 'Rot'], ['星辰', 'Star'], ['混沌', 'Chaos'], ['鴉', 'Raven'], ['蛇', 'Viper']];
const RARE2 = {
  W: [['之牙', 'Fang'], ['之刃', 'Edge'], ['之咬', 'Bite'], ['之渴', 'Thirst'], ['之痕', 'Scar'], ['之怒', 'Wrath'], ['之吻', 'Kiss'], ['之爪', 'Claw']],
  S: [['之護', 'Ward'], ['之衛', 'Guard'], ['之牆', 'Wall'], ['之塔', 'Tower'], ['之盾', 'Aegis']], H: [['之面甲', 'Visor'], ['之冠', 'Crown'], ['之兜', 'Cowl'], ['之角', 'Horn'], ['之面具', 'Mask']],
  A: [['之殼', 'Shell'], ['之皮', 'Hide'], ['之衣', 'Coat'], ['之甲', 'Carapace'], ['之袍', 'Robe']], C: [['之裹布', 'Shroud'], ['之面紗', 'Veil'], ['之翼', 'Wings'], ['之斗篷', 'Mantle']],
  G: [['之握', 'Grip'], ['之手', 'Hand'], ['之拳', 'Fist'], ['之觸', 'Touch']], B: [['之步', 'Stride'], ['之蹤', 'Track'], ['之徑', 'Trail'], ['之履', 'Tread']],
  R: [['之環', 'Band'], ['之圈', 'Loop'], ['之捲', 'Coil'], ['之輪', 'Circle']], M: [['之眼', 'Eye'], ['之心', 'Heart'], ['之星', 'Star'], ['之符', 'Charm']], X: [['之雹', 'Hail'], ['之雨', 'Rain'], ['之暴', 'Storm'], ['之擲', 'Volley']],
};

// ------------------------------------------------------------------ rolling items
let uidN = 0;
const uid = () => (Date.now() % 1e9).toString(36) + (uidN++).toString(36);
const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const letterOf = (b) => CLASS[BASES[b].c].L;
// a random base whose quality level fits the item level (recent bases more likely)
export function pickBase(ilvl, rng, filter) {
  const list = BASE_LIST.filter((b) => b.q <= ilvl && (!filter || filter(b)));
  if (!list.length) return 'shortsword';
  let tot = 0; const w = list.map((b) => { const x = 1 + Math.max(0, 12 - (ilvl - b.q)) * 0.35 + (b.c === 'ring' || b.c === 'amulet' ? 1.5 : 0); tot += x; return x; });
  let r = rng() * tot; for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i].id; }
  return list[list.length - 1].id;
}
function rollAffix(id, ilvl, rng) {
  const tiers = AFFIX[id].tiers.filter((t) => t[0] <= ilvl);
  if (!tiers.length) return null;
  // usually one of the two best tiers available
  const k = Math.max(0, tiers.length - 1 - (rng() < 0.6 ? 0 : rng() < 0.7 ? 1 : Math.floor(rng() * tiers.length)));
  const t = tiers[k];
  return [id, ri(rng, t[1], t[2]), k];
}
function affixPool(letter, type, ilvl, taken) {
  return Object.values(AFFIX).filter((a) => a.t === type && a.slots.includes(letter) && a.tiers[0][0] <= ilvl && !taken.has(a.stat));
}
// q: 'n' normal, 's' superior, 'm' magic, 'r' rare, 'set', 'u' unique
export function makeItem(baseId, q, ilvl, rng = Math.random, opts = {}) {
  const B = BASES[baseId], L = CLASS[B.c].L, it = { u: uid(), b: baseId, q, l: ilvl, a: [] };
  if (q === 's') { if (L === 'W') it.a.push(['sup_ed', ri(rng, 5, 15)]); else if (B.def) it.a.push(['sup_def', ri(rng, 5, 15)]); }
  if (q === 'm' || q === 'r') {
    const taken = new Set(), n = q === 'm' ? { pre: rng() < 0.6 ? 1 : 0, suf: 0 } : { pre: ri(rng, 1, 3), suf: 0 };
    if (q === 'm') n.suf = n.pre && rng() < 0.5 ? 0 : 1; else n.suf = Math.max(1, Math.min(3, ri(rng, 3, 6) - n.pre));
    for (const type of ['pre', 'suf']) for (let i = 0; i < n[type]; i++) {
      const pool = affixPool(L, type, ilvl, taken); if (!pool.length) break;
      const a = pool[Math.floor(rng() * pool.length)], r = rollAffix(a.id, ilvl, rng);
      if (r) { it.a.push(r); taken.add(a.stat); }
    }
    if (!it.a.length) { const pool = affixPool(L, 'suf', ilvl, taken).concat(affixPool(L, 'pre', ilvl, taken)); if (pool.length) { const r = rollAffix(pool[0].id, ilvl, rng); if (r) it.a.push(r); } }
    if (q === 'r') { const w2 = RARE2[L]; it.nm = [Math.floor(rng() * RARE1.length), Math.floor(rng() * w2.length)]; }
  }
  if (q === 'u') { const U = UNIQUES[opts.id]; it.id = U.id; it.a = U.mods.map(([s, a, b]) => [s, b != null ? ri(rng, a, b) : a]); }
  if (q === 'set') it.id = opts.id;
  // sockets: normal and superior gear often, magic sometimes, rare rarely
  const max = MAXSOCK[L];
  if (max && (q === 'n' || q === 's') && rng() < 0.3) it.s = ri(rng, 1, Math.min(max, 1 + Math.floor(ilvl / 12)));
  else if (max && q === 'm' && rng() < 0.1) it.s = ri(rng, 1, 2);
  else if (max && q === 'r' && rng() < 0.08) it.s = 1;
  if (q === 'u') { const sk = it.a.find((m) => m[0] === 'sock'); if (sk) it.s = sk[1]; }
  if (it.s) it.g = [];
  return it;
}
// what drops: a base, then a quality — magic find improves the odds (with diminishing returns like Diablo II)
export function rollDrop(ilvl, rng = Math.random, o = {}) {
  const mf = o.mf || 0, boost = o.boost || 1;
  const mfU = (mf * 250) / (mf + 250), mfS = (mf * 500) / (mf + 500), mfR = (mf * 600) / (mf + 600);
  const base = o.base || pickBase(ilvl, rng, o.filter);
  const B = BASES[base];
  const pU = 0.012 * boost * (1 + mfU / 100), pS = 0.022 * boost * (1 + mfS / 100), pR = 0.07 * boost * (1 + mfR / 100), pM = 0.32 * Math.min(2, boost) * (1 + mf / 100);
  const r = rng();
  if (r < pU) {
    const cands = Object.values(UNIQUES).filter((u) => u.b === base && u.lvl <= ilvl + 2);
    const any = cands.length ? cands : Object.values(UNIQUES).filter((u) => u.lvl <= ilvl + 2 && u.lvl >= ilvl - 25 && BASES[u.b].c === B.c);
    if (any.length) { const U = any[Math.floor(rng() * any.length)]; return makeItem(U.b, 'u', ilvl, rng, { id: U.id }); }
  }
  if (r < pU + pS) {
    const cands = Object.values(SET_ITEMS).filter((s) => s.lvl <= ilvl + 2 && s.lvl >= ilvl - 30 && (s.b === base || rng() < 0.4));
    if (cands.length) { const s = cands[Math.floor(rng() * cands.length)]; return makeItem(s.b, 'set', ilvl, rng, { id: s.id }); }
  }
  if (r < pU + pS + pR && B.c !== 'sub') return makeItem(base, 'r', ilvl, rng);
  if (r < pU + pS + pR + pM) return makeItem(base, 'm', ilvl, rng);
  return makeItem(base, B.c === 'ring' || B.c === 'amulet' ? 'm' : rng() < 0.15 ? 's' : 'n', ilvl, rng);
}

// ------------------------------------------------------------------ reading an item
export const QCOL = { n: '#e8e8e8', s: '#e8e8e8', m: '#7a8cff', r: '#ffe85a', set: '#4ad84a', u: '#d8b878', sock: '#a8a8a8' };
export const qcol = (it) => (it.q === 'n' && it.s ? QCOL.sock : QCOL[it.q]);
// every stat the item gives: [stat, value]
export function modsOf(it) {
  const B = BASES[it.b], L = CLASS[B.c].L, out = [];
  for (const [id, v] of it.a) {
    if (id === 'sup_ed') out.push(['ed', v]); else if (id === 'sup_def') out.push(['edef', v]);
    else if (AFFIX[id]) out.push([AFFIX[id].stat, v]); else out.push([id, v]);
  }
  if (it.q === 'set') for (const m of SET_ITEMS[it.id].mods) out.push(m);
  for (const g of it.g || []) out.push(...gemMods(g, L));
  return out.filter((m) => m[0] !== 'sock');
}
export function itemName(it, lang) {
  const B = BASES[it.b], base = lang === 'zh' ? B.zh : B.en;
  if (it.q === 'u') return UNIQUES[it.id][lang === 'zh' ? 'zh' : 'en'];
  if (it.q === 'set') return SET_ITEMS[it.id][lang === 'zh' ? 'zh' : 'en'];
  if (it.q === 'r') { const a = RARE1[it.nm[0]], b = RARE2[CLASS[B.c].L][it.nm[1]]; return lang === 'zh' ? a[0] + b[0] : `${a[1]} ${b[1]}`; }
  if (it.q === 'm') {
    let pre = '', suf = '';
    for (const [id, , k] of it.a) { const A = AFFIX[id]; if (!A) continue; const t = A.tiers[k ?? 0]; if (A.t === 'pre') pre = lang === 'zh' ? t[3] : t[4]; else suf = lang === 'zh' ? t[3] : t[4]; }
    return lang === 'zh' ? (pre ? pre + '的' : '') + base + (suf ? '之' + suf : '') : [pre, base, suf].filter(Boolean).join(' ');
  }
  if (it.q === 's') return lang === 'zh' ? '精良的' + base : 'Superior ' + base;
  return base;
}
// the level needed to equip it
export function reqLevel(it) {
  const B = BASES[it.b];
  let r = Math.floor(B.q * 0.6);
  for (const [id, , k] of it.a) if (AFFIX[id]) r = Math.max(r, Math.floor(AFFIX[id].tiers[k ?? 0][0] * 0.8));
  if (it.q === 'u') r = Math.max(r, UNIQUES[it.id].lvl);
  if (it.q === 'set') r = Math.max(r, SET_ITEMS[it.id].lvl);
  return Math.max(1, r);
}
export function itemValue(it) {
  const B = BASES[it.b], q = { n: 1, s: 1.3, m: 2.5, r: 5, set: 8, u: 12 }[it.q];
  return Math.round((20 + B.q * 14 + it.l * 6) * q * (1 + (it.s || 0) * 0.15));
}
// defence and weapon numbers of one item with its own enhanced damage / defence applied
export function itemBase(it) {
  const B = BASES[it.b], m = modsOf(it), sum = (k) => m.filter((x) => x[0] === k).reduce((a, x) => a + x[1], 0);
  if (B.min != null) { const ed = sum('ed'), mx = sum('maxd'), mn = sum('mind'); return { min: Math.round(B.min * (1 + ed / 100)) + mn, max: Math.round(B.max * (1 + ed / 100)) + mx, time: B.time, reach: B.reach + sum('reach'), two: B.two }; }
  if (B.def != null) return { def: Math.round(B.def * (1 + sum('edef') / 100)) + sum('def'), blk: B.blk };
  return { dmg: Math.round(B.dmg * (1 + it.l / 40)), cost: B.cost, k: B.k };
}
// text lines for an item card: [text, colour]
export function describe(it, lang) {
  const B = BASES[it.b], lines = [], base = itemBase(it), L = lang === 'zh' ? 'zh' : 'en';
  const fmt = (stat, v) => { const T = STAT[stat]; if (!T) return `${stat} ${v}`; return T[L].replace('{v}', v).replace('{a}', Math.max(1, Math.round(v * (stat === 'ltng' ? 0.1 : 0.5)))); };
  if (base.min != null) lines.push([`${lang === 'zh' ? '傷害' : 'Damage'}: ${base.min}-${base.max}${base.two ? (lang === 'zh' ? '（雙手）' : ' (two-handed)') : ''}`, '#e8e8e8'], [`${lang === 'zh' ? '攻擊速度' : 'Speed'}: ${speedName(B.time, lang)} · ${lang === 'zh' ? '距離' : 'Reach'} ${base.reach}`, '#a8a8b8']);
  if (base.def != null && B.c !== 'ring' && B.c !== 'amulet') lines.push([`${lang === 'zh' ? '防禦' : 'Defense'}: ${base.def}`, '#e8e8e8']);
  if (base.blk) lines.push([`${lang === 'zh' ? '格擋率' : 'Chance to Block'}: ${base.blk}%`, '#e8e8e8']);
  if (base.dmg != null) lines.push([`${lang === 'zh' ? '傷害' : 'Damage'}: ${base.dmg || '—'} · ♥ ${base.cost}`, '#e8e8e8']);
  lines.push([`${lang === 'zh' ? '需要等級' : 'Required Level'}: ${reqLevel(it)} · ${lang === 'zh' ? '物品等級' : 'Item Level'} ${it.l}`, '#a8a8b8']);
  for (const [s, v] of modsOf(it)) if (!['ed', 'edef', 'maxd', 'mind', 'def'].includes(s) || it.q !== 'n') lines.push([fmt(s, v), '#7a8cff']);
  if (it.s) lines.push([fmt('sock', `${(it.g || []).length}/${it.s}`), '#a8a8a8']);
  return lines;
}
export const speedName = (t, lang) => (t <= 0.18 ? (lang === 'zh' ? '極快' : 'Very Fast') : t <= 0.24 ? (lang === 'zh' ? '快' : 'Fast') : t <= 0.32 ? (lang === 'zh' ? '普通' : 'Normal') : t <= 0.4 ? (lang === 'zh' ? '慢' : 'Slow') : (lang === 'zh' ? '很慢' : 'Very Slow'));
export function setLines(setId, worn, lang) {
  const S = SETS[setId], L = lang === 'zh' ? 'zh' : 'en', out = [[`${S[L]} (${worn}/${S.pieces.length})`, '#4ad84a']];
  for (const [k, mods] of Object.entries(S.bonus)) {
    const need = k === 'full' ? S.pieces.length : +k, on = worn >= need;
    for (const [s, v] of mods) out.push([(k === 'full' ? (lang === 'zh' ? '完整：' : 'Full: ') : `(${need}) `) + STAT[s][L].replace('{v}', v).replace('{a}', Math.round(v / 2)), on ? '#4ad84a' : '#5a6a5a']);
  }
  return out;
}

// ------------------------------------------------------------------ the old saves' gear (before items were rolled)
export const LEGACY = { shortsword: 'shortsword', shortsword2: 'broadsword', rapier: 'rapier', claymore: 'claymore', moonblade: 'longsword', tunic: 'quilted', leather: 'leatherarmor', chainmail: 'chainmail', silverplate: 'plate', luckring: 'ring', powerring: 'ring', ironring: 'ring' };
export const LEGACY_SUB = { dagger: 'knives', axe: 'axes', holy: 'holywater', cross: 'cross' };
