// A browser check of the screens: title, gallery, a boss fight, music actually playing, and a phone-sized view.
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
async function open(b, w, h, mobile) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  p.errors = []; p.on('pageerror', (e) => p.errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) p.errors.push(m.text()); });
  await p.setRequestInterception(true);
  p.on('request', (r) => { const u = new URL(r.url()); if (u.host === 'msc.test') { const f = join(ROOT, decodeURIComponent(u.pathname === '/' ? 'index.html' : u.pathname)); return existsSync(f) ? r.respond({ body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' }) : r.respond({ status: 404, body: '' }); } r.continue(); });
  await p.goto('http://msc.test/index.html', { waitUntil: 'load' }); await sleep(1500);
  return p;
}
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await open(b, 1152, 672, false);
await p.screenshot({ path: join(ROOT, 'shots/look_title.png') });
await p.click('#bCred'); await sleep(500); await p.screenshot({ path: join(ROOT, 'shots/look_credits.png') }); await p.evaluate(() => document.querySelector('#cred .closeBtn').click());
await p.click('#bDex'); await sleep(1200); await p.screenshot({ path: join(ROOT, 'shots/look_dex.png') });
await p.evaluate(() => document.querySelector('#dex .closeBtn').click());
await p.evaluate(() => window.__msc.startNew()); await sleep(2500);
console.log('music:', await p.evaluate(() => window.__music ? [window.__music.src.split('/').pop(), window.__music.paused ? 'paused' : 'playing', window.__music.currentTime.toFixed(1)] : 'none'));
for (const [area, tag] of [['throne', 'boss'], ['theater', 'boss'], ['depths', 'boss'], ['spire', 'boss'], ['crimson', 'boss'], ['mirrors', 'boss']]) {
  await p.evaluate((a, t) => window.__shotArea(a, t), area, tag); await sleep(900);
  await p.screenshot({ path: join(ROOT, `shots/look_${area}${tag ? '_' + tag : ''}.png`) });
}
console.log('desktop errors', p.errors.slice(0, 6));
await p.close();
const m = await open(b, 844, 390, true);
await m.evaluate(() => window.__msc.startNew()); await sleep(1500); await m.evaluate(() => { window.__skipDialog(); window.__shotArea('garden'); }); await sleep(800);
await m.screenshot({ path: join(ROOT, 'shots/look_phone.png') });
console.log('phone errors', m.errors.slice(0, 6));
await b.close();
