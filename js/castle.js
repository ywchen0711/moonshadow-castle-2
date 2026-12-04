// Moonshadow Castle II: Eclipse Requiem — the castle grown from a fixed seed (the same castle for everyone) around
// the hand-made landing and gatehouse (data.js): 18 areas, each with a boss, save and warp rooms, treasure, secrets and
// an ability gate at its entrance; then the Reversed Castle — the whole castle turned upside down, harder, with new
// bosses in ten of its areas.
//
// Progression: (start) Ossuary (Raven Feather), Sunken Chapel → Raven Feather: Astral Library (Star Chart), Armory
// (Shadowstep Boots) → Boots: Eclipse Garden (Firefly Sprite), Gear Spire (Nightwing Sigil), Forbidden Laboratory,
// Silver Mines, Storm Battlements → Nightwing: Bell Spire, Hall of Mirrors (Chalice of Mist), Crimson Tower, Eclipse
// Throne → Mist: Frost Reliquary, Iron Foundry, Phantom Theater (Mermaid Scale) → Scale: Ancient Aqueduct, Catacomb
// Depths (Eye of the Eclipse) → the Eye + Bishop Mordain defeated: the Reversed Castle.
// (Double-jump and flight gates are shafts, so they go on up/down entrances; slide and break gates on side doors.)

