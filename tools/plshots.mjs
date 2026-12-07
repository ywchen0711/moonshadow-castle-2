// Screenshots for checking the PixelLab sprites in the game: rooms with monsters, boss fights (the finals too), the shop
// with Grim, Seline in her room, and Rowan idle / running / jumping / attacking / crouching / dead. Writes shots/pl/*.png.
//   node tools/plshots.mjs
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(process.env.PUPPETEER_FROM || 'C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'shots', 'pl'); mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: 1152, height: 672 });
const errors = []; p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
await p.setRequestInterception(true);
p.on('request', (r) => { const u = new URL(r.url()); if (u.host === 'msc.test') { const f = join(ROOT, decodeURIComponent(u.pathname === '/' ? 'index.html' : u.pathname)); return existsSync(f) ? r.respond({ body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' }) : r.respond({ status: 404, body: '' }); } r.respond({ status: 404, body: '' }); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await p.goto('http://msc.test/index.html', { waitUntil: 'load' }); await sleep(1500);
await p.evaluate(() => { window.__msc.startNew(); }); await sleep(800);
await p.evaluate(() => { window.__skipDialog(); });
// set up a room with every relic, the hero unhurtable, and let it run a moment
const room = (id, opts = {}) => {
  const m = window.__msc, S = m.S, G = m.G;
  window.__freeze = false;
  Object.assign(S.p.relics, { leap: 1, cloak: 1, wing: 1, mist: 1, snorkel: 1 }); S.p.bhp = 9999; S.p.hp = S.p.mhp; G.stats(S.p);
  G.loadRoom(S, id, null); const R = S.R; S.p.x = (opts.x ?? 5) * 16; S.p.y = R.floorY(0) * 16 - S.p.h; S.p.inv = opts.inv ?? 99; S.p.vx = S.p.vy = 0; S.p.face = 1;
  window.__skipDialog();
  if (S.boss) S.p.x = Math.max(16, S.boss.x - 150);
  const blank = { left: 0, right: 0, up: 0, down: 0, jump: 0, attack: 0, sub: 0, dash: 0, bat: 0, pressed: {} };
  for (let i = 0; i < (opts.ticks ?? 60); i++) { G.update(S, 1 / 60, blank); S.ev.length = 0; }
  window.__skipDialog();
  // a boss flies about and warps during the ticks: stand the hero 150 px from where it is now, so it is in the shot
  if (S.boss && opts.ticks > 100) { S.p.x = Math.max(16, Math.min(R.W * 16 - 32, S.boss.x + (S.boss.x > R.W * 8 ? -150 : 150 + S.boss.w))); S.p.y = R.floorY(0) * 16 - S.p.h; S.p.face = Math.sign(S.boss.x - S.p.x) || 1; S.cam.x = null; }
  if (opts.freeze !== false) { S.p.inv = 0; S.p.hurtT = 0; window.__freeze = true; }   // no blinking hero in the shot
};
const ids = await p.evaluate(async () => {
  const { ROOMS } = await import('./js/data.js');
  const pick = (area, boss) => ROOMS.find((x) => x.area === area && !x.id.startsWith('R:') && (boss ? x.boss : !x.special && !x.boss && !x.item && !x.relic && x.w >= 2))?.id;
  const out = {};
  for (const a of ['landing', 'gatehouse', 'ossuary', 'chapel', 'library', 'garden', 'armory', 'mines', 'frost', 'foundry', 'theater', 'depths', 'throne']) out[a] = pick(a);
  for (const a of ['gatehouse', 'chapel', 'depths', 'throne', 'foundry', 'battlements']) out[a + '_boss'] = pick(a, 1);
  const tf = ROOMS.find((r) => r.boss === 'moonless'); out.moonless = tf && tf.id;
  return out;
});
console.log(ids);
const roomSrc = `(${room.toString()})`;
const inRoom = (id, opts) => p.evaluate(`${roomSrc}(${JSON.stringify(id)}, ${JSON.stringify(opts || {})})`);
for (const [k, id] of Object.entries(ids)) {
  if (!id) continue;
  await inRoom(id, { ticks: k.endsWith('boss') || k === 'moonless' ? 150 : 40 });
  if (k.endsWith('boss') || k === 'moonless') console.log(k, await p.evaluate(() => { const S = window.__msc.S, e = S.boss; return e ? `${e.kind} st=${e.st} vis=${e.vis ?? 1} x=${Math.round(e.x)} y=${Math.round(e.y)} hero=${Math.round(S.p.x)}` : 'no boss'; }));
  await sleep(250); const el = await p.$('canvas'); await el.screenshot({ path: join(OUT, k + '.png') });
}
// the shop (r8) and Seline (r3)
for (const [k, id, x] of [['shop', 'r8', 4], ['seline', 'r3', 9]]) { await inRoom(id, { x, ticks: 20 }); await sleep(250); await (await p.$('canvas')).screenshot({ path: join(OUT, k + '.png') }); }
// Rowan: drive the real update with inputs, freeze, screenshot
const act = async (name, steps) => {
  await inRoom('r4', { x: 4, ticks: 30, freeze: false });
  await p.evaluate((steps) => { const m = window.__msc; m.S.ents.length = 0; m.S.p.inv = 0; for (const [n, inp] of steps) m.step(n, inp); window.__freeze = true; }, steps);
  await sleep(150); await (await p.$('canvas')).screenshot({ path: join(OUT, 'hero_' + name + '.png') });
  await p.evaluate(() => { window.__freeze = false; });
};
await act('idle', [[20, {}]]);
await act('run', [[14, { right: 1 }]]);
await act('jump_up', [[2, { jump: 1, pressed: { jump: 1 } }], [6, { jump: 1 }]]);
await act('jump_apex', [[2, { jump: 1, pressed: { jump: 1 } }], [24, { jump: 1 }]]);
await act('jump_fall', [[2, { jump: 1, pressed: { jump: 1 } }], [44, {}]]);
await act('attack', [[1, { attack: 1, pressed: { attack: 1 } }], [4, {}]]);
await act('jumpattack', [[2, { jump: 1, pressed: { jump: 1 } }], [10, { jump: 1 }], [1, { attack: 1, pressed: { attack: 1 } }], [3, {}]]);
await act('crouch', [[20, { down: 1 }]]);
await act('crouchslash', [[10, { down: 1 }], [1, { down: 1, attack: 1, pressed: { attack: 1 } }], [4, { down: 1 }]]);
await inRoom('r4', { x: 4, ticks: 30, freeze: false });
await p.evaluate(() => { const S = window.__msc.S; S.ents.length = 0; S.p.inv = 0; S.p.hurtT = 0; S.p.hp = 0; window.__freeze = true; });
await sleep(150); await (await p.$('canvas')).screenshot({ path: join(OUT, 'hero_dead.png') });
console.log('errors', errors.slice(0, 8));
await b.close();
