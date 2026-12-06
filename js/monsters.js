// Moonshadow Castle II: monsters and bosses (data). A monster is a behaviour ("ai"), a drawing ("art": a sprite from
// the art packs when one fits, otherwise a drawing template) with colours, and an archetype that sets its stats at
// monster level 1 (they grow with the area's level: game.js scale()). A boss is a body, colours, a size and a list of
// attacks (more of them below half health); its health and damage come from the area level (game.js bossStats).
// ai: walker charger hopper jumper dropper floater diver caster thrower turret mimic flyer
// art templates: slime imp eye spider skeleton ghost armor harpy plant golem beast bat bird angel lizard fish jelly
//   wisp chest frog skullpile wraith demon zombie book medusa gargoyle
// proj: magic fire ice light seed venom bone pick axe gear rock
import { SPRITES } from './spritedata.js';

// archetype → [hp, atk, def, exp]
const ARCH = { s: [13, 7, 0, 5], n: [22, 10, 1, 10], f: [18, 10, 0, 10], c: [26, 12, 1, 14], t: [46, 15, 3, 22], h: [82, 19, 6, 34] };
// the usual box of each drawing (w, h)
const SIZE = { slime: [14, 10], imp: [12, 16], eye: [14, 14], spider: [18, 12], skeleton: [12, 28], ghost: [14, 20], armor: [16, 30], harpy: [18, 16], plant: [16, 24], golem: [22, 34],
  beast: [18, 18], bat: [16, 12], bird: [16, 14], angel: [16, 24], lizard: [14, 28], fish: [14, 26], jelly: [14, 16], wisp: [14, 18], chest: [18, 16], frog: [16, 16], skullpile: [16, 32],
  wraith: [16, 24], demon: [18, 32], zombie: [12, 28], book: [14, 12], medusa: [14, 14], gargoyle: [18, 16] };
const FLY = new Set(['flyer', 'floater', 'diver']);
const FLY_CASTERS = new Set(['eye', 'wisp', 'imp', 'angel', 'book', 'jelly', 'wraith', 'ghost']);
// M(zh, en, ai, art, colours, archetype, extra)
function M(zh, en, ai, art, col, arch, o = {}) {
  const [hp, atk, def, exp] = ARCH[arch], [w, h] = o.size || SIZE[art] || [16, 24];
  const fly = o.fly ?? (FLY.has(ai) || (ai === 'caster' && FLY_CASTERS.has(art)));
  const out = { zh, en, hp, atk, def, exp, w, h, ai, art, col, drops: o.drops || (fly ? { heart: 0.4 } : { heart: 0.3, gold: 0.4 }) };
  if (fly) out.fly = true;
  for (const k of ['proj', 'elem', 'res', 'undead', 'phase', 'heavy', 'slow', 'hat']) if (o[k] != null) out[k] = o[k];
  return out;
}
const U = { undead: true }, PH = { undead: true, phase: true, res: { phys: 0.3 } };

