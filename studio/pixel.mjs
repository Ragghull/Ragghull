// Draws the looping pixel-art GIFs (day for light theme, night for dark). node studio/pixel.mjs
import { writeFileSync } from 'node:fs';
const W = 168, H = 66, S = 5, FR = 24;
const SCENES = {
  dark: { skyA: '#141a38', skyB: '#2a2f5e', skyC: '#5a4478', orb: '#f7ecc3', hillA: '#1f2447', hillB: '#151936', lit: '#ffb627', frame: '#3a2c33', desk: '#6d4632', deskHi: '#8d5d42', cloud: '#3a3f73' },
  light: { skyA: '#7cc6ea', skyB: '#a9dcf0', skyC: '#fbe3bd', orb: '#ffd35c', hillA: '#6fae93', hillB: '#3f8573', lit: '#e8f5ee', frame: '#f4ead8', desk: '#b9784f', deskHi: '#d69a6d', cloud: '#ffffff' },
};
const FIX = { ink: '#14151f', hair: '#231a1c', hairHi: '#3b2c2e', skin: '#a86f4a', skinLo: '#8c5a3b', shirt: '#0f9484', shirtLo: '#0a6f64', phone: '#ff7a59', phoneLo: '#c9502f', white: '#f3efe6', key: '#cfc8b8', gold: '#ffb627', jade: '#2dd4b0', screen: '#101828', cat: '#d98b45', catLo: '#a9622a', steel: '#4b5263' };

