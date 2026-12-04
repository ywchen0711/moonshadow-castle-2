// thumb.jpg (960x540) for the game lobby: a boss fight with the hero and the boss both on screen.
//   node tools/thumb.mjs [area] (default: crimson)
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(process.env.PUPPETEER_FROM || 'C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: 1152, height: 648 });
await p.setRequestInterception(true);
p.on('request', (r) => { const u = new URL(r.url()); if (u.host === 'msc.test') { const f = join(ROOT, decodeURIComponent(u.pathname === '/' ? 'index.html' : u.pathname)); return existsSync(f) ? r.respond({ body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' }) : r.respond({ status: 404, body: '' }); } r.abort(); });
await p.goto('http://msc.test/index.html', { waitUntil: 'load' }); await sleep(1500);
await p.evaluate(() => window.__msc.startNew()); await sleep(800);
await p.evaluate((a) => { window.__shotArea(a, 'boss'); const S = window.__msc.S; S.p.lv = 24; Object.assign(S.p, { bhp: 340, mhp: 420, hp: 376, mmp: 120, mp: 96, gold: 12840, hearts: 46, inv: 0 }); document.querySelector('#areaName').classList.add('hidden'); }, process.argv[2] || 'crimson');
let found = false;
for (let i = 0; i < 120; i++) {
  const ok = await p.evaluate(() => { const S = window.__msc.S, e = S.boss; if (!e) return false; const dx = e.x - S.p.x; S.p.inv = 0; S.p.hp = 376; S.p.mhp = 420; return (e.vis ?? 1) > 0.95 && dx > 40 && dx < 240; });
  if (ok) { found = true; break; } await sleep(100);
}
console.log(found ? 'boss in view' : 'boss not in view');
await p.screenshot({ path: join(ROOT, 'shots/thumb_full.png') });
await b.close();