export const ENEMIES2 = {
  // ---- Mirelake Landing and the Gatehouse
  crow: M('夜鴉', 'Night Crow', 'flyer', 'bird', ['#22222e', '#4a4a64'], 's'),
  ghoul: M('食屍鬼', 'Ghoul', 'walker', 'zombie', ['#6a7a5a', '#3a4a32'], 's', U),
  willowisp: M('鬼火', "Will-o'-Wisp", 'floater', 'wisp', ['#9ad8ff', '#4a6aa8'], 's', { slow: 0.7 }),
  bonesoldier: M('骸骨士兵', 'Bone Soldier', 'walker', 'skeleton', ['#e8e0cc', '#a89c84'], 'n', U),
  moatslime: M('護城河黏液', 'Moat Slime', 'hopper', 'slime', ['#5a8a7a', '#2a4a42'], 's'),
  // ---- the Ossuary
  skullcrawler: M('爬行骷髏堆', 'Skull Crawler', 'turret', 'skullpile', ['#e0d8c0', '#9a8e74'], 't', { ...U, proj: 'bone', heavy: true }),
  bonearcher: M('骸骨弓手', 'Bone Archer', 'thrower', 'skeleton', ['#e8e0cc', '#7a6a50'], 'n', { ...U, proj: 'bone' }),
  cryptbat: M('墓穴蝙蝠', 'Crypt Bat', 'flyer', 'bat', ['#3a2a4a', '#6a4a7a'], 's'),
  cryptwraith: M('墓穴怨靈', 'Crypt Wraith', 'floater', 'wraith', ['#2a3a3a', '#6ac8a8'], 'c', PH),
  corpsespider: M('屍蛛', 'Corpse Spider', 'dropper', 'spider', ['#4a3a3a', '#c8c0a0'], 'n', { elem: 'pois' }),
  graverpriest: M('掘墓祭司', 'Grave Priest', 'caster', 'skeleton', ['#d8d0bc', '#3a5a4a'], 'c', { ...U, proj: 'magic', hat: 'hood' }),
  // ---- the Sunken Chapel
  drownednun: M('溺亡修女', 'Drowned Nun', 'floater', 'ghost', ['#c8d8f0', '#2a3a5a'], 'c', PH),
  choirangel: M('唱詩天使', 'Choir Angel', 'caster', 'angel', ['#dce4f4', '#8ab0ff'], 'c', { proj: 'light' }),
  mudfrog: M('泥蛙', 'Mud Frog', 'jumper', 'frog', ['#5a6a3a', '#c8b86a'], 'n'),
  eelman: M('鰻魚人', 'Eel Man', 'jumper', 'fish', ['#3a5a6a', '#8ac8c8'], 'n'),
  chapeljelly: M('聖水水母', 'Holy Jelly', 'floater', 'jelly', ['#c8d8ff', '#fff0a0'], 'f', { slow: 0.6, elem: 'ltng', res: { ltng: 0.6 } }),
  // ---- the Astral Library
  tomeswarm: M('飛舞魔書', 'Flying Tome', 'flyer', 'book', ['#6a3a8a', '#e8d8a0'], 's'),
  inkslime: M('墨水黏液', 'Ink Slime', 'hopper', 'slime', ['#1a1a2a', '#4a4a7a'], 's'),
  astraleye: M('星象魔眼', 'Astral Eye', 'caster', 'eye', ['#e8e4f4', '#6a4ad8'], 'c', { proj: 'magic' }),
  scribe: M('骸骨抄寫員', 'Skeleton Scribe', 'thrower', 'skeleton', ['#e8e0cc', '#6a3a8a'], 'n', { ...U, proj: 'magic', hat: 'hood' }),
  sageowl: M('賢者貓頭鷹', 'Sage Owl', 'diver', 'bird', ['#7a5a3a', '#e8d0a0'], 'f'),
  shelfmimic: M('書櫃擬態怪', 'Shelf Mimic', 'mimic', 'chest', ['#5a3a1a', '#c8a060'], 't', { drops: { gold: 1 } }),
  // ---- the Eclipse Garden
  thornplant: M('荊棘花', 'Thorn Flower', 'turret', 'plant', ['#2a6a3a', '#d83a6a'], 'n', { proj: 'seed', elem: 'pois' }),
  mothharpy: M('月蛾妖女', 'Moth Harpy', 'diver', 'harpy', ['#a8a0c8', '#e8e0f0'], 'f'),
  mossslime: M('苔蘚黏液', 'Moss Slime', 'hopper', 'slime', ['#5a9a4a', '#2a5a2a'], 's', { elem: 'pois' }),
  rosewisp: M('玫瑰精魂', 'Rose Spirit', 'caster', 'wisp', ['#ffb8c8', '#c83a5a'], 'c', { proj: 'magic' }),
  mandrake: M('曼陀羅', 'Mandrake', 'walker', 'imp', ['#8a6a3a', '#5a9a3a'], 'n', { fly: false }),
  hedgewolf: M('樹籬狼', 'Hedge Wolf', 'charger', 'beast', ['#3a5a2a', '#8ab06a'], 'n'),
  // ---- the Armory
  livingarmor: M('活鎧甲', 'Living Armor', 'walker', 'armor', ['#7a8098', '#c0c8dc', '#3a5ac8'], 't'),
  spearknight: M('長槍騎士', 'Spear Knight', 'charger', 'armor', ['#6a7088', '#d0d4e0', '#c8a040'], 't'),
  axearmor: M('斧鎧甲', 'Axe Armor', 'thrower', 'armor', ['#8a90a8', '#c8cee0', '#a82a2a'], 't', { proj: 'axe' }),
  shieldgargoyle: M('持盾石像鬼', 'Shield Gargoyle', 'diver', 'gargoyle', ['#6a6a74', '#9a9aa8'], 'n', { res: { phys: 0.2 } }),
  warhound: M('戰犬', 'War Hound', 'charger', 'beast', ['#5a4a3a', '#a88a6a'], 'n'),
  arbalester: M('弩手骷髏', 'Skeleton Arbalester', 'thrower', 'skeleton', ['#e8e0cc', '#5a6a8a'], 'n', { ...U, proj: 'bone', hat: 'helmet' }),
  // ---- the Gear Spire
  clocksoldier: M('發條士兵', 'Clockwork Soldier', 'thrower', 'armor', ['#a8884a', '#e8d090', '#6a4a20'], 't', { proj: 'gear' }),
  cogbat: M('齒輪蝙蝠', 'Cog Bat', 'flyer', 'bat', ['#6a5a3a', '#d8b870'], 's', { res: { phys: 0.15 } }),
  brassowl: M('黃銅鴞', 'Brass Owl', 'diver', 'bird', ['#a8803a', '#ffe0a0'], 'f'),
  springfrog: M('彈簧蛙', 'Spring Frog', 'jumper', 'frog', ['#8a8a6a', '#d8c870'], 'n'),
  tickimp: M('滴答小鬼', 'Tick Imp', 'caster', 'imp', ['#c8a84a', '#5a3a1a'], 'c', { proj: 'gear' }),
  pendulumgolem: M('擺錘傀儡', 'Pendulum Golem', 'walker', 'golem', ['#6a5a40', '#ffd870'], 'h', { heavy: true }),
  // ---- the Forbidden Laboratory
  homunculus: M('人造人', 'Homunculus', 'walker', 'imp', ['#d8a8a0', '#8a5a5a'], 's', { fly: false }),
  acidslime: M('強酸黏液', 'Acid Slime', 'hopper', 'slime', ['#a8e84a', '#4a8a1a'], 'n', { elem: 'pois', res: { pois: 0.6 } }),
  brain: M('浮游大腦', 'Floating Brain', 'caster', 'eye', ['#e8b8c8', '#8a3a5a'], 'c', { proj: 'magic' }),
  stitchhound: M('縫合獵犬', 'Stitched Hound', 'charger', 'beast', ['#8a6a6a', '#c8a090'], 't'),
  vatjelly: M('培養槽水母', 'Vat Jelly', 'floater', 'jelly', ['#8affc8', '#2a8a6a'], 'f', { slow: 0.6, elem: 'pois' }),
  alchemistghost: M('煉金術士亡魂', "Alchemist's Ghost", 'caster', 'ghost', ['#c8ffe8', '#3a8a6a'], 'c', { ...PH, proj: 'fire', elem: 'fire' }),
  // ---- the Silver Mines
  minerskeleton: M('骷髏礦工', 'Skeleton Miner', 'thrower', 'skeleton', ['#e8e0cc', '#a89c84'], 'n', { ...U, proj: 'pick', hat: 'helmet' }),
  cavespider: M('洞穴蜘蛛', 'Cave Spider', 'dropper', 'spider', ['#3a2a3a', '#a83a3a'], 'n', { elem: 'pois' }),
  crystalgolem: M('水晶傀儡', 'Crystal Golem', 'walker', 'golem', ['#6a8aa8', '#c8f0ff'], 'h', { heavy: true, res: { cold: 0.5 } }),
  rocklizard: M('岩蜥', 'Rock Lizard', 'jumper', 'lizard', ['#7a6a5a', '#c8b898'], 't'),
  minebat: M('礦坑蝙蝠', 'Mine Bat', 'flyer', 'bat', ['#4a3a2a', '#a88a5a'], 's'),
  moledemon: M('鼴鼠魔', 'Mole Demon', 'charger', 'demon', ['#4a3a3a', '#c8a070'], 't'),
  // ---- the Bell Spire
  belfrygargoyle: M('鐘樓石像鬼', 'Belfry Gargoyle', 'diver', 'gargoyle', ['#5a5a64', '#8a8a9a'], 't'),
  bellharpy: M('鐘聲妖女', 'Bell Harpy', 'diver', 'harpy', ['#c89a6a', '#e8d0b0'], 'f'),
  ravenknight: M('渡鴉騎士', 'Raven Knight', 'charger', 'armor', ['#2a2a3a', '#5a5a7a', '#8a2a4a'], 't'),
  chimewraith: M('風鈴怨靈', 'Chime Wraith', 'floater', 'wraith', ['#3a2a4a', '#d8c070'], 'c', PH),
  stonemedusa: M('石之蛇髮頭', 'Stone Medusa', 'flyer', 'medusa', ['#8a8a7a', '#5a7a4a'], 'f'),
  // ---- the Storm Battlements
  stormharpy: M('暴風妖女', 'Storm Harpy', 'diver', 'harpy', ['#6a7aa8', '#c8d8f0'], 'f', { elem: 'ltng' }),
  skyknight: M('天空騎士', 'Sky Knight', 'caster', 'angel', ['#a8b8d8', '#ffe85a'], 'c', { proj: 'light', elem: 'ltng' }),
  windwisp: M('風之精', 'Wind Wisp', 'floater', 'wisp', ['#d8ffe8', '#6ab08a'], 'f'),
  crossbowskeleton: M('城牆弩兵', 'Wall Crossbowman', 'thrower', 'skeleton', ['#e8e0cc', '#4a5a7a'], 'n', { ...U, proj: 'bone', hat: 'helmet' }),
  wareagle: M('戰鷹', 'War Eagle', 'diver', 'bird', ['#5a4a3a', '#f0e8d8'], 'f'),
  // ---- the Hall of Mirrors
  mirrorghost: M('鏡中幽靈', 'Mirror Ghost', 'floater', 'ghost', ['#e8f0ff', '#8a9ad8'], 'c', PH),
  glassarmor: M('玻璃鎧甲', 'Glass Armor', 'walker', 'armor', ['#a8c8e8', '#e8f8ff', '#6a8ad8'], 't', { res: { phys: 0.25 } }),
  shardeye: M('碎鏡魔眼', 'Shard Eye', 'caster', 'eye', ['#e0f0ff', '#4a8ad8'], 'c', { proj: 'ice', elem: 'cold' }),
  phantomlady: M('幽靈貴婦', 'Phantom Lady', 'floater', 'ghost', ['#ffc8e8', '#a04a7a'], 'c', PH),
  mirrorimp: M('鏡像小鬼', 'Mirror Imp', 'caster', 'imp', ['#c8c8e8', '#5a5a9a'], 'n', { proj: 'magic' }),
  // ---- the Crimson Tower
  bloodbat: M('吸血蝙蝠', 'Blood Bat', 'flyer', 'bat', ['#5a1020', '#c82a3a'], 's'),
  vampirebride: M('吸血鬼新娘', 'Vampire Bride', 'caster', 'angel', ['#f0e0e8', '#a81a3a'], 'c', { proj: 'magic' }),
  crimsonknight: M('赤血騎士', 'Crimson Knight', 'charger', 'armor', ['#6a1a24', '#c84a4a', '#ffd84a'], 'h'),
  bloodslime: M('血之黏液', 'Blood Slime', 'hopper', 'slime', ['#a81a2a', '#5a0a14'], 'n'),
  redgargoyle: M('赤色石像鬼', 'Red Gargoyle', 'diver', 'gargoyle', ['#7a2a2a', '#c85a4a'], 't', { elem: 'fire' }),
  hellimp: M('地獄小鬼', 'Hell Imp', 'caster', 'imp', ['#d83a2a', '#5a1010'], 'n', { proj: 'fire', elem: 'fire' }),
  // ---- the Frost Reliquary
  frostwolf: M('霜狼', 'Frost Wolf', 'charger', 'beast', ['#d8e8f0', '#8aa8c0'], 't', { elem: 'cold', res: { cold: 0.5 } }),
  icewisp: M('冰靈', 'Ice Spirit', 'caster', 'wisp', ['#c8f0ff', '#4aa8e8'], 'c', { proj: 'ice', elem: 'cold', res: { cold: 0.75 } }),
  frozenknight: M('冰封騎士', 'Frozen Knight', 'walker', 'armor', ['#8ab8d8', '#e0f4ff', '#2a6aa8'], 'h', { elem: 'cold', res: { cold: 0.5 } }),
  snowslime: M('雪球黏液', 'Snow Slime', 'hopper', 'slime', ['#f0f8ff', '#a8c8e0'], 'n', { elem: 'cold' }),
  yeti: M('雪怪', 'Yeti', 'charger', 'golem', ['#e8f0f4', '#a8c0d0'], 'h', { heavy: true, res: { cold: 0.5 } }),
  frostharpy: M('霜翼妖女', 'Frost Harpy', 'diver', 'harpy', ['#a8c8e8', '#ffffff'], 'f', { elem: 'cold' }),
  // ---- the Iron Foundry
  magmagolem: M('熔岩傀儡', 'Magma Golem', 'walker', 'golem', ['#5a2a1a', '#ff8a2a'], 'h', { heavy: true, elem: 'fire', res: { fire: 0.75 } }),
  fireimp: M('火焰小鬼', 'Fire Imp', 'caster', 'imp', ['#ff6a2a', '#7a1a0a'], 'n', { proj: 'fire', elem: 'fire' }),
  emberslime: M('餘燼黏液', 'Ember Slime', 'hopper', 'slime', ['#ff8a3a', '#7a2a0a'], 'n', { elem: 'fire' }),
  furnacedemon: M('熔爐惡魔', 'Furnace Demon', 'charger', 'demon', ['#8a1a1a', '#ff8a2a'], 'h', { elem: 'fire', res: { fire: 0.5 } }),
  slaglizard: M('熔渣蜥蜴', 'Slag Lizard', 'jumper', 'lizard', ['#5a3a2a', '#ff9a4a'], 't', { elem: 'fire' }),
  chainskeleton: M('鎖鏈骷髏', 'Chain Skeleton', 'thrower', 'skeleton', ['#e8e0cc', '#6a6a7a'], 'n', { ...U, proj: 'axe' }),
  // ---- the Phantom Theater
  puppet: M('提線木偶', 'Marionette', 'walker', 'skeleton', ['#e8c8a0', '#a83a5a'], 'n'),
  operaghost: M('歌劇魅影', 'Opera Phantom', 'caster', 'ghost', ['#f0f0f8', '#3a1a2a'], 'c', { ...PH, proj: 'magic' }),
  maskeye: M('假面之眼', 'Masked Eye', 'caster', 'eye', ['#f8f0e0', '#c8a040'], 'c', { proj: 'light' }),
  dancingarmor: M('舞踏鎧甲', 'Dancing Armor', 'charger', 'armor', ['#8a6a8a', '#e8c8e8', '#ffd84a'], 't'),
  stagedemon: M('舞台惡魔', 'Stage Devil', 'charger', 'demon', ['#5a1a3a', '#e8a040'], 'h'),
  curtainbat: M('帷幕蝙蝠', 'Curtain Bat', 'flyer', 'bat', ['#6a1a2a', '#d8a040'], 's'),
  // ---- the Ancient Aqueduct
  merman: M('魚人', 'Merman', 'jumper', 'fish', ['#3a7a8a', '#9ad8c8'], 'n'),
  sewerfrog: M('下水道蛙人', 'Sewer Frogman', 'jumper', 'frog', ['#4a6a3a', '#a8c84a'], 't', { elem: 'pois' }),
  eeljelly: M('電鰻水母', 'Shock Jelly', 'floater', 'jelly', ['#a8a0ff', '#ffe85a'], 'f', { slow: 0.6, elem: 'ltng', res: { ltng: 0.75 } }),
  crocman: M('鱷魚人', 'Crocodile Man', 'charger', 'lizard', ['#3a5a3a', '#a8b87a'], 'h'),
  drownedghoul: M('溺死鬼', 'Drowned Ghoul', 'walker', 'zombie', ['#4a6a7a', '#2a3a4a'], 'n', U),
  waterwisp: M('水靈', 'Water Spirit', 'caster', 'wisp', ['#a8e8ff', '#2a7ab8'], 'c', { proj: 'ice', elem: 'cold' }),
  // ---- the Catacomb Depths
  wraithlord: M('怨靈領主', 'Wraith Lord', 'floater', 'wraith', ['#2a1a3a', '#a84ae8'], 'h', PH),
  demonknight: M('惡魔騎士', 'Demon Knight', 'charger', 'demon', ['#3a0a1a', '#ff4a4a'], 'h', { elem: 'fire', res: { fire: 0.5 } }),
  bonepillar: M('骸骨柱', 'Bone Pillar', 'turret', 'skullpile', ['#e8e0cc', '#a89c84'], 't', { ...U, proj: 'fire', heavy: true }),
  voideye: M('虛空之眼', 'Void Eye', 'caster', 'eye', ['#2a1a3a', '#ff3a8a'], 'c', { proj: 'magic' }),
  hellhound: M('地獄犬', 'Hellhound', 'charger', 'beast', ['#3a1a1a', '#ff6a2a'], 't', { elem: 'fire' }),
  shade: M('暗影', 'Shade', 'floater', 'ghost', ['#2a2a3a', '#6a6a8a'], 'c', PH),
  // ---- the Eclipse Throne
  eclipseknight: M('蝕月騎士', 'Eclipse Knight', 'walker', 'armor', ['#2a1a4a', '#8a6ad8', '#ffe8a0'], 'h'),
  seraph: M('墮落天使', 'Fallen Angel', 'caster', 'angel', ['#e8e0f0', '#ffd84a'], 'c', { proj: 'light', elem: 'ltng' }),
  darkpriest: M('蝕月祭司', 'Eclipse Priest', 'caster', 'skeleton', ['#e8e0cc', '#2a1a4a'], 'c', { ...U, proj: 'magic', hat: 'hood' }),
  voidwraith: M('虛空怨靈', 'Void Wraith', 'floater', 'wraith', ['#140a20', '#ffe8a0'], 'h', PH),
  chimerahound: M('奇美拉獵犬', 'Chimera Hound', 'charger', 'beast', ['#8a5a3a', '#e8b03a'], 'h', { elem: 'fire' }),
  moondemon: M('月之魔', 'Moon Demon', 'charger', 'demon', ['#1a1a3a', '#c8b8ff'], 'h'),
};

