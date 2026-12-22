// Turns open "drop: 4" issues into moves.
//   node studio/play.mjs collect   plays them, with the bot's replies, into data/game.json
//   node studio/play.mjs close     tells each player what happened and closes their issue
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { turn } from './game.mjs';
const API = process.env.GITHUB_API_URL || 'https://api.github.com';
const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token } = process.env;
const FILE = 'data/game.json', PLAYED = process.env.PLAYED_FILE || '/tmp/played.json';
const VALID = /^drop:\s*([1-7])\s*$/i;

async function gh(path, method = 'GET', body) {
  const r = await fetch(`${API}/repos/${repo}${path}`, { method, body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000),
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'content-type': 'application/json' } });
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status}`);
  return r.json();
}

if (process.argv[2] === 'collect') {
  // Read every waiting issue, not just the one that woke us, so moves made together all count.
  const open = await gh('/issues?state=open&sort=created&direction=asc&per_page=100');
  const game = JSON.parse(readFileSync(FILE, 'utf8')), done = [];
  for (const it of open) {
    const m = !it.pull_request && it.title.match(VALID);
    if (!m) continue;
    let msg = 'Your move is on the board.';
    if (!game.ids.includes(it.number)) { msg = turn(game, Number(m[1]) - 1, it.user.login); game.ids.push(it.number); }
    done.push({ id: it.number, msg });
  }
  game.ids = game.ids.slice(-200);
  if (done.length) writeFileSync(FILE, JSON.stringify(game) + '\n');
  writeFileSync(PLAYED, JSON.stringify(done));
  console.log(`${done.length} waiting, ${game.moves} moves in total`);
} else if (process.argv[2] === 'close') {
  for (const { id, msg } of existsSync(PLAYED) ? JSON.parse(readFileSync(PLAYED, 'utf8')) : []) {
    await gh(`/issues/${id}/comments`, 'POST', { body: `${msg}\n\nSee the board on [my profile](https://github.com/${repo.split('/')[0]}). It can take a few minutes to update.` });
    await gh(`/issues/${id}`, 'PATCH', { state: 'closed', state_reason: 'completed' });
  }
}
