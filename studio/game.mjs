// Connect Four rules and the bot. Each column is a string, bottom first: v = visitors, b = bot.
export const COLS = 7, ROWS = 6;
const LINES = [];
for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
  const l = [0, 1, 2, 3].map((i) => [c + dc * i, r + dr * i]);
  if (l.every(([x, y]) => x < COLS && y >= 0 && y < ROWS)) LINES.push(l);
}
export const canDrop = (b, c) => b[c].length < ROWS;
export const drop = (b, c, who) => b.map((s, i) => (i === c ? s + who : s));
export const full = (b) => b.every((s) => s.length === ROWS);
export function winner(b) {
  for (const l of LINES) { const w = b[l[0][0]][l[0][1]]; if (w && l.every(([c, r]) => b[c][r] === w)) return { who: w, cells: l }; }
  return null;
}
function score(b) {
  let s = 0;
  for (const l of LINES) {
    let v = 0, n = 0;
    for (const [c, r] of l) { const x = b[c][r]; if (x === 'v') v++; else if (x === 'b') n++; }
    if (!v) s += [0, 1, 6, 30][n]; else if (!n) s -= [0, 1, 6, 30][v];
  }
  return s;
}
const ORDER = [3, 2, 4, 1, 5, 0, 6];
function search(b, depth, lo, hi, who) {
  const w = winner(b);
  if (w) return (w.who === 'b' ? 1 : -1) * (10000 + depth);
  if (full(b)) return 0;
  if (!depth) return score(b);
  for (const c of ORDER) if (canDrop(b, c)) {
    const s = search(drop(b, c, who), depth - 1, lo, hi, who === 'b' ? 'v' : 'b');
    if (who === 'b') lo = Math.max(lo, s); else hi = Math.min(hi, s);
    if (lo >= hi) break;
  }
  return who === 'b' ? lo : hi;
}
// Looks four moves ahead: sharp enough to punish mistakes, beatable with a plan.
export function botMove(b, depth = 4) {
  let best = -Infinity, pick = -1;
  for (const c of ORDER) if (canDrop(b, c)) { const s = search(drop(b, c, 'b'), depth - 1, -Infinity, Infinity, 'v'); if (s > best) { best = s; pick = c; } }
  return pick;
}
export const fresh = () => Array(COLS).fill('');
// Plays one visitor move plus the bot's reply. Returns what to tell the visitor.
export function turn(g, c, by) {
  if (g.result) { g.board = fresh(); g.result = null; }
  if (!canDrop(g.board, c)) return `Column ${c + 1} is already full. Pick another one and try again!`;
  g.board = drop(g.board, c, 'v'); g.moves++; g.last = { by, col: c, reply: null };
  const end = (msg) => { const w = winner(g.board); if (w) { g.result = w.who; g.score[w.who]++; return msg; } if (full(g.board)) { g.result = 'draw'; return 'The board is full, so this one is a draw. The next move starts a new game.'; } return null; };
  let m = end(`🏆 You played column ${c + 1} and **beat the bot**! The next move starts a new game.`);
  if (m) return m;
  const r = botMove(g.board); g.board = drop(g.board, r, 'b'); g.last.reply = r;
  m = end(`You played column ${c + 1}. The bot answered with column ${r + 1} and won this round. The next move starts a rematch!`);
  return m || `You played column ${c + 1}, and the bot answered with column ${r + 1}.`;
}
