// Screenshots of the hero's swing with one weapon of every class, mid-swing, to see each strike's shape and reach.
//   node tools/weaponshots.mjs   -> shots/weapons.png (a contact sheet) and shots/weapon_<class>.png
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(process.env.PUPPETEER_FROM || 'C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
mkdirSync(join(ROOT, 'shots'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--mute-audio'] });
const p = await b.newPage(); await p.setViewport({ width: 1152, height: 672 });
const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
await p.setRequestInterception(true);
p.on('request', (r) => { const u = new URL(r.url()); if (u.host === 'msc.test') { const f = join(ROOT, decodeURIComponent(u.pathname === '/' ? 'index.html' : u.pathname)); return existsSync(f) ? r.respond({ body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' }) : r.respond({ status: 404, body: '' }); } r.continue(); });
await p.goto('http://msc.test/index.html', { waitUntil: 'load' }); await sleep(1500);
await p.evaluate(() => window.__msc.startNew()); await sleep(2500);
await p.evaluate(() => { window.__skipDialog(); window.__freeze = true; });
const W = ['dagger', 'longsword', 'rapier', 'claymore', 'waraxe', 'battleaxe', 'mace', 'warhammer', 'spear', 'katana', 'leatherwhip'];
const shots = [];
for (const id of W) {
  await p.evaluate((id) => {
    const M = window.__msc, S = M.S, I = M.I;
    S.ents.length = 0; S.p.eq.weapon = I.makeItem(id, 'n', 10); S.p.vx = 0; S.p.face = 1;
    M.step(30, {});                          // settle on the floor
    M.step(1, { pressed: { attack: true } });
    const st = M.G.stats(S.p); M.step(Math.round(st.time * 60 * 0.3), {});   // about a third into the swing
  }, id);
  await sleep(120);
  const f = join(ROOT, `shots/weapon_${id}.png`); await p.screenshot({ path: f }); shots.push(f);
}
console.log('errors:', errors.length ? errors : 'none');
await b.close();
