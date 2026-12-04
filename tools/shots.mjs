// Screenshots of the game for checking the art: the title, the landing, and a room in each area (with its monsters
// and, where given, its boss), served from the project folder through request interception.
//   node tools/shots.mjs [area1,area2,...]
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(process.env.PUPPETEER_FROM || 'C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
mkdirSync(join(ROOT, 'shots'), { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(); await p.setViewport({ width: 1152, height: 672 });
const errors = []; p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await p.setRequestInterception(true);
p.on('request', (r) => {
  const u = new URL(r.url());
  if (u.host === 'msc.test') { const f = join(ROOT, decodeURIComponent(u.pathname === '/' ? 'index.html' : u.pathname)); return existsSync(f) ? r.respond({ body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' }) : r.respond({ status: 404, body: '' }); }
  r.continue();
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await p.goto('http://msc.test/index.html', { waitUntil: 'load' });
await sleep(1500);
await p.screenshot({ path: join(ROOT, 'shots/title.png') });
await p.evaluate(() => { window.__msc.startNew(); });
await sleep(800);
await p.evaluate(() => { window.__msc.closeOverlays && window.__msc.closeOverlays(); for (let i = 0; i < 40; i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); });
await sleep(1500);
await p.evaluate(() => { window.__skipDialog(); const m = window.__msc; for (let i = 0; i < 40; i++) m.tick(1); });
await p.screenshot({ path: join(ROOT, 'shots/landing.png') });
const areas = (process.argv[2] || '').split(',').filter(Boolean);
for (const area of areas) {
  const [name, boss] = area.split(':');
  await p.evaluate((name, boss) => { window.__shotArea(name, boss); }, name, boss || '');
  await sleep(700);
  await p.screenshot({ path: join(ROOT, `shots/area_${area.replace(':', '_')}.png`) });
}
console.log('errors', errors.slice(0, 8));
await b.close();