// ---- sprites from the art packs: [sprite, recolour (hue°, saturation ×, lightness +) or null, scale]
// The hitbox follows the sprite's body; species without a sprite keep their drawing template.
const SPR = {
  ghoul: ['swampThing', [-60, 0.4, -0.05]], willowisp: ['wispGhost', [-110, 1, 0.05]], bonesoldier: ['skelC'], moatslime: ['slimeL', [60, 0.7, -0.05]],
  skullcrawler: ['fireSkull', [180, 0.2, 0.1]], bonearcher: ['skelC2'], cryptbat: ['batL', [-80, 1, 0], 0.5], cryptwraith: ['banshee'], corpsespider: ['spiderS'], graverpriest: ['disciple', [-90, 0.8, 0]],
  drownednun: ['ghostC', [-20, 0.9, 0.05]], choirangel: ['angel', [0, 0.6, 0.08], 0.5],
  inkslime: ['slimeL', [120, 0.3, -0.25]], astraleye: ['flyeye', [250, 1.2, 0]], scribe: ['skelWiz', [-30, 0.9, 0]], shelfmimic: ['mimic'],
  mossslime: ['slimeL'], rosewisp: ['wispGhost'], mandrake: ['mushroom'], hedgewolf: ['wolf', [90, 1.6, -0.25]],
  warhound: ['hellhound', [30, 0.5, 0.05]], arbalester: ['skelL'],
  cogbat: ['batL', [40, 1.1, 0.12], 0.5], pendulumgolem: ['steelGolem', [40, 1.5, 0.05], 2],
  homunculus: ['goblin', [-90, 0.5, 0.1]], acidslime: ['slimeL', [20, 1.4, 0.1]], brain: ['flyeye', [-20, 0.8, 0.15]], stitchhound: ['hellhound', [10, 0.3, 0.15]], alchemistghost: ['ghostH', [-80, 1, 0]],
  minerskeleton: ['skelL', [20, 0.6, 0.05]], cavespider: ['spiderS', [-30, 1.2, -0.05]], crystalgolem: ['iceGolem'], minebat: ['batL', [30, 0.6, 0.05], 0.5], moledemon: ['hellbeast', [30, 0.4, -0.05], 0.8],
  chimewraith: ['banshee', [180, 0.8, 0.1]], windwisp: ['wispGhost', [160, 0.8, 0.05]], crossbowskeleton: ['skelC2', [-140, 0.8, 0]],
  mirrorghost: ['ghostH', [0, 0.3, 0.2]], shardeye: ['flyeye', [190, 1, 0.05]], phantomlady: ['ghostC', [100, 1, 0.1]],
  bloodbat: ['batL', null, 0.5], vampirebride: ['angel', [-30, 1.2, -0.05], 0.5], bloodslime: ['slimeL', [-110, 1.4, -0.05]],
  frostwolf: ['wolf'], icewisp: ['wispGhost', [-140, 0.9, 0.1]], snowslime: ['slimeL', [100, 0.15, 0.3]], yeti: ['iceGolem', [0, 0.2, 0.2]],
  magmagolem: ['steelGolem', [10, 2, -0.02], 2], emberslime: ['slimeL', [-80, 1.5, 0.05]], furnacedemon: ['hellbeast'], slaglizard: ['fireworm'], chainskeleton: ['skelC', [0, 0.2, 0.08]],
  puppet: ['skelC2', [60, 1, 0.1]], operaghost: ['creepyGhost', [0, 0, 0.35]], maskeye: ['flyeye', [40, 1, 0.1]], stagedemon: ['hellbeast', [-80, 1, 0]], curtainbat: ['batL', [-20, 1.2, 0], 0.5],
  drownedghoul: ['swampThing', [140, 0.6, -0.05]], waterwisp: ['wispGhost', [-170, 1, 0]],
  wraithlord: ['banshee', [60, 1.3, 0.05]], demonknight: ['hellbeast', [-10, 0.8, -0.12]], bonepillar: ['fireSkull'], voideye: ['flyeye', [280, 1, -0.15]], hellhound: ['hellhound'], shade: ['creepyGhost'],
  seraph: ['angel', [40, 1, 0.05], 0.5], darkpriest: ['skelWiz'], voidwraith: ['minion', [150, 1, 0]], chimerahound: ['hellcat'], moondemon: ['hellbeast', [-150, 1, 0.05]],
  crow: ['batL', [0, 0, -0.1], 0.5], tickimp: ['goblin', [60, 1, 0.05]], hellimp: ['goblin', [-80, 1.2, -0.05]], fireimp: ['goblin', [-60, 1.4, 0.05]], mirrorimp: ['goblin', [150, 0.4, 0.15]],
};
// the species that were drawing templates (some plain squares: book, medusa and gargoyle had no template at all), sprites
// shrunk to a fractional scale (blotchy), and the stretched steel/ice golems: now open sprites or pixel art drawn for the
// game (tools/draw_monsters.py: hd_*, each species its own palette)
for (const k of ['tomeswarm', 'stonemedusa', 'shieldgargoyle', 'belfrygargoyle', 'redgargoyle', 'mudfrog', 'springfrog', 'sewerfrog', 'chapeljelly', 'vatjelly', 'eeljelly',
  'sageowl', 'brassowl', 'wareagle', 'crow', 'thornplant', 'mothharpy', 'bellharpy', 'stormharpy', 'frostharpy', 'livingarmor', 'spearknight', 'axearmor', 'clocksoldier',
  'ravenknight', 'glassarmor', 'crimsonknight', 'frozenknight', 'dancingarmor', 'eclipseknight', 'rocklizard', 'crocman', 'skyknight', 'choirangel', 'vampirebride', 'seraph',
  'cryptbat', 'cogbat', 'minebat', 'bloodbat', 'curtainbat', 'moledemon', 'magmagolem', 'pendulumgolem', 'yeti']) SPR[k] = ['hd_' + k];