function scene(p) {
  const colors = { ...p, ...FIX }, names = Object.keys(colors), id = Object.fromEntries(names.map((n, i) => [n, i]));
  const night = p === SCENES.dark, frames = [];
  for (let k = 0; k < FR; k++) {
    const px = new Uint8Array(W * H);
    const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = id[c]; };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c); };
    const oval = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 <= 1) dot(cx + x, cy + y, c); };
    const wave = (n, off = 0) => Math.sin(((k * n) / FR) * 2 * Math.PI + off);
    // sky with dithered bands
    for (let y = 0; y < 50; y++) for (let x = 0; x < W; x++) {
      const v = y + ((x + y) % 2 ? 2 : -2);
      dot(x, y, v < 15 ? 'skyA' : v < 29 ? 'skyB' : 'skyC');
    }
    const planet = () => { oval(134, 15, 7, 7, 'orb'); box(129, 12, 11, 1, 'phone'); box(128, 18, 13, 1, 'phone'); for (let a = 0; a < 80; a++) { const th = (a / 80) * 6.283, X = Math.cos(th) * 14, Y = Math.sin(th) * 3 - X * 0.22; if (Math.sin(th) > 0 || Math.abs(X) > 7) dot(134 + X, 15 + Y, 'gold'); } };
    if (night) {
      [[12, 8], [31, 14], [48, 6], [60, 17], [74, 9], [101, 7], [113, 15], [150, 20], [160, 9], [24, 21], [92, 4]].forEach(([x, y], i) => { if ((k + i * 5) % 24 > 4) dot(x, y, 'orb'); });
      planet();
      if (k >= 6 && k < 13) for (let i = 0; i < 7; i++) dot(40 + (k - 6) * 7 - i, 5 + (k - 6) * 2 - i * 0.3, i < 3 ? 'white' : 'cloud');
    } else {
      planet();
      for (const [x, y, o] of [[34, 11, 0], [108, 17, 2], [66, 7, 4]]) { const s = Math.round(wave(1, o) * 3); box(x + s, y, 18, 3, 'cloud'); box(x + 4 + s, y - 2, 9, 2, 'cloud'); }
    }
    // hills
    for (let x = 0; x < W; x++) {
      const a = 33 - 7 * Math.sin(x / 19) - 3 * Math.sin(x / 7 + 1), b = 40 - 4 * Math.sin(x / 13 + 2) - 2 * Math.sin(x / 5);
      for (let y = Math.round(a); y < 50; y++) dot(x, y, 'hillA');
      for (let y = Math.round(b); y < 50; y++) dot(x, y, 'hillB');
    }
    for (let i = 0; i < 26; i++) { const x = (i * 37) % W, y = 43 + ((i * 5) % 5); if ((k + i * 7) % 24 > 2) dot(x, y, 'lit'); }
    // leaves drifting past the window
    for (const [x, o, c] of [[10, 0, 'gold'], [30, 13, 'phone'], [52, 6, 'cat'], [70, 18, 'gold'], [104, 3, 'phone'], [118, 15, 'gold'], [150, 9, 'cat'], [162, 20, 'phone']]) {
      const q = (k + o) % 24, y = q * 2.2 - 2, lx = x + Math.round(Math.sin(q / 3.8) * 4) - Math.round(q / 4);
      if (q % 6 < 3) { box(lx, y, 3, 2, c); dot(lx + 3, y - 1, c); dot(lx - 1, y + 2, 'catLo'); } else { box(lx, y, 2, 3, c); dot(lx + 1, y - 1, c); dot(lx, y + 3, 'catLo'); }
    }
    // window frame and desk
    box(0, 0, W, 2, 'frame'); box(0, 0, 2, 50, 'frame'); box(W - 2, 0, 2, 50, 'frame'); box(55, 0, 2, 50, 'frame'); box(111, 0, 2, 50, 'frame');
    box(0, 50, W, 16, 'desk'); box(0, 50, W, 2, 'deskHi');
    // monitor with scrolling code
    box(12, 22, 36, 25, 'ink'); box(14, 24, 32, 20, 'screen'); box(27, 47, 6, 3, 'steel'); box(22, 50, 16, 1, 'ink');
    const code = [[0, 9, 14], [2, 6, 18], [4, 12, 5], [4, 5, 13], [2, 10, 8], [0, 7, 0], [0, 12, 10], [2, 4, 16]];
    for (let r = 0; r < 6; r++) {
      const [ind, a, bb] = code[(r + Math.floor(k / 3)) % 8], y = 26 + r * 3;
      box(16 + ind, y, a, 1, r % 2 ? 'jade' : 'gold'); if (bb) box(17 + ind + a, y, Math.min(bb, 27 - ind - a), 1, 'steel');
    }
    if (k % 6 < 3) box(16, 42, 3, 1, 'white');
    // cat on the desk
    const tail = Math.round(wave(2) * 2);
    oval(138, 45, 7, 6, 'cat'); oval(132, 37, 5, 4, 'cat');
    dot(128, 32, 'cat'); dot(128, 33, 'cat'); dot(129, 33, 'cat'); dot(136, 32, 'cat'); dot(136, 33, 'cat'); dot(135, 33, 'cat');
    if (k > 3 && k < 7) { dot(130, 37, 'catLo'); dot(134, 37, 'catLo'); } else { box(130, 36, 1, 2, 'ink'); box(134, 36, 1, 2, 'ink'); }
    dot(132, 39, 'phone'); box(137, 41, 1, 4, 'catLo'); box(140, 40, 1, 5, 'catLo'); box(143, 42, 1, 4, 'catLo');
    box(131, 48, 3, 3, 'cat'); box(136, 49, 3, 2, 'cat');
    for (let i = 0; i < 10; i++) dot(145 + i * 0.7, 48 - i + Math.round((i / 9) * tail), 'cat'), dot(146 + i * 0.7, 48 - i + Math.round((i / 9) * tail), 'catLo');
    // synth
    box(56, 47, 58, 9, 'ink'); box(57, 48, 56, 1, 'phone');
    for (let i = 0; i < 28; i++) {
      const hot = [3, 9, 6, 11, 4, 8][Math.floor(k / 4)] === i || [24, 18, 21, 16, 23, 19][Math.floor(((k + 2) % 24) / 4)] === i;
      box(57 + i * 2, 50, 2, 5, hot ? (i < 14 ? 'gold' : 'jade') : i % 2 ? 'white' : 'key'); if (![2, 6].includes(i % 7) && !hot) dot(58 + i * 2, 50, 'ink');
    }
    // player from behind, nodding on the beat
    const nod = k % 6 < 3 ? 1 : 0, la = Math.floor(k / 4) % 2, ra = Math.floor(((k + 2) % 24) / 4) % 2;
    for (let i = 0; i < 9; i++) { box(75 - i + 0, 45 + i * 0.9 + 0, 4, 4, 'shirt'); box(91 + i, 45 + i * 0.9, 4, 4, 'shirt'); }
    box(65, 50 + la, 5, 3, 'skin'); box(64, 52 + la, 3, 2, 'skinLo'); box(101, 50 + ra, 5, 3, 'skin'); box(104, 52 + ra, 3, 2, 'skinLo');
    oval(85, 57, 13, 13, 'shirt'); box(72, 57, 27, 9, 'shirt'); box(74, 60, 1, 6, 'shirtLo'); box(96, 60, 1, 6, 'shirtLo'); box(81, 46, 9, 2, 'shirtLo');
    box(82, 40 + nod, 7, 6 - nod, 'skinLo');
    oval(85, 32 + nod, 9, 10, 'hair'); box(80, 24 + nod, 6, 1, 'hairHi'); box(78, 26 + nod, 3, 1, 'hairHi'); dot(84, 21 + nod, 'hair'); dot(87, 21 + nod, 'hair');
    for (let a = 0; a <= 40; a++) { const th = Math.PI + (a / 40) * Math.PI; dot(85 + Math.cos(th) * 11, 32 + nod + Math.sin(th) * 12, 'phoneLo'); dot(85 + Math.cos(th) * 10.4, 32 + nod + Math.sin(th) * 11.4, 'phone'); }
    box(73, 30 + nod, 4, 8, 'phone'); box(73, 30 + nod, 1, 8, 'phoneLo'); box(94, 30 + nod, 4, 8, 'phone'); box(97, 30 + nod, 1, 8, 'phoneLo');
    frames.push(px);
  }
  return { colors: names.map((n) => colors[n]), frames };
}

