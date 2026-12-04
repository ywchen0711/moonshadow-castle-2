// Moonshadow Castle II: the castle map, gates, enemies, bosses, relics and consumables. Pure data.
// The castle is a grid of map cells; one cell is one screen of 24 x 14 tiles of 16 px. The original hand-made
// rooms are below; castle.js grows the expansion around them and builds the Reversed Castle.
import { NEW_AREAS, buildCastle, reverseCastle, REV, REV_BOSSES } from './castle.js?v=1';
import { ENEMIES2, BOSSES2 } from './monsters.js?v=1';
export const TILE = 16, CW = 24, CH = 14;
export const SCREEN_W = CW * TILE, SCREEN_H = CH * TILE;

// lv: the monster level of the area (item level of what drops there); style: how rooms are decorated
export const AREAS = {
  landing: { zh: '湖畔渡口', en: 'Mirelake Landing', lv: 1, style: 'hall', wall: '#22263e', brick: '#343a58', trim: '#8a92b8', sky: ['#060a1e', '#2a1a40'], moon: true, enemies: ['crow', 'ghoul', 'willowisp'], music: 'courtyard' },
  gatehouse: { zh: '蝕月門廳', en: 'Eclipse Gatehouse', lv: 2, style: 'hall', wall: '#2a2440', brick: '#3e3660', trim: '#b8a0e0', sky: ['#0a0822', '#2a1a48'], moon: true, enemies: ['ghoul', 'bonesoldier', 'moatslime', 'crow'], music: 'great_hall' },
  ...NEW_AREAS,
};

// rooms: [id, area, x, y, w, h, extra]
// extra: special: 'save' | 'shop' | 'warp' | 'start'; boss; item; relic; secret
const R = (id, area, x, y, w, h, o = {}) => ({ id, area, x, y, w, h, ...o });
const BASE_ROOMS = [
  R('r1', 'landing', 0, 0, 3, 1, { special: 'start', outside: true, enemies: 1 }),
  R('r2', 'gatehouse', 3, 0, 4, 1, { item: 'potion' }),
  R('r3', 'gatehouse', 7, 0, 1, 1, { special: 'save' }),
  R('r4', 'gatehouse', 8, 0, 3, 1),
  R('r5', 'gatehouse', 11, -2, 1, 3),
  R('r6', 'gatehouse', 12, 0, 2, 1, { boss: 'gatewarden', enemies: 0 }),
  R('r7', 'gatehouse', 14, 0, 1, 1, { item: 'hpup', enemies: 0 }),
  R('r8', 'gatehouse', 12, -2, 3, 1, { special: 'shop', enemies: 0 }),
  R('r9', 'gatehouse', 9, -1, 2, 1, { item: 'mpup', enemies: 1, secret: true }),
];
// doors between two map cells: [x, y, 'R' (to x+1) | 'D' (to y+1), gate]
// gates: 'dj' needs the double jump, 'slide' a 1-tile-high crawlspace, 'bat' a shaft only flight can climb,
// 'break' a breakable wall, 'grate' iron bars only mist passes, 'deep' flooded water that needs the snorkel
const BASE_DOORS = [
  [2, 0, 'R'], [6, 0, 'R'], [7, 0, 'R'], [10, 0, 'R'], [11, 0, 'R'], [13, 0, 'R'], [11, -2, 'R'], [10, -1, 'R', 'break'],
];
// the hand-made rooms that start story scenes or hold the way to the Reversed Castle
export const STORY_ROOMS = { r8: 'grim', r3: 'seline' };
export const FINAL_BOSS = 'mordain', TRUE_FINAL = 'moonless';
const normal = buildCastle(BASE_ROOMS, BASE_DOORS);
const rev = reverseCastle(normal.rooms, normal.doors);
for (const r of rev.rooms) { if (r.boss && REV_BOSSES[r.area] && NEW_AREAS[r.area] && r.boss === NEW_AREAS[r.area].boss) r.boss = REV_BOSSES[r.area]; const o = normal.rooms.find((n) => REV + n.id === r.id); if (o && o.relic) { r.item = 'chest'; r.enemies = 0; } }
export const ROOMS = [...normal.rooms, ...rev.rooms];
export const DOORS = [...normal.doors, ...rev.doors];
export const ROOM = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
export const NORMAL_ROOMS = normal.rooms.length;
// the throne room: where the Bishop waits, and where the way into the Reversed Castle opens
export const FINAL_ROOM = normal.rooms.find((r) => r.boss === FINAL_BOSS).id;

