// Saves the last year of public contributions to data/contributions.json.
import { writeFileSync } from 'node:fs';
const user = process.env.PROFILE_USER || 'Ragghull';
const res = await fetch(`https://github.com/users/${user}/contributions`, { signal: AbortSignal.timeout(20000) });
if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
const html = await res.text();
const counts = {};
for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g))
  counts[m[1]] = m[2] === 'No' ? 0 : Number(m[2].replace(/,/g, ''));
const days = [];
for (const [tag] of html.matchAll(/<td[^>]*data-date=[^>]*>/g)) {
  const at = (k) => tag.match(new RegExp(`\\b${k}="([^"]*)"`))?.[1];
  days.push({ date: at('data-date'), level: Number(at('data-level')), count: counts[at('id')] ?? 0 });
}
days.sort((a, b) => a.date.localeCompare(b.date));
// Never overwrite good data with a page we failed to understand.
if (days.length < 350 || !Object.keys(counts).length) throw new Error(`Only parsed ${days.length} days`);
writeFileSync('data/contributions.json', JSON.stringify(days) + '\n');
console.log(`${days.length} days, ${days.reduce((s, d) => s + d.count, 0)} contributions`);