function lzw(px, min) {
  const clear = 1 << min, out = []; let size = min + 1, next = clear + 2, dict = new Map(), acc = 0, bits = 0;
  const put = (c) => { acc |= c << bits; bits += size; while (bits >= 8) { out.push(acc & 255); acc >>>= 8; bits -= 8; } };
  put(clear); let cur = px[0];
  for (let i = 1; i < px.length; i++) {
    const k = (cur << 8) | px[i], hit = dict.get(k);
    if (hit !== undefined) { cur = hit; continue; }
    put(cur);
    if (next < 4096) { if (next === 1 << size) size++; dict.set(k, next++); }
    else { put(clear); dict = new Map(); size = min + 1; next = clear + 2; }
    cur = px[i];
  }
  put(cur); put(clear + 1); if (bits) out.push(acc & 255);
  return out;
}
function gif({ colors, frames }) {
  const bits = 5, CLEAR = 31, w = W * S, h = H * S, le = (n) => [n & 255, n >> 8], out = [...Buffer.from('GIF89a'), ...le(w), ...le(h), 0xf0 | (bits - 1), 0, 0];
  if (colors.length > 31) throw new Error('Palette too large');
  for (let i = 0; i < 32; i++) { const c = parseInt((colors[i] || '#000000').slice(1), 16); out.push(c >> 16, (c >> 8) & 255, c & 255); }
  out.push(0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0);
  frames.forEach((fr, n) => {
    const big = new Uint8Array(w * h), prev = frames[n - 1];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = Math.floor(y / S) * W + Math.floor(x / S); big[y * w + x] = prev && prev[i] === fr[i] ? CLEAR : fr[i]; }
    out.push(0x21, 0xf9, 4, 0x05, ...le(11), CLEAR, 0, 0x2c, 0, 0, 0, 0, ...le(w), ...le(h), 0, bits);
    const data = lzw(big, bits);
    for (let i = 0; i < data.length; i += 255) { const part = data.slice(i, i + 255); out.push(part.length); for (const v of part) out.push(v); }
    out.push(0);
  });
  out.push(0x3b);
  return Buffer.from(out);
}
for (const [name, p] of Object.entries(SCENES)) { const g = gif(scene(p)); writeFileSync(`assets/session-${name}.gif`, g); console.log(name, Math.round(g.length / 1024) + ' KB'); }