export const RELICS = {
  leap: { zh: '渡鴉之羽', en: 'Raven Feather', d: { zh: '在空中再按一次跳躍：二段跳！', en: 'Press jump again in mid-air: a double jump!' } },
  cloak: { zh: '影步長靴', en: 'Shadowstep Boots', d: { zh: '蹲下時按跳躍：滑鏟，可以鑽過低矮的通道。', en: 'Jump while crouching to slide through low crawlspaces.' } },
  wing: { zh: '夜翼印記', en: 'Nightwing Sigil', d: { zh: '按「變身」化成蝙蝠，自由飛行（消耗 MP）。', en: 'Press Transform to become a bat and fly freely (uses MP).' } },
  echo: { zh: '星圖', en: 'Star Chart', d: { zh: '地圖上會顯示所在城堡的所有房間。', en: 'The map shows every room of the castle you are in.' } },
  fairy: { zh: '螢火精靈', en: 'Firefly Sprite', d: { zh: '一隻螢火精靈跟著你：生命過低時會幫你回復（有冷卻時間）。', en: 'A firefly sprite follows you and heals you when your life runs low (with a cooldown).' } },
  mist: { zh: '霧之聖杯', en: 'Chalice of Mist', d: { zh: '按「霧化」化成一團霧：穿過鐵柵欄，不會受傷（消耗 MP）。', en: 'Press Mist to turn into mist: pass through iron grates and take no damage (uses MP).' } },
  snorkel: { zh: '人魚之鱗', en: 'Mermaid Scale', d: { zh: '可以潛入深水，在水中按跳躍游泳。', en: 'Dive into deep water; press jump to swim.' } },
  moonEye: { zh: '蝕月之瞳', en: 'Eye of the Eclipse', d: { zh: '看穿城堡的真相……打倒主教後，王座之間會開啟通往「逆轉城」的門。', en: "See the castle's true face... after the Bishop falls, the throne room opens a way to the Reversed Castle." } },
};

// ------------------------------------------------------------------ monsters and bosses (monsters.js)
// stats grow with the area level; undead take more from holy damage, maces and hammers; res: resistances (0..1)
export const ENEMIES = { ...ENEMIES2 };
export const BOSSES = { ...BOSSES2 };

// ------------------------------------------------------------------ consumables and things found in rooms
// (weapons and armour are rolled items: see items.js)
export const ITEMS = {
  potion: { kind: 'use', zh: '藥水', en: 'Potion', heal: 60, price: 80 },
  hipotion: { kind: 'use', zh: '高級藥水', en: 'High Potion', heal: 200, price: 300 },
  superpotion: { kind: 'use', zh: '超級藥水', en: 'Super Potion', heal: 600, price: 900 },
  elixir: { kind: 'use', zh: '萬靈藥', en: 'Elixir', heal: 9999, mp: 9999, price: 1500 },
  manaprism: { kind: 'use', zh: '魔力稜鏡', en: 'Mana Prism', mp: 9999, price: 400 },
  antidote: { kind: 'use', zh: '解毒草', en: 'Antidote', cure: 1, price: 60 },
  warprune: { kind: 'use', zh: '回歸符文', en: 'Warp Rune', price: 250 },
  hpup: { kind: 'up', zh: '生命上限 +20', en: 'Max HP +20' }, mpup: { kind: 'up', zh: '魔力上限 +10', en: 'Max MP +10' }, heartup: { kind: 'up', zh: '愛心上限 +10', en: 'Max Hearts +10' },
  chest: { kind: 'chest', zh: '寶箱', en: 'Treasure Chest' },
};
export const SHOP = ['potion', 'hipotion', 'superpotion', 'manaprism', 'elixir', 'antidote', 'warprune'];
// weapons and armour placed in the original rooms: [base, quality, unique id]
export const ROOM_GEAR = {};
// sub-weapons in big candles (picked up instead of the current one)
export const SUB_SPOTS = { r4: 'knives' };
{
  const pickRoom = (area, n) => normal.rooms.filter((r) => r.area === area && !r.boss && !r.special && !r.relic)[n];
  for (const [area, sub] of [['ossuary', 'axes'], ['chapel', 'holywater'], ['library', 'bible'], ['garden', 'boomerang'], ['armory', 'javelin'], ['spire', 'stopwatch'], ['lab', 'firebomb'], ['mines', 'shuriken'], ['bell', 'cross'], ['frost', 'crystal'], ['foundry', 'lightningorb']]) {
    const r = pickRoom(area, 3); if (r) SUB_SPOTS[r.id] = sub;
  }
  for (const [id, sub] of Object.entries({ ...SUB_SPOTS })) SUB_SPOTS[REV + id] = sub;
}

export const LEVEL_EXP = (lv) => Math.floor(30 * lv ** 2.1);
