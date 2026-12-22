// Draws every SVG in assets/. No dependencies: node studio/render.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const THEMES = {
  dark:  { ink: '#e6edf3', soft: '#9aa6b2', line: '#4b5563', faint: '#8b949e', gold: '#ffb627', jade: '#2dd4b0', coral: '#ff7a59',
           white: '#ece8df', whiteEdge: '#6b7280', black: '#2b313b', blackEdge: '#6b7280', onGold: '#241700', panel: '#8b949e14' },
  light: { ink: '#1f2328', soft: '#57606a', line: '#c4ccd4', faint: '#8c959f', gold: '#f29a0c', jade: '#0f9484', coral: '#e2502e',
           white: '#ffffff', whiteEdge: '#3b434c', black: '#1f2328', blackEdge: '#1f2328', onGold: '#241700', panel: '#8c959f12' },
};
const SANS = `ui-sans-serif,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;
const f = (n) => Number(n.toFixed(2));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Type is drawn as outlines, since GitHub blocks web fonts inside images.
const TYPE = JSON.parse(readFileSync('studio/type.json', 'utf8'));
let used = new Map();
const layout = (str, face) => {
  const { g, k } = TYPE[face]; let x = 0; const out = [], cs = [...str].map((c) => (g[c] ? c : '-'));
  cs.forEach((c, i) => { x += k[(cs[i - 1] || '') + c] || 0; if (g[c][1]) out.push([c, x]); x += g[c][0]; });
  return { out, w: x };
};
const width = (str, size, face = 'R') => (layout(str, face).w * size) / 1000;
function txt(str, x, y, size, fill, face = 'R', anchor = 0, attrs = '') {
  const { out, w } = layout(str, face), s = size / 1000;
  const uses = out.map(([c, gx]) => { const id = face + c.codePointAt(0).toString(36); used.set(id, TYPE[face].g[c][1]); return `<use href="#${id}" x="${gx}"/>`; }).join('');
  return `<g ${attrs}${fill ? ` fill="${fill}"` : ''}><g transform="translate(${f(x - w * s * anchor)} ${y}) scale(${s} ${-s})">${uses}</g></g>`;
}
const defs = () => { const d = [...used].map(([id, p]) => `<path id="${id}" d="${p}"/>`).join(''); used = new Map(); return d ? `<defs>${d}</defs>` : ''; };
const svg = (w, h, title, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${esc(title)}</title><style>text{font-family:${SANS}}.m{font-family:${MONO}}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.move{display:none}}@media not (prefers-reduced-motion:reduce){.still{display:none}}</style>${defs()}${body}</svg>\n`;