// area: name, monster level, art style and colours, monsters, boss, relic reward, music, size (map cells), the region
// of the map it grows in, and how it attaches (a parent cell or a parent area + side) with which gate
export const NEW_AREAS = {
  ossuary: { zh: '骸骨地下墓', en: 'The Ossuary', lv: 3, style: 'crypt', wall: '#1c2420', brick: '#2c3a32', trim: '#8aa88a', sky: ['#04070a', '#0c1814'], enemies: ['skullcrawler', 'bonearcher', 'cryptbat', 'cryptwraith', 'corpsespider', 'graverpriest'], music: 'crypt', boss: 'ossuaryking', relic: 'leap', size: 50, region: [-4, 1, 14, 10], attach: { cell: [5, 0], dir: 'D' } },
  chapel: { zh: '沉沒禮拜堂', en: 'Sunken Chapel', lv: 4, style: 'chapel', wall: '#1a2234', brick: '#2a3650', trim: '#9ab8d8', sky: ['#040814', '#10203a'], water: true, moon: true, enemies: ['drownednun', 'choirangel', 'mudfrog', 'eelman', 'chapeljelly'], music: 'chapel', boss: 'abbess', size: 40, region: [-18, -6, 0, 6], attach: { cell: [0, 0], dir: 'L' } },
  library: { zh: '星象圖書館', en: 'Astral Library', lv: 5, style: 'library', wall: '#2a1c30', brick: '#3e2a48', trim: '#c8a8e8', sky: ['#0a0614', '#20123a'], books: true, enemies: ['tomeswarm', 'inkslime', 'astraleye', 'scribe', 'sageowl', 'shelfmimic'], music: 'library', boss: 'magus', relic: 'echo', size: 45, region: [4, -12, 15, -2], attach: { cell: [12, -2], dir: 'U', gate: 'dj' } },
  garden: { zh: '蝕月花園', en: 'Eclipse Garden', lv: 6, style: 'garden', wall: '#18261e', brick: '#2a3e30', trim: '#a8d08a', sky: ['#060c18', '#1e2a3e'], moon: true, enemies: ['thornplant', 'mothharpy', 'mossslime', 'rosewisp', 'mandrake', 'hedgewolf'], music: 'garden', boss: 'thornqueen', relic: 'fairy', size: 45, region: [15, -2, 30, 8], attach: { cell: [14, 0], dir: 'R', gate: 'slide' } },
  armory: { zh: '武器庫', en: 'The Armory', lv: 7, style: 'outer', wall: '#262a36', brick: '#3a4054', trim: '#b8c0d8', sky: ['#080c1c', '#262a48'], enemies: ['livingarmor', 'spearknight', 'axearmor', 'shieldgargoyle', 'warhound', 'arbalester'], music: 'armory', boss: 'bladearmor', relic: 'cloak', size: 40, region: [-10, -16, 4, -6], attach: { area: 'library', dir: 'L' } },
  spire: { zh: '齒輪尖塔', en: 'Gear Spire', lv: 9, style: 'clock', wall: '#2c2a26', brick: '#423e34', trim: '#d8b870', sky: ['#0a1028', '#3a2c4a'], gears: true, moon: true, enemies: ['clocksoldier', 'cogbat', 'brassowl', 'springfrog', 'tickimp', 'pendulumgolem'], music: 'clock_tower', boss: 'colossus', relic: 'wing', size: 40, region: [15, -16, 30, -2], attach: { area: 'garden', dir: 'U', gate: 'dj' } },
  lab: { zh: '禁忌實驗室', en: 'Forbidden Laboratory', lv: 9, style: 'lab', wall: '#1c2a2a', brick: '#2a4040', trim: '#7ad8b8', sky: ['#020a0a', '#0a2020'], enemies: ['homunculus', 'acidslime', 'brain', 'stitchhound', 'vatjelly', 'alchemistghost'], music: 'laboratory', boss: 'behemoth', size: 45, region: [-20, 6, -4, 16], attach: { area: 'ossuary', dir: 'L', gate: 'slide' } },
  mines: { zh: '銀礦坑道', en: 'Silver Mines', lv: 10, style: 'mine', wall: '#262018', brick: '#3a3022', trim: '#c8c0b0', sky: ['#050402', '#16100a'], enemies: ['minerskeleton', 'cavespider', 'crystalgolem', 'rocklizard', 'minebat', 'moledemon'], music: 'mines', boss: 'rockworm', size: 50, region: [-4, 10, 16, 20], attach: { area: 'lab', dir: 'R' } },
  bell: { zh: '鐘鳴尖塔', en: 'Bell Spire', lv: 12, style: 'belfry', wall: '#2a2a34', brick: '#40404e', trim: '#d8c090', sky: ['#081028', '#3a2c56'], moon: true, enemies: ['belfrygargoyle', 'bellharpy', 'ravenknight', 'chimewraith', 'stonemedusa'], music: 'belfry', boss: 'bellgargoyle', size: 35, region: [15, -28, 30, -16], attach: { area: 'spire', dir: 'U', gate: 'bat' } },
  battlements: { zh: '暴風城牆', en: 'Storm Battlements', lv: 13, style: 'outer', wall: '#22283a', brick: '#363e56', trim: '#a8b8e0', sky: ['#0a1436', '#3a3a6a'], moon: true, enemies: ['stormharpy', 'skyknight', 'windwisp', 'crossbowskeleton', 'wareagle'], music: 'great_hall', boss: 'griffin', size: 40, region: [30, -10, 42, 8], attach: { area: 'spire', dir: 'R' } },
  mirrors: { zh: '鏡之迴廊', en: 'Hall of Mirrors', lv: 14, style: 'gallery', wall: '#34324a', brick: '#5e5a78', trim: '#e8e4f8', sky: ['#0c0a20', '#2a2448'], moon: true, enemies: ['mirrorghost', 'glassarmor', 'shardeye', 'phantomlady', 'mirrorimp'], music: 'gallery', boss: 'mirrorshade', relic: 'mist', size: 45, region: [-10, -28, 6, -16], attach: { area: 'armory', dir: 'U', gate: 'bat' } },
  crimson: { zh: '赤月塔', en: 'Crimson Tower', lv: 15, style: 'quarters', wall: '#2a0c14', brick: '#461424', trim: '#d88a6a', sky: ['#14040a', '#4a0a1a'], moon: true, enemies: ['bloodbat', 'vampirebride', 'crimsonknight', 'bloodslime', 'redgargoyle', 'hellimp'], music: 'theater', boss: 'countess', shop: true, size: 40, region: [30, -28, 44, -10], attach: { area: 'bell', dir: 'R' } },
  frost: { zh: '霜寒聖物庫', en: 'Frost Reliquary', lv: 16, style: 'frozen', wall: '#1c2a3a', brick: '#2e4660', trim: '#d0f0ff', sky: ['#04101c', '#183048'], enemies: ['frostwolf', 'icewisp', 'frozenknight', 'snowslime', 'yeti', 'frostharpy'], music: 'ice_vault', boss: 'crystalwitch', size: 45, region: [-26, -28, -10, -12], attach: { area: 'mirrors', dir: 'L', gate: 'grate' } },
  foundry: { zh: '熔鐵鑄造廠', en: 'Iron Foundry', lv: 17, style: 'forge', wall: '#2a1810', brick: '#46281a', trim: '#f08a3a', sky: ['#100402', '#3a1006'], enemies: ['magmagolem', 'fireimp', 'emberslime', 'furnacedemon', 'slaglizard', 'chainskeleton'], music: 'forge', boss: 'irontitan', shop: true, size: 45, region: [16, 8, 32, 20], attach: { area: 'mines', dir: 'R', gate: 'grate' } },
  theater: { zh: '幻影歌劇院', en: 'Phantom Theater', lv: 18, style: 'colosseum', wall: '#2e1a22', brick: '#4a2a36', trim: '#e8c070', sky: ['#120610', '#3a1430'], enemies: ['puppet', 'operaghost', 'maskeye', 'dancingarmor', 'stagedemon', 'curtainbat'], music: 'theater', boss: 'diva', relic: 'snorkel', size: 45, region: [42, -10, 56, 8], attach: { area: 'battlements', dir: 'R', gate: 'grate' } },
  aqueduct: { zh: '古代水道', en: 'Ancient Aqueduct', lv: 20, style: 'waterway', wall: '#12222a', brick: '#1e3640', trim: '#6ab0b8', sky: ['#02080a', '#06181e'], water: true, enemies: ['merman', 'sewerfrog', 'eeljelly', 'crocman', 'drownedghoul', 'waterwisp'], music: 'aqueduct', boss: 'crocking', shop: true, size: 45, region: [-22, 16, -4, 28], attach: { area: 'mines', dir: 'L', gate: 'deep' } },
  depths: { zh: '深淵墓窟', en: 'Catacomb Depths', lv: 22, style: 'abyss', wall: '#1a0a0e', brick: '#301018', trim: '#c84a5a', sky: ['#060002', '#2a0408'], enemies: ['wraithlord', 'demonknight', 'bonepillar', 'voideye', 'hellhound', 'shade'], music: 'catacomb_depths', boss: 'bonereaper', relic: 'moonEye', size: 50, region: [-4, 20, 18, 32], attach: { area: 'aqueduct', dir: 'R' } },
  throne: { zh: '蝕月王座', en: 'Eclipse Throne', lv: 24, style: 'keep', wall: '#1e1030', brick: '#34204e', trim: '#e8d090', sky: ['#08041a', '#2a1a4a'], moon: true, enemies: ['eclipseknight', 'seraph', 'darkpriest', 'voidwraith', 'chimerahound', 'moondemon'], music: 'throne', boss: 'mordain', size: 35, region: [30, -40, 48, -28], attach: { area: 'crimson', dir: 'U', gate: 'bat' } },
};
// the order areas are grown in (parents first)
const ORDER = ['ossuary', 'chapel', 'library', 'garden', 'armory', 'spire', 'lab', 'mines', 'bell', 'battlements', 'mirrors', 'crimson', 'frost', 'foundry', 'theater', 'aqueduct', 'depths', 'throne'];
// in the Reversed Castle ten areas have a boss of their own
export const REV_BOSSES = { ossuary: 'bonedragon', chapel: 'siren', library: 'codex', garden: 'blighttreant', spire: 'hourkeeper', mines: 'scorpionking', mirrors: 'thousandfaces', foundry: 'infernalengine', aqueduct: 'leviathan', depths: 'hellhoundalpha', throne: 'moonless' };

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const SHAPES = [[1, 1, 9], [2, 1, 10], [3, 1, 12], [4, 1, 9], [5, 1, 5], [6, 1, 3], [1, 2, 6], [1, 3, 5], [1, 4, 3], [2, 2, 6], [3, 2, 4], [2, 3, 2]];
const SHAPE_W = SHAPES.reduce((a, s) => a + s[2], 0);
const key = (x, y) => x + ',' + y;

