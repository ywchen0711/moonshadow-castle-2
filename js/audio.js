// The soundtrack (recorded tracks, crossfaded) and synthesized sound effects (WebAudio).
let ac = null, master = null, musicGain = null, sfxGain = null, enabled = true, cur = null, timer = null, step = 0, nextT = 0;
try { enabled = localStorage.getItem('msc2_sound') !== '0'; } catch (e) { /* ignore */ }
export const soundOn = () => enabled;
export function setSound(on) {
  enabled = on; try { localStorage.setItem('msc2_sound', on ? '1' : '0'); } catch (e) { /* ignore */ }
  if (master) master.gain.value = on ? 0.8 : 0;
  if (deck) { if (on) resumeMusic(); else deck.pause(); }
}
export function unlock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = enabled ? 0.8 : 0; master.connect(ac.destination);
    musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
    sfxGain = ac.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
  }
  if (ac.state === 'suspended') ac.resume();
  resumeMusic();
}
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
function tone(dest, type, f, t, dur, vol, f2, attack = 0.005) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise(dest, t, dur, vol, freq = 1200, q = 1, type = 'bandpass') {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
}

// ---- the soundtrack: recorded tracks from assets/music (see assets/music/CREDITS.md), crossfaded; one per slot
const TRACKS = {"title": "title.ogg", "prologue": "prologue.mp3", "ending": "ending.ogg", "true_ending": "true_ending.ogg", "game_over": "game_over.mp3", "boss": "boss.ogg", "boss2": "boss2.mp3", "final_boss": "final_boss.ogg", "save_room": "save_room.ogg", "shop": "shop.ogg", "courtyard": "courtyard.ogg", "great_hall": "great_hall.ogg", "crypt": "crypt.mp3", "library": "library.ogg", "clock_tower": "clock_tower.ogg", "chapel": "chapel.ogg", "garden": "garden.ogg", "armory": "armory.ogg", "laboratory": "laboratory.ogg", "mines": "mines.ogg", "gallery": "gallery.mp3", "aqueduct": "aqueduct.ogg", "ice_vault": "ice_vault.ogg", "forge": "forge.mp3", "belfry": "belfry.ogg", "theater": "theater.ogg", "catacomb_depths": "catacomb_depths.ogg", "throne": "throne.mp3"};
const ONCE = new Set(["true_ending", "game_over", "theater"]);   // tracks with a real ending play once
let deck = null, want = null;
const MUSIC_VOL = 0.55;
function fade(a, to, ms, done) {
  const from = a.volume, t0 = performance.now();
  const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1) requestAnimationFrame(step); else if (done) done(); };
  requestAnimationFrame(step);
}
export function music(id) {
  if (typeof Audio === 'undefined' || !TRACKS[id]) return;
  if (cur === id) { if (deck && deck.paused && enabled) deck.play().catch(() => {}); return; }
  cur = id; want = id;
  const old = deck;
  if (old) fade(old, 0, 900, () => { old.pause(); });
  const a = new Audio('assets/music/' + TRACKS[id]);
  a.loop = !ONCE.has(id); a.volume = 0; a.preload = 'auto';
  deck = a; if (typeof window !== 'undefined') window.__music = a;
  if (enabled) a.play().then(() => fade(a, MUSIC_VOL, 1200)).catch(() => { /* waits for a tap: unlock() starts it */ });
}
export const currentMusic = () => cur;
export function stopMusic() { cur = null; want = null; if (deck) { const d = deck; fade(d, 0, 700, () => d.pause()); } }
function resumeMusic() { if (deck && enabled && cur && deck.paused) deck.play().then(() => fade(deck, MUSIC_VOL, 600)).catch(() => {}); }