/* ---------- Cover: a portal on a hill, autumn blowing out of it ---------- */
const COVER = {
  dark:  { bands: ['#0b1124', '#121a37', '#1e264f', '#3a2c5c', '#6e3757', '#b0523f'], back: '#2a1f45', front: '#070b19', rim: '#ffc24d', deep: '#08262f', swirl: '#2dd4b0', planet: '#ff7a59', cream: '#f6ead0', soft: '#b9b2c9' },
  light: { bands: ['#f6e8cc', '#f4d9ab', '#f0c283', '#e9a15c', '#dd7a45', '#c4532f'], back: '#8f3d2c', front: '#15303a', rim: '#fff0c9', deep: '#0c3f49', swirl: '#5fe0c3', planet: '#ffb347', cream: '#fbf0d9', soft: '#b5c4c4' },
};
const LEAVES = [
  ['M0-11C3-8 4-6 4-4 7-7 10-6 11-5 9-3 8-1 7 0 9 1 10 3 10 5 7 5 4 5 1 4L0 11-1 4C-4 5-7 5-10 5-10 3-9 1-7 0-8-1-9-3-11-5-10-6-7-7-4-4-4-6-3-8 0-11Z', ''],
  ['M0-12C8-6 8 4 0 10-8 4-8-6 0-12Z', 'M0-9V14M0-3L4-6M0-3L-4-6M0 3L4 0M0 3L-4 0'],
  ['M0 3C-5 2-11-1-12-7-7-10-2-9 0-5 2-9 7-10 12-7 11-1 5 2 0 3Z', 'M0 2V12'],
];
const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
function hero(t, name) {
  const c = COVER[name], rnd = random(77), CX = 420, CY = 180, H = 506, LC = ['#e8862e', '#d4502b', '#f2b134', '#a8432a', '#e8a33d'];
  const leaf = (k, col, sc = 1) => `<g transform="scale(${sc})"><path d="${LEAVES[k][0]}" fill="${col}"/>${LEAVES[k][1] ? `<path d="${LEAVES[k][1]}" stroke="#5b2413" stroke-opacity=".55" stroke-width="1" fill="none"/>` : ''}</g>`;
  let css = `@keyframes f{0%{transform:translate(${CX}px,${CY}px) scale(.05);opacity:0;animation-timing-function:cubic-bezier(.1,.6,.4,1)}8%{opacity:1}40%{transform:translate(var(--a),var(--b)) scale(.95);animation-timing-function:cubic-bezier(.5,0,.8,.7)}70%{transform:translate(var(--c),var(--d)) scale(1.1);animation-timing-function:linear}96%{opacity:1}100%{transform:translate(var(--e),530px) scale(1.2);opacity:0}}.f{animation:f 14s infinite}` +
    `@keyframes u{0%{transform:rotate(0) scaleX(1)}25%{transform:rotate(70deg) scaleX(.25)}50%{transform:rotate(150deg) scaleX(-.9)}75%{transform:rotate(250deg) scaleX(.3)}100%{transform:rotate(360deg) scaleX(1)}}.u{animation:u 5s linear infinite}` +
    `@keyframes o{to{transform:rotate(360deg)}}.o{transform-origin:${CX}px ${CY}px;animation:o 40s linear infinite}.o2{animation-duration:26s;animation-direction:reverse}.o3{animation-duration:18s}` +
    `@keyframes z{50%{transform:scale(1.035)}}.z{transform-origin:${CX}px ${CY}px;animation:z 7s ease-in-out infinite}@keyframes tw{50%{opacity:.15}}.tw{animation:tw 3s ease-in-out infinite}@keyframes s{50%{transform:rotate(-9deg) scaleX(1.12)}}.s{transform-origin:413px 246px;animation:s 1.7s ease-in-out infinite}@keyframes c{50%{transform:rotate(16deg)}}.c{transform-origin:438px 286px;animation:c 2.6s ease-in-out infinite}`;
  let b = `<rect width="840" height="${H}" fill="${c.bands[0]}"/>`;
  [430, 345, 270, 205, 158].forEach((R, i) => { b += `<circle class="z" style="animation-delay:${f(-i * 0.7)}s" cx="${CX}" cy="${CY}" r="${R}" fill="${c.bands[i + 1]}"/>`; });
  // engraved hatching, like an old printed plate
  let hatch = ''; for (let y = 6; y < 320; y += 6) hatch += `M0 ${y}h840`;
  b += `<path d="${hatch}" stroke="${c.front}" stroke-width=".8" opacity=".13"/>`;
  if (name === 'dark') for (let i = 0; i < 46; i++) { const x = rnd() * 840, y = rnd() * 250; if (Math.hypot(x - CX, y - CY) > 215) b += `<circle ${i % 3 ? '' : `class="tw" style="animation-delay:-${f(rnd() * 3)}s" `}cx="${f(x)}" cy="${f(y)}" r="${f(0.7 + rnd() * 1.2)}" fill="${c.cream}"/>`; }
  // the portal
  b += `<circle cx="${CX}" cy="${CY}" r="118" fill="${c.deep}" stroke="${c.rim}" stroke-width="5"/><clipPath id="p"><circle cx="${CX}" cy="${CY}" r="115"/></clipPath><g clip-path="url(#p)">`;
  for (let i = 0; i < 40; i++) b += `<circle cx="${f(CX - 115 + rnd() * 230)}" cy="${f(CY - 115 + rnd() * 230)}" r="${f(0.6 + rnd() * 1.3)}" fill="${c.cream}" opacity=".8"/>`;
  let arms = ''; for (let a = 0; a < 5; a++) { let d = ''; for (let k = 0; k <= 26; k++) { const R = 26 + k * 3.7, th = a * 1.2566 + k * 0.105; d += (k ? 'L' : 'M') + f(CX + Math.cos(th) * R) + ' ' + f(CY + Math.sin(th) * R); } arms += `<path d="${d}" fill="none" stroke="${c.swirl}" stroke-width="${2 + (a % 2) * 2}" stroke-linecap="round" stroke-dasharray="${40 + a * 9} 14" opacity="${0.4 + (a % 3) * 0.2}"/>`; }
  b += `<g class="o o3">${arms}</g><g transform="rotate(-18 ${CX} 160)"><circle cx="${CX}" cy="160" r="27" fill="${c.planet}"/><path d="M394 154h52M396 168h48" stroke="${c.deep}" stroke-width="3" opacity=".35"/><path d="M394 156a48 11 0 1 0 52 0" fill="none" stroke="${c.cream}" stroke-width="3.5"/></g></g>`;
  b += `<circle class="o" cx="${CX}" cy="${CY}" r="130" fill="none" stroke="${c.rim}" stroke-width="7" stroke-dasharray="2 9.35"/><circle class="o o2" cx="${CX}" cy="${CY}" r="141" fill="none" stroke="${c.rim}" stroke-width="2" stroke-dasharray="66 22.6" opacity=".85"/>`;
  // hills and bare trees
  b += `<path d="M0 262C120 232 210 288 330 282S560 236 690 262 800 250 840 240V${H}H0Z" fill="${c.back}"/>`;
  let tree = '', perched = '';
  const grow = (x, y, a, len, w) => {
    const X = x + Math.cos(a) * len, Y = y + Math.sin(a) * len, bend = (rnd() - 0.5) * len * 0.3;
    tree += `<path d="M${f(x)} ${f(y)}Q${f((x + X) / 2 + bend)} ${f((y + Y) / 2)} ${f(X)} ${f(Y)}" stroke-width="${f(w)}"/>`;
    if (w < 1.3) { if (rnd() < 0.5) perched += `<g transform="translate(${f(X)} ${f(Y)}) rotate(${Math.floor(rnd() * 360)})">${leaf(Math.floor(rnd() * 3), LC[Math.floor(rnd() * 5)], 0.55)}</g>`; return; }
    for (let k = 0; k < (w > 5 ? 3 : 2); k++) grow(X, Y, a + (k - (w > 5 ? 1 : 0.5)) * 0.72 + (rnd() - 0.5) * 0.35, len * (0.7 + rnd() * 0.16), w * 0.62);
  };
  grow(88, 330, -1.5, 82, 12); grow(762, 330, -1.68, 74, 11);
  b += `<g fill="none" stroke="${c.front}" stroke-linecap="round">${tree}</g>${perched}`;
  b += `<path d="M0 306C140 290 260 316 420 291S700 312 840 296V${H}H0Z" fill="${c.front}"/>`;
  // the traveller and the cat
  b += `<g fill="${c.front}"><g class="s"><path d="M413 246C403 243 397 250 385 245 390 252 400 255 413 251Z" fill="${c.planet}"/></g><circle cx="414" cy="238" r="6"/><path d="M403 235h22l-1 2h-20zM408 235c0-7 12-7 12 0zM405 246Q414 240 423 246L427 276 431 288 419 287V296H415L414 280 412 296H408V287L399 288 402 276Z"/><ellipse cx="447" cy="286" rx="8" ry="6"/><circle cx="455" cy="279" r="4.8"/><path d="M451 277l0-6 4 3zM459 277l1-6-5 3zM442 288h3v6h-3zM450 288h3v5h-3z"/><path class="c" d="M440 286C432 284 434 274 430 271" fill="none" stroke="${c.front}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  // title page
  b += txt('The collected works of', CX, 331, 25, c.soft, 'I', 0.5);
  const size = 170, track = 13, W = [...'RAGHUL'].reduce((a, ch) => a + width(ch, size) + track, -track);
  let x = CX - W / 2; const tops = [];
  [...'RAGHUL'].forEach((ch, i) => { tops.push(x); b += txt(ch, x, 456, size, i < 3 ? c.rim === '#fff0c9' ? '#ffb83d' : c.rim : c.cream); x += width(ch, size) + track; });
  b += txt('LLM apps, data products & other machines', CX, 489, 23, c.soft, 'I', 0.5);
  b += `<path d="M${CX - 330} 482h95M${CX + 235} 482h95M${CX - 250} 323h105M${CX + 145} 323h105" stroke="${c.soft}" opacity=".5"/>`;
  [[tops[0] + 30, 341, 0, 20], [tops[3] + 122, 341, 2, -25], [tops[5] + 78, 446, 0, 70], [tops[1] + 6, 458, 1, 80], [tops[4] + 30, 341, 1, -60]].forEach(([lx, ly, k, a], i) => { b += `<g transform="translate(${f(lx)} ${ly}) rotate(${a})">${leaf(k, LC[i], 0.95)}</g>`; });
  for (let i = 0; i < 34; i++) {
    const a = rnd() * 6.283, R = 150 + rnd() * 230, ax = CX + Math.cos(a) * R, by = CY + Math.sin(a) * R * 0.5 - 25, cx = ax + (rnd() - 0.3) * 130, dy = by + 90 + rnd() * 60;
    b += `<g class="f move" style="--a:${f(ax)}px;--b:${f(by)}px;--c:${f(cx)}px;--d:${f(dy)}px;--e:${f(cx + (rnd() - 0.6) * 160)}px;animation-delay:-${f((i / 34) * 14)}s"><g class="u" style="animation-duration:${f(3 + rnd() * 4)}s">${leaf(i % 3, LC[Math.floor(rnd() * 5)], f(0.7 + rnd() * 0.5))}</g></g>`;
  }
  return svg(840, H, 'RAGHUL, on the cover of a vintage science fiction novel: a traveller and a cat stand before a glowing portal as autumn leaves blow out of it', css, `<clipPath id="card"><rect width="840" height="${H}" rx="16"/></clipPath><g clip-path="url(#card)">${b}</g>`);
}

/* ---------- Headings ---------- */
function intro(t) {
  const size = 43, parts = [["Hey, I’m Raghul. ", 'S', t.ink], ['Yes, the ', 'I', t.ink], ['RAG', 'S', t.gold], [' is in the name.', 'I', t.ink]];
  let x = (840 - parts.reduce((s, [p, fc]) => s + width(p, size, fc), 0)) / 2, b = '';
  for (const [p, fc, c] of parts) { b += txt(p, x, 44, size, c, fc); x += width(p, size, fc); }
  return svg(840, 60, 'Hey, I’m Raghul. Yes, the RAG is in the name.', '', b);
}
function heading(t, num, str) {
  const x = width(num, 34, 'I') + 14; // chapter numeral, then title
  return svg(Math.ceil(x + width(str, 36, 'S')) + 4, 46, str, '', txt(num, 1, 34, 34, t.gold, 'I') + txt(str, x, 34, 36, t.ink, 'S'));
}

/* ---------- The Mind Reader: a banner and three opening moves. The game itself is docs/. ---------- */
const PICKS = {
  rock: '<path d="M12 40 18 18 36 9 54 22 57 42 42 56 21 54Z" fill="#ff7a59"/><path d="M18 18 30 27 36 9M30 27 27 42 12 40M27 42 42 56M30 27 48 34 57 42M48 34 54 22" fill="none" stroke="#7d2c17" stroke-width="2.5" stroke-linejoin="round" opacity=".6"/>',
  paper: '<path d="M15 7h26l11 11v39H15Z" fill="#f6ead0" stroke="#8a7a58" stroke-width="2.5" stroke-linejoin="round"/><path d="M41 7v11h11" fill="#d9c79c" stroke="#8a7a58" stroke-width="2.5" stroke-linejoin="round"/><path d="M23 29h21M23 38h21M23 47h13" stroke="#8a7a58" stroke-width="3" stroke-linecap="round"/>',
  scissors: '<path d="M20 6 38 40M44 6 26 40" stroke="#2dd4b0" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="29" r="3" fill="#07352d"/><g fill="none" stroke="#ffb627" stroke-width="6"><circle cx="20" cy="48" r="8.5"/><circle cx="44" cy="48" r="8.5"/></g>',
};
function mind(t) {
  const tin = '#cbc5b4', rim = '#8f8a7d', T = 9;
  const css = `@keyframes e{0%,18%{transform:none}22%,45%{transform:translateX(9px)}50%,70%{transform:translate(6px,7px)}76%,100%{transform:none}}.e{animation:e ${T}s ease-in-out infinite}@keyframes b{0%,46%,50%,100%{transform:scaleY(0)}48%{transform:scaleY(1)}}.b{transform-origin:0 58px;animation:b 4.5s linear infinite}@keyframes l{50%{opacity:.25}}.l{animation:l 1.5s ease-in-out infinite}@keyframes h{50%{transform:translateY(-4px)}}.h{animation:h 4s ease-in-out infinite}` +
    `@keyframes q{0%{opacity:1}30%{opacity:1}33.3%,100%{opacity:0}}@keyframes q1{0%{opacity:0}3%,30%{opacity:1}33.3%,100%{opacity:0}}.q{opacity:0;animation:q1 ${T}s infinite}`;
  let b = `<rect x="1" y="1" width="826" height="222" rx="14" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`;
  b += `<g transform="translate(24 20)"><g class="h"><path d="M110 34V14" stroke="${rim}" stroke-width="6"/><circle class="l" cx="110" cy="11" r="9" fill="${t.gold}"/><rect x="14" y="78" width="22" height="46" rx="8" fill="${rim}"/><rect x="184" y="78" width="22" height="46" rx="8" fill="${rim}"/><rect x="30" y="34" width="160" height="132" rx="28" fill="${tin}" stroke="${rim}" stroke-width="4"/><circle cx="78" cy="86" r="25" fill="#0c2530" stroke="${rim}" stroke-width="5"/><circle cx="142" cy="86" r="25" fill="#0c2530" stroke="${rim}" stroke-width="5"/><g class="e" fill="#2dd4b0"><circle cx="78" cy="86" r="11"/><circle cx="142" cy="86" r="11"/><g fill="#eafff9"><circle cx="82" cy="82" r="3.5"/><circle cx="146" cy="82" r="3.5"/></g></g><path class="b" d="M53 58h50v56H53zM117 58h50v56h-50z" fill="${tin}"/>` + [74, 90, 106, 122, 138].map((x) => `<rect x="${x}" y="126" width="9" height="22" rx="3" fill="#0c2530"/>`).join('') + '</g></g>';
  b += txt('The Mind Reader', 262, 72, 52, t.ink, 'S') + txt('Rock, paper, scissors against my bot.', 264, 110, 24, t.soft) + txt('It learns your habits, then predicts your next move.', 264, 139, 24, t.soft);
  ['Pick a move. I’ve already locked mine.', 'You’re going to pick rock, aren’t you?', 'Everyone has a pattern. What’s yours?'].forEach((q, i) => { b += txt(q, 264, 190, 27, t.gold, 'I', 0, i ? `class="q move" style="animation-delay:${f(i * T / 3 - (0))}s"` : `class="q" style="animation-name:q;opacity:1"`); });
  return svg(828, 224, 'The Mind Reader: rock, paper, scissors against a bot that learns your habits and predicts your next move', css, b);
}
function pick(t, name, i) {
  const css = `@keyframes w{0%,14%,100%{transform:none}5%{transform:rotate(-9deg) scale(1.1)}10%{transform:rotate(7deg)}}.w{transform-origin:32px 32px;animation:w 6s ease-in-out ${f(i * 0.35 - 6)}s infinite}`;
  return svg(270, 92, `Play ${name}`, css, `<rect x="1.5" y="1.5" width="267" height="89" rx="16" fill="${t.panel}" stroke="${t.gold}" stroke-width="2.5"/><g transform="translate(${i === 2 ? 30 : 46} 14)"><g class="w">${PICKS[name]}</g></g>` + txt(name[0].toUpperCase() + name.slice(1), i === 2 ? 112 : 128, 57, 35, t.ink, 'S'));
}

/* ---------- A year of contributions as signals on a scope ---------- */
function roll(t, days) {
  const T = 18, X0 = 46, Y0 = 72, CW = 14.9, RH = 20, first = new Date(days[0].date + 'T00:00Z').getUTCDay();
  const css = `@keyframes h{to{transform:translateX(${53 * CW}px)}}.h{animation:h ${T}s linear infinite}@keyframes n{0%,7%,100%{fill:var(--c);transform:none}1%{fill:${t.gold};transform:scale(1.35)}}.n{fill:var(--c);transform-box:fill-box;transform-origin:center;animation:n ${T}s ease-out infinite}`;
  let b = '';
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((d, i) => {
    b += txt(d, 0, Y0 + i * RH + 13, 15.5, t.soft) + `<path d="M${X0} ${Y0 + i * RH + 8}h${53 * CW}" stroke="${t.line}" opacity=".5"/>`;
  });
  let month = '', active = 0;
  days.forEach((d, i) => {
    const s = i + first, w = Math.floor(s / 7), r = s % 7, m = d.date.slice(5, 7);
    if (m !== month && r === 0) {
      if (w && w < 52) b += txt(new Date(d.date).toLocaleString('en', { month: 'short', timeZone: 'UTC' }), X0 + w * CW, Y0 + 7 * RH + 18, 15.5, t.soft);
      month = m;
    }
    active += d.count ? 1 : 0;
    if (!d.count) return;
    const h = 6 + d.level * 2.5;
    b += `<rect class="n" style="--c:${t.jade};animation-delay:${f((w / 53) * T)}s" opacity="${f(0.45 + d.level * 0.1375)}" x="${f(X0 + w * CW)}" y="${f(Y0 + r * RH + 8 - h / 2)}" width="${CW - 2}" height="${h}" rx="${f(Math.min(h / 2, 5))}"/>`;
  });
  b += `<path class="h move" d="M${X0} ${Y0 - 8}v${7 * RH + 12}" stroke="${t.coral}" stroke-width="3" stroke-linecap="round"/>`;
  const total = days.reduce((s, d) => s + d.count, 0);
  const stats = [[total, 'contributions'], [active, 'active days']];
  let x = 0;
  for (const [n, l] of stats) {
    b += txt(String(n), x, 36, 40, t.ink, 'S'); x += width(String(n), 40, 'S') + 9;
    b += txt(l, x, 36, 21, t.soft); x += width(l, 21) + 44;
  }
  return svg(840, 238, `The last year on GitHub: ${stats.map((s) => s.join(' ')).join(', ')}`, css, b);
}

/* ---------- Skills on a control panel ---------- */
const PADS = [
  ['Data', ['Python', 'SQL', 'R', 'Pandas', 'NumPy', 'Power BI']],
  ['Models', ['TensorFlow', 'scikit-learn', 'Matplotlib', 'Streamlit', 'FastAPI', 'Flask']],
  ['Apps', ['Flutter', 'Dart', 'React', 'TypeScript', 'Java', 'Express']],
  ['Ship', ['AWS', 'Firebase', 'Vercel', 'Render', 'Jenkins', 'Figma']],
];
function pads(t) {
  const cols = [t.gold, t.jade, t.coral, t.faint], beat = [[0, 6, 3, 10, 13, 8], [4, 12, 7, 15, 9, 2], [2, 5, 14, 8, 11, 0], [8, 1, 12, 6, 15, 10]], T = 4;
  const css = `@keyframes p{0%{opacity:1}14%,100%{opacity:0}}.p{opacity:0;animation:p ${T}s linear infinite both}@keyframes w{0%{fill:#1f2328}14%,100%{fill:${t.ink}}}.w{fill:${t.ink};animation:w ${T}s linear infinite}@keyframes s{0%,6.2%{opacity:1}6.3%,100%{opacity:.22}}.s{opacity:.22;animation:s ${T}s linear infinite}`;
  let b = '';
  for (let i = 0; i < 16; i++) b += `<rect class="s" style="animation-delay:${f((i / 16) * T - T)}s" x="${f(4 + i * 52.3)}" y="4" width="46" height="8" rx="4" fill="${i % 4 ? t.jade : t.gold}"/>`;
  PADS.forEach(([, names], r) => names.forEach((n, c) => {
    const x = 2 + c * 140, y = 28 + r * 74, d = f((beat[r][c] / 16) * T - T); // negative: already mid-beat on load
    b += `<rect x="${x}" y="${y}" width="134" height="66" rx="10" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/><rect class="p" style="animation-delay:${d}s" x="${x}" y="${y}" width="134" height="66" rx="10" fill="${cols[r]}"/>` + txt(n, x + 67, y + 40, 21.5, '', 'S', 0.5, `class="w" style="animation-delay:${d}s"`);
  }));
  return svg(840, 326, 'Control panel of tools. ' + PADS.map(([g, n]) => `${g}: ${n.join(', ')}`).join('. '), css, b);
}

/* ---------- Project cards ---------- */
function card(t, name, line, stack, css, art) {
  return svg(410, 262, `${name}: ${line}`, css,
    `<rect x="1" y="1" width="408" height="260" rx="14" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/><clipPath id="a"><path d="M2 15a13 13 0 0 1 13-13h380a13 13 0 0 1 13 13v147H2z"/></clipPath><g clip-path="url(#a)">${art}</g><path d="M2 162h406" stroke="${t.line}"/>` +
    txt(name, 20, 194, 27, t.ink, 'S') + txt(line, 20, 218, 17.5, t.ink) + txt(stack, 20, 243, 16, t.soft, 'I'));
}
function brosql(t) {
  const css = `@keyframes a{0%,4%{width:0}26%,100%{width:320px}}@keyframes x{0%,34%{transform:scaleX(0)}42%,100%{transform:none}}@keyframes r{0%,46%{opacity:0;transform:translateY(8px)}52%,100%{opacity:1;transform:none}}@keyframes q{0%,66%{width:0}88%,100%{width:350px}}.a{animation:a 9s steps(24) infinite}.x{transform-origin:24px 0;animation:x 9s ease-out infinite}.r{animation:r 9s ease-out infinite}.q{animation:q 9s steps(28) infinite}.a,.x,.r,.q{animation-delay:-5.5s}`;
  return card(t, 'BroSQL', 'Debugs, explains and roasts your SQL.', 'Python · Streamlit · OpenRouter', css,
    `<clipPath id="k1"><rect class="a" x="20" y="20" width="320" height="30"/></clipPath><clipPath id="k2"><rect class="q" x="20" y="112" width="350" height="34"/></clipPath>` +
    `<text class="m" clip-path="url(#k1)" x="24" y="42" font-size="17" fill="${t.ink}">SELECT * FROM orders;</text><path class="x" d="M24 37h216" stroke="${t.coral}" stroke-width="3"/>` +
    `<g class="r"><rect x="20" y="64" width="${f(28 + width('bro. SELECT * is a crime.', 19, 'S'))}" height="34" rx="9" fill="${t.coral}"/>` + txt('bro. SELECT * is a crime.', 34, 87, 19, '#1f0c06', 'S') + `</g>` +
    `<text class="m" clip-path="url(#k2)" x="24" y="134" font-size="17" fill="${t.jade}">SELECT id, total FROM orders;</text>`);
}
function nvsi(t) {
  const N = 13, M = 9, F = 12;
  const pt = (i, j, k) => {
    const u = i / (N - 1) - 0.5, v = j / (M - 1), ph = (k / F) * 2 * Math.PI;
    const z = 190 * u * u * (1.1 - v * 0.6) + 9 * Math.sin(ph + u * 6 + v * 3);
    return `${f(205 + u * 300 + (v - 0.5) * 96)} ${f(76 + v * 66 - z)}`;
  };
  const path = (pts) => 'M' + pts.join('L');
  let b = '', still = '';
  const add = (get, c, o) => {
    const vals = Array.from({ length: F + 1 }, (_, k) => path(get(k % F)));
    b += `<path d="${vals[0]}" fill="none" stroke="${c}" stroke-width="1.6" opacity="${o}"><animate attributeName="d" dur="7s" repeatCount="indefinite" values="${vals.join(';')}"/></path>`;
    still += `<path d="${vals[0]}" fill="none" stroke="${c}" stroke-width="1.6" opacity="${o}"/>`;
  };
  for (let i = 0; i < N; i++) add((k) => Array.from({ length: M }, (_, j) => pt(i, j, k)), t.jade, 0.6);
  for (let j = 0; j < M; j++) add((k) => Array.from({ length: N }, (_, i) => pt(i, j, k)), j % 4 ? t.jade : t.gold, 1);
  return card(t, 'NVSI', 'Forecasts NIFTY implied-volatility surfaces.', 'PyTorch · FastAPI · React', '', `<g class="move">${b}</g><g class="still">${still}</g>`);
}
function spidey(t) {
  const css = `@keyframes d{0%{stroke-dashoffset:1}45%,88%{stroke-dashoffset:0}100%{stroke-dashoffset:-1}}.d{stroke-dasharray:1;animation:d 9s ease-in-out infinite}@keyframes o{0%,40%,92%,100%{transform:scale(0)}48%,86%{transform:scale(1)}}.o{transform-box:fill-box;transform-origin:center;animation:o 9s ease-out infinite}`;
  const cx = 300, cy = 62, A = 14;
  const p = (a, r) => { const th = (a / A) * 2 * Math.PI + 0.13; return [f(cx + Math.cos(th) * r), f(cy + Math.sin(th) * r)]; };
  let b = '';
  for (let a = 0; a < A; a++) b += `<path class="d" pathLength="1" style="animation-delay:${f(a * 0.05 - 4.5)}s" d="M${cx} ${cy}L${p(a, 330).join(' ')}" stroke="${t.faint}" stroke-width="1.4" fill="none"/>`;
  [18, 38, 62, 92, 128, 170, 220, 280].forEach((r, i) => {
    let d = 'M' + p(0, r).join(' ');
    for (let a = 1; a <= A; a++) d += `Q${p(a - 0.5, r * 0.86).join(' ')} ${p(a, r).join(' ')}`;
    b += `<path class="d" pathLength="1" style="animation-delay:${f(0.3 + i * 0.16 - 4.5)}s" d="${d}" stroke="${i % 3 === 1 ? t.coral : t.faint}" stroke-width="1.6" fill="none"/>`;
  });
  [[7, 92], [6, 170], [8, 220], [5, 128], [9, 62], [7, 280], [3, 62]].forEach(([a, r], i) => { const [x, y] = p(a, r); b += `<circle class="o" style="animation-delay:${f(i * 0.18 - 4.5)}s" cx="${x}" cy="${y}" r="${5 + (i % 3) * 2}" fill="${i % 2 ? t.gold : t.coral}"/>`; });
  return card(t, 'Spidey Adventures', 'Spider-Man’s MCU journey, told with data.', 'React · TypeScript · GSAP', css, b);
}
function schemex(t) {
  const css = `@keyframes s{to{transform:translateX(-360px)}}.s{animation:s 12s linear infinite}@keyframes k{0%,40%{opacity:0}43%,60%{opacity:1}64%,100%{opacity:0}}@keyframes l{0%,100%{transform:translateY(0)}50%{transform:translateY(92px)}}.l{animation:l 3s ease-in-out infinite}`;
  let b = '';
  for (let i = 0; i < 8; i++) {
    const x = 5 + i * 120, c = [t.jade, t.gold, t.coral][i % 3];
    b += `<g transform="translate(${x} 28)"><rect width="104" height="108" rx="10" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/><circle cx="24" cy="26" r="11" fill="${c}"/><path d="M44 21h44M44 32h28M14 56h76M14 70h62" stroke="${t.faint}" stroke-width="5" stroke-linecap="round" opacity=".55"/><rect x="14" y="84" width="${[52, 70, 40][i % 3]}" height="12" rx="6" fill="${c}" opacity=".8"/></g>`;
  }
  return svg(828, 262, 'SchemeX: finds, compares and explains public welfare schemes', css,
    `<rect x="1" y="1" width="826" height="260" rx="14" fill="${t.panel}" stroke="${t.gold}" stroke-width="2"/><clipPath id="a"><path d="M400 2h412a14 14 0 0 1 14 14v230a14 14 0 0 1-14 14H400z"/></clipPath>` +
    `<g clip-path="url(#a)"><g transform="translate(404 26) scale(1.28)"><g class="s">${b}</g><rect x="105" y="18" width="124" height="128" rx="16" fill="none" stroke="${t.gold}" stroke-width="3"/><path class="l" d="M113 36h108" stroke="${t.gold}" stroke-width="2.5" stroke-linecap="round"/></g></g><path d="M400 2v258" stroke="${t.line}"/>` +
    txt('Start here', 28, 50, 23, t.gold, 'I') + txt('SchemeX', 27, 108, 60, t.ink, 'S') + txt('Finds, compares and explains', 28, 150, 25, t.ink) + txt('public welfare schemes with AI.', 28, 180, 25, t.ink) + txt('React · Flask · Tailwind', 28, 226, 21, t.soft, 'I'));
}
function zupa(t) {
  const css = `@keyframes d{0%,8%{transform:translateY(-120px);animation-timing-function:cubic-bezier(.5,0,.9,.6)}16%{transform:none}19%{transform:translateY(-8px)}22%,92%{transform:none;opacity:1}98%,100%{transform:none;opacity:0}}.d{animation:d 8s infinite}@keyframes w{0%,20%{transform:scale(.2);opacity:.9}45%,100%{transform:scale(1);opacity:0}}.w{transform-box:fill-box;transform-origin:center;animation:w 8s infinite}`;
  let b = ''; const rnd = random(12);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) b += `<rect x="${4 + x * 46}" y="${4 + y * 33}" width="${x % 3 === 2 ? 34 : 40}" height="27" rx="4" fill="${rnd() < 0.16 ? t.jade : t.faint}" opacity="${f(0.14 + rnd() * 0.22)}"/>`;
  [[95, 66, t.faint, 0.4], [318, 100, t.faint, 0.8], [210, 84, t.gold, 1.4]].forEach(([x, y, c, d], i) => { const k = i === 2 ? 1.5 : 0.9;
    b += `<ellipse class="w" style="animation-delay:${d}s" cx="${x}" cy="${y}" rx="${46 * k}" ry="${20 * k}" fill="none" stroke="${c}" stroke-width="3"/><g transform="translate(${x} ${y}) scale(${k})"><g class="d" style="animation-delay:${d}s"><path d="M0 0C-4-10-15-15-15-26a15 15 0 1 1 30 0C15-15 4-10 0 0Z" fill="${c}"/><circle cy="-26" r="6" fill="${t.white}"/></g></g>`; });
  return card(t, 'Zupa Retail', 'Scores locations to find the best new branch.', 'Python · Flask · statsmodels', css, b);
}
function quickr(t) {
  const d = 'M36 122C90 122 78 48 140 48S196 118 252 112 296 44 368 46';
  return card(t, 'Quickr', 'Predicts how long your food will take.', 'Python · scikit-learn · Streamlit', '@keyframes r{from{stroke-dashoffset:1}85%,100%{stroke-dashoffset:0}}.r{stroke-dasharray:1;animation:r 6s ease-in-out infinite}',
    `<path d="M0 84h410M96 0v162M214 0v162M320 0v162" stroke="${t.line}" opacity=".6" stroke-width="7"/><path d="${d}" fill="none" stroke="${t.faint}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><path class="r" pathLength="1" d="${d}" fill="none" stroke="${t.jade}" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="36" cy="122" r="9" fill="${t.gold}"/><path d="M356 48l14-13 14 13v18h-28z" fill="${t.coral}"/><g class="move"><circle r="10" fill="${t.gold}" stroke="${t.white}" stroke-width="3"><animateMotion dur="6s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1;1" keyTimes="0;0.85;1" keySplines=".42 0 .58 1;0 0 1 1" path="${d}"/></circle></g>`);
}
function revscope(t) {
  const h = [44, 62, 52, 80, 70, 98, 88, 118], css = '@keyframes g{0%,4%{transform:scaleY(.04)}24%,90%{transform:none}100%{transform:scaleY(.04)}}.g{transform-box:fill-box;transform-origin:bottom;animation:g 8s ease-out infinite}@keyframes l{0%,28%{stroke-dashoffset:1}55%,90%{stroke-dashoffset:0}100%{stroke-dashoffset:-1}}.l{stroke-dasharray:1;animation:l 8s ease-in-out infinite}';
  return card(t, 'RevScope', 'Shows where retail profit really comes from.', 'Power BI · DAX · Power Query', css,
    h.map((v, i) => `<rect class="g" style="animation-delay:${f(i * 0.12 - 3)}s" x="${34 + i * 44}" y="${152 - v}" width="32" height="${v}" rx="4" fill="${i === 7 ? t.gold : t.jade}" opacity="${i === 7 ? 1 : 0.7}"/>`).join('') +
    `<path class="l" style="animation-delay:-3s" pathLength="1" d="M50 ${h.map((v, i) => `${i ? 'L' : ''}${i ? 50 + i * 44 : ''} ${138 - v}`).join('')}" fill="none" stroke="${t.coral}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`);
}
function zleet(t) {
  const css = '@keyframes v{to{transform:translateX(-60px)}}.v{animation:v 3s linear infinite}@keyframes k{50%{opacity:.2}}.k{animation:k 1.2s ease-in-out infinite}';
  let b = ''; let wave = 'M-10 0'; for (let i = 0; i < 6; i++) wave += 'q15-7 30 0t30 0'; wave += 'V140H-10Z';
  [[0.7, t.jade], [0.45, t.gold], [0.86, t.jade], [0.14, t.coral]].forEach(([lv, c], i) => { const x = 28 + i * 92;
    b += `<clipPath id="t${i}"><rect x="${x}" y="26" width="78" height="116" rx="12"/></clipPath><g clip-path="url(#t${i})"><g transform="translate(${x} ${f(142 - lv * 116)})"><path class="v" style="animation-duration:${3 + i * 0.5}s" d="${wave}" fill="${c}" opacity=".85"/></g></g><rect x="${x}" y="26" width="78" height="116" rx="12" fill="none" stroke="${t.faint}" stroke-width="3"/><rect x="${x + 26}" y="15" width="26" height="9" rx="3" fill="${t.faint}"/>` + (i === 3 ? `<g class="k"><path d="M${x + 39} 52l20 35h-40z" fill="${t.coral}"/><path d="M${x + 39} 64v11m0 5v1" stroke="#1f0c06" stroke-width="4" stroke-linecap="round"/></g>` : ''); });
  return card(t, 'Zleet', 'Watches fuel levels across a whole fleet.', 'Flutter · Dart', css, b);
}
function portfolio(t) {
  const css = '@keyframes w{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}.w{transform-origin:205px -30px;animation:w 5s ease-in-out infinite}';
  const st = (x, y, a, c, d) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-27" y="-27" width="54" height="54" rx="10" fill="${t.white}" stroke="${t.whiteEdge}" stroke-opacity=".4"/><path d="${d}" fill="${c}"/></g>`;
  return card(t, 'Portfolio', 'A scrapbook that opens with an ID card.', 'Next.js · TypeScript', css,
    st(62, 58, -14, t.gold, 'M0-17l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z') + st(100, 116, 10, t.jade, 'M-15-9h30v18h-30zM-19 11h38v4h-38z') + st(344, 54, 12, t.coral, 'M0 14C-24-2-12-18 0-7 12-18 24-2 0 14Z') + st(312, 118, -9, t.gold, 'M-12-12h24v24h-24zM-17-6h34v3h-34zM-17 4h34v3h-34z') +
    `<g class="w"><path d="M205-30v62" stroke="${t.coral}" stroke-width="9"/><rect x="155" y="30" width="100" height="122" rx="10" fill="${t.white}" stroke="${t.whiteEdge}"/><rect x="190" y="36" width="30" height="6" rx="3" fill="${t.faint}"/><rect x="180" y="50" width="50" height="48" rx="6" fill="${t.jade}"/><circle cx="205" cy="68" r="9" fill="#231a1c"/><path d="M188 98c0-22 34-22 34 0z" fill="#231a1c"/>${txt('Raghul', 205, 120, 20, '#1f2328', 'S', 0.5)}<path d="M172 134h66" stroke="#1f2328" stroke-width="9" stroke-dasharray="2 3 4 2 1 3"/></g>`);
}

const days = JSON.parse(readFileSync('data/contributions.json', 'utf8'));
mkdirSync('assets', { recursive: true });
for (const [name, t] of Object.entries(THEMES)) {
  const out = { hero: hero(t, name), intro: intro(t), mind: mind(t), roll: roll(t, days), pads: pads(t), brosql: brosql(t), nvsi: nvsi(t), spidey: spidey(t), schemex: schemex(t), zupa: zupa(t), quickr: quickr(t), revscope: revscope(t), zleet: zleet(t), portfolio: portfolio(t) };
  Object.keys(PICKS).forEach((n, i) => { out[`pick-${n}`] = pick(t, n, i); });
  Object.entries({ work: 'Open to work', worlds: 'Worlds I’ve built', doors: 'Pick a door', kit: 'Tools of the trade', year: 'A year of signals', offstage: 'Off the clock' })
    .forEach(([k, s], i) => { out[`h-${k}`] = heading(t, ['I.', 'II.', 'III.', 'IV.', 'V.', 'VI.'][i], s); });
  for (const [k, v] of Object.entries(out)) writeFileSync(`assets/${k}-${name}.svg`, v);
}
console.log('Rendered', Object.keys(THEMES).join(' + '));