// grow every new area; base: the original rooms and doors (left untouched)
export function buildCastle(baseRooms, baseDoors, seed = 20261204) {
  const rooms = baseRooms.map((r) => ({ ...r })), doors = baseDoors.map((d) => [...d]);
  const occ = new Map();                                   // cell → room id
  const mark = (r) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) occ.set(key(x, y), r.id); };
  rooms.forEach(mark);
  const byId = Object.fromEntries(rooms.map((r) => [r.id, r]));
  const rnd = rng(seed);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const shape = () => { let r = rnd() * SHAPE_W; for (const s of SHAPES) { r -= s[2]; if (r <= 0) return s; } return SHAPES[0]; };
  const doorCells = (d) => (d[2] === 'R' ? [[d[0], d[1]], [d[0] + 1, d[1]]] : [[d[0], d[1]], [d[0], d[1] + 1]]);
  for (const name of ORDER) {
    const A = NEW_AREAS[name], [rx0, ry0, rx1, ry1] = A.region;
    const inReg = (x, y) => x >= rx0 && x < rx1 && y >= ry0 && y < ry1;
    const free = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (!inReg(xx, yy) || occ.has(key(xx, yy))) return false; return true; };
    const mine = [];
    let n = 0;
    const add = (x, y, w, h, o = {}) => { const r = { id: `${name}${++n}`, area: name, x, y, w, h, ...o }; rooms.push(r); mine.push(r); byId[r.id] = r; mark(r); return r; };
    // the entrance: a door from a parent cell into this area (through a short passage if the parent area does not
    // reach this area's region)
    const dir = A.attach.dir, [sx, sy] = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[dir];
    let parent = null, path = 0;
    if (A.attach.cell) parent = A.attach.cell;
    else {
      let best = Infinity; const cands = [];
      for (const r of rooms) if (r.area === A.attach.area && !r.boss && !r.special && !r.relic && !r.item) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        let cx = x + sx, cy = y + sy, len = 0, ok = true;
        while (!inReg(cx, cy) && len < 12) { if (occ.has(key(cx, cy))) { ok = false; break; } cx += sx; cy += sy; len++; }
        if (!ok || !inReg(cx, cy) || occ.has(key(cx, cy))) continue;
        if (len < best) { best = len; cands.length = 0; }
        if (len === best) cands.push([x, y]);
      }
      if (!cands.length) throw new Error(`no way into ${name}`);
      parent = cands[Math.floor(rnd() * cands.length)]; path = best;
    }
    const [px, py] = parent;
    const doorTo = (ax, ay) => (dir === 'L' ? [ax - 1, ay, 'R'] : dir === 'R' ? [ax, ay, 'R'] : dir === 'U' ? [ax, ay - 1, 'D'] : [ax, ay, 'D']);
    const entryDoor = doorTo(px, py);
    if (A.attach.gate) entryDoor.push(A.attach.gate);
    let seed2 = [px + sx, py + sy], connector = null;
    if (path > 0) {   // a passage outside the region, part of this area
      const xs = [px + sx, px + sx * path], ys = [py + sy, py + sy * path];
      connector = add(Math.min(...xs), Math.min(...ys), Math.abs(xs[1] - xs[0]) + 1, Math.abs(ys[1] - ys[0]) + 1);
      seed2 = [px + sx * (path + 1), py + sy * (path + 1)];
    }
    // first room: a corridor leading away from the entrance
    let first = null;
    for (let tries = 0; tries < 200 && !first; tries++) {
      const [w, h] = tries < 40 ? (dir === 'L' || dir === 'R' ? [2 + Math.floor(rnd() * 3), 1] : [1, 2 + Math.floor(rnd() * 2)]) : shape();
      const x = dir === 'L' ? seed2[0] - w + 1 : dir === 'R' ? seed2[0] : seed2[0] - Math.floor(rnd() * w);
      const y = dir === 'U' ? seed2[1] - h + 1 : dir === 'D' ? seed2[1] : seed2[1] - Math.floor(rnd() * h);
      if (free(x, y, w, h)) first = add(x, y, w, h);
    }
    if (!first) throw new Error(`cannot start ${name}`);
    doors.push(entryDoor);
    // grow
    const myDoors = [];
    const link = (d) => { doors.push(d); myDoors.push(d); };
    if (connector) link(doorTo(seed2[0] - sx, seed2[1] - sy));
    let cells = first.w * first.h, guard = 0;
    while (cells < A.size && guard++ < 8000) {
      const a = mine.length > 4 && rnd() < 0.5 ? mine[mine.length - 1 - Math.floor(rnd() * 4)] : pick(mine);
      const side = rnd() < 0.74 ? (rnd() < 0.5 ? 'L' : 'R') : (rnd() < 0.5 ? 'U' : 'D');
      const [w, h] = shape();
      let x, y, d;
      if (side === 'R' || side === 'L') {
        const row = a.y + Math.floor(rnd() * a.h);
        y = row - Math.floor(rnd() * h); x = side === 'R' ? a.x + a.w : a.x - w;
        d = side === 'R' ? [a.x + a.w - 1, row, 'R'] : [a.x - 1, row, 'R'];
      } else {
        const col = a.x + Math.floor(rnd() * a.w);
        x = col - Math.floor(rnd() * w); y = side === 'D' ? a.y + a.h : a.y - h;
        d = side === 'D' ? [col, a.y + a.h - 1, 'D'] : [col, a.y - 1, 'D'];
      }
      if (!free(x, y, w, h)) continue;
      add(x, y, w, h); link(d); cells += w * h;
    }
    // a few loops between neighbouring rooms of the area
    const linked = new Set(myDoors.map((d) => doorCells(d).map(([x, y]) => occ.get(key(x, y))).sort().join('|')));
    for (const r of mine) for (let y = r.y; y < r.y + r.h; y++) {
      const nb = occ.get(key(r.x + r.w, y)), other = nb && byId[nb];
      if (!other || other.area !== name) continue;
      const k = [r.id, other.id].sort().join('|');
      if (!linked.has(k) && rnd() < 0.18) { linked.add(k); link([r.x + r.w - 1, y, 'R']); }
    }
    // the boss: two or three cells wide, past the farthest room, with the treasure (or relic) room beyond it
    const adj = {};
    for (const d of [entryDoor, ...myDoors]) { const [a2, b2] = doorCells(d).map(([x, y]) => occ.get(key(x, y))); (adj[a2] ||= []).push(b2); (adj[b2] ||= []).push(a2); }
    const dist = { [first.id]: 0 }, q = [first.id];
    while (q.length) { const id = q.shift(); for (const nb of adj[id] || []) if (dist[nb] == null && byId[nb].area === name) { dist[nb] = dist[id] + 1; q.push(nb); } }
    const far = mine.slice().sort((a2, b2) => (dist[b2.id] ?? 0) - (dist[a2.id] ?? 0));
    let bossDone = false;
    for (const c of far) {
      for (const side of ['R', 'L']) for (let y = c.y; y < c.y + c.h && !bossDone; y++) for (const bw of [3, 2]) {
        if (bossDone) break;
        const bx = side === 'R' ? c.x + c.w : c.x - bw, tx = side === 'R' ? bx + bw : bx - 1;
        if (!free(bx, y, bw, 1) || !free(tx, y, 1, 1)) continue;
        const boss = add(bx, y, bw, 1, { boss: A.boss, enemies: 0 });
        const prize = add(tx, y, 1, 1, A.relic ? { relic: A.relic, enemies: 0 } : { item: 'chest', enemies: 0 });
        if (side === 'R') { link([c.x + c.w - 1, y, 'R']); link([bx + bw - 1, y, 'R']); }
        else { link([bx + bw - 1, y, 'R']); link([tx, y, 'R']); }
        adj[boss.id] = [c.id, prize.id]; adj[prize.id] = [boss.id]; (adj[c.id] ||= []).push(boss.id);
        dist[boss.id] = (dist[c.id] || 0) + 1; dist[prize.id] = dist[boss.id] + 1;
        bossDone = true;
      }
      if (bossDone) break;
    }
    if (!bossDone) throw new Error(`no room for the boss of ${name}`);
    // save, warp and shop rooms: single cells reached only through side doors
    const sideOnly = (r) => r.w === 1 && r.h === 1 && !r.boss && !r.relic && !r.item && !r.special &&
      ![entryDoor, ...myDoors].some((d) => d[2] === 'D' && doorCells(d).some(([x, y]) => x === r.x && y === r.y));
    const singles = mine.filter(sideOnly).sort((a2, b2) => (dist[a2.id] ?? 0) - (dist[b2.id] ?? 0));
    const want = ['save', 'warp', ...(A.shop ? ['shop'] : []), 'save'];
    const placeSingle = (special, near) => {
      // reuse a single cell if one exists, otherwise build one on a free side of a room
      let r = near === 'far' ? singles.pop() : singles.shift();
      if (!r) {
        const hosts = near === 'far' ? far : far.slice().reverse();
        for (const h0 of hosts) { if (h0.boss || h0.relic || h0.item === 'chest') continue;
          for (let y = h0.y; y < h0.y + h0.h && !r; y++) for (const side of ['L', 'R']) { const x = side === 'R' ? h0.x + h0.w : h0.x - 1; if (!r && free(x, y, 1, 1)) { r = add(x, y, 1, 1); link(side === 'R' ? [h0.x + h0.w - 1, y, 'R'] : [x, y, 'R']); (adj[r.id] ||= []).push(h0.id); (adj[h0.id] ||= []).push(r.id); } }
          if (r) break; }
      }
      if (r) { r.special = special; r.enemies = 0; }
    };
    want.forEach((sp, i) => placeSingle(sp, i === want.length - 1 ? 'far' : 'near'));
    // dead ends: power-ups and treasure chests, some behind breakable walls
    const ups = ['hpup', name.length % 2 ? 'mpup' : 'heartup', 'chest', 'chest', 'hpup', 'chest', 'chest', 'chest'];
    let u = 0;
    for (const r of mine) {
      if (r.boss || r.relic || r.item || r.special || (adj[r.id] || []).length !== 1 || r === first) continue;
      r.item = ups[u++ % ups.length]; r.enemies = r.item === 'chest' ? 1 : 0;
      const d = [entryDoor, ...myDoors].find((dd) => dd[2] === 'R' && doorCells(dd).some(([x, y]) => occ.get(key(x, y)) === r.id));
      if (d && !d[3] && rnd() < 0.35) { d[3] = 'break'; r.secret = true; }
    }
  }
  return { rooms, doors };
}

// ------------------------------------------------------------------ the Reversed Castle: everything turned 180°
export const REV_OX = 200, REV_OY = 200, REV = 'R:';
export function reverseCastle(rooms, doors) {
  const rr = rooms.map((r) => ({ ...r, id: REV + r.id, world: 'rev', x: REV_OX - r.x - r.w + 1, y: REV_OY - r.y - r.h + 1, outside: false,
    special: r.special === 'start' ? null : r.special, relic: null, boss: r.boss ? r.boss : null }));
  const dd = doors.map(([x, y, d, gate]) => {
    const g = gate === 'break' ? 'break' : undefined;          // every relic is yours by now: only secrets stay hidden
    return d === 'R' ? [REV_OX - x - 1, REV_OY - y, 'R', g] : [REV_OX - x, REV_OY - y - 1, 'D', g];
  }).map((d) => (d[3] ? d : d.slice(0, 3)));
  // the breakable wall is built on the non-secret side, which stays correct after turning
  return { rooms: rr, doors: dd };
}