// the armoured knights: Master484's Knight of Finlandia, a palette each (the axe armour holds and throws an axe); the
// gargoyles: Redshrike's bat-winged creature in stone
Object.assign(SPR, { axearmor: ['kofAxe'], livingarmor: ['kofLiving'], ravenknight: ['kofRaven'], dancingarmor: ['kofDancing'], eclipseknight: ['kofEclipse'], spearknight: ['kofSpear'],
  crimsonknight: ['kofCrimson'], frozenknight: ['kofFrozen'], glassarmor: ['kofGlass'], clocksoldier: ['kofClock'], shieldgargoyle: ['gargStone'], belfrygargoyle: ['gargSlate'], redgargoyle: ['gargRed'] });
SPR.skullcrawler = ['hd_skullcrawler']; SPR.bonepillar = ['hd_bonepillar'];   // (the bone pillar was a fire skull the size of a boss)
SPR.eelman = ['frogmanEB', [60, 1, 0.02]]; SPR.merman = ['frogmanEB', [105, 1.1, 0.06]];   // Emcee Flesher's bestiary frogman (Redshrike, Evert, Puffalotti)
const BOXF = { float: [0.55, 0.7], ground: [0.5, 0.88] };   // the hitbox as a share of the sprite's body
for (const [id, [spr, tint, sc = 1]] of Object.entries(SPR)) {
  const E = ENEMIES2[id], S = SPRITES[spr]; if (!E || !S) throw new Error('sprite for ' + id);
  const [fw, fh] = BOXF[S.float ? 'float' : 'ground'];
  E.spr = [spr, tint || null, sc];
  E.w = Math.max(10, Math.round(S.body[0] * sc * fw)); E.h = Math.max(10, Math.round(S.body[1] * sc * fh));
}

