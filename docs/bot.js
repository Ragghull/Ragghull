// The Mind Reader's brain. It keeps several theories about how you choose, scores each one
// by how well it has predicted you lately, and trusts whichever is working.
export const MOVES = ['rock', 'paper', 'scissors'];
export const beats = (a, b) => (a - b + 3) % 3 === 1; // does a beat b?

const outcome = (r) => (beats(r.you, r.bot) ? 'w' : r.you === r.bot ? 'd' : 'l');
// Each theory turns the recent past into a "situation". Same situation, same habit.
const THEORIES = {
  favourite: () => '',
  afterLastMove: (h) => (h.length < 1 ? null : `${h.at(-1).you}`),
  afterLastTwo: (h) => (h.length < 2 ? null : `${h.at(-2).you}${h.at(-1).you}`),
  afterLastThree: (h) => (h.length < 3 ? null : `${h.at(-3).you}${h.at(-2).you}${h.at(-1).you}`),
  afterResult: (h) => (h.length < 1 ? null : `${outcome(h.at(-1))}${h.at(-1).you}`),
  afterBotMove: (h) => (h.length < 1 ? null : `${h.at(-1).bot}`),
};

export class Bot {
  constructor(random = Math.random) {
    this.random = random; this.history = []; this.reads = 0; this.calls = 0;
    this.theories = Object.entries(THEORIES).map(([name, key]) => ({ name, key, seen: {}, trust: 0.4, says: null }));
    this.think();
  }
  // Decide before you click, so it can never cheat.
  think() {
    const votes = [0, 0, 0];
    for (const t of this.theories) {
      const k = t.key(this.history), c = k === null ? null : t.seen[k];
      t.says = null;
      if (!c) continue;
      const total = c[0] + c[1] + c[2], best = c.indexOf(Math.max(...c));
      t.says = best;
      const weight = Math.max(0, t.trust - 0.28) ** 2 * Math.min(1, total / 2);
      for (let i = 0; i < 3; i++) votes[i] += (weight * c[i]) / total;
    }
    // Move m wins against m-1 and loses to m+1, so pick the best expected result.
    const worth = [0, 1, 2].map((m) => votes[(m + 2) % 3] - votes[(m + 1) % 3]), top = Math.max(...worth);
    const move = top > 1e-9 ? worth.indexOf(top) : Math.floor(this.random() * 3);
    this.guess = top > 1e-9 ? (move + 2) % 3 : null; // the move it expects from you
    this.move = move;
  }
  play(you) {
    const round = { you, bot: this.move, guess: this.guess };
    if (round.guess !== null) { this.calls++; if (round.guess === you) this.reads++; }
    for (const t of this.theories) {
      if (t.says !== null) t.trust = t.trust * 0.85 + (t.says === you ? 0.15 : 0);
      const k = t.key(this.history);
      if (k !== null) { const c = (t.seen[k] ||= [0, 0, 0]); for (let i = 0; i < 3; i++) c[i] *= 0.88; c[you]++; }
    }
    this.history.push(round); this.think();
    return round;
  }
  // One honest sentence about the strongest habit it found.
  habit() {
    const h = this.history, n = h.length;
    if (n < 5) return 'We barely met. Play longer and I will tell you about yourself.';
    const found = [], add = (hit, all, text) => { if (all >= 4) found.push([hit / all, text(Math.round((hit / all) * 100))]); };
    const pairs = h.slice(1).map((r, i) => [h[i], r]);
    const lost = pairs.filter(([a]) => outcome(a) === 'l'), won = pairs.filter(([a]) => outcome(a) === 'w');
    add(lost.filter(([a, b]) => a.you !== b.you).length, lost.length * 1, (p) => `After losing, you switched moves ${p}% of the time.`);
    add(won.filter(([a, b]) => a.you === b.you).length, won.length, (p) => `After winning, you stuck with the same move ${p}% of the time.`);
    add(pairs.filter(([a, b]) => a.you === b.you).length, pairs.length, (p) => `You repeated your last move ${p}% of the time.`);
    const count = [0, 1, 2].map((m) => h.filter((r) => r.you === m).length), top = count.indexOf(Math.max(...count));
    add(count[top], n, (p) => `You reached for ${MOVES[top]} ${p}% of the time.`);
    return found.sort((a, b) => b[0] - a[0])[0][1];
  }
}
