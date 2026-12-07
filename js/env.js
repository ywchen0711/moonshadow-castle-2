// The look of the rooms: PixelLab wall tiles and parallax backdrops (assets/env_pl, described in
// tools/pixellab/env_manifest.json; the older open-art set from tools/build_env.py is kept in assets/env), recoloured to
// each area's palette (its dark, wall and trim colours) so 20 areas share a few pieces of art.
const FILES = ['bricks9', 'rock9', 'sky', 'mountains', 'graves', 'interior', 'church', 'cavebg', 'cavewalls', 'woods1', 'woods2', 'silhouette'];
const IM = {};
let ready = false;
export const envReady = () => ready;
export function loadEnv(onReady) {
  if (typeof Image === 'undefined') return;
  let left = FILES.length;
  for (const f of FILES) { const im = new Image(); im.onload = im.onerror = () => { if (im.naturalWidth) IM[f] = im; if (--left === 0) { ready = true; if (onReady) onReady(); } }; im.src = `assets/env_pl/${f}.png`; }
}
// how each art style of the castle is dressed: the wall tiles, and what is seen behind the room
const STYLE = {
  crypt: { tiles: 'rock9', back: 'cave' }, mine: { tiles: 'rock9', back: 'cave' }, caverns: { tiles: 'rock9', back: 'cave' }, waterway: { tiles: 'rock9', back: 'cave' }, abyss: { tiles: 'rock9', back: 'cave' },
  chapel: { back: 'church' }, colosseum: { back: 'church' },
  garden: { back: 'woods' }, outer: { back: 'ramparts' },
};
const styleOf = (A) => STYLE[A.style] || { back: 'hall' };

// ---- colour
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function shadeRGB([r, g, b], k) { return k < 0 ? [r * (1 + k), g * (1 + k), b * (1 + k)] : [r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k]; }
const cache = new Map();
// a copy of an image with its brightness mapped onto three colours (dark → mid → light), keeping transparency
function recolour(name, cols, key) {
  const k = name + '|' + key;
  if (cache.has(k)) return cache.get(k);
  const im = IM[name]; if (!im) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, [a, b, e] = cols;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255, t = Math.min(1, l * 1.25);
    const [u, v, w] = t < 0.5 ? [a, b, t * 2] : [b, e, (t - 0.5) * 2];
    p[i] = u[0] + (v[0] - u[0]) * w; p[i + 1] = u[1] + (v[1] - u[1]) * w; p[i + 2] = u[2] + (v[2] - u[2]) * w;
  }
  x.putImageData(d, 0, 0);
  cache.set(k, c);
  return c;
}
const palWall = (A) => [shadeRGB(hex(A.brick), -0.6), hex(A.brick), shadeRGB(hex(A.trim), 0.05)];
const palBack = (A) => [shadeRGB(hex(A.wall), -0.6), shadeRGB(hex(A.wall), 0.12), shadeRGB(hex(A.trim), -0.1)];
const palSky = (A) => [hex(A.sky[0]), shadeRGB(hex(A.sky[1]), 0.2), shadeRGB(hex(A.sky[1]), 0.9)];

// ---- wall tiles: pick the piece of the 3x3 autotile from which sides are open. An atlas wider than 48 px (rock9: 3x3
// blocks of 48x48) holds variants cut from one larger seamless texture, picked by the tile's place (tx, ty) so that
// neighbours join and big walls repeat every 48 px instead of 16
export function wallTile(A, open, tx = 0, ty = 0) {
  const st = styleOf(A), name = st.tiles || 'bricks9';
  const img = recolour(name, palWall(A), A.brick + A.trim);
  if (!img) return null;
  const c = open.l && !open.r ? 0 : open.r && !open.l ? 2 : 1, r = open.u && !open.d ? 0 : open.d && !open.u ? 2 : 1;
  const nv = Math.floor(img.width / 48), vx = nv > 1 ? ((tx % nv) + nv) % nv : 0, vy = nv > 1 ? ((ty % nv) + nv) % nv : 0;
  return { img, sx: vx * 48 + c * 16, sy: vy * 48 + r * 16 };
}

// ---- backdrops (screen space): sky layers outdoors and behind windows, the area's hall, church, cave or woods indoors
function tileX(ctx, img, x0, y, w, h) { if (!img) return; const iw = img.width; let x = ((x0 % iw) + iw) % iw - iw; for (; x < w; x += iw) ctx.drawImage(img, Math.round(x), Math.round(y)); }
export function drawSky(ctx, A, camx, camy, W, H) {
  const sky = recolour('sky', palSky(A), A.sky.join());
  if (!sky) return false;
  ctx.drawImage(sky, 0, Math.round(-camy * 0.02), W, H + 8);
  const mtn = recolour('mountains', [shadeRGB(hex(A.sky[0]), -0.4), shadeRGB(hex(A.sky[1]), -0.35), shadeRGB(hex(A.sky[1]), 0)], A.sky.join() + 'm');
  tileX(ctx, mtn, -camx * 0.12, H - 150 - camy * 0.05, W, H);
  return true;
}
export function drawBackdrop(ctx, A, camx, camy, W, H, outside) {
  if (!ready) return false;
  const st = styleOf(A);
  if (outside || st.back === 'ramparts' || st.back === 'woods') {
    drawSky(ctx, A, camx, camy, W, H);
    if (st.back === 'woods') {
      const w1 = recolour('woods1', [shadeRGB(hex(A.wall), -0.7), hex(A.brick), shadeRGB(hex(A.trim), -0.2)], A.wall + 'w1');
      const w2 = recolour('woods2', [shadeRGB(hex(A.wall), -0.5), shadeRGB(hex(A.trim), -0.3), shadeRGB(hex(A.trim), 0.2)], A.wall + 'w2');
      tileX(ctx, w1, -camx * 0.25, H - 256 + 40 - camy * 0.1, W, H); tileX(ctx, w2, -camx * 0.45, H - 256 + 60 - camy * 0.15, W, H);
    } else {
      const sil = recolour('silhouette', [shadeRGB(hex(A.sky[0]), -0.5), shadeRGB(hex(A.wall), -0.2), shadeRGB(hex(A.trim), 0.1)], A.wall + 's');
      tileX(ctx, sil, -camx * 0.25, H - 176 + 20 - camy * 0.1, W, H);
      if (outside) { const gr = recolour('graves', [shadeRGB(hex(A.sky[0]), -0.6), shadeRGB(hex(A.wall), -0.3), shadeRGB(hex(A.trim), -0.1)], A.wall + 'g'); tileX(ctx, gr, -camx * 0.4, H - 123 + 6 - camy * 0.2, W, H); }
    }
    return true;
  }
  const name = st.back === 'cave' ? 'cavewalls' : st.back === 'church' ? 'church' : 'interior';
  const img = recolour(name, palBack(A), A.wall + A.trim);
  if (!img) return false;
  if (st.back === 'cave') { const bg = recolour('cavebg', palBack(A).map((c) => shadeRGB(c, -0.15)), A.wall + 'cb'); ctx.fillStyle = A.sky[0]; ctx.fillRect(0, 0, W, H); for (let y = ((-camy * 0.3) % 288) - 288; y < H; y += 288) tileX(ctx, bg, -camx * 0.2, y, W, H); }
  const ih = img.height, py = 0.5;
  for (let y = ((-camy * py) % ih + ih) % ih - ih; y < H; y += ih) tileX(ctx, img, -camx * py, y, W, H);
  return true;
}