// bosses: body, colours, how big, which attacks (and more of them below half health), the element of their magic
// hp, atk, def, exp come from the area level (game.js bossStats); k scales the health
// final: the last boss of the normal ending (speaks at half health); trueFinal: the Reversed Castle's last boss
const BZ = (zh, en, body, col, w, h, moves, elem, k = 1, o = {}) => ({ zh, en, body, col, w, h, moves, elem, k, ...o });
export const BOSSES2 = {
  gatewarden: BZ('門衛石像', 'The Gate Warden', 'knight', ['#5a6070', '#a8b0c8', '#ffb84a'], 26, 46, ['charge', 'leap'], 'phys', 0.8),
  ossuaryking: BZ('骸骨君王', 'The Ossuary King', 'golem', ['#d8d0b8', '#6a5a40', '#ff4a3a'], 40, 60, ['leap', 'rain', 'summon'], 'phys', 1, { minion: 'bonesoldier' }),
  abbess: BZ('溺亡院長', 'The Drowned Abbess', 'angel', ['#2a3a5a', '#9ab8d8', '#c8f0ff'], 24, 44, ['fan', 'warp', 'bounce'], 'cold', 1, { fly: true }),
  magus: BZ('星象術士', 'The Astral Magus', 'vampire', ['#1a1430', '#6a4ad8', '#ffe8a0'], 22, 40, ['warp', 'fan', 'meteor'], 'ltng', 1),
  thornqueen: BZ('荊棘女王', 'The Thorn Queen', 'treant', ['#4a2a1a', '#3a8a4a', '#ff4a8a'], 40, 60, ['spikes', 'summon', 'rain'], 'pois', 1.1, { minion: 'thornplant' }),
  bladearmor: BZ('千刃鎧甲', 'Thousand-Blade Armor', 'knight', ['#5a6078', '#c8cee0', '#ff6a2a'], 30, 56, ['charge', 'fan', 'leap'], 'phys', 1.1),
  colossus: BZ('發條巨像', 'The Clockwork Colossus', 'golem', ['#6a5030', '#e8c070', '#ff8a2a'], 44, 62, ['ring', 'leap', 'beam'], 'ltng', 1.1),
  behemoth: BZ('縫合巨獸', 'The Stitched Behemoth', 'beast', ['#8a6a6a', '#c8a090', '#8aff4a'], 46, 34, ['charge', 'breath', 'leap'], 'pois', 1.1),
  rockworm: BZ('蝕岩巨蟲', 'The Rock Wyrm', 'serpent', ['#6a5a4a', '#c8b898', '#ff8a2a'], 42, 58, ['spikes', 'bounce', 'rain'], 'phys', 1.1),
  bellgargoyle: BZ('鐘鳴石像鬼', 'The Bell Gargoyle', 'winged', ['#5a5a64', '#9a9aa6', '#ffd84a'], 50, 34, ['swoop', 'rain', 'ring'], 'phys', 1, { fly: true }),
  griffin: BZ('暴風獅鷲', 'The Storm Griffin', 'winged', ['#8a6a3a', '#f0e8d8', '#6ab8ff'], 56, 36, ['swoop', 'breath', 'pillars'], 'ltng', 1.1, { fly: true }),
  mirrorshade: BZ('鏡中之影', 'The Mirror Shade', 'knight', ['#1a1a2a', '#8a9ad8', '#ffffff'], 18, 34, ['charge', 'warp', 'fan'], 'cold', 0.9),
  countess: BZ('血月伯爵夫人', 'Countess Sanguine', 'vampire', ['#2a0a14', '#a81a3a', '#ff2a4a'], 22, 42, ['warp', 'fan', 'summon', 'beam'], 'fire', 1.1, { minion: 'bloodbat' }),
  crystalwitch: BZ('冰晶女巫', 'The Crystal Witch', 'angel', ['#a8c8e8', '#e8f8ff', '#4a8ad8'], 26, 44, ['pillars', 'ring', 'warp', 'rain'], 'cold', 1.1, { fly: true }),
  irontitan: BZ('熔鐵巨人', 'The Iron Titan', 'golem', ['#4a2a1a', '#ff8a2a', '#ffe85a'], 46, 62, ['meteor', 'ring', 'leap'], 'fire', 1.2),
  diva: BZ('幻影歌姬', 'The Phantom Diva', 'vampire', ['#2a1020', '#e8c070', '#ff6ac8'], 22, 42, ['ring', 'beam', 'warp', 'summon'], 'ltng', 1.1, { minion: 'puppet' }),
  crocking: BZ('鱷王', 'The Crocodile King', 'beast', ['#2a4a2a', '#a8b87a', '#ffe85a'], 54, 30, ['charge', 'bounce', 'summon'], 'cold', 1.2, { minion: 'merman' }),
  bonereaper: BZ('骨翼死神', 'The Bonewing Reaper', 'reaper', ['#1a1a24', '#e8e0cc', '#ff2a2a'], 26, 48, ['fan', 'bounce', 'warp', 'summon', 'pillars'], 'phys', 1.3, { fly: true, minion: 'shade' }),
  mordain: BZ('蝕月主教 莫爾丹', 'Bishop Mordain', 'vampire', ['#140a24', '#6a4ad8', '#ffe8a0'], 26, 48, ['warp', 'fan', 'beam', 'pillars', 'summon'], 'holy', 1.8, { minion: 'darkpriest', final: true }),
  // ---- the Reversed Castle's own bosses
  bonedragon: BZ('屍骨龍', 'The Bone Dragon', 'winged', ['#d8d0b8', '#8a7a5a', '#ff4a3a'], 62, 38, ['breath', 'swoop', 'rain', 'ring'], 'fire', 1.2, { fly: true }),
  siren: BZ('深淵海妖', 'The Abyssal Siren', 'serpent', ['#2a3a6a', '#8ad8e8', '#ff6ac8'], 40, 58, ['bounce', 'beam', 'summon', 'ring'], 'cold', 1.2, { minion: 'eelman' }),
  codex: BZ('禁書之靈', 'The Forbidden Codex', 'chest', ['#3a1a4a', '#e8d8a0', '#ff4ae8'], 44, 36, ['meteor', 'rain', 'summon', 'warp'], 'ltng', 1.2, { minion: 'tomeswarm' }),
  blighttreant: BZ('腐化樹王', 'The Blight Treant', 'treant', ['#3a2a1a', '#6a7a2a', '#c8ff4a'], 44, 64, ['spikes', 'summon', 'rain', 'breath'], 'pois', 1.3, { minion: 'mossslime' }),
  hourkeeper: BZ('時之守門人', 'The Keeper of Hours', 'angel', ['#6a5030', '#ffe8a0', '#6ab8ff'], 26, 46, ['pillars', 'ring', 'warp', 'beam'], 'ltng', 1.3, { fly: true }),
  scorpionking: BZ('水晶蠍王', 'The Crystal Scorpion', 'spider', ['#4a6a8a', '#c8f0ff', '#ff4a6a'], 50, 30, ['fan', 'leap', 'spikes', 'summon'], 'pois', 1.3, { minion: 'cavespider' }),
  thousandfaces: BZ('千面魔', 'The Thousand Faces', 'knight', ['#2a2a3a', '#e8e4f8', '#ff3a8a'], 20, 38, ['charge', 'warp', 'fan', 'beam'], 'cold', 1.2),
  infernalengine: BZ('地獄熔爐', 'The Infernal Engine', 'golem', ['#2a1a1a', '#ff6a2a', '#ffe85a'], 50, 64, ['meteor', 'ring', 'beam', 'leap'], 'fire', 1.4),
  leviathan: BZ('利維坦', 'Leviathan', 'serpent', ['#1a2a4a', '#4a8ab8', '#ffe85a'], 52, 60, ['bounce', 'spikes', 'ring', 'summon'], 'cold', 1.4, { minion: 'merman' }),
  hellhoundalpha: BZ('夢魘戰馬', 'The Nightmare Steed', 'beast', ['#2a0a0a', '#ff4a2a', '#ffe85a'], 52, 34, ['charge', 'breath', 'leap', 'summon'], 'fire', 1.4, { minion: 'hellhound' }),
  moonless: BZ('無月之王', 'The Moonless King', 'vampire', ['#05030c', '#3a2a6a', '#f0f0ff'], 32, 54, ['meteor', 'beam', 'pillars', 'ring', 'warp', 'fan', 'summon'], 'holy', 2.6, { minion: 'voidwraith', final: true, trueFinal: true }),
};

