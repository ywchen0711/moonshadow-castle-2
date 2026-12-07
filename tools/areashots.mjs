// One screenshot per area of the castle, in the normal and the reversed castle, at two camera positions (to show the
// parallax wrapping and the wall tiles from different offsets), with the area's monsters standing about. For checking the
// environment art (js/env.js, assets/env_pl). Writes shots/areas/<area>[_rev]_<a|b>.png at 2x, and shots/areas/all.png
// (everything stacked, 1x).
//   node tools/areashots.mjs [area ...]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(process.env.PUPPETEER_FROM || 'C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'shots', 'areas'); mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: 768, height: 448 });
const errors = []; p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
await p.setRequestInterception(true);
p.on('request', (r) => { const u = new URL(r.url()); if (u.host === 'msc.test') { const f = join(ROOT, decodeURIComponent(u.pathname === '/' ? 'index.html' : u.pathname)); return existsSync(f) ? r.respond({ body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' }) : r.respond({ status: 404, body: '' }); } r.respond({ status: 404, body: '' }); });
await p.goto('http://msc.test/index.html', { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 2000));
const only = process.argv.slice(2);
const res = await p.evaluate(async (only) => {
  const m = window.__msc; m.startNew(); document.querySelector('#dialog').classList.add('hidden'); m.begin(); window.__freeze = true;
  const { ROOMS, AREAS } = await import('./js/data.js'); const R = await import('./js/render.js');
  const S = m.S, G = m.G, c = document.createElement('canvas'); c.width = 384; c.height = 224; const x = c.getContext('2d');
  const big = document.createElement('canvas'); big.width = 768; big.height = 448; const bx = big.getContext('2d'); bx.imageSmoothingEnabled = false;
  const out = [];
  const blank = { left: 0, right: 0, up: 0, down: 0, jump: 0, attack: 0, sub: 0, dash: 0, bat: 0, pressed: {} };
  for (const area of Object.keys(AREAS)) {
    if (only.length && !only.includes(area)) continue;
    const base = ROOMS.filter((r) => r.area === area && !r.id.startsWith('R:') && !r.boss && !r.special).sort((a, b) => b.w * b.h - a.w * a.h)[0] || ROOMS.find((r) => r.area === area);
    for (const rev of [false, true]) {
      const id = rev ? 'R:' + base.id : base.id;
      if (!ROOMS.some((r) => r.id === id) && rev) continue;
      for (const pos of ['a', 'b']) {
        G.loadRoom(S, id, null); S.fade = 0; S.texts = []; S.boss = null; S.shake = 0; S.p.inv = 0; S.p.hurtT = 0;
        const W = S.R.W * 16;
        S.p.x = pos === 'a' ? 5 * 16 : Math.max(5 * 16, W * 0.62); S.p.y = S.R.floorY(0) * 16 - S.p.h; S.p.vx = S.p.vy = 0; S.p.face = 1;
        for (let i = 0; i < 30; i++) { G.update(S, 1 / 60, blank); S.ev.length = 0; }
        S.p.hp = S.p.mhp; S.p.inv = 0; S.p.hurtT = 0; S.cam.x = null;
        R.render(x, S, 1);
        bx.drawImage(c, 0, 0, 768, 448);
        out.push({ name: area + (rev ? '_rev' : '') + '_' + pos, room: id, png: big.toDataURL('image/png').split(',')[1], small: c.toDataURL('image/png').split(',')[1] });
      }
    }
  }
  return out;
}, only);
for (const r of res) writeFileSync(join(OUT, r.name + '.png'), Buffer.from(r.png, 'base64'));
if (!only.length) {
  const sheet = await p.evaluate(async (cells) => {
    const cols = 4, c = document.createElement('canvas'); c.width = cols * 384; c.height = Math.ceil(cells.length / cols) * 238; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < cells.length; i++) {
      const im = new Image(); im.src = 'data:image/png;base64,' + cells[i].small; await im.decode();
      const cx = (i % cols) * 384, cy = Math.floor(i / cols) * 238; x.drawImage(im, cx, cy + 14);
      x.fillStyle = '#ffd890'; x.font = '11px sans-serif'; x.fillText(cells[i].name + '  (' + cells[i].room + ')', cx + 4, cy + 11);
    }
    return c.toDataURL('image/png').split(',')[1];
  }, res.map(({ name, room, small }) => ({ name, room, small })));
  writeFileSync(join(OUT, 'all.png'), Buffer.from(sheet, 'base64'));
}
console.log(res.length, 'shots;', 'errors', errors.slice(0, 5));
await b.close();
