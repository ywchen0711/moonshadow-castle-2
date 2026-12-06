// Sprite sheets from the art packs (built by tools/build_sprites.py into assets/sprites and js/spritedata.js):
// loading, animation frames, flipping, and recoloured copies for monsters that share a sprite.
import { SPRITES } from './spritedata.js';

const imgs = {};
const sheetCache = new Map();
export const hasSprite = (key) => !!(key && imgs[key]);
// every sheet once; a sheet that fails is tried again once, then reported (its monster falls back to its drawing template)
let loading = null;
export function loadSprites() {
  if (typeof Image === 'undefined') return Promise.resolve();
  return loading || (loading = Promise.all(Object.entries(SPRITES).map(([k, s]) => new Promise((res) => {
    const get = (src, again) => { const im = new Image(); im.onload = () => { imgs[k] = im; res(); }; im.onerror = () => { if (again) get(src + (src.includes('?') ? '&' : '?') + 'retry=' + Date.now(), false); else { console.error('sprite sheet failed to load:', s.src); res(); } }; im.src = src; };
    get(s.src, true);
  }))));
}
// the animation to use: the wanted one, or the closest the sheet has
const FALLBACK = { walk: ['run', 'idle'], run: ['walk', 'idle'], attack: ['idle', 'walk'], hurt: ['idle', 'walk'], jump: ['run', 'idle'], idle: ['walk', 'run'] };
export function anim(key, want) {
  const A = SPRITES[key].anims;
  if (A[want]) return want;
  for (const f of FALLBACK[want] || []) if (A[f]) return f;
  return Object.keys(A)[0];
}
export function frameIndex(key, name, t) {
  const A = SPRITES[key].anims[name];
  const i = Math.floor(Math.max(0, t) * A.fps);
  return A.loop ? i % A.n : Math.min(A.n - 1, i);
}
// a recoloured copy of a sheet: tint = [hue shift in degrees, saturation ×, lightness +] (done once per sprite and tint)
function tinted(key, tint) {
  if (!tint) return imgs[key];
  const k = key + '|' + tint.join(',');
  if (sheetCache.has(k)) return sheetCache.get(k);
  const im = imgs[key], c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, [dh, sm, la] = tint;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    let r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) { const dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn); h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h /= 6; }
    h = (h + dh / 360 + 1) % 1; s = Math.min(1, s * sm); l = Math.max(0, Math.min(1, l + la));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q;
    const hue = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; };
    p[i] = hue(h + 1 / 3) * 255; p[i + 1] = hue(h) * 255; p[i + 2] = hue(h - 1 / 3) * 255;
  }
  x.putImageData(d, 0, 0);
  sheetCache.set(k, c);
  return c;
}
// draw one frame with its feet at (x, y); face 1 = right, -1 = left
export function drawSprite(ctx, key, name, t, x, y, { face = 1, scale = 1, tint = null, alpha = 1 } = {}) {
  const S = SPRITES[key]; if (!S || !imgs[key]) return false;
  const nm = anim(key, name), A = S.anims[nm], i = frameIndex(key, nm, t), ay = Array.isArray(A.ay) ? A.ay[i] : A.ay;
  const flip = (S.left ? -1 : 1) * face;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(flip * scale, scale);
  if (alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.drawImage(tinted(key, tint), i * A.w, A.y, A.w, A.h, -Math.round(A.ax), -ay, A.w, A.h);
  ctx.restore();
  return true;
}
// how long an animation runs once (for attacks)
export const animTime = (key, name) => { const A = SPRITES[key].anims[anim(key, name)]; return A.n / A.fps; };
export { SPRITES };