// bosses drawn from the art packs: [sprite, recolour, scale]; the box follows the sprite
const BSPR = {
  gatewarden: ['steelGolem', [220, 0.6, 0.05], 2], magus: ['wizard'], mordain: ['wizard2', [40, 1, 0]], moonless: ['mage3'], bonereaper: ['mage1'],
  bonedragon: ['demon', [20, 0.4, 0.12]], hellhoundalpha: ['nightmare'], infernalengine: ['hellbeast', null, 2], rockworm: ['fireworm', [60, 0.3, 0.05], 2],
  behemoth: ['hellhound', [10, 0.3, 0.15], 2], abbess: ['ghostH', [-30, 0.9, 0.05], 2], crystalwitch: ['angel', [-170, 0.8, 0.1]], countess: ['angel', [-40, 1.3, -0.05]],
  hourkeeper: ['mage2', [30, 1, 0.05]], thousandfaces: ['andromalius'], crocking: ['gnu', [60, 0.6, 0]], colossus: ['steelGolem', [40, 1.5, 0.08], 3], diva: ['wizard', [120, 1, 0.05]],
};
// the bosses that were drawing templates: open sprites (at whole-pixel scales) or pixel art drawn for the game
Object.assign(BSPR, {
  ossuaryking: ['lpcGolemBone', null, 2], thornqueen: ['hd_thornqueen', null, 3], bladearmor: ['heroKnight2', [-50, 0.22, 0.06], 2], bellgargoyle: ['demonStone'],
  griffin: ['hd_griffin', null, 2], mirrorshade: ['heroKnight', [200, 1.5, 0.25], 2], irontitan: ['hd_magmagolem', null, 2], siren: ['andromalius', [-110, 1.2, 0.05]],
  codex: ['hd_codex', null, 2], gatewarden: ['lpcGolemStone', null, 2], colossus: ['hd_colossus', null, 3],
  // bosses that were no bigger than the larger monsters: at 2x (3x for the low, wide behemoth)
  magus: ['wizard', null, 2], diva: ['wizard', [120, 1, 0.05], 2], behemoth: ['hellhound', [10, 0.3, 0.15], 3], blighttreant: ['treant', [-50, 0.8, -0.08], 2], scorpionking: ['lpcSpiderCrystal', null, 3], leviathan: ['redDragon', [200, 0.9, 0]],
});
for (const [id, [spr, tint, sc = 1]] of Object.entries(BSPR)) {
  const B = BOSSES2[id], S = SPRITES[spr]; if (!B || !S) throw new Error('sprite for boss ' + id);
  B.spr = [spr, tint || null, sc];
  B.w = Math.max(16, Math.round(S.body[0] * sc * (S.float ? 0.55 : 0.5))); B.h = Math.max(24, Math.round(S.body[1] * sc * (S.float ? 0.75 : 0.88)));
}