// ------------------------------------------------------------------ effects
export function sfx(id) {
  if (!ac || !enabled) return;
  const t = ac.currentTime, g = sfxGain;
  switch (id) {
    case 'swing': noise(g, t, 0.09, 0.5, 2600, 0.6); break;
    case 'block': tone(g, 'square', 1600, t, 0.07, 0.15, 900); noise(g, t, 0.05, 0.3, 4000, 1); break;
    case 'hit': tone(g, 'square', 300, t, 0.08, 0.25, 90); noise(g, t, 0.06, 0.4, 900); break;
    case 'hitboss': tone(g, 'square', 180, t, 0.12, 0.3, 60); noise(g, t, 0.08, 0.5, 600); break;
    case 'die': noise(g, t, 0.35, 0.6, 500, 0.5); tone(g, 'sawtooth', 200, t, 0.3, 0.15, 40); break;
    case 'bossdie': for (let i = 0; i < 6; i++) { noise(g, t + i * 0.15, 0.5, 0.7, 300 + i * 80, 0.5); } tone(g, 'sawtooth', 120, t, 1.6, 0.25, 30); break;
    case 'jump': tone(g, 'square', 220, t, 0.1, 0.12, 440); break;
    case 'djump': tone(g, 'triangle', 500, t, 0.15, 0.2, 1100); break;
    case 'land': noise(g, t, 0.05, 0.25, 300, 0.7); break;
    case 'hurt': tone(g, 'sawtooth', 300, t, 0.25, 0.25, 80); break;
    case 'dead': tone(g, 'triangle', 440, t, 1.2, 0.3, 55); break;
    case 'heart': tone(g, 'square', 880, t, 0.06, 0.15); tone(g, 'square', 1320, t + 0.05, 0.08, 0.15); break;
    case 'coin': tone(g, 'square', 1200, t, 0.05, 0.12); tone(g, 'square', 1800, t + 0.05, 0.1, 0.12); break;
    case 'item': [0, 4, 7, 12].forEach((n, i) => tone(g, 'triangle', hz(72 + n), t + i * 0.07, 0.2, 0.25)); break;
    case 'relic': [0, 3, 7, 12, 15, 19, 24].forEach((n, i) => tone(g, 'triangle', hz(64 + n), t + i * 0.09, 0.5, 0.25)); break;
    case 'level': [0, 4, 7, 12, 16].forEach((n, i) => tone(g, 'square', hz(76 + n), t + i * 0.06, 0.18, 0.12)); break;
    case 'save': [0, 7, 12, 19].forEach((n, i) => tone(g, 'sine', hz(67 + n), t + i * 0.12, 0.6, 0.25)); break;
    case 'heal': tone(g, 'sine', 600, t, 0.4, 0.25, 1200); break;
    case 'buy': tone(g, 'square', 1000, t, 0.06, 0.12); tone(g, 'square', 1500, t + 0.06, 0.12, 0.12); break;
    case 'candle': noise(g, t, 0.12, 0.35, 3000, 1); tone(g, 'triangle', 1400, t, 0.08, 0.1, 700); break;
    case 'crumble': noise(g, t, 0.6, 0.6, 250, 0.5); break;
    case 'sub': tone(g, 'triangle', 700, t, 0.08, 0.18, 1200); break;
    case 'burn': noise(g, t, 0.6, 0.3, 1500, 0.4); break;
    case 'fire': noise(g, t, 0.25, 0.4, 800, 0.8); tone(g, 'sawtooth', 160, t, 0.2, 0.1, 80); break;
    case 'magic': tone(g, 'sine', 900, t, 0.3, 0.2, 300); tone(g, 'sine', 1350, t, 0.3, 0.12, 450); break;
    case 'thunder': noise(g, t, 0.5, 0.7, 400, 0.4); break;
    case 'slam': noise(g, t, 0.4, 0.8, 120, 0.6, 'lowpass'); tone(g, 'sine', 90, t, 0.4, 0.4, 30); break;
    case 'throw': noise(g, t, 0.1, 0.3, 1800, 1); break;
    case 'squeak': tone(g, 'square', 2200, t, 0.06, 0.06, 1500); break;
    case 'flap': noise(g, t, 0.12, 0.25, 900, 1.5); break;
    case 'gear': tone(g, 'square', 300, t, 0.2, 0.12, 900); break;
    case 'roar': tone(g, 'sawtooth', 120, t, 1, 0.3, 50); noise(g, t, 1, 0.4, 300, 0.4); break;
    case 'dash': noise(g, t, 0.12, 0.3, 1600, 0.8); break;
    case 'slide': noise(g, t, 0.25, 0.3, 700, 0.6); break;
    case 'bat': tone(g, 'sine', 400, t, 0.3, 0.2, 1200); break;
    case 'no': tone(g, 'square', 160, t, 0.12, 0.12); break;
    case 'menu': tone(g, 'square', 900, t, 0.04, 0.08); break;
    case 'door': noise(g, t, 0.5, 0.6, 200, 0.5, 'lowpass'); tone(g, 'square', 80, t, 0.4, 0.15); break;
  }
}
